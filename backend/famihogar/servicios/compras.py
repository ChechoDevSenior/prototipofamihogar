from datetime import datetime
from typing import Callable

from famihogar.dominio.carrito import Carrito
from famihogar.dominio.cotizacion import Cotizacion
from famihogar.dominio.tipos import Entrega
from famihogar.dominio.result import Result


def _item_valido(item) -> bool:
    if not isinstance(item, dict):
        return False
    cantidad = item.get("cantidad")
    es_entero = isinstance(cantidad, int) and not isinstance(cantidad, bool)
    return isinstance(item.get("producto_id"), str) and es_entero


def armar_carrito(items, repo_productos) -> Result:
    """Convierte los items que manda el frontend en un Carrito válido."""
    if not isinstance(items, list):
        return Result.fallo("datos_invalidos")
    if not all(_item_valido(item) for item in items):
        return Result.fallo("datos_invalidos")
    carrito = Carrito()
    for item in items:
        producto = repo_productos.buscar(item["producto_id"])
        if producto is None:
            return Result.fallo("producto_no_encontrado")
        agregado = carrito.agregar(producto, item["cantidad"])
        if not agregado.ok:
            return agregado
    return Result.exito(carrito)


def crear_cotizacion(items, repo_productos, ahora: datetime,
                     generar_id: Callable[[str], str],
                     entrega: str) -> Result:
    armado = armar_carrito(items, repo_productos)
    if not armado.ok:
        return armado
    return Cotizacion.crear(
        generar_id("COT"),
        armado.valor,
        ahora,
        Entrega(entrega)
    )
