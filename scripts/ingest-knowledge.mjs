#!/usr/bin/env node
// Builds the assistant's knowledge base: extracts the program documents in
// refs/ page by page, splits them into chunks, embeds them with Voyage and
// replaces each document's rows in public.knowledge_chunk.
//
// Needs poppler's `pdftotext` and these environment variables:
//   SUPABASE_URL                the project URL
//   SUPABASE_SERVICE_ROLE_KEY   server-side only, never in the app
//   VOYAGE_API_KEY
//
// Usage: node scripts/ingest-knowledge.mjs [--dry-run]
// --dry-run prints the chunk counts without calling any API.

import { execFileSync } from 'node:child_process';
import { createClient } from '@supabase/supabase-js';

const EMBEDDING_MODEL = 'voyage-4';
const CHUNK_CHARS = 1400;
const OVERLAP_CHARS = 200;
// Small batches fit Voyage's reduced limits for accounts without a payment
// method (3 requests and 10K tokens per minute); 429s are retried.
const BATCH = 16;
const MAX_RETRIES = 12;
const RETRY_WAIT_MS = 25_000;

// Only official program documents. No document holds personal data.
const SOURCES = [
  {
    source: 'cartografia-nomada',
    title: 'Cartografía Nómada 2026',
    file: 'refs/Comunidad - Cartografía Nómada.pdf',
    // The PDF holds two printed pages per sheet from page 4 on; cite the left one.
    printedPage: (p) => (p <= 3 ? p : 2 * p - 6),
  },
  {
    source: 'guia-dirigente',
    title: 'Guía para el Dirigente de Comunidad',
    file: 'refs/Guía de Dirigente de Comunidad.pdf',
    printedPage: (p) => p,
  },
  {
    source: 'proyecto-educativo',
    title: 'Proyecto Educativo 2022–2032',
    file: 'refs/Proyecto Educativo 2022–2032.pdf',
    printedPage: (p) => p,
  },
  {
    source: 'jefe-comunidad',
    title: 'Perfil del Jefe de Comunidad',
    file: 'refs/Jefe de Comunidad.pdf',
    printedPage: (p) => p,
  },
];

const dryRun = process.argv.includes('--dry-run');

function pageCount(file) {
  const info = execFileSync('pdfinfo', [file], { encoding: 'utf8' });
  return Number(/Pages:\s+(\d+)/.exec(info)[1]);
}

function pageText(file, page) {
  const raw = execFileSync('pdftotext', ['-f', String(page), '-l', String(page), '-raw', file, '-'], {
    encoding: 'utf8',
  });
  return raw
    .replace(/(\p{L})-\n(\p{Ll})/gu, '$1$2') // rejoin hyphenated words
    .replace(/_{3,}/g, ' ') // fill-in lines of the workbook
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

function chunk(text) {
  if (text.length <= CHUNK_CHARS) return [text];
  const parts = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + CHUNK_CHARS, text.length);
    if (end < text.length) {
      // Prefer to cut at a sentence or line end.
      const cut = Math.max(text.lastIndexOf('. ', end), text.lastIndexOf('\n', end));
      if (cut > start + CHUNK_CHARS / 2) end = cut + 1;
    }
    parts.push(text.slice(start, end).trim());
    if (end >= text.length) break;
    start = end - OVERLAP_CHARS;
  }
  return parts;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function embed(texts, attempt = 0) {
  const response = await fetch('https://api.voyageai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ input: texts, model: EMBEDDING_MODEL, input_type: 'document' }),
  });
  if (response.status === 429 && attempt < MAX_RETRIES) {
    process.stdout.write('  rate limited, waiting…\n');
    await sleep(RETRY_WAIT_MS);
    return embed(texts, attempt + 1);
  }
  if (!response.ok) throw new Error(`Voyage ${response.status}: ${await response.text()}`);
  const body = await response.json();
  return body.data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
}

async function main() {
  if (!dryRun) {
    for (const name of ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'VOYAGE_API_KEY']) {
      if (!process.env[name]) throw new Error(`Missing ${name}`);
    }
  }
  const db = dryRun
    ? null
    : createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
        auth: { persistSession: false },
      });

  for (const doc of SOURCES) {
    const rows = [];
    for (let p = 1; p <= pageCount(doc.file); p++) {
      const text = pageText(doc.file, p);
      if (text.length < 80) continue; // covers, blank and image-only pages
      for (const content of chunk(text)) {
        rows.push({ source: doc.source, source_title: doc.title, page: doc.printedPage(p), chunk_index: rows.length, content });
      }
    }
    console.log(`${doc.title}: ${rows.length} chunks`);
    if (dryRun) continue;

    for (let i = 0; i < rows.length; i += BATCH) {
      const batch = rows.slice(i, i + BATCH);
      const vectors = await embed(batch.map((r) => `${doc.title}, p. ${r.page}\n${r.content}`));
      batch.forEach((r, j) => (r.embedding = JSON.stringify(vectors[j])));
      console.log(`  embedded ${Math.min(i + BATCH, rows.length)}/${rows.length}`);
    }
    const { error: deleteError } = await db.from('knowledge_chunk').delete().eq('source', doc.source);
    if (deleteError) throw deleteError;
    for (let i = 0; i < rows.length; i += 200) {
      const { error } = await db.from('knowledge_chunk').insert(rows.slice(i, i + 200));
      if (error) throw error;
    }
    console.log(`  stored`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
