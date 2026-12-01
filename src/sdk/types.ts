export interface ApiSingleResponse<T> {
  data: T;
}

export interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ValidationErrorResponse {
  message: string;
  errors: Record<string, string[]>;
}

export class VexaValidationError extends Error {
  status: number;
  errors: Record<string, string[]>;

  constructor(message: string, errors: Record<string, string[]> = {}, status = 422) {
    super(message);
    this.name = 'VexaValidationError';
    this.status = status;
    this.errors = errors;
  }
}

export interface BranchOption {
  id: string;
  name: string;
  code: string;
}

export interface TenantOption {
  id: string;
  name: string;
  plan: string;
  branches: BranchOption[];
}

export interface TenantContext {
  tenantId: string;
  tenantName: string;
  locationId: string;
  locationName: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions?: string[];
}

export interface GlobalSearchHit {
  type: 'user' | 'invoice' | 'kanban';
  id: string;
  title: string;
  subtitle: string;
  to: string;
}
