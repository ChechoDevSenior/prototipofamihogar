from flask import Blueprint, jsonify, request

from famihogar.api import serializacion as s
from famihogar.api.contexto import ahora, generar_id, repo
from famihogar.api.entrada import cuerpo_json
from famihogar.api.respuestas import desde_result, error
from famihogar.servicios.atencion import radicar_pqrs
from famihogar.servicios.catalogo import listar_productos
from famihogar.servicios.compras import crear_cotizacion

bp = Blueprint("tienda", __name__)


@bp.get("/productos")
def productos():
    lista = listar_productos(repo("productos"),
                             q=request.args.get("q", ""),
                             categoria=request.args.get("categoria"),
                             orden=request.args.get("orden", "unidad"))
    return jsonify([s.producto(p) for p in lista])


@bp.post("/cotizaciones")
def cotizar():
    datos = cuerpo_json()
    if datos is None:
        return error("datos_invalidos")

    entrega = datos.get("entrega", "recoger")
    if entrega not in {"domicilio", "recoger"}:
        return error("datos_invalidos")

    cotizada = crear_cotizacion(
        datos.get("items"),
        repo("productos"),
        ahora(),
        generar_id,
        entrega
    )
    return desde_result(cotizada, s.cotizacion, 201)


@bp.post("/pqrs")
def pqrs():
    datos = cuerpo_json()
    if datos is None:
        return error("datos_invalidos")
    radicada = radicar_pqrs(datos, repo("pqrs"), ahora(), generar_id)
    return desde_result(radicada, s.pqrs, 201)
