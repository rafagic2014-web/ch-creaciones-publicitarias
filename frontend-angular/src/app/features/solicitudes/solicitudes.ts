import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CotizacionService } from '../../core/services/cotizacion.service';
import { Cotizacion, ESTADOS } from '../../models/cotizacion';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-solicitudes',
  imports: [RouterLink, DatePipe, Icon],
  templateUrl: './solicitudes.html',
})
export class Solicitudes implements OnInit {
  private api = inject(CotizacionService);

  protected lista = signal<Cotizacion[]>([]);
  protected cargando = signal(true);
  protected error = signal('');
  protected estados = ESTADOS;

  ngOnInit() {
    this.api.mias().subscribe({
      next: (r) => {
        this.lista.set(r ?? []);
        this.cargando.set(false);
      },
      error: (e) => {
        this.error.set(e.error?.mensaje || 'No se pudieron cargar tus solicitudes.');
        this.cargando.set(false);
      },
    });
  }
}