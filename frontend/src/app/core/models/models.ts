export interface LoginRequest {
  email?: string;
  password?: string;
}

export interface LoginResponse {
  token: string;
  id: number;
  fullName: string;
  email: string;
  accessLevel: 'MANAGER' | 'OPERATOR';
  organizationId: number | null;
}

export interface Organization {
  id: number;
  corporateName: string;
  registrationCode: string;
  createdAt: string;
}

export interface Collaborator {
  id: number;
  fullName: string;
  email: string;
  accessLevel: 'MANAGER' | 'OPERATOR';
  organizationId: number | null;
  corporateName: string | null;
  createdAt: string;
}

export interface Device {
  id: number;
  model: string;
  assetTag: string;
  organizationId: number | null;
  corporateName: string | null;
  createdAt: string;
}
