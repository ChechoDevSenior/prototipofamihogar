import pytest

from famihogar.dominio.producto import Producto
from famihogar.dominio.tipos import Unidad
from tests.conftest import un_producto


@pytest.mark.parametrize("precio, tamano, unidad, esperado", [
    (21500, 2000, Unidad.ML, (10750, "litro")),
    (8900, 450, Unidad.G, (pytest.approx(19777.78, 0.01), "kilo")),
    (23900, 12, Unidad.UND, (pytest.approx(1991.67, 0.01), "unidad")),
])
def test_precio_por_unidad_segun_la_medida(precio, tamano, unidad,
                                           esperado):
    producto = un_producto(precio=precio, tamano=tamano, unidad=unidad)

    valor, etiqueta = producto.precio_por_unidad()

    assert (valor, etiqueta) == esperado


def test_crear_producto_valido_devuelve_exito():
    resultado = Producto.crear("p1", "Suavizante", "Suavitel", "Ropa",
                               14500, 1500, Unidad.ML, 3)

    assert resultado.ok is True
    assert resultado.valor.marca == "Suavitel"


@pytest.mark.parametrize("precio, tamano, error", [
    (0, 1000, "precio_invalido"),
    (-100, 1000, "precio_invalido"),
    (1000, 0, "tamano_invalido"),
])
def test_crear_producto_con_precio_o_tamano_invalido_falla(precio, tamano,
                                                           error):
    resultado = Producto.crear("p1", "X", "Y", "Z", precio, tamano,
                               Unidad.ML, 1)

    assert resultado.ok is False
    assert resultado.error == error


def test_producto_con_stock_cero_no_esta_disponible():
    assert un_producto(stock=0).disponible() is False
    assert un_producto(stock=1).disponible() is True


def test_descontar_resta_del_stock():
    producto = un_producto(stock=5)

    producto.descontar(2)

    assert producto.stock == 3


def test_crear_producto_con_stock_negativo_falla():
    resultado = Producto.crear("p1", "X", "Y", "Z", 1000, 100, Unidad.ML, -1)

    assert resultado.ok is False
    assert resultado.error == "stock_invalido"


@pytest.mark.parametrize("stock", [-1, "5", 2.5, True])
def test_ajustar_stock_invalido_falla_sin_cambiar(stock):
    producto = un_producto(stock=5)

    resultado = producto.ajustar_stock(stock)

    assert resultado.ok is False
    assert producto.stock == 5


def test_ajustar_stock_valido_lo_reemplaza():
    producto = un_producto(stock=5)

    producto.ajustar_stock(12)

    assert producto.stock == 12
