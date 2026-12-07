import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { CarritoService } from '../../core/services/carrito.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { Categoria } from '../../models/categoria';
import { Producto } from '../../models/producto';
import { Icon } from '../../shared/icon/icon';
import { ProductoCard } from '../../shared/producto-card/producto-card';
import { environment } from '../../../environments/environment';
import { HostListener } from '@angular/core';
import { HeroCarrusel } from '../../shared/hero-carrusel/hero-carrusel';
import { SeccionTitulo } from '../../shared/seccion-titulo/seccion-titulo';
import { ImagenUrlPipe } from '../../shared/imagen-url.pipe';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-catalogo',
  imports: [FormsModule, Icon, ProductoCard, HeroCarrusel, SeccionTitulo, ImagenUrlPipe],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.scss',
})

export class Catalogo implements OnInit {
  private catalogo = inject(CatalogoService);
  private carrito = inject(CarritoService);
  private toast = inject(ToastService);
  protected auth = inject(AuthService);

  protected productos = signal<Producto[]>([]);
  protected categorias = signal<Categoria[]>([]);
  protected categoriaActiva = signal<number | null>(null);
  protected busqueda = signal('');
  protected cargando = signal(true);

  protected puedeComprar = computed(() => this.auth.haySesion() && !this.auth.esAdmin());
  protected linkWhatsapp = `https://wa.me/${environment.whatsapp}?text=${encodeURIComponent('Hola, quiero cotizar un producto')}`;
 
  // Solo productos principales; si una variante coincide con la búsqueda, aparece su principal
  protected visibles = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    const todos = this.productos();
    const principales = todos.filter((p) => !p.producto_padre_id);
    if (!q) return principales;

    const coincide = (p: Producto) =>
      p.nombre?.toLowerCase().includes(q) || p.descripcion?.toLowerCase().includes(q);

    return principales.filter(
      (p) => coincide(p) || todos.some((v) => v.producto_padre_id === p.id && coincide(v))
    );
  });

  ngOnInit() {
    this.cargarProductos();

    // Por separado a propósito: si /categorias falla, el catálogo igual se muestra
    this.catalogo.categorias().subscribe({
      next: (cats) => this.categorias.set(cats.filter((c) => c.estado_activo === 1)),
      error: () => this.categorias.set([]),
    });
  }

  protected mostrarTodos() {
    this.categoriaActiva.set(null);
    this.busqueda.set('');
    this.cargarProductos();
  }

  protected filtrar(id: number) {
    this.categoriaActiva.set(id);
    this.busqueda.set('');
    this.cargando.set(true);
    this.catalogo.productosPorCategoria(id).subscribe({
      next: (p) => this.terminar(p),
      error: () => this.terminar([]),
    });
  }

  protected agregar(p: Producto) {
    this.carrito.agregar(p);
    this.toast.mostrar(`"${p.nombre}" añadido a tu lista`);
  }

  protected grupo = signal<Producto[]>([]);
  protected indice = signal(0);
  protected seleccionado = computed(() => this.grupo()[this.indice()] ?? null);

  protected variantesDe(id: number): Producto[] {
    return this.productos().filter((v) => v.producto_padre_id === id);
  }

  protected pasos = [
    { n: 1, titulo: 'Elige tu producto', texto: 'Explora el catálogo y escoge lo que necesitas.' },
    { n: 2, titulo: 'Cuéntanos tu idea', texto: 'Escríbenos por WhatsApp con tu logo, cantidades y medidas.' },
    { n: 3, titulo: 'Recibe tu cotización', texto: 'Te enviamos el precio actualizado y confirmamos el diseño.' },
    { n: 4, titulo: 'Producimos y entregamos', texto: 'Imprimimos tu pedido y coordinamos la entrega.' },
  ];

  protected ver(p: Producto) {
    this.grupo.set([p, ...this.variantesDe(p.id)]);
    this.indice.set(0);
  }

  protected cerrar() {
    this.grupo.set([]);
    this.indice.set(0);
  }

  protected linkDe(p: Producto): string {
    return `https://wa.me/${environment.whatsapp}?text=${encodeURIComponent('Hola, quiero cotizar: ' + p.nombre)}`;
  }

  // Esc cierra la vista rápida desde cualquier parte de la página
  @HostListener('window:keydown.escape')
  protected alEscape() { this.cerrar(); }

  private cargarProductos() {
    this.cargando.set(true);
    this.catalogo.productos().subscribe({
      next: (p) => this.terminar(p),
      error: () => this.terminar([]),
    });
  }

  private terminar(lista: Producto[]) {
    this.productos.set(lista ?? []);
    this.cargando.set(false);
  }
}