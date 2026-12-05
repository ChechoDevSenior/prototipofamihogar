import { productoDePrueba } from './datos-prueba';

describe('Producto', () => {
  it('toma el precio por unidad que calcula la API', () => {
    const producto = productoDePrueba({ precio_por_unidad: { valor: 10750, etiqueta: 'litro' } });

    expect(producto.precioPorUnidad).toBe(10750);
    expect(producto.etiquetaUnidad).toBe('litro');
  });

  it('sin stock no está disponible', () => {
    expect(productoDePrueba({ stock: 0 }).disponible()).toBe(false);
  });

  it('avisa las últimas unidades solo entre 1 y 5', () => {
    expect(productoDePrueba({ stock: 3 }).ultimasUnidades()).toBe(true);
    expect(productoDePrueba({ stock: 6 }).ultimasUnidades()).toBe(false);
    expect(productoDePrueba({ stock: 0 }).ultimasUnidades()).toBe(false);
  });
});
