import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Cotizacion, Estado, NuevaCotizacion } from '../../models/cotizacion';


@Injectable({ providedIn: 'root' })
export class CotizacionService {
  private http = inject(HttpClient);
  private api = `${environment.apiUrl}/cotizaciones`;

  enviar(datos: NuevaCotizacion) {
    return this.http.post<{ mensaje: string; id: number }>(this.api, datos);
  }
  mias() {
    return this.http.get<Cotizacion[]>(`${this.api}/mias`);
  }
  todas() {
    return this.http.get<Cotizacion[]>(`${this.api}/admin`);
  }
  cambiarEstado(id: number, estado: Estado) {
    return this.http.patch(`${this.api}/${id}/estado`, { estado });
  }
  readonly nuevas = signal(0);

  refrescarNuevas() {
    this.http.get<{ total: number }>(`${this.api}/admin/nuevas`).subscribe({
      next: (r) => this.nuevas.set(r.total),
      error: () => {},
    });
  }
}