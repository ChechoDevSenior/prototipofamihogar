import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Entrega } from '../../modelos/carrito';
import { cop } from '../../modelos/formato';
import { mensajeDeError } from '../../modelos/mensajes';
import { Producto } from '../../modelos/producto';
import { ApiService } from '../../servicios/api.service';
import { AvisosService } from '../../servicios/avisos.service';
import { CarritoService } from '../../servicios/carrito.service';
import { mensajeHttp } from '../../servicios/errores';
import { SesionService } from '../../servicios/sesion.service';
import { descargarCotizacion } from './cotizacion-pdf';

type Pago = 'nequi' | 'corresponsal' | 'efectivo';

@Component({
  selector: 'app-carrito',
  imports: [FormsModule, RouterLink],
  templateUrl: './carrito.html',
})
export class CarritoPagina {
  private readonly api = inject(ApiService);
  private readonly avisos = inject(AvisosService);
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  protected readonly servicio = inject(CarritoService);

  protected readonly cop = cop;
  protected readonly entrega = signal<Entrega>('domicilio');
  protected readonly pago = signal<Pago>('nequi');
  protected direccion = '';
  protected comprobante = '';
  protected readonly totales = computed(() => this.servicio.carrito().totales(this.entrega()));
  protected readonly pagos: [Pago, string][] = [
    ['nequi', 'Nequi'],
    ['corresponsal', 'Corresponsal bancario'],
    ['efectivo', 'Efectivo contra entrega'],
  ];

  protected cambiar(producto: Producto, cantidad: number): void {
    const resultado = this.servicio.cambiarCantidad(producto, cantidad);
    if (!resultado.ok) this.avisos.error(mensajeDeError(resultado.error));
  }

  protected elegirArchivo(evento: Event): void {
    this.comprobante = (evento.target as HTMLInputElement).files?.[0]?.name ?? '';
  }

  protected cotizar(): void {
    const carrito = this.servicio.carrito();
    this.api.cotizar(carrito.aItems()).subscribe({
      next: async (cotizacion) => {
        await descargarCotizacion(cotizacion, carrito);
        this.avisos.exito('Cotización descargada');
      },
      error: (e) => this.avisos.error(mensajeHttp(e)),
    });
  }

  protected confirmar(): void {
    if (!this.sesion.sesion()) {
      this.router.navigate(['/ingreso'], { queryParams: { volver: '/carrito' } });
      return;
    }
    this.api.crearPedido(this.datosPedido()).subscribe({
      next: (pedido) => {
        this.servicio.vaciar();
        this.avisos.exito(`Pedido ${pedido.id} registrado`);
        this.router.navigate(['/pedidos']);
      },
      error: (e) => this.avisos.error(mensajeHttp(e)),
    });
  }

  private datosPedido(): object {
    return {
      items: this.servicio.carrito().aItems(),
      entrega: this.entrega(),
      direccion: this.entrega() === 'domicilio' ? this.direccion : null,
      pago: this.pago(),
      comprobante: this.pago() === 'efectivo' ? null : this.comprobante || null,
    };
  }
}
