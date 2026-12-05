from dataclasses import dataclass

from famihogar.dominio.result import Result
from famihogar.dominio.tipos import Unidad

ETIQUETAS_UNIDAD = {Unidad.ML: "litro", Unidad.G: "kilo"}


@dataclass
class Producto:
    """Producto de aseo del catálogo."""

    id: str
    nombre: str
    marca: str
    categoria: str
    precio: int
    tamano: int
    unidad: Unidad
    stock: int

    @classmethod
    def crear(cls, id, nombre, marca, categoria, precio, tamano, unidad,
              stock) -> Result:
        if precio <= 0:
            return Result.fallo("precio_invalido")
        if tamano <= 0:
            return Result.fallo("tamano_invalido")
        return Result.exito(cls(id, nombre, marca, categoria, precio,
                                tamano, Unidad(unidad), stock))

    def precio_por_unidad(self) -> tuple[float, str]:
        """Precio por litro, por kilo o por unidad, para comparar."""
        if self.unidad == Unidad.UND:
            return self.precio / self.tamano, "unidad"
        valor = self.precio / self.tamano * 1000
        return valor, ETIQUETAS_UNIDAD[self.unidad]

    def disponible(self) -> bool:
        return self.stock > 0

    def descontar(self, cantidad: int) -> None:
        self.stock -= cantidad
