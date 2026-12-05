from dataclasses import dataclass

from famihogar.dominio.carrito import LineaCarrito
from famihogar.dominio.tipos import Entrega

TARIFA_DOMICILIO = 5000


@dataclass(frozen=True)
class Totales:
    """Total = suma(precio x cantidad) + domicilio - descuento."""

    subtotal: int
    domicilio: int
    descuento: int
    total: int

    @classmethod
    def calcular(cls, lineas: list[LineaCarrito], entrega: Entrega,
                 descuento: int = 0) -> "Totales":
        subtotal = sum(linea.subtotal for linea in lineas)
        cobra_domicilio = entrega == Entrega.DOMICILIO and bool(lineas)
        domicilio = TARIFA_DOMICILIO if cobra_domicilio else 0
        total = max(0, subtotal + domicilio - descuento)
        return cls(subtotal, domicilio, descuento, total)
