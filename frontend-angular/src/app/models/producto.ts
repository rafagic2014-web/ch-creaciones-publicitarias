export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio?: number;
  stock: number;
  imagen: string;
  categoria_id?: number | null;
  estado_activo?: number;
  producto_padre_id?: number | null;
}

export interface ItemCarrito extends Producto {
  cantidad: number;
}