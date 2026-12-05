from dataclasses import dataclass

from famihogar.dominio.producto import Producto
from famihogar.dominio.result import Result


@dataclass
class LineaCarrito:
    producto: Producto
    cantidad: int

    @property
    def subtotal(self) -> int:
        return self.producto.precio * self.cantidad


class Carrito:
    """Productos que el cliente va a comprar, sin pasarse del stock."""

    def __init__(self) -> None:
        self._lineas: dict[str, LineaCarrito] = {}

    @property
    def lineas(self) -> list[LineaCarrito]:
        return list(self._lineas.values())

    def vacio(self) -> bool:
        return not self._lineas

    def cantidad_de(self, producto_id: str) -> int:
        linea = self._lineas.get(producto_id)
        return linea.cantidad if linea else 0

    def agregar(self, producto: Producto, cantidad: int = 1) -> Result:
        if cantidad <= 0:
            return Result.fallo("cantidad_invalida")
        nueva = self.cantidad_de(producto.id) + cantidad
        return self.cambiar_cantidad(producto, nueva)

    def cambiar_cantidad(self, producto: Producto, cantidad: int) -> Result:
        if cantidad < 0:
            return Result.fallo("cantidad_invalida")
        if cantidad == 0:
            self._lineas.pop(producto.id, None)
            return Result.exito()
        if not producto.disponible():
            return Result.fallo("producto_no_disponible")
        if cantidad > producto.stock:
            return Result.fallo("stock_insuficiente")
        self._lineas[producto.id] = LineaCarrito(producto, cantidad)
        return Result.exito()
