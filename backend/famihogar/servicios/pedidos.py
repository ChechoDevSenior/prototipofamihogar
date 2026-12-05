from datetime import datetime
from typing import Callable

from famihogar.dominio.carrito import Carrito
from famihogar.dominio.pedido import Pedido
from famihogar.dominio.result import Result
from famihogar.dominio.tipos import Entrega, MetodoPago

ENTREGAS = {entrega.value for entrega in Entrega}
PAGOS = {pago.value for pago in MetodoPago}
ACCIONES_ADMIN = {"aprobar", "rechazar", "despachar", "entregar"}


def confirmar_pedido(carrito: Carrito, datos: dict, repo_pedidos,
                     repo_productos, ahora: datetime,
                     generar_id: Callable[[str], str],
                     cliente: str | None = None) -> Result:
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
    creado.valor.cliente = cliente
    for linea in carrito.lineas:
        producto = repo_productos.buscar(linea.producto.id)
        producto.descontar(linea.cantidad)
        repo_productos.guardar(producto)
    repo_pedidos.guardar(creado.valor)
    return creado


def _ejecutar(pedido: Pedido, accion: str, ahora: datetime) -> Result:
    if accion == "rechazar":
        return pedido.rechazar_pago(ahora)
    if accion == "aprobar":
        return pedido.aprobar_pago()
    if accion == "despachar":
        return pedido.despachar()
    return pedido.entregar()


def cambiar_estado(pedido_id: str, accion: str, repo_pedidos,
                   ahora: datetime) -> Result:
    """Acción del administrador sobre el estado de un pedido."""
    if accion not in ACCIONES_ADMIN:
        return Result.fallo("datos_invalidos")
    pedido = repo_pedidos.buscar(pedido_id)
    if pedido is None:
        return Result.fallo("pedido_no_encontrado")
    resultado = _ejecutar(pedido, accion, ahora)
    if not resultado.ok:
        return resultado
    repo_pedidos.guardar(pedido)
    return Result.exito(pedido)


def reenviar_comprobante(pedido_id: str, cliente: str, comprobante,
                         repo_pedidos, ahora: datetime) -> Result:
    """El cliente corrige el comprobante de un pago rechazado."""
    pedido = repo_pedidos.buscar(pedido_id)
    if pedido is None or pedido.cliente != cliente:
        return Result.fallo("pedido_no_encontrado")
    if not comprobante:
        return Result.fallo("comprobante_requerido")
    resultado = pedido.reenviar_comprobante(comprobante, ahora)
    if not resultado.ok:
        return resultado
    repo_pedidos.guardar(pedido)
    return Result.exito(pedido)
