import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../environments/environment';

@Pipe({ name: 'imagenUrl' })
export class ImagenUrlPipe implements PipeTransform {
  transform(imagen?: string | null): string {
    if (!imagen) return '/ch-logo.jpeg'; // sin foto: se muestra el logo
    if (/^https?:\/\//.test(imagen)) return imagen;
    if (imagen.startsWith('uploads/')) return `${environment.serverUrl}/${imagen}`;
    return `/img/${imagen.replace(/^\/?img\//, '')}`;
  }
}