from dataclasses import dataclass
from datetime import datetime, timedelta

from famihogar.dominio.result import Result
from famihogar.dominio.tipos import TipoPqrs
from famihogar.dominio.usuario import correo_valido

HORAS_RESPUESTA_PQRS = 48
TIPOS_VALIDOS = {tipo.value for tipo in TipoPqrs}


@dataclass
class Pqrs:
    """Petición, queja, reclamo o sugerencia con plazo de 48 horas."""

    id: str
    fecha: datetime
    tipo: TipoPqrs
    correo: str
    mensaje: str
    fecha_limite: datetime
    respuesta: str | None = None

    @classmethod
    def radicar(cls, id: str, tipo: str, correo: str, mensaje: str,
                ahora: datetime) -> Result:
        if tipo not in TIPOS_VALIDOS:
            return Result.fallo("tipo_invalido")
        if not correo_valido(correo):
            return Result.fallo("correo_invalido")
        if not mensaje.strip():
            return Result.fallo("mensaje_vacio")
        limite = ahora + timedelta(hours=HORAS_RESPUESTA_PQRS)
        return Result.exito(cls(id, ahora, TipoPqrs(tipo), correo,
                                mensaje.strip(), limite))

    def responder(self, texto: str) -> Result:
        if self.respuesta:
            return Result.fallo("ya_respondida")
        if not texto.strip():
            return Result.fallo("mensaje_vacio")
        self.respuesta = texto.strip()
        return Result.exito()
