"""Repositorios MongoDB: traducen documentos <-> clases del dominio."""
from dataclasses import asdict

from famihogar.dominio.pedido import Pedido
from famihogar.dominio.pqrs import Pqrs
from famihogar.dominio.producto import Producto
from famihogar.dominio.tipos import (Entrega, EstadoPedido, MetodoPago,
                                     TipoPqrs, Unidad)
from famihogar.dominio.totales import Totales
from famihogar.dominio.usuario import Usuario


def _desde_documento(documento: dict, clave: str) -> dict:
    datos = dict(documento)
    datos[clave] = datos.pop("_id")
    return datos


def _a_documento(entidad, clave: str) -> dict:
    documento = asdict(entidad)
    documento["_id"] = documento.pop(clave)
    return {k: getattr(v, "value", v) for k, v in documento.items()}


class _RepoMongo:
    clave = "id"

    def __init__(self, coleccion) -> None:
        self._coleccion = coleccion

    def buscar(self, valor):
        documento = self._coleccion.find_one({"_id": valor})
        return self._a_entidad(documento) if documento else None

    def guardar(self, entidad) -> None:
        documento = _a_documento(entidad, self.clave)
        self._coleccion.replace_one({"_id": documento["_id"]}, documento,
                                    upsert=True)

    def listar(self, **filtro) -> list:
        return [self._a_entidad(d) for d in self._coleccion.find(filtro)]

    def _a_entidad(self, documento: dict):
        raise NotImplementedError


class RepoProductos(_RepoMongo):
    def _a_entidad(self, documento: dict) -> Producto:
        datos = _desde_documento(documento, "id")
        datos["unidad"] = Unidad(datos["unidad"])
        return Producto(**datos)


class RepoUsuarios(_RepoMongo):
    clave = "correo"

    def _a_entidad(self, documento: dict) -> Usuario:
        return Usuario(**_desde_documento(documento, "correo"))


class RepoPedidos(_RepoMongo):
    def _a_entidad(self, documento: dict) -> Pedido:
        datos = _desde_documento(documento, "id")
        datos["entrega"] = Entrega(datos["entrega"])
        datos["pago"] = MetodoPago(datos["pago"])
        datos["estado"] = EstadoPedido(datos["estado"])
        datos["totales"] = Totales(**datos["totales"])
        return Pedido(**datos)


class RepoPqrs(_RepoMongo):
    def _a_entidad(self, documento: dict) -> Pqrs:
        datos = _desde_documento(documento, "id")
        datos["tipo"] = TipoPqrs(datos["tipo"])
        return Pqrs(**datos)
