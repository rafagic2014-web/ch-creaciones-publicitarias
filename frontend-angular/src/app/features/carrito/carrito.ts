import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';
import { CarritoService } from '../../core/services/carrito.service';
import { CotizacionService } from '../../core/services/cotizacion.service';
import { ItemCarrito } from '../../models/producto';
import { Icon } from '../../shared/icon/icon';
import { ImagenUrlPipe } from '../../shared/imagen-url.pipe';

@Component({
  selector: 'app-carrito',
  imports: [FormsModule, RouterLink, Icon, ImagenUrlPipe],
  templateUrl: './carrito.html',
})
export class Carrito {
  protected lista = inject(CarritoService);
  private api = inject(CotizacionService);
  private auth = inject(AuthService);

  protected telefono = signal('');
  protected nota = signal('');
  protected enviando = signal(false);
  protected error = signal('');
  protected linkWhatsapp = signal<string | null>(null);
  protected idEnviado = signal<number | null>(null);

  protected cambiar(item: ItemCarrito, ev: Event) {
    const input = ev.target as HTMLInputElement;
    const n = Math.floor(Number(input.value));
    if (n >= 1) this.lista.actualizarCantidad(item.id, n);
    else input.value = String(item.cantidad); // valor inválido: se restaura
  }

  protected enviar() {
    const items = this.lista.items();
    if (items.length === 0) return;

    const tel = this.telefono().trim();
    if (tel && !/^[0-9+\s-]{7,20}$/.test(tel)) {
      this.error.set('Escribe un teléfono válido o déjalo vacío.');
      return;
    }

    this.enviando.set(true);
    this.error.set('');

    this.api
      .enviar({
        items: items.map((i) => ({ producto_id: i.id, cantidad: i.cantidad })),
        telefono: tel,
        nota: this.nota().trim(),
      })
      .subscribe({
        next: (res) => {
          this.linkWhatsapp.set(this.armarLink(res.id, items, tel));
          this.idEnviado.set(res.id);
          this.lista.vaciar();
          this.enviando.set(false);
        },
        error: (e: HttpErrorResponse) => {
          this.enviando.set(false);
          this.error.set(
            e.status === 0
              ? 'No hay conexión con el servidor. Intenta de nuevo.'
              : e.error?.mensaje || 'No se pudo enviar la solicitud.'
          );
        },
      });
  }

  private armarLink(id: number, items: ItemCarrito[], tel: string): string {
    const lineas = items.map((i) => `• ${i.cantidad} x ${i.nombre}`).join('\n');
    const nombre = this.auth.user()?.nombre ?? '';
    let msg = `Hola, soy ${nombre}. Quiero cotizar (solicitud #${id}):\n${lineas}`;
    if (this.nota().trim()) msg += `\n\nDetalles: ${this.nota().trim()}`;
    if (tel) msg += `\n\nMi teléfono: ${tel}`;
    return `https://wa.me/${environment.whatsapp}?text=${encodeURIComponent(msg)}`;
  }
}