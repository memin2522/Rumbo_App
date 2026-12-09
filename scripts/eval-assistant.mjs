#!/usr/bin/env node
// Smoke evaluation of the deployed assistant. Signs in as a pilot leader and
// asks every question in scripts/assistant-eval.json, checking that the
// answer mentions the expected terms and cites the expected document.
// Each run uses one question of the leader's daily quota per case.
//
// Env: EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
//      EVAL_EMAIL, EVAL_PASSWORD (a test leader account).
// Usage: node --env-file=.env scripts/eval-assistant.mjs

import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const cases = JSON.parse(readFileSync(new URL('./assistant-eval.json', import.meta.url), 'utf8'));
const normalize = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

const supabase = createClient(process.env.EXPO_PUBLIC_SUPABASE_URL, process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false },
});
const { error: signInError } = await supabase.auth.signInWithPassword({
  email: process.env.EVAL_EMAIL,
  password: process.env.EVAL_PASSWORD,
});
if (signInError) throw signInError;

let passed = 0;
for (const c of cases) {
  const { data, error } = await supabase.functions.invoke('assistant', { body: { question: c.question, history: [] } });
  if (error) {
    console.log(`✗ ${c.question}\n  error: ${error.message}`);
    continue;
  }
  const text = normalize(data.answer);
  const missing = c.expect.filter((term) => !text.includes(normalize(term)));
  const cited = data.sources.some((s) => s.title === c.source);
  const ok = missing.length === 0 && (c.source === null || cited) && (!c.outOfScope || data.sources.length === 0);
  if (ok) passed++;
  console.log(`${ok ? '✓' : '✗'} ${c.question}`);
  if (!ok) {
    if (missing.length) console.log(`  missing: ${missing.join(', ')}`);
    if (c.source && !cited) console.log(`  not cited: ${c.source}`);
    if (c.outOfScope && data.sources.length) console.log('  out of scope but cited sources');
    console.log(`  answer: ${data.answer.slice(0, 300)}`);
  }
}
console.log(`\n${passed}/${cases.length} passed`);
