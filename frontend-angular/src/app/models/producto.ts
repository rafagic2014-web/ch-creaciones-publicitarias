export interface Producto {
  id: number;
  nombre: string;
  descripcion: string;
  precio?: number;
  stock: number;
  imagen: string;
  categoria_id?: number | null;
  estado_activo?: number;
}

export interface ItemCarrito extends Producto {
  cantidad: number;
}