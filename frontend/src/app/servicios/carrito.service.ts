import { Injectable, signal } from '@angular/core';
import { Carrito } from '../modelos/carrito';
import { Producto } from '../modelos/producto';
import { Resultado } from '../modelos/resultado';

const CLAVE = 'famihogar-carrito';

interface LineaGuardada {
  producto: Producto;
  cantidad: number;
}

/** Guarda el carrito en el navegador y avisa a las pantallas cuando cambia. */
@Injectable({ providedIn: 'root' })
export class CarritoService {
  private readonly estado = signal(this.leer());
  readonly carrito = this.estado.asReadonly();

  agregar(producto: Producto, cantidad = 1): Resultado {
    return this.modificar((c) => c.agregar(producto, cantidad));
  }

  cambiarCantidad(producto: Producto, cantidad: number): Resultado {
    return this.modificar((c) => c.cambiarCantidad(producto, cantidad));
  }

  vaciar(): void {
    this.guardar(new Carrito());
  }

  private modificar(cambio: (c: Carrito) => Resultado): Resultado {
    const copia = this.copiar(this.estado());
    const resultado = cambio(copia);
    if (resultado.ok) this.guardar(copia);
    return resultado;
  }

  private guardar(carrito: Carrito): void {
    const lineas = carrito.lineas.map((l) => ({ producto: l.producto, cantidad: l.cantidad }));
    localStorage.setItem(CLAVE, JSON.stringify(lineas));
    this.estado.set(carrito);
  }

  private copiar(origen: Carrito): Carrito {
    const copia = new Carrito();
    origen.lineas.forEach((l) => copia.agregar(l.producto, l.cantidad));
    return copia;
  }

  private leer(): Carrito {
    const carrito = new Carrito();
    const guardadas: LineaGuardada[] = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    guardadas.forEach((l) => carrito.agregar(Object.assign(Object.create(Producto.prototype), l.producto), l.cantidad));
    return carrito;
  }
}
