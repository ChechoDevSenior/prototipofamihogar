"""Acceso a repositorios, reloj y generador de IDs de la app actual."""
from flask import current_app


def repo(nombre: str):
    return current_app.config["REPOS"][nombre]


def ahora():
    return current_app.config["AHORA"]()


def generar_id(prefijo: str) -> str:
    return current_app.config["GENERAR_ID"](prefijo)
