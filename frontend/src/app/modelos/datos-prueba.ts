import { Producto, ProductoApi } from './producto';

/** Producto de ejemplo para las pruebas unitarias. */

export function productoDePrueba(cambios: Partial<ProductoApi> = {}): Producto {
  return Producto.desdeApi({
    id: 'p1', nombre: 'Detergente', marca: 'Fab', categoria: 'Ropa',
    precio: 10000, tamano: 1000, unidad: 'ml', stock: 10, valoracion: 4.5,
    etiquetas: [], emoji: '🧴', precio_por_unidad: { valor: 10000, etiqueta: 'litro' },
    ...cambios,
  });
}
