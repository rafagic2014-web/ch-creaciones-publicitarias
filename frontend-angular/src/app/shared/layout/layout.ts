import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CarritoService } from '../../core/services/carrito.service';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './layout.html',
})
export class Layout {
  protected auth = inject(AuthService);
  protected carrito = inject(CarritoService);
  private router = inject(Router);

  protected anio = new Date().getFullYear();

  irInicio() {
    this.router.navigate(['/']);
  }

  irCarrito() {
    if (this.auth.haySesion()) {
      this.router.navigate(['/carrito']);
    } else {
      // Tras el login, el usuario vuelve al carrito
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/carrito' } });
    }
  }

  irLogin() {
    this.router.navigate(['/login']);
  }
}