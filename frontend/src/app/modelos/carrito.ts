import { TARIFA_DOMICILIO } from '../config';
import { Producto } from './producto';
import { Resultado } from './resultado';

export type Entrega = 'domicilio' | 'recoger';

export class LineaCarrito {
  constructor(
    readonly producto: Producto,
    readonly cantidad: number,
  ) {}

  get subtotal(): number {
    return this.producto.precio * this.cantidad;
  }
}

export interface Totales {
  subtotal: number;
  domicilio: number;
  total: number;
}

/** Carrito del cliente: misma regla de stock que el backend. */
export class Carrito {
  private readonly lineasPorId = new Map<string, LineaCarrito>();

  get lineas(): LineaCarrito[] {
    return [...this.lineasPorId.values()];
  }

  get unidades(): number {
    return this.lineas.reduce((suma, l) => suma + l.cantidad, 0);
  }

  vacio(): boolean {
    return this.lineasPorId.size === 0;
  }

  cantidadDe(productoId: string): number {
    return this.lineasPorId.get(productoId)?.cantidad ?? 0;
  }

  agregar(producto: Producto, cantidad = 1): Resultado {
    if (cantidad <= 0) return Resultado.fallo('cantidad_invalida');
    return this.cambiarCantidad(producto, this.cantidadDe(producto.id) + cantidad);
  }

  cambiarCantidad(producto: Producto, cantidad: number): Resultado {
    if (cantidad < 0) return Resultado.fallo('cantidad_invalida');
    if (cantidad === 0) {
      this.lineasPorId.delete(producto.id);
      return Resultado.exito();
    }
    if (!producto.disponible()) return Resultado.fallo('producto_no_disponible');
    if (cantidad > producto.stock) return Resultado.fallo('stock_insuficiente');
    this.lineasPorId.set(producto.id, new LineaCarrito(producto, cantidad));
    return Resultado.exito();
  }

  totales(entrega: Entrega): Totales {
    const subtotal = this.lineas.reduce((suma, l) => suma + l.subtotal, 0);
    const domicilio = entrega === 'domicilio' && !this.vacio() ? TARIFA_DOMICILIO : 0;
    return { subtotal, domicilio, total: subtotal + domicilio };
  }

  aItems(): { producto_id: string; cantidad: number }[] {
    return this.lineas.map((l) => ({ producto_id: l.producto.id, cantidad: l.cantidad }));
  }
}
