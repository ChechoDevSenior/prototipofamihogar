"""Token firmado y decoradores de acceso por rol."""
from functools import wraps

from flask import current_app, g, request
from itsdangerous import BadSignature, URLSafeTimedSerializer

from famihogar.api.respuestas import error

SEGUNDOS_VALIDEZ_TOKEN = 8 * 60 * 60


def _serializador() -> URLSafeTimedSerializer:
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"],
                                  salt="famihogar-sesion")


def emitir_token(usuario) -> str:
    return _serializador().dumps({"correo": usuario.correo,
                                  "rol": usuario.rol})


def _leer_token() -> dict | None:
    cabecera = request.headers.get("Authorization", "")
    if not cabecera.startswith("Bearer "):
        return None
    try:
        return _serializador().loads(cabecera[7:],
                                     max_age=SEGUNDOS_VALIDEZ_TOKEN)
    except BadSignature:
        return None


def requiere_rol(*roles: str):
    def decorador(vista):
        @wraps(vista)
        def envoltura(*args, **kwargs):
            sesion = _leer_token()
            if sesion is None:
                return error("no_autenticado")
            g.usuario = sesion
            if roles and sesion["rol"] not in roles:
                return error("no_autorizado")
            return vista(*args, **kwargs)
        return envoltura
    return decorador
