from datetime import timedelta

import pytest

from famihogar.dominio.carrito import Carrito
from famihogar.dominio.pedido import Pedido
from famihogar.dominio.tipos import Entrega, EstadoPedido, MetodoPago
from tests.conftest import un_producto

DIRECCION = "Cra 19 #140-20"


def carrito_lleno():
    carrito = Carrito()
    carrito.agregar(un_producto(precio=10000, stock=5), 2)
    return carrito


def crear(ahora, carrito=None, entrega=Entrega.DOMICILIO,
          direccion=DIRECCION, pago=MetodoPago.NEQUI,
          comprobante="pago.png"):
    return Pedido.crear("PED-1", carrito or carrito_lleno(), entrega,
                        direccion, pago, comprobante, ahora)


def pedido_en(estado, ahora, entrega=Entrega.DOMICILIO):
    pedido = crear(ahora, entrega=entrega).valor
    pedido.estado = estado
    return pedido


def test_pago_en_efectivo_queda_confirmado(ahora):
    resultado = crear(ahora, pago=MetodoPago.EFECTIVO, comprobante=None)

    assert resultado.ok is True
    assert resultado.valor.estado == EstadoPedido.CONFIRMADO


@pytest.mark.parametrize("pago", [MetodoPago.NEQUI, MetodoPago.CORRESPONSAL])
def test_pago_digital_queda_pendiente_de_validacion(ahora, pago):
    resultado = crear(ahora, pago=pago)

    assert resultado.valor.estado == EstadoPedido.PENDIENTE


def test_el_pedido_guarda_los_totales_con_domicilio(ahora):
    pedido = crear(ahora).valor

    assert pedido.totales.total == 25000
    assert pedido.items[0]["cantidad"] == 2


def test_no_se_crea_pedido_con_carrito_vacio(ahora):
    resultado = Pedido.crear("PED-1", Carrito(), Entrega.RECOGER, None,
                             MetodoPago.EFECTIVO, None, ahora)

    assert resultado.ok is False
    assert resultado.error == "carrito_vacio"


@pytest.mark.parametrize("direccion", [None, "", "   ", "Cra"])
def test_domicilio_sin_direccion_valida_falla(ahora, direccion):
    resultado = crear(ahora, direccion=direccion)

    assert resultado.ok is False
    assert resultado.error == "direccion_invalida"


def test_recoger_no_pide_direccion(ahora):
    resultado = crear(ahora, entrega=Entrega.RECOGER, direccion=None)

    assert resultado.ok is True
    assert resultado.valor.direccion is None


def test_pago_digital_sin_comprobante_falla(ahora):
    resultado = crear(ahora, comprobante=None)

    assert resultado.ok is False
    assert resultado.error == "comprobante_requerido"


def test_aprobar_pago_confirma_el_pedido(ahora):
    pedido = pedido_en(EstadoPedido.PENDIENTE, ahora)

    resultado = pedido.aprobar_pago()

    assert resultado.ok is True
    assert pedido.estado == EstadoPedido.CONFIRMADO


def test_rechazar_pago_da_24_horas_para_corregir(ahora):
    pedido = pedido_en(EstadoPedido.PENDIENTE, ahora)

    pedido.rechazar_pago(ahora)

    assert pedido.estado == EstadoPedido.RECHAZADO
    assert pedido.plazo_reenvio == ahora + timedelta(hours=24)


def test_reenviar_comprobante_dentro_del_plazo_vuelve_a_pendiente(ahora):
    pedido = pedido_en(EstadoPedido.PENDIENTE, ahora)
    pedido.rechazar_pago(ahora)

    resultado = pedido.reenviar_comprobante(
        "pago2.png", ahora + timedelta(hours=23))

    assert resultado.ok is True
    assert pedido.estado == EstadoPedido.PENDIENTE
    assert pedido.comprobante == "pago2.png"


def test_reenviar_comprobante_fuera_del_plazo_falla(ahora):
    pedido = pedido_en(EstadoPedido.PENDIENTE, ahora)
    pedido.rechazar_pago(ahora)

    resultado = pedido.reenviar_comprobante(
        "pago2.png", ahora + timedelta(hours=25))

    assert resultado.ok is False
    assert resultado.error == "plazo_vencido"


@pytest.mark.parametrize("entrega, esperado", [
    (Entrega.DOMICILIO, EstadoPedido.EN_CAMINO),
    (Entrega.RECOGER, EstadoPedido.LISTO),
])
def test_despachar_depende_del_tipo_de_entrega(ahora, entrega, esperado):
    pedido = pedido_en(EstadoPedido.CONFIRMADO, ahora, entrega)

    pedido.despachar()

    assert pedido.estado == esperado


def test_entregar_un_pedido_en_camino(ahora):
    pedido = pedido_en(EstadoPedido.EN_CAMINO, ahora)

    resultado = pedido.entregar()

    assert resultado.ok is True
    assert pedido.estado == EstadoPedido.ENTREGADO


@pytest.mark.parametrize("estado, accion", [
    (EstadoPedido.ENTREGADO, "aprobar_pago"),
    (EstadoPedido.CONFIRMADO, "entregar"),
    (EstadoPedido.PENDIENTE, "despachar"),
])
def test_transicion_invalida_falla_sin_cambiar_estado(ahora, estado,
                                                      accion):
    pedido = pedido_en(estado, ahora)

    resultado = getattr(pedido, accion)()

    assert resultado.ok is False
    assert resultado.error == "transicion_invalida"
    assert pedido.estado == estado
