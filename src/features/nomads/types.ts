export type NomadStatus = 'active' | 'retired';

export interface Nomad {
  id: string;
  communityId: string;
  firstName: string;
  lastName: string;
  status: NomadStatus;
  retiredAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** True while a local change to this nomad has not reached the server. */
  pendingSync: boolean;
}

export interface NomadInput {
  firstName: string;
  lastName: string;
}
