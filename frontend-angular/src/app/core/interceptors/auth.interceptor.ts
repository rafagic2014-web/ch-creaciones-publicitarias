import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token();

  // Solo se adjunta el token a peticiones hacia tu propia API
  const peticion =
    token && req.url.startsWith(environment.apiUrl)
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(peticion).pipe(
    catchError((err: HttpErrorResponse) => {
      // Tu backend usa 401/403 también para "contraseña incorrecta" y
      // "no eres admin", así que se mira el mensaje y no solo el código.
      const m = err.error?.mensaje;
      if (token && (m === 'Token inválido' || m === 'Token requerido')) {
        auth.cerrarSesion();
      }
      return throwError(() => err);
    })
  );
};