from flask import Blueprint, g, jsonify

from famihogar.api import serializacion as s
from famihogar.api.contexto import ahora, generar_id, repo
from famihogar.api.entrada import cuerpo_json
from famihogar.api.respuestas import desde_result, error
from famihogar.api.seguridad import requiere_rol
from famihogar.servicios.compras import armar_carrito
from famihogar.servicios.pedidos import (confirmar_pedido,
                                         reenviar_comprobante)

bp = Blueprint("pedidos", __name__)


@bp.post("/pedidos")
@requiere_rol("cliente", "admin")
def crear():
    datos = cuerpo_json()
    if datos is None:
        return error("datos_invalidos")
    armado = armar_carrito(datos.get("items"), repo("productos"))
    if not armado.ok:
        return error(armado.error)
    creado = confirmar_pedido(armado.valor, datos, repo("pedidos"),
                              repo("productos"), ahora(), generar_id,
                              cliente=g.usuario["correo"])
    return desde_result(creado, s.pedido, 201)


@bp.get("/pedidos/mios")
@requiere_rol("cliente", "admin")
def mios():
    pedidos = repo("pedidos").listar(cliente=g.usuario["correo"])
    pedidos.sort(key=lambda p: p.fecha, reverse=True)
    return jsonify([s.pedido(p) for p in pedidos])


@bp.post("/pedidos/<pedido_id>/comprobante")
@requiere_rol("cliente", "admin")
def comprobante(pedido_id):
    datos = cuerpo_json() or {}
    reenviado = reenviar_comprobante(pedido_id, g.usuario["correo"],
                                     datos.get("comprobante"),
                                     repo("pedidos"), ahora())
    return desde_result(reenviado, s.pedido)
