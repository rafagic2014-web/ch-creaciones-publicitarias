import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../environments/environment';

@Pipe({ name: 'imagenUrl' })
export class ImagenUrlPipe implements PipeTransform {
  transform(imagen?: string | null): string {
    if (!imagen) return '/ch-logo.jpeg';
    if (/^https?:\/\//.test(imagen)) return imagen;

    const limpia = imagen.replace(/^\/+/, '');
    if (limpia.startsWith('uploads/')) return `${environment.serverUrl}/${limpia}`;
    return `/img/${limpia.replace(/^img\//, '')}`;
  }
}