export interface TokenPayload {
  id: number;
  nombre: string;
  email: string;
  rol: 'cliente' | 'admin';
  exp: number;
}

export interface LoginResponse {
  mensaje: string;
  token: string;
}