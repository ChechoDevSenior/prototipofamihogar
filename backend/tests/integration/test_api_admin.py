PEDIDO_NEQUI = {"items": [{"producto_id": "p4", "cantidad": 1}],
                "entrega": "domicilio", "direccion": "Cra 19 #140-20",
                "pago": "nequi", "comprobante": "pago.png"}


def accion(client, admin, pedido_id, nombre):
    return client.post(f"/api/admin/pedidos/{pedido_id}/{nombre}",
                       headers=admin)


def test_cliente_no_puede_entrar_al_panel_admin(client, cliente):
    respuesta = client.get("/api/admin/pedidos", headers=cliente)

    assert respuesta.status_code == 403


def test_flujo_completo_de_validacion_de_pago(client, cliente, admin):
    pedido_id = client.post("/api/pedidos", json=PEDIDO_NEQUI,
                            headers=cliente).get_json()["id"]

    rechazo = accion(client, admin, pedido_id, "rechazar")
    reenvio = client.post(f"/api/pedidos/{pedido_id}/comprobante",
                          json={"comprobante": "pago2.png"},
                          headers=cliente)
    pasos = [accion(client, admin, pedido_id, n).get_json()["estado"]
             for n in ("aprobar", "despachar", "entregar")]

    assert rechazo.get_json()["estado"] == "Pago rechazado"
    assert reenvio.get_json()["estado"] == "Pendiente de validación"
    assert pasos == ["Confirmado", "En camino", "Entregado"]


def test_entregar_dos_veces_da_409(client, cliente, admin):
    pedido = {**PEDIDO_NEQUI, "pago": "efectivo", "comprobante": None}
    pedido_id = client.post("/api/pedidos", json=pedido,
                            headers=cliente).get_json()["id"]
    accion(client, admin, pedido_id, "despachar")
    accion(client, admin, pedido_id, "entregar")

    respuesta = accion(client, admin, pedido_id, "entregar")

    assert respuesta.status_code == 409


def test_accion_sobre_pedido_inexistente_da_404(client, admin):
    assert accion(client, admin, "PED-99", "aprobar").status_code == 404


def test_ajustar_stock(client, admin, db):
    valido = client.patch("/api/admin/productos/p3/stock",
                          json={"stock": 15}, headers=admin)
    negativo = client.patch("/api/admin/productos/p3/stock",
                            json={"stock": -2}, headers=admin)

    assert valido.status_code == 200
    assert negativo.status_code == 400
    assert db.productos.find_one({"_id": "p3"})["stock"] == 15


def test_pqrs_se_radica_y_se_responde_una_sola_vez(client, admin):
    radicada = client.post("/api/pqrs", json={
        "tipo": "Queja", "correo": "ana@correo.com",
        "mensaje": "Llegó incompleto"})
    pqrs_id = radicada.get_json()["id"]

    primera = client.post(f"/api/admin/pqrs/{pqrs_id}/responder",
                          json={"respuesta": "Enviamos el faltante"},
                          headers=admin)
    segunda = client.post(f"/api/admin/pqrs/{pqrs_id}/responder",
                          json={"respuesta": "Otra"}, headers=admin)

    assert radicada.status_code == 201
    assert radicada.get_json()["fecha_limite"] == "2026-11-01T10:00:00"
    assert primera.status_code == 200
    assert segunda.status_code == 409
    assert len(client.get("/api/admin/pqrs", headers=admin).get_json()) == 1
