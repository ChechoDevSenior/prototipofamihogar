from flask import request


def cuerpo_json() -> dict | None:
    """El cuerpo de la petición si es un objeto JSON; si no, None."""
    datos = request.get_json(silent=True)
    return datos if isinstance(datos, dict) else None
