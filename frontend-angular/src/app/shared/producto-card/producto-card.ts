import { Component, EventEmitter, Input, Output } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Producto } from '../../models/producto';
import { Icon } from '../icon/icon';

@Component({
  selector: 'app-producto-card',
  imports: [Icon],
  templateUrl: './producto-card.html',
})
export class ProductoCard {
  @Input({ required: true }) producto!: Producto;
  @Input() puedeComprar = false;
  @Output() agregar = new EventEmitter<Producto>();
  @Output() ver = new EventEmitter<Producto>();
  
  get linkWhatsapp(): string {
    const msg = `Hola, quiero cotizar: ${this.producto.nombre}`;
    return `https://wa.me/${environment.whatsapp}?text=${encodeURIComponent(msg)}`;
  }
}