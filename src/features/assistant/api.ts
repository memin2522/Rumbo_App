import { FunctionsHttpError } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';

export interface AssistantSource {
  n: number;
  title: string;
  page: number;
  excerpt: string;
}

export interface AssistantTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AssistantAnswer {
  answer: string;
  sources: AssistantSource[];
}

/** Error with a message ready to show to the leader. */
export class AssistantError extends Error {}

/**
 * Asks the `assistant` Edge Function. Only the question and the earlier
 * turns of this chat are sent: never nomad data.
 */
export async function askAssistant(question: string, history: AssistantTurn[]): Promise<AssistantAnswer> {
  const { data, error } = await supabase.functions.invoke<AssistantAnswer>('assistant', {
    body: { question, history },
  });
  if (!error && data) return data;

  if (error instanceof FunctionsHttpError) {
    const status = (error.context as Response).status;
    if (status === 429) {
      throw new AssistantError('Alcanzaste el límite de preguntas de hoy. Vuelve a intentarlo mañana.');
    }
    if (status === 401 || status === 403) {
      throw new AssistantError('Tu sesión no permite usar el asistente. Cierra sesión y vuelve a entrar.');
    }
    if (status === 404) {
      throw new AssistantError('El asistente aún no está disponible en este servidor.');
    }
  }
  throw new AssistantError('No se pudo obtener respuesta. Revisa tu conexión e inténtalo de nuevo.');
}
