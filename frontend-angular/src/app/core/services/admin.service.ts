import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Producto } from '../../models/producto';
import { Categoria } from '../../models/categoria';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private api = environment.apiUrl;

  productos() {
    return this.http.get<Producto[]>(`${this.api}/productos/admin`);
  }
  // FormData porque puede incluir la imagen; el navegador pone el Content-Type solo
  crear(datos: FormData) {
    return this.http.post(`${this.api}/productos`, datos);
  }
  actualizar(id: number, datos: FormData) {
    return this.http.put(`${this.api}/productos/${id}`, datos);
  }
  desactivar(id: number) {
    return this.http.delete(`${this.api}/productos/${id}`);
  }
  activar(id: number) {
    return this.http.put(`${this.api}/productos/activar/${id}`, {});
  }

  categorias() {
    return this.http.get<Categoria[]>(`${this.api}/categorias`);
  }
  crearCategoria(nombre: string) {
    return this.http.post(`${this.api}/categorias`, { nombre, estado_activo: 1 });
  }
  desactivarCategoria(id: number) {
    return this.http.delete(`${this.api}/categorias/${id}`);
  }
}