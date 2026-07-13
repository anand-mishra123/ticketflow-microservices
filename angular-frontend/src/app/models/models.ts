// ─────────────────────────────────────────
// AUTH MODELS
// ─────────────────────────────────────────
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  username: string;
  email: string;
  role: string;
}

// ─────────────────────────────────────────
// USER MODEL
// ─────────────────────────────────────────
export interface User {
  id: number;
  email: string;
  username: string;
  fullName?: string;
  phone?: string;
  department?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt: string;
}

// ─────────────────────────────────────────
// TICKET MODEL
// ─────────────────────────────────────────
export interface Ticket {
  id: number;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  createdByUserId: number;
  createdByEmail: string;
  assignedToUserId?: number;
  createdAt: string;
  updatedAt?: string;
  resolvedAt?: string;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  priority: string;
}

export interface UpdateTicketRequest {
  title: string;
  description: string;
  priority: string;
  status: string;
  assignedToUserId?: number;
}
