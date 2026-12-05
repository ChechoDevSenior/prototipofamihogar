import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { cop } from '../../modelos/formato';
import { Pedido, puedeReenviar } from '../../modelos/pedido';
import { ApiService } from '../../servicios/api.service';
import { AvisosService } from '../../servicios/avisos.service';
import { mensajeHttp } from '../../servicios/errores';

@Component({
  selector: 'app-pedidos',
  imports: [DatePipe],
  templateUrl: './pedidos.html',
})
export class PedidosPagina implements OnInit {
  private readonly api = inject(ApiService);
  private readonly avisos = inject(AvisosService);

  protected readonly cop = cop;
  protected readonly puedeReenviar = puedeReenviar;
  protected readonly pedidos = signal<Pedido[]>([]);

  ngOnInit(): void {
    this.cargar();
  }

  protected reenviar(pedido: Pedido, evento: Event): void {
    const archivo = (evento.target as HTMLInputElement).files?.[0]?.name;
    if (!archivo) return;
    this.api.reenviarComprobante(pedido.id, archivo).subscribe({
      next: () => {
        this.avisos.exito('Comprobante enviado, lo validaremos pronto');
        this.cargar();
      },
      error: (e) => this.avisos.error(mensajeHttp(e)),
    });
  }

  private cargar(): void {
    this.api.misPedidos().subscribe({
      next: (lista) => this.pedidos.set(lista),
      error: (e) => this.avisos.error(mensajeHttp(e)),
    });
  }
}
