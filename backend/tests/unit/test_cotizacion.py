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


