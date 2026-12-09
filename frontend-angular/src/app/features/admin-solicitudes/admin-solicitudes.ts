import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CotizacionService } from '../../core/services/cotizacion.service';
import { Cotizacion, ESTADOS, Estado } from '../../models/cotizacion';
import { Icon } from '../../shared/icon/icon';

type Filtro = 'todas' | Estado;

@Component({
  selector: 'app-admin-solicitudes',
  imports: [RouterLink, DatePipe, Icon],
  templateUrl: './admin-solicitudes.html',
})
export class AdminSolicitudes implements OnInit {
  private api = inject(CotizacionService);

  protected lista = signal<Cotizacion[]>([]);
  protected cargando = signal(true);
  protected error = signal('');
  protected filtro = signal<Filtro>('todas');

  protected estados = (Object.keys(ESTADOS) as Estado[]).map((valor) => ({ valor, texto: ESTADOS[valor] }));
  protected filtros = [{ valor: 'todas' as Filtro, texto: 'Todas' }, ...this.estados];

  protected visibles = computed(() =>
    this.filtro() === 'todas' ? this.lista() : this.lista().filter((c) => c.estado === this.filtro())
  );

  ngOnInit() {
    this.cargar();
  }

  protected cargar() {
    this.cargando.set(true);
    this.api.todas().subscribe({
      next: (r) => {
        this.lista.set(r ?? []);
        this.cargando.set(false);
        this.api.refrescarNuevas();
      },
      error: (e) => {
        this.error.set(e.error?.mensaje || 'No se pudieron cargar las solicitudes.');
        this.cargando.set(false);
      },
    });
  }

  protected contar(f: Filtro): number {
    return f === 'todas' ? this.lista().length : this.lista().filter((c) => c.estado === f).length;
  }

  protected cambiar(c: Cotizacion, estado: Estado) {
    this.api.cambiarEstado(c.id, estado).subscribe({
      next: () => { 
        this.lista.update((l) => l.map((x) => (x.id === c.id ? { ...x, estado } : x)));
        this.api.refrescarNuevas();
      },
      error: (e) => {
        this.error.set(e.error?.mensaje || 'No se pudo cambiar el estado.');
        this.cargar(); // restaura el valor real
      },
    });
  }

  // Ecuador: 593969312372
  protected waCliente(c: Cotizacion): string | null {
    const d = (c.telefono ?? '').replace(/\D/g, '');
    if (d.length < 7) return null;
    const num = d.startsWith('593') ? d : d.startsWith('0') ? '593' + d.slice(1) : d;
    const msg = `Hola ${c.cliente ?? ''}, te escribimos de CH Creaciones Publicitarias por tu solicitud #${c.id}.`;
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  }
}