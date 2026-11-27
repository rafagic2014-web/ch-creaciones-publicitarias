import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginResponse, TokenPayload } from '../../models/usuario';
import { CarritoService } from './carrito.service';

const CLAVE = 'token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private carritoService = inject(CarritoService);

  readonly token = signal<string | null>(localStorage.getItem(CLAVE));

  // Equivale al useMemo de useSesion, pero además descarta tokens vencidos
  readonly user = computed<TokenPayload | null>(() => {
    const t = this.token();
    if (!t) return null;
    try {
      const payload = jwtDecode<TokenPayload>(t);
      return payload.exp * 1000 > Date.now() ? payload : null;
    } catch {
      return null;
    }
  });

  readonly haySesion = computed(() => this.user() !== null);
  readonly esAdmin = computed(() => this.user()?.rol === 'admin');

  login(email: string, password: string) {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, { email: email.trim(), password })
      .pipe(tap((res) => this.guardar(res.token)));
  }

  registrar(nombre: string, email: string, password: string) {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/auth/register`, {
        nombre: nombre.trim(),
        email: email.trim(),
        password,
      })
      .pipe(tap((res) => this.guardar(res.token)));
  }

  cerrarSesion() {
    localStorage.removeItem(CLAVE);
    this.token.set(null);
    this.carritoService.vaciar();
    this.router.navigate(['/']);
  }

  private guardar(token: string) {
    localStorage.setItem(CLAVE, token);
    this.token.set(token);
  }
}