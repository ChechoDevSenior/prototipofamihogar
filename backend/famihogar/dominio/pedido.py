from dataclasses import dataclass, field
from datetime import datetime, timedelta

from famihogar.dominio.carrito import Carrito
from famihogar.dominio.result import Result
from famihogar.dominio.tipos import Entrega, EstadoPedido, MetodoPago
from famihogar.dominio.totales import Totales

HORAS_PARA_CORREGIR_COMPROBANTE = 24
LONGITUD_MINIMA_DIRECCION = 5


def _validar(carrito, entrega, direccion, pago, comprobante) -> Result:
    if carrito.vacio():
        return Result.fallo("carrito_vacio")
    direccion_corta = len((direccion or "").strip()) < \
        LONGITUD_MINIMA_DIRECCION
    if entrega == Entrega.DOMICILIO and direccion_corta:
        return Result.fallo("direccion_invalida")
    if pago != MetodoPago.EFECTIVO and not comprobante:
        return Result.fallo("comprobante_requerido")
    return Result.exito()


def _items(carrito: Carrito) -> list[dict]:
    return [
        {"producto_id": linea.producto.id,
         "nombre": f"{linea.producto.nombre} {linea.producto.marca}",
         "precio": linea.producto.precio,
         "cantidad": linea.cantidad}
        for linea in carrito.lineas
    ]


@dataclass
class Pedido:
    """Compra confirmada con su ciclo de estados."""

    id: str
    fecha: datetime
    items: list[dict]
    entrega: Entrega
    direccion: str | None
    pago: MetodoPago
    comprobante: str | None
    totales: Totales
    estado: EstadoPedido
    plazo_reenvio: datetime | None = field(default=None)
    cliente: str | None = field(default=None)

    @classmethod
    def crear(cls, id, carrito: Carrito, entrega: Entrega, direccion,
              pago: MetodoPago, comprobante, ahora: datetime) -> Result:
        validacion = _validar(carrito, entrega, direccion, pago,
                              comprobante)
        if not validacion.ok:
            return validacion
        if entrega == Entrega.RECOGER:
            direccion = None
        estado = (EstadoPedido.CONFIRMADO if pago == MetodoPago.EFECTIVO
                  else EstadoPedido.PENDIENTE)
        totales = Totales.calcular(carrito.lineas, entrega)
        return Result.exito(cls(id, ahora, _items(carrito), entrega,
                                direccion, pago, comprobante, totales,
                                estado))

    def aprobar_pago(self) -> Result:
        return self._mover(EstadoPedido.PENDIENTE, EstadoPedido.CONFIRMADO)

    def rechazar_pago(self, ahora: datetime) -> Result:
        resultado = self._mover(EstadoPedido.PENDIENTE,
                                EstadoPedido.RECHAZADO)
        if resultado.ok:
            self.plazo_reenvio = ahora + timedelta(
                hours=HORAS_PARA_CORREGIR_COMPROBANTE)
        return resultado

    def reenviar_comprobante(self, comprobante: str,
                             ahora: datetime) -> Result:
        if self.estado != EstadoPedido.RECHAZADO:
            return Result.fallo("transicion_invalida")
        if ahora > self.plazo_reenvio:
            return Result.fallo("plazo_vencido")
        self.comprobante = comprobante
        self.estado = EstadoPedido.PENDIENTE
        return Result.exito()

    def despachar(self) -> Result:
        destino = (EstadoPedido.EN_CAMINO
                   if self.entrega == Entrega.DOMICILIO
                   else EstadoPedido.LISTO)
        return self._mover(EstadoPedido.CONFIRMADO, destino)

    def entregar(self) -> Result:
        if self.estado not in (EstadoPedido.EN_CAMINO, EstadoPedido.LISTO):
            return Result.fallo("transicion_invalida")
        self.estado = EstadoPedido.ENTREGADO
        return Result.exito()

    def _mover(self, desde: EstadoPedido, hacia: EstadoPedido) -> Result:
        if self.estado != desde:
            return Result.fallo("transicion_invalida")
        self.estado = hacia
        return Result.exito()
