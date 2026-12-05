export interface ProductoApi {
  id: string;
  nombre: string;
  marca: string;
  categoria: string;
  precio: number;
  tamano: number;
  unidad: 'ml' | 'g' | 'und';
  stock: number;
  valoracion: number;
  etiquetas: string[];
  emoji: string;
  precio_por_unidad: { valor: number; etiqueta: string };
}

/** Producto del catálogo tal como lo devuelve la API. */
export class Producto {
  constructor(
    readonly id: string,
    readonly nombre: string,
    readonly marca: string,
    readonly categoria: string,
    readonly precio: number,
    readonly tamano: number,
    readonly unidad: string,
    readonly stock: number,
    readonly valoracion: number,
    readonly etiquetas: string[],
    readonly emoji: string,
    readonly precioPorUnidad: number,
    readonly etiquetaUnidad: string,
  ) {}

  static desdeApi(p: ProductoApi): Producto {
    return new Producto(
      p.id, p.nombre, p.marca, p.categoria, p.precio, p.tamano, p.unidad,
      p.stock, p.valoracion, p.etiquetas, p.emoji,
      p.precio_por_unidad.valor, p.precio_por_unidad.etiqueta,
    );
  }

  disponible(): boolean {
    return this.stock > 0;
  }

  ultimasUnidades(): boolean {
    return this.disponible() && this.stock <= 5;
  }

  get descripcion(): string {
    return `${this.nombre} ${this.marca}`;
  }
}
