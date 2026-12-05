from datetime import datetime
from itertools import count

import mongomock
import pytest

from famihogar.api import create_app
from famihogar.infraestructura.semilla import sembrar

AHORA = datetime(2026, 10, 30, 10, 0)
ADMIN = {"correo": "admin@famihogar.co", "contrasena": "admin-prueba-1"}
CLIENTE = {"nombres": "Ana", "apellidos": "Pérez",
           "correo": "ana@correo.com", "contrasena": "clave1234"}


@pytest.fixture
def db():
    base = mongomock.MongoClient().famihogar
    sembrar(base, ADMIN["contrasena"])
    return base


@pytest.fixture
def app(db):
    contador = count(1)
    return create_app(db, secret_key="clave-de-prueba",
                      ahora=lambda: AHORA,
                      generar_id=lambda p: f"{p}-{next(contador)}")


@pytest.fixture
def client(app):
    return app.test_client()


def token_de(client, correo, contrasena):
    respuesta = client.post("/api/auth/login",
                            json={"correo": correo,
                                  "contrasena": contrasena})
    return respuesta.get_json()["token"]


@pytest.fixture
def cliente(client):
    client.post("/api/auth/registro", json=CLIENTE)
    token = token_de(client, CLIENTE["correo"], CLIENTE["contrasena"])
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def admin(client):
    token = token_de(client, ADMIN["correo"], ADMIN["contrasena"])
    return {"Authorization": f"Bearer {token}"}
