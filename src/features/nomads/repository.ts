import type { Nomad, NomadInput } from './types';

// Writes are local and queued for sync: they succeed offline.
export interface NomadRepository {
  list(): Promise<Nomad[]>;
  getById(id: string): Promise<Nomad | null>;
  create(communityId: string, input: NomadInput): Promise<Nomad>;
  update(id: string, input: NomadInput): Promise<void>;
  retire(id: string): Promise<void>;
  reactivate(id: string): Promise<void>;
  remove(id: string): Promise<void>;
}
