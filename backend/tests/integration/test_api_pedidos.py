PEDIDO_EFECTIVO = {"items": [{"producto_id": "p1", "cantidad": 2}],
                   "entrega": "domicilio",
                   "direccion": "Cra 19 #140-20",
                   "pago": "efectivo"}


def stock(db, producto_id):
    return db.productos.find_one({"_id": producto_id})["stock"]


def test_pedido_en_efectivo_queda_confirmado_y_baja_stock(client, db,
                                                          cliente):
    respuesta = client.post("/api/pedidos", json=PEDIDO_EFECTIVO,
                            headers=cliente)

    cuerpo = respuesta.get_json()
    assert respuesta.status_code == 201
    assert cuerpo["estado"] == "Confirmado"
    assert cuerpo["totales"]["total"] == 32900 * 2 + 5000
    assert stock(db, "p1") == 23


def test_pedido_nequi_sin_comprobante_no_toca_nada(client, db, cliente):
    respuesta = client.post("/api/pedidos",
                            json={**PEDIDO_EFECTIVO, "pago": "nequi"},
                            headers=cliente)

    assert respuesta.status_code == 400
    assert respuesta.get_json()["error"] == "comprobante_requerido"
    assert stock(db, "p1") == 25
    assert db.pedidos.count_documents({}) == 0


def test_pedido_que_supera_el_stock_da_409(client, cliente):
    pedido = {**PEDIDO_EFECTIVO,
              "items": [{"producto_id": "p9", "cantidad": 4}]}

    respuesta = client.post("/api/pedidos", json=pedido, headers=cliente)

    assert respuesta.status_code == 409


def test_pedido_sin_token_da_401(client):
    respuesta = client.post("/api/pedidos", json=PEDIDO_EFECTIVO)

    assert respuesta.status_code == 401


def test_mis_pedidos_solo_trae_los_del_cliente(client, cliente):
    client.post("/api/pedidos", json=PEDIDO_EFECTIVO, headers=cliente)

    respuesta = client.get("/api/pedidos/mios", headers=cliente)

    assert respuesta.status_code == 200
    assert [p["id"] for p in respuesta.get_json()] == ["PED-1"]
