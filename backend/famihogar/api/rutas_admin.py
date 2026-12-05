from flask import Blueprint, jsonify

from famihogar.api import serializacion as s
from famihogar.api.contexto import ahora, repo
from famihogar.api.entrada import cuerpo_json
from famihogar.api.respuestas import desde_result
from famihogar.api.seguridad import requiere_rol
from famihogar.servicios.atencion import responder_pqrs
from famihogar.servicios.inventario import ajustar_stock
from famihogar.servicios.pedidos import cambiar_estado

bp = Blueprint("admin", __name__)


@bp.get("/admin/pedidos")
@requiere_rol("admin")
def pedidos():
    lista = sorted(repo("pedidos").listar(), key=lambda p: p.fecha,
                   reverse=True)
    return jsonify([s.pedido(p) for p in lista])


@bp.post("/admin/pedidos/<pedido_id>/<accion>")
@requiere_rol("admin")
def accion_pedido(pedido_id, accion):
    cambiado = cambiar_estado(pedido_id, accion, repo("pedidos"), ahora())
    return desde_result(cambiado, s.pedido)


@bp.patch("/admin/productos/<producto_id>/stock")
@requiere_rol("admin")
def stock(producto_id):
    datos = cuerpo_json() or {}
    ajustado = ajustar_stock(producto_id, datos.get("stock"),
                             repo("productos"))
    return desde_result(ajustado, s.producto)


@bp.get("/admin/pqrs")
@requiere_rol("admin")
def lista_pqrs():
    return jsonify([s.pqrs(q) for q in repo("pqrs").listar()])


@bp.post("/admin/pqrs/<pqrs_id>/responder")
@requiere_rol("admin")
def responder(pqrs_id):
    datos = cuerpo_json() or {}
    respondida = responder_pqrs(pqrs_id, datos.get("respuesta"),
                                repo("pqrs"))
    return desde_result(respondida, s.pqrs)
