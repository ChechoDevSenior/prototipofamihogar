from flask import Blueprint

from famihogar.api import serializacion as s
from famihogar.api.contexto import repo
from famihogar.api.entrada import cuerpo_json
from famihogar.api.respuestas import desde_result, error
from famihogar.api.seguridad import emitir_token
from famihogar.servicios.cuentas import autenticar
from famihogar.servicios.registro import registrar_usuario

bp = Blueprint("auth", __name__)


@bp.post("/auth/registro")
def registro():
    datos = cuerpo_json()
    if datos is None:
        return error("datos_invalidos")
    registrado = registrar_usuario(datos, repo("usuarios"))
    return desde_result(registrado, s.usuario, 201)


@bp.post("/auth/login")
def login():
    datos = cuerpo_json()
    if datos is None:
        return error("datos_invalidos")
    autenticado = autenticar(datos.get("correo"), datos.get("contrasena"),
                             repo("usuarios"))
    return desde_result(autenticado, lambda u: {
        **s.usuario(u), "token": emitir_token(u)})
