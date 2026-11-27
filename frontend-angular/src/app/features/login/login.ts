import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  protected modo = signal<'login' | 'registro'>('login');
  protected verClave = signal(false);
  protected error = signal('');
  protected cargando = signal(false);

  // Solo se acepta una ruta interna (evita redirecciones a sitios externos)
  private returnUrl = (() => {
    const r = this.route.snapshot.queryParamMap.get('returnUrl');
    return r && r.startsWith('/') && !r.startsWith('//') ? r : '/';
  })();

  protected formLogin = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected formRegistro = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  protected cambiarModo(nuevo: 'login' | 'registro') {
    this.modo.set(nuevo);
    this.error.set('');
    this.verClave.set(false);
  }

  protected ingresar() {
    if (this.formLogin.invalid) {
      this.formLogin.markAllAsTouched();
      return;
    }

    const { email, password } = this.formLogin.getRawValue();
    this.cargando.set(true);
    this.error.set('');

    this.auth.login(email, password).subscribe({
      next: () => {
        const destino = this.auth.esAdmin() ? '/admin' : this.returnUrl;
        this.router.navigateByUrl(destino, { replaceUrl: true });
      },
      error: (err) => this.fallo(err, 'No pudimos iniciar sesión. Revisa tus datos.'),
    });
  }

  protected registrarse() {
    if (this.formRegistro.invalid) {
      this.formRegistro.markAllAsTouched();
      return;
    }

    const { nombre, email, password } = this.formRegistro.getRawValue();
    this.cargando.set(true);
    this.error.set('');

    this.auth.registrar(nombre, email, password).subscribe({
      next: () => this.router.navigateByUrl(this.returnUrl, { replaceUrl: true }),
      error: (err) => this.fallo(err, 'No pudimos crear la cuenta. Intenta de nuevo.'),
    });
  }

  private fallo(err: HttpErrorResponse, porDefecto: string) {
    this.cargando.set(false);
    this.error.set(
      err.status === 0
        ? 'No hay conexión con el servidor. Intenta de nuevo en unos minutos.'
        : err.error?.mensaje || porDefecto
    );
  }
}