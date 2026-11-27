import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Producto } from '../../models/producto';
import { Categoria } from '../../models/categoria';

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private http = inject(HttpClient);
  private api = environment.apiUrl;

  productos() {
    return this.http.get<Producto[]>(`${this.api}/productos`);
  }

  productosPorCategoria(id: number) {
    return this.http.get<Producto[]>(`${this.api}/productos/categoria/${id}`);
  }

  categorias() {
    return this.http.get<Categoria[]>(`${this.api}/categorias`);
  }
}