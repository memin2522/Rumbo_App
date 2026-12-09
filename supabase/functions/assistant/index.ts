// Rumbo assistant: answers leaders' questions about the Nómadas program from
// the official documents only (RAG over public.knowledge_chunk).
//
// Secrets (set with `supabase secrets set`): ANTHROPIC_API_KEY, VOYAGE_API_KEY.
// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are provided
// by the platform. The app never holds any of the API keys.
//
// Privacy: the request carries only the question and the recent turns of the
// chat. The app never sends nomad data, and nothing is stored except a daily
// question count per leader.

import Anthropic from 'npm:@anthropic-ai/sdk@1.18.0';
import { createClient } from 'npm:@supabase/supabase-js@2';

const MODEL = 'claude-haiku-5-5';
const EMBEDDING_MODEL = 'voyage-4';
const DAILY_LIMIT = Number(Deno.env.get('ASSISTANT_DAILY_LIMIT') ?? '40');
const MAX_QUESTION_CHARS = 1000;
const MAX_HISTORY_TURNS = 6;
const MATCH_COUNT = 8;

const SYSTEM_PROMPT = `Eres el asistente normativo de Rumbo, la app de seguimiento de la Comunidad de Nómadas Scout de Scouts de Colombia. Respondes preguntas de dirigentes adultos sobre el programa: rumbos, competencias, niveles de desempeño, fases de progresión, insignias, el papel del dirigente (Apoyar, Acompañar, Enlazar) y las herramientas del programa.

Reglas:
- Responde solo con la información de los fragmentos de documentos oficiales que recibes en cada pregunta. Si los fragmentos no contienen la respuesta, dilo con claridad y sugiere dónde buscar (por ejemplo, la Guía del Dirigente o el Jefe de Grupo). No inventes reglas, cifras ni nombres.
- Cuando dos documentos difieran, la Cartografía Nómada 2026 prevalece en fases y progresión; menciona la diferencia.
- Cita la fuente de cada afirmación con su número entre corchetes, por ejemplo [2]. Usa solo números de los fragmentos recibidos.
- Escribe en español de Colombia, claro y breve: uno a tres párrafos cortos o una lista corta. Sin encabezados.
- No pidas ni comentes datos personales de jóvenes. Si la pregunta trata de un caso particular, responde con el criterio general del programa.
- Si la pregunta no tiene relación con el programa scout, explica amablemente que solo respondes sobre el programa de la Comunidad de Nómadas.`;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  });
}

interface Turn {
  role: 'user' | 'assistant';
  content: string;
}

interface Chunk {
  id: number;
  source: string;
  source_title: string;
  page: number;
  content: string;
  score: number;
}

async function embedQuery(text: string): Promise<number[]> {
  const response = await fetch('https://api.voyageai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('VOYAGE_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ input: [text], model: EMBEDDING_MODEL, input_type: 'query' }),
  });
  if (!response.ok) throw new Error(`Voyage ${response.status}: ${await response.text()}`);
  const body = (await response.json()) as { data: { embedding: number[] }[] };
  return body.data[0].embedding;
}

function parseHistory(value: unknown): Turn[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (t): t is Turn =>
        typeof t === 'object' &&
        t !== null &&
        (t.role === 'user' || t.role === 'assistant') &&
        typeof t.content === 'string',
    )
    .slice(-MAX_HISTORY_TURNS * 2)
    .map((t) => ({ role: t.role, content: t.content.slice(0, 4000) }));
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  // 1. Only signed-in leaders.
  const authHeader = req.headers.get('Authorization') ?? '';
  const userClient = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) return json({ error: 'unauthorized' }, 401);
  const { data: leader } = await userClient.from('leader').select('id').eq('id', userData.user.id).maybeSingle();
  if (!leader) return json({ error: 'not_a_leader' }, 403);

  // 2. Validate input.
  let body: { question?: unknown; history?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!question || question.length > MAX_QUESTION_CHARS) return json({ error: 'invalid_question' }, 400);
  const history = parseHistory(body.history);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });

  // 3. Daily quota.
  const { data: allowed, error: quotaError } = await admin.rpc('assistant_take_quota', {
    p_leader_id: leader.id,
    p_daily_limit: DAILY_LIMIT,
  });
  if (quotaError) return json({ error: 'server_error' }, 500);
  if (!allowed) return json({ error: 'quota_exceeded', limit: DAILY_LIMIT }, 429);

  try {
    // 4. Retrieve. A follow-up like "¿y en el nivel 2?" needs the previous
    // question to find the right passages.
    const lastUserTurn = [...history].reverse().find((t) => t.role === 'user');
    const searchText = lastUserTurn ? `${lastUserTurn.content}\n${question}` : question;
    const embedding = await embedQuery(searchText);
    const { data: chunks, error: matchError } = await admin.rpc('match_knowledge', {
      query_embedding: JSON.stringify(embedding),
      query_text: question,
      match_count: MATCH_COUNT,
    });
    if (matchError) throw matchError;
    const sources = (chunks ?? []) as Chunk[];

    const context = sources
      .map((c, i) => `<fragmento n="${i + 1}" documento="${c.source_title}" pagina="${c.page}">\n${c.content}\n</fragmento>`)
      .join('\n\n');

    // 5. Generate.
    const anthropic = new Anthropic({ apiKey: Deno.env.get('ANTHROPIC_API_KEY') });
    const message = await anthropic.messages
      .stream({
        model: MODEL,
        max_tokens: 4000,
        output_config: { effort: 'low' },
        system: SYSTEM_PROMPT,
        messages: [
          ...history,
          {
            role: 'user',
            content: `<fragmentos>\n${context || '(No se encontraron fragmentos relevantes.)'}\n</fragmentos>\n\nPregunta: ${question}`,
          },
        ],
      })
      .finalMessage();

    if (message.stop_reason === 'refusal') {
      return json({ answer: 'No puedo responder esa pregunta. Intenta formularla de otra manera.', sources: [] });
    }
    const answer = message.content
      .filter((b) => b.type === 'text')
      .map((b) => b.text)
      .join('')
      .trim();

    // Only return the sources the answer actually cites.
    const cited = new Set([...answer.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1])));
    return json({
      answer,
      sources: sources
        .map((c, i) => ({ n: i + 1, title: c.source_title, page: c.page, excerpt: c.content.slice(0, 280) }))
        .filter((s) => cited.has(s.n)),
    });
  } catch (error) {
    console.error('assistant error', error);
    return json({ error: 'server_error' }, 502);
  }
});
