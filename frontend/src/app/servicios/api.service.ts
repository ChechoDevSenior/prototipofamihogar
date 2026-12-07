import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_URL } from '../config';
import { Pedido } from '../modelos/pedido';
import { Pqrs } from '../modelos/pqrs';
import { Producto, ProductoApi } from '../modelos/producto';
import { Sesion } from './sesion.service';

export interface Item {
  producto_id: string;
  cantidad: number;
}

export interface Cotizacion {
  id: string;
  fecha: string;
  vence: string;
  totales: { subtotal: number; domicilio: number; total: number };
}

/** Único punto de contacto con el backend Flask. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  productos(q = '', categoria = '', orden = 'unidad'): Observable<Producto[]> {
    let params = new HttpParams().set('orden', orden);
    if (q) params = params.set('q', q);
    if (categoria) params = params.set('categoria', categoria);
    return this.http
      .get<ProductoApi[]>(`${API_URL}/productos`, { params })
      .pipe(map((lista) => lista.map(Producto.desdeApi)));
  }

  registrar(datos: object): Observable<unknown> {
    return this.http.post(`${API_URL}/auth/registro`, datos);
  }

  ingresar(correo: string, contrasena: string): Observable<Sesion> {
    return this.http.post<Sesion>(`${API_URL}/auth/login`, { correo, contrasena });
  }

  cotizar(items: Item[], entrega: 'domicilio' | 'recoger'): Observable<Cotizacion> {
  return this.http.post<Cotizacion>(`${API_URL}/cotizaciones`, { items, entrega });
}

  crearPedido(datos: object): Observable<Pedido> {
    return this.http.post<Pedido>(`${API_URL}/pedidos`, datos);
  }

  misPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${API_URL}/pedidos/mios`);
  }

  reenviarComprobante(id: string, comprobante: string): Observable<Pedido> {
    return this.http.post<Pedido>(`${API_URL}/pedidos/${id}/comprobante`, { comprobante });
  }

  radicarPqrs(datos: object): Observable<Pqrs> {
    return this.http.post<Pqrs>(`${API_URL}/pqrs`, datos);
  }

  misPqrs(): Observable<Pqrs[]> {
  return this.http.get<Pqrs[]>(`${API_URL}/pqrs/mias`);
  }

  pedidosAdmin(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${API_URL}/admin/pedidos`);
  }

  accionPedido(id: string, accion: string): Observable<Pedido> {
    return this.http.post<Pedido>(`${API_URL}/admin/pedidos/${id}/${accion}`, {});
  }

  ajustarStock(id: string, stock: number): Observable<ProductoApi> {
    return this.http.patch<ProductoApi>(`${API_URL}/admin/productos/${id}/stock`, { stock });
  }

  pqrsAdmin(): Observable<Pqrs[]> {
    return this.http.get<Pqrs[]>(`${API_URL}/admin/pqrs`);
  }

  responderPqrs(id: string, respuesta: string): Observable<Pqrs> {
    return this.http.post<Pqrs>(`${API_URL}/admin/pqrs/${id}/responder`, { respuesta });
  }
}
