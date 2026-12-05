from datetime import date, datetime

import pytest

from famihogar.dominio.carrito import Carrito
from famihogar.dominio.cotizacion import Cotizacion, sumar_dias_habiles
from tests.conftest import un_producto


@pytest.mark.parametrize("desde, esperado", [
    (date(2026, 10, 30), date(2026, 11, 6)),
    (date(2026, 10, 29), date(2026, 11, 5)),
    (date(2026, 10, 31), date(2026, 11, 6)),
])
def test_cinco_dias_habiles_saltan_fines_de_semana(desde, esperado):
    assert sumar_dias_habiles(desde, 5) == esperado


def test_cotizacion_vence_a_los_cinco_dias_habiles(ahora):
    carrito = Carrito()
    carrito.agregar(un_producto())

    resultado = Cotizacion.crear("COT-1", carrito, ahora)

    assert resultado.ok is True
    assert resultado.valor.vence == date(2026, 11, 6)


def test_no_se_cotiza_un_carrito_vacio(ahora):
    resultado = Cotizacion.crear("COT-1", Carrito(), ahora)

    assert resultado.ok is False
    assert resultado.error == "carrito_vacio"


def test_la_fecha_de_la_cotizacion_es_la_que_llega(ahora):
    carrito = Carrito()
    carrito.agregar(un_producto())

    resultado = Cotizacion.crear("COT-1", carrito, ahora)

    assert resultado.valor.fecha == datetime(2026, 10, 30, 10, 0)
