export type Estado = 'nueva' | 'cotizada' | 'cerrada';

export const ESTADOS: Record<Estado, string> = {
  nueva: 'Nueva',
  cotizada: 'Cotizada',
  cerrada: 'Cerrada',
};

export interface ItemCotizacion {
  producto_id: number | null;
  nombre: string;
  cantidad: number;
}

export interface Cotizacion {
  id: number;
  telefono: string | null;
  nota: string | null;
  estado: Estado;
  creado_en: string;
  cliente?: string;
  email?: string;
  items: ItemCotizacion[];
}

export interface NuevaCotizacion {
  items: { producto_id: number; cantidad: number }[];
  telefono: string;
  nota: string;
}