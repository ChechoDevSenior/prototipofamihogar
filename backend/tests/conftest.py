from datetime import datetime

import pytest

from famihogar.dominio.producto import Producto
from famihogar.dominio.tipos import Unidad

VIERNES = datetime(2026, 10, 30, 10, 0)


def un_producto(stock=10, precio=10000, tamano=1000, unidad=Unidad.ML,
                id="p1"):
    return Producto(id=id, nombre="Detergente", marca="Fab",
                    categoria="Ropa", precio=precio, tamano=tamano,
                    unidad=unidad, stock=stock)


class RepoEnMemoria:
    def __init__(self, clave):
        self._clave = clave
        self.items = {}

    def guardar(self, entidad):
        self.items[getattr(entidad, self._clave)] = entidad

    def buscar(self, valor):
        return self.items.get(valor)


@pytest.fixture
def ahora():
    return VIERNES
