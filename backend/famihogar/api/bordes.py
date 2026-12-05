"""Borde del sistema: request_id, prints para CloudWatch y errores."""
from uuid import uuid4

from flask import g, jsonify, request
from pymongo.errors import PyMongoError
from werkzeug.exceptions import HTTPException

ORIGEN_FRONTEND = "http://localhost:4200"


def _contexto() -> str:
    usuario = getattr(g, "usuario", None) or {}
    return (f"[request_id={g.get('request_id', '-')}] "
            f"[user_id={usuario.get('correo', '-')}]")


def _al_entrar():
    g.request_id = uuid4().hex[:8]
    print(f"{_contexto()} Action=start {request.method} {request.path}")


def _al_salir(respuesta):
    motivo = g.get("motivo")
    resultado = f"failed reason={motivo}" if motivo else "success"
    print(f"{_contexto()} Action=end status={respuesta.status_code} "
          f"{resultado}")
    respuesta.headers["Access-Control-Allow-Origin"] = ORIGEN_FRONTEND
    respuesta.headers["Access-Control-Allow-Headers"] = \
        "Content-Type, Authorization"
    respuesta.headers["Access-Control-Allow-Methods"] = \
        "GET, POST, PATCH, OPTIONS"
    return respuesta


def _error_http(excepcion: HTTPException):
    g.motivo = excepcion.name.lower().replace(" ", "_")
    return jsonify({"error": g.motivo}), excepcion.code


def _error_base_de_datos(excepcion: PyMongoError):
    g.motivo = "base_de_datos_no_disponible"
    print(f"{_contexto()} Action=error type={type(excepcion).__name__}")
    return jsonify({"error": g.motivo}), 503


def registrar(app) -> None:
    app.before_request(_al_entrar)
    app.after_request(_al_salir)
    app.register_error_handler(HTTPException, _error_http)
    app.register_error_handler(PyMongoError, _error_base_de_datos)
