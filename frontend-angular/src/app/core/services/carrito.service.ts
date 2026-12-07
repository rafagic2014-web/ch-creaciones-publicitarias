import { Injectable, computed, effect, signal } from '@angular/core';
import { ItemCarrito, Producto } from '../../models/producto';

const CLAVE = 'carrito';
const MAX = 9999;

@Injectable({ providedIn: 'root' })
export class CarritoService {
  readonly items = signal<ItemCarrito[]>(this.leer());
  readonly articulos = computed(() => this.items().reduce((a, i) => a + i.cantidad, 0));

  constructor() {
    effect(() => localStorage.setItem(CLAVE, JSON.stringify(this.items())));
  }

  agregar(p: Producto) {
    this.items.update((prev) => {
      const existe = prev.find((i) => i.id === p.id);
      if (!existe) return [...prev, { ...p, cantidad: 1 }];
      return prev.map((i) => (i.id === p.id ? { ...i, cantidad: Math.min(i.cantidad + 1, MAX) } : i));
    });
  }

  actualizarCantidad(id: number, cantidad: number) {
    this.items.update((prev) =>
      prev.flatMap((i) => {
        if (i.id !== id) return [i];
        const nueva = Math.min(Math.max(cantidad, 0), MAX);
        return nueva === 0 ? [] : [{ ...i, cantidad: nueva }];
      })
    );
  }

  eliminar(id: number) {
    this.items.update((prev) => prev.filter((i) => i.id !== id));
  }

  vaciar() {
    this.items.set([]);
  }

  private leer(): ItemCarrito[] {
    try {
      return JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    } catch {
      return [];
    }
  }
}