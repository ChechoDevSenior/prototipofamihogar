import hashlib
import hmac
import re
import secrets
from dataclasses import dataclass

from famihogar.dominio.result import Result

LONGITUD_MINIMA_CONTRASENA = 8
ITERACIONES_HASH = 100_000
PATRON_CORREO = re.compile(r"[^@\s]+@[^@\s]+\.[^@\s]+")


def correo_valido(correo: str) -> bool:
    return bool(PATRON_CORREO.fullmatch(correo or ""))


def _hash(contrasena: str, sal: str) -> str:
    digest = hashlib.pbkdf2_hmac("sha256", contrasena.encode(),
                                 sal.encode(), ITERACIONES_HASH)
    return digest.hex()


@dataclass
class Usuario:
    """Cliente registrado. La contraseña se guarda como sal$hash."""

    nombres: str
    apellidos: str
    correo: str
    hash_contrasena: str
    rol: str = "cliente"

    @classmethod
    def crear(cls, nombres: str, apellidos: str, correo: str,
              contrasena: str, rol: str = "cliente") -> Result:
        if not correo_valido(correo):
            return Result.fallo("correo_invalido")
        if len(contrasena) < LONGITUD_MINIMA_CONTRASENA:
            return Result.fallo("contrasena_corta")
        sal = secrets.token_hex(16)
        guardado = f"{sal}${_hash(contrasena, sal)}"
        return Result.exito(cls(nombres, apellidos, correo.lower(),
                                guardado, rol))

    def verificar_contrasena(self, contrasena: str) -> bool:
        sal, esperado = self.hash_contrasena.split("$", 1)
        return hmac.compare_digest(_hash(contrasena, sal), esperado)
