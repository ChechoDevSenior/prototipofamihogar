import { Carrito } from './carrito';
import { productoDePrueba } from './datos-prueba';

describe('Carrito', () => {
  it('acumula la cantidad del mismo producto', () => {
    const carrito = new Carrito();
    const producto = productoDePrueba({ stock: 3 });

    carrito.agregar(producto);
    carrito.agregar(producto);

    expect(carrito.cantidadDe('p1')).toBe(2);
    expect(carrito.unidades).toBe(2);
  });

  it('no deja agregar un producto agotado', () => {
    const resultado = new Carrito().agregar(productoDePrueba({ stock: 0 }));

    expect(resultado.error).toBe('producto_no_disponible');
  });

  it('no deja pasar del stock y conserva la cantidad', () => {
    const carrito = new Carrito();
    const producto = productoDePrueba({ stock: 2 });
    carrito.agregar(producto, 2);

    const resultado = carrito.agregar(producto);

    expect(resultado.error).toBe('stock_insuficiente');
    expect(carrito.cantidadDe('p1')).toBe(2);
  });

  it('cantidad cero quita el producto', () => {
    const carrito = new Carrito();
    const producto = productoDePrueba();
    carrito.agregar(producto);

    carrito.cambiarCantidad(producto, 0);

    expect(carrito.vacio()).toBe(true);
  });

  it('cobra $5.000 de domicilio solo si hay productos y es a domicilio', () => {
    const carrito = new Carrito();
    expect(carrito.totales('domicilio').total).toBe(0);

    carrito.agregar(productoDePrueba(), 2);

    expect(carrito.totales('domicilio').total).toBe(25000);
    expect(carrito.totales('recoger').total).toBe(20000);
  });

  it('convierte las líneas al formato que pide la API', () => {
    const carrito = new Carrito();
    carrito.agregar(productoDePrueba(), 2);

    expect(carrito.aItems()).toEqual([{ producto_id: 'p1', cantidad: 2 }]);
  });
});
