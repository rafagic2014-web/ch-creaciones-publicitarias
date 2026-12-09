import { Component, OnDestroy, effect, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CarritoService } from '../../core/services/carrito.service';
import { CotizacionService } from '../../core/services/cotizacion.service';
import { ToastService } from '../../core/services/toast.service';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './layout.html',
})
export class Layout implements OnDestroy {
  protected auth = inject(AuthService);
  protected carrito = inject(CarritoService);
  protected cotizaciones = inject(CotizacionService);
  protected toast = inject(ToastService);
  private router = inject(Router);

  protected anio = new Date().getFullYear();
  private timer = setInterval(() => {
    if (this.auth.esAdmin()) this.cotizaciones.refrescarNuevas();
  }, 60000);

  constructor() {
    // Al entrar como admin se consulta de inmediato; después, cada minuto
    effect(() => {
      if (this.auth.esAdmin()) this.cotizaciones.refrescarNuevas();
    });
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }

  irInicio() {
    this.router.navigate(['/']);
  }

  irCarrito() {
    if (this.auth.haySesion()) {
      this.router.navigate(['/carrito']);
    } else {
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/carrito' } });
    }
  }

  irLogin() {
    this.router.navigate(['/login']);
  }
}