from famihogar.dominio.carrito import Carrito
from famihogar.dominio.tipos import Entrega
from famihogar.dominio.totales import Totales
from tests.conftest import un_producto


def carrito_con(*lineas):
    carrito = Carrito()
    for indice, (precio, cantidad) in enumerate(lineas):
        producto = un_producto(id=f"p{indice}", precio=precio, stock=10)
        carrito.agregar(producto, cantidad)
    return carrito


def test_domicilio_suma_5000_y_resta_el_descuento():
    carrito = carrito_con((10000, 2), (3500, 1))

    totales = Totales.calcular(carrito.lineas, Entrega.DOMICILIO, 1000)

    assert totales.subtotal == 23500
    assert totales.domicilio == 5000
    assert totales.total == 27500


def test_recoger_en_punto_de_venta_no_cobra_domicilio():
    carrito = carrito_con((10000, 1))

    totales = Totales.calcular(carrito.lineas, Entrega.RECOGER)

    assert totales.domicilio == 0
    assert totales.total == 10000


def test_carrito_vacio_no_cobra_domicilio():
    totales = Totales.calcular([], Entrega.DOMICILIO)

    assert totales.domicilio == 0
    assert totales.total == 0


def test_el_total_nunca_es_negativo():
    carrito = carrito_con((1000, 1))

    totales = Totales.calcular(carrito.lineas, Entrega.RECOGER, 5000)

    assert totales.total == 0
