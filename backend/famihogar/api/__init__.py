"""Aplicación Flask: recibe peticiones y traduce Result a HTTP."""
from datetime import datetime
from typing import Callable
from uuid import uuid4

from flask import Flask

from famihogar.api import (bordes, rutas_admin, rutas_auth, rutas_pedidos,
                           rutas_tienda)
from famihogar.infraestructura.repositorios import (RepoPedidos, RepoPqrs,
                                                    RepoProductos,
                                                    RepoUsuarios)


def _id_por_defecto(prefijo: str) -> str:
    return f"{prefijo}-{uuid4().hex[:8].upper()}"


def create_app(db, secret_key: str,
               ahora: Callable[[], datetime] = datetime.now,
               generar_id: Callable[[str], str] = _id_por_defecto) -> Flask:
    app = Flask(__name__)
    app.config["SECRET_KEY"] = secret_key
    app.config["AHORA"] = ahora
    app.config["GENERAR_ID"] = generar_id
    app.config["REPOS"] = {
        "productos": RepoProductos(db.productos),
        "usuarios": RepoUsuarios(db.usuarios),
        "pedidos": RepoPedidos(db.pedidos),
        "pqrs": RepoPqrs(db.pqrs),
    }
    bordes.registrar(app)
    for modulo in (rutas_auth, rutas_tienda, rutas_pedidos, rutas_admin):
        app.register_blueprint(modulo.bp, url_prefix="/api")
    return app
