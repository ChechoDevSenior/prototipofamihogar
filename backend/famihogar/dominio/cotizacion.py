from dataclasses import dataclass
from datetime import date, datetime, timedelta

from famihogar.dominio.carrito import Carrito
from famihogar.dominio.result import Result
from famihogar.dominio.tipos import Entrega
from famihogar.dominio.totales import Totales

DIAS_HABILES_VIGENCIA = 5
SABADO = 5


def sumar_dias_habiles(desde: date, dias: int) -> date:
    """Suma días de lunes a viernes, sin contar el día de inicio."""
    fecha = desde
    contados = 0
    while contados < dias:
        fecha += timedelta(days=1)
        if fecha.weekday() < SABADO:
            contados += 1
    return fecha


@dataclass(frozen=True)
class Cotizacion:
    """Precio reservado del carrito por 5 días hábiles."""

    id: str
    fecha: datetime
    vence: date
    totales: Totales

    @classmethod
    def crear(cls, id: str, carrito: Carrito, ahora: datetime,
              entrega: Entrega = Entrega.RECOGER) -> Result:
        if carrito.vacio():
            return Result.fallo("carrito_vacio")

        vence = sumar_dias_habiles(ahora.date(), DIAS_HABILES_VIGENCIA)
        totales = Totales.calcular(carrito.lineas, entrega)

        return Result.exito(cls(id, ahora, vence, totales))