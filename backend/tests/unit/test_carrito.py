from famihogar.dominio.carrito import Carrito
from tests.conftest import un_producto


def test_agregar_producto_con_stock_lo_suma_al_carrito():
    carrito = Carrito()
    producto = un_producto(stock=3)

    resultado = carrito.agregar(producto)

    assert resultado.ok is True
    assert carrito.cantidad_de("p1") == 1


def test_agregar_el_mismo_producto_acumula_la_cantidad():
    carrito = Carrito()
    producto = un_producto(stock=3)

    carrito.agregar(producto)
    carrito.agregar(producto)

    assert carrito.cantidad_de("p1") == 2
    assert len(carrito.lineas) == 1


def test_agregar_producto_sin_stock_falla_como_no_disponible():
    carrito = Carrito()

    resultado = carrito.agregar(un_producto(stock=0))

    assert resultado.ok is False
    assert resultado.error == "producto_no_disponible"
    assert carrito.vacio() is True


def test_agregar_mas_de_lo_que_hay_en_stock_falla():
    carrito = Carrito()
    producto = un_producto(stock=3)
    carrito.agregar(producto, 3)

    resultado = carrito.agregar(producto)

    assert resultado.ok is False
    assert resultado.error == "stock_insuficiente"
    assert carrito.cantidad_de("p1") == 3


def test_agregar_cantidad_cero_o_negativa_falla():
    carrito = Carrito()

    resultado = carrito.agregar(un_producto(), 0)

    assert resultado.ok is False
    assert resultado.error == "cantidad_invalida"


def test_cambiar_cantidad_actualiza_la_linea():
    carrito = Carrito()
    producto = un_producto(stock=5)
    carrito.agregar(producto)

    resultado = carrito.cambiar_cantidad(producto, 4)

    assert resultado.ok is True
    assert carrito.cantidad_de("p1") == 4


def test_cambiar_cantidad_a_cero_quita_el_producto():
    carrito = Carrito()
    producto = un_producto()
    carrito.agregar(producto)

    carrito.cambiar_cantidad(producto, 0)

    assert carrito.vacio() is True


def test_subtotal_de_linea_es_precio_por_cantidad():
    carrito = Carrito()
    carrito.agregar(un_producto(precio=10000, stock=5), 2)

    assert carrito.lineas[0].subtotal == 20000
