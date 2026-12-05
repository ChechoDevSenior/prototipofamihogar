from tests.integration.conftest import CLIENTE


def test_registro_y_login_devuelven_token(client):
    registro = client.post("/api/auth/registro", json=CLIENTE)
    login = client.post("/api/auth/login",
                        json={"correo": CLIENTE["correo"],
                              "contrasena": CLIENTE["contrasena"]})

    assert registro.status_code == 201
    assert "contrasena" not in registro.get_json()
    assert login.status_code == 200
    assert login.get_json()["rol"] == "cliente"
    assert login.get_json()["token"]


def test_registro_duplicado_da_409(client):
    client.post("/api/auth/registro", json=CLIENTE)

    respuesta = client.post("/api/auth/registro", json=CLIENTE)

    assert respuesta.status_code == 409
    assert respuesta.get_json()["error"] == "correo_duplicado"


def test_registro_con_contrasena_corta_da_400(client):
    respuesta = client.post("/api/auth/registro",
                            json={**CLIENTE, "contrasena": "123"})

    assert respuesta.status_code == 400
    assert respuesta.get_json()["error"] == "contrasena_corta"


def test_login_con_clave_mala_da_401(client):
    client.post("/api/auth/registro", json=CLIENTE)

    respuesta = client.post("/api/auth/login",
                            json={"correo": CLIENTE["correo"],
                                  "contrasena": "otra"})

    assert respuesta.status_code == 401


def test_token_alterado_da_401(client):
    respuesta = client.get("/api/pedidos/mios",
                           headers={"Authorization": "Bearer falso"})

    assert respuesta.status_code == 401


def test_cuerpo_que_no_es_json_da_400(client):
    respuesta = client.post("/api/auth/registro", data="hola",
                            content_type="text/plain")

    assert respuesta.status_code == 400
