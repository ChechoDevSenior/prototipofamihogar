"""Traducción explícita de Result a respuesta HTTP."""
from typing import Callable

from flask import g, jsonify

from famihogar.dominio.result import Result

ESTADOS_ERROR = {
    "producto_no_encontrado": 404, "pedido_no_encontrado": 404,
    "pqrs_no_encontrada": 404,
    "stock_insuficiente": 409, "producto_no_disponible": 409,
    "correo_duplicado": 409, "transicion_invalida": 409,
    "plazo_vencido": 409, "ya_respondida": 409,
    "credenciales_invalidas": 401, "no_autenticado": 401,
    "no_autorizado": 403,
}


def error(codigo: str, estado: int | None = None):
    g.motivo = codigo
    return jsonify({"error": codigo}), estado or \
        ESTADOS_ERROR.get(codigo, 400)


def desde_result(resultado: Result, serializar: Callable,
                 estado_ok: int = 200):
    if not resultado.ok:
        return error(resultado.error)
    return jsonify(serializar(resultado.valor)), estado_ok
