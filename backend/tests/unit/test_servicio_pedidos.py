from famihogar.dominio.carrito import Carrito
from famihogar.servicios.pedidos import confirmar_pedido
from tests.conftest import RepoEnMemoria, un_producto

DATOS = {"entrega": "domicilio", "direccion": "Cra 19 #140-20",
         "pago": "efectivo", "comprobante": None}


def generar_id(prefijo):
    return f"{prefijo}-1"


def preparar():
    productos = RepoEnMemoria("id")
    producto = un_producto(stock=5)
    productos.guardar(producto)
    carrito = Carrito()
    carrito.agregar(producto, 2)
    return carrito, productos, RepoEnMemoria("id")


def test_confirmar_pedido_lo_guarda_y_descuenta_el_stock(ahora):
    carrito, productos, pedidos = preparar()

    resultado = confirmar_pedido(carrito, DATOS, pedidos, productos,
                                 ahora, generar_id)

    assert resultado.ok is True
    assert pedidos.buscar("PED-1") is not None
    assert productos.buscar("p1").stock == 3


def test_pedido_invalido_no_guarda_ni_descuenta_stock(ahora):
    carrito, productos, pedidos = preparar()

    resultado = confirmar_pedido(carrito, {**DATOS, "direccion": ""},
                                 pedidos, productos, ahora, generar_id)

    assert resultado.ok is False
    assert pedidos.items == {}
    assert productos.buscar("p1").stock == 5


def test_entrega_o_pago_desconocidos_fallan(ahora):
    carrito, productos, pedidos = preparar()

    resultado = confirmar_pedido(carrito, {**DATOS, "pago": "bitcoin"},
                                 pedidos, productos, ahora, generar_id)

    assert resultado.ok is False
    assert resultado.error == "datos_invalidos"
