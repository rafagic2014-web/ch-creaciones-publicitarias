import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, OnDestroy, OnInit, computed, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';
import { AuthService } from '../../core/services/auth.service';
import { Categoria } from '../../models/categoria';
import { Producto } from '../../models/producto';
import { Icon } from '../../shared/icon/icon';
import { ImagenUrlPipe } from '../../shared/imagen-url.pipe';

type Estado = 'todos' | 'activos' | 'inactivos';

@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule, Icon, ImagenUrlPipe],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class Admin implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private api = inject(AdminService);
  protected auth = inject(AuthService);

  protected tab = signal<'productos' | 'categorias'>('productos');
  protected productos = signal<Producto[]>([]);
  protected categorias = signal<Categoria[]>([]);
  protected cargando = signal(true);
  protected enviando = signal(false);
  protected error = signal('');
  protected aviso = signal('');

  protected editando = signal<Producto | null>(null);
  protected filtroEstado = signal<Estado>('todos');
  protected busqueda = signal('');
  protected preview = signal<string | null>(null);

  private archivo: File | null = null;
  private inputArchivo = viewChild<ElementRef<HTMLInputElement>>('archivoInput');
  private timerAviso?: ReturnType<typeof setTimeout>;

  protected form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    categoria_id: [''],
    descripcion: [''],
    precio: [''], // interno y opcional: nunca se muestra al público
    stock: [''],
    producto_padre_id: [''],        // <-- NUEVO
  });

  protected formCategoria = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
  });

  // Solo los principales pueden tener variantes; se excluye el que se edita
  protected principales = computed(() =>
    this.productos().filter((p) => !p.producto_padre_id && p.id !== this.editando()?.id)
  );

  protected nombreProducto(id?: number | null): string {
    return this.productos().find((p) => p.id === id)?.nombre ?? '';
  }

  protected inactivos = computed(() => this.productos().filter((p) => p.estado_activo === 0).length);

  protected visibles = computed(() => {
    const q = this.busqueda().trim().toLowerCase();
    const estado = this.filtroEstado();

    return this.productos().filter((p) => {
      if (estado === 'activos' && p.estado_activo !== 1) return false;
      if (estado === 'inactivos' && p.estado_activo !== 0) return false;
      if (!q) return true;
      return p.nombre?.toLowerCase().includes(q) || p.descripcion?.toLowerCase().includes(q);
    });
  });

  ngOnInit() {
    this.cargar();
  }

  // Libera la URL temporal de la vista previa y el temporizador del aviso
  ngOnDestroy() {
    this.soltarPreview();
    clearTimeout(this.timerAviso);
  }

  // ---------- Carga ----------
  protected cargar() {
    this.cargando.set(true);

    this.api.productos().subscribe({
      next: (p) => {
        this.productos.set(p ?? []);
        this.cargando.set(false);
      },
      error: (e) => {
        this.fallo(e, 'No se pudieron cargar los productos.');
        this.cargando.set(false);
      },
    });

    this.api.categorias().subscribe({
      next: (c) => this.categorias.set(c ?? []),
      error: (e) => this.fallo(e, 'No se pudieron cargar las categorías.'),
    });
  }

  protected nombreCategoria(id?: number | null): string {
    return this.categorias().find((c) => c.id === id)?.nombre ?? '';
  }

  // ---------- Imagen ----------
  protected onArchivo(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const f = input.files?.[0];
    this.soltarPreview();
    this.archivo = null;
    if (!f) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
      this.error.set('Solo se permiten imágenes JPG, PNG o WebP.');
      input.value = '';
      return;
    }
    if (f.size > 3 * 1024 * 1024) {
      this.error.set('La imagen no puede superar los 3 MB.');
      input.value = '';
      return;
    }

    this.error.set('');
    this.archivo = f;
    this.preview.set(URL.createObjectURL(f));
  }

  private soltarPreview() {
    const url = this.preview();
    if (url) URL.revokeObjectURL(url);
    this.preview.set(null);
  }

  // ---------- Productos ----------
  protected guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const datos = new FormData();
    datos.append('nombre', v.nombre.trim());
    datos.append('descripcion', v.descripcion);
    datos.append('categoria_id', v.categoria_id);
    datos.append('precio', v.precio);
    datos.append('stock', v.stock);
    datos.append('producto_padre_id', v.producto_padre_id);   // <-- NUEVO
    if (this.archivo) datos.append('imagen', this.archivo);

    const editando = this.editando();
    const peticion = editando ? this.api.actualizar(editando.id, datos) : this.api.crear(datos);

    this.enviando.set(true);
    this.error.set('');

    peticion.subscribe({
      next: () => {
        this.avisar(editando ? 'Producto actualizado.' : 'Producto creado.');
        this.limpiar();
        this.enviando.set(false);
        this.cargar();
      },
      error: (e) => {
        this.enviando.set(false);
        this.fallo(e, 'No se pudo guardar el producto.');
      },
    });
  }

  protected editar(p: Producto) {
    this.editando.set(p);
    this.soltarPreview();
    this.archivo = null;
    this.form.patchValue({
      nombre: p.nombre ?? '',
      categoria_id: p.categoria_id ? String(p.categoria_id) : '',
      descripcion: p.descripcion ?? '',
      precio: p.precio != null ? String(p.precio) : '',
      stock: p.stock != null ? String(p.stock) : '',
      producto_padre_id: p.producto_padre_id ? String(p.producto_padre_id) : '',   // <-- NUEVO
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected limpiar() {
    this.editando.set(null);
    this.soltarPreview();
    this.archivo = null;
    const input = this.inputArchivo();
    if (input) input.nativeElement.value = '';
    this.form.reset({ nombre: '', categoria_id: '', descripcion: '', precio: '', stock: '', producto_padre_id: ''});
  }

  protected desactivar(p: Producto) {
    if (!window.confirm(`¿Desactivar "${p.nombre}"? Dejará de verse en el catálogo, pero podrás reactivarlo.`)) return;

    this.api.desactivar(p.id).subscribe({
      next: () => {
        if (this.editando()?.id === p.id) this.limpiar();
        this.avisar('Producto desactivado.');
        this.cargar();
      },
      error: (e) => this.fallo(e, 'No se pudo desactivar el producto.'),
    });
  }

  protected reactivar(p: Producto) {
    this.api.activar(p.id).subscribe({
      next: () => {
        this.avisar(`"${p.nombre}" volvió al catálogo.`);
        this.cargar();
      },
      error: (e) => this.fallo(e, 'No se pudo reactivar el producto.'),
    });
  }

  // ---------- Categorías ----------
  protected crearCategoria() {
    if (this.formCategoria.invalid) {
      this.formCategoria.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.api.crearCategoria(this.formCategoria.getRawValue().nombre.trim()).subscribe({
      next: () => {
        this.formCategoria.reset({ nombre: '' });
        this.enviando.set(false);
        this.avisar('Categoría creada.');
        this.cargar();
      },
      error: (e) => {
        this.enviando.set(false);
        this.fallo(e, 'No se pudo crear la categoría.');
      },
    });
  }

  protected desactivarCategoria(c: Categoria) {
    if (!window.confirm(`¿Desactivar la categoría "${c.nombre}"? Los productos no se borran.`)) return;

    this.api.desactivarCategoria(c.id).subscribe({
      next: () => {
        this.avisar('Categoría desactivada.');
        this.cargar();
      },
      error: (e) => this.fallo(e, 'No se pudo desactivar la categoría.'),
    });
  }

  // ---------- Mensajes ----------
  private avisar(texto: string) {
    this.aviso.set(texto);
    this.error.set('');
    clearTimeout(this.timerAviso);
    this.timerAviso = setTimeout(() => this.aviso.set(''), 3000);
  }

  private fallo(err: HttpErrorResponse, porDefecto: string) {
    this.error.set(
      err.status === 0
        ? 'No hay conexión con el servidor. ¿Está el backend arrancado?'
        : err.error?.mensaje || porDefecto
    );
  }
}