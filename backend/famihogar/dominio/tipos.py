from enum import Enum


class Unidad(str, Enum):
    ML = "ml"
    G = "g"
    UND = "und"


class Entrega(str, Enum):
    DOMICILIO = "domicilio"
    RECOGER = "recoger"


class MetodoPago(str, Enum):
    NEQUI = "nequi"
    CORRESPONSAL = "corresponsal"
    EFECTIVO = "efectivo"


class EstadoPedido(str, Enum):
    PENDIENTE = "Pendiente de validación"
    RECHAZADO = "Pago rechazado"
    CONFIRMADO = "Confirmado"
    EN_CAMINO = "En camino"
    LISTO = "Listo para recoger"
    ENTREGADO = "Entregado"


class TipoPqrs(str, Enum):
    PETICION = "Petición"
    QUEJA = "Queja"
    RECLAMO = "Reclamo"
    SUGERENCIA = "Sugerencia"
