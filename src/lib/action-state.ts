export interface AuthState {
  error?: string;
  success?: string;
}

export interface ActionState {
  ok: boolean;
  message?: string;
  error?: string;
}
