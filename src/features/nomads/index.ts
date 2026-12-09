import { useLiveQuery } from '@/lib/db/useLiveQuery';
import { localNomadRepository } from './localNomadRepository';
import type { NomadRepository } from './repository';

// Single switch point for the data source of nomads.
export const nomadRepository: NomadRepository = localNomadRepository;

const list = () => nomadRepository.list();
const getById = (id: string) => nomadRepository.getById(id);

export function useNomads() {
  return useLiveQuery(['nomad', 'outbox'], list);
}

/** `data` is null when the nomad does not exist (or was deleted). */
export function useNomad(id: string) {
  return useLiveQuery(['nomad', 'outbox'], getById, id);
}

export type { NomadRepository } from './repository';
export type { Nomad, NomadInput, NomadStatus } from './types';
