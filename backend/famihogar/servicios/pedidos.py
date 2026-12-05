from datetime import datetime
from typing import Callable

from famihogar.dominio.carrito import Carrito
from famihogar.dominio.pedido import Pedido
from famihogar.dominio.result import Result
from famihogar.dominio.tipos import Entrega, MetodoPago

ENTREGAS = {entrega.value for entrega in Entrega}
PAGOS = {pago.value for pago in MetodoPago}


def confirmar_pedido(carrito: Carrito, datos: dict, repo_pedidos,
                     repo_productos, ahora: datetime,
                     generar_id: Callable[[str], str]) -> Result:
    """Crea el pedido, descuenta el stock y lo guarda."""
    if datos.get("entrega") not in ENTREGAS:
        return Result.fallo("datos_invalidos")
    if datos.get("pago") not in PAGOS:
        return Result.fallo("datos_invalidos")
    creado = Pedido.crear(generar_id("PED"), carrito,
                          Entrega(datos["entrega"]), datos.get("direccion"),
                          MetodoPago(datos["pago"]),
                          datos.get("comprobante"), ahora)
    if not creado.ok:
        return creado
    for linea in carrito.lineas:
        producto = repo_productos.buscar(linea.producto.id)
        producto.descontar(linea.cantidad)
        repo_productos.guardar(producto)
    repo_pedidos.guardar(creado.valor)
    return creado
