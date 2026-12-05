import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { cop } from '../../modelos/formato';
import { ACCIONES_POR_ESTADO, Pedido } from '../../modelos/pedido';
import { Pqrs } from '../../modelos/pqrs';
import { Producto } from '../../modelos/producto';
import { ApiService } from '../../servicios/api.service';
import { AvisosService } from '../../servicios/avisos.service';
import { mensajeHttp } from '../../servicios/errores';

type Pestana = 'pedidos' | 'inventario' | 'pqrs';

@Component({
  selector: 'app-admin',
  imports: [FormsModule, DatePipe],
  templateUrl: './admin.html',
})
export class AdminPagina implements OnInit {
  private readonly api = inject(ApiService);
  private readonly avisos = inject(AvisosService);

  protected readonly cop = cop;
  protected readonly acciones = ACCIONES_POR_ESTADO;
  protected readonly pestana = signal<Pestana>('pedidos');
  protected readonly pedidos = signal<Pedido[]>([]);
  protected readonly productos = signal<Producto[]>([]);
  protected readonly pqrs = signal<Pqrs[]>([]);
  protected stockNuevo: Record<string, number> = {};
  protected respuestas: Record<string, string> = {};

  ngOnInit(): void {
    this.cargar();
  }

  protected ejecutar(pedido: Pedido, accion: string): void {
    this.api.accionPedido(pedido.id, accion).subscribe(this.alTerminar('Pedido actualizado'));
  }

  protected guardarStock(producto: Producto): void {
    const stock = this.stockNuevo[producto.id];
    this.api.ajustarStock(producto.id, stock).subscribe(this.alTerminar('Stock actualizado'));
  }

  protected responder(pqrs: Pqrs): void {
    const texto = this.respuestas[pqrs.id] ?? '';
    this.api.responderPqrs(pqrs.id, texto).subscribe(this.alTerminar('Respuesta enviada'));
  }

  private alTerminar(texto: string) {
    return {
      next: () => {
        this.avisos.exito(texto);
        this.cargar();
      },
      error: (e: unknown) => this.avisos.error(mensajeHttp(e)),
    };
  }

  private cargar(): void {
    this.api.pedidosAdmin().subscribe((lista) => this.pedidos.set(lista));
    this.api.pqrsAdmin().subscribe((lista) => this.pqrs.set(lista));
    this.api.productos('', '', 'precio').subscribe((lista) => {
      this.productos.set(lista);
      lista.forEach((p) => (this.stockNuevo[p.id] = p.stock));
    });
  }
}
