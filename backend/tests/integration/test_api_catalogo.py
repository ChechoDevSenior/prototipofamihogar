def ids(respuesta):
    return [p["id"] for p in respuesta.get_json()]


def test_catalogo_trae_los_10_productos_con_precio_por_unidad(client):
    respuesta = client.get("/api/productos")
    producto = respuesta.get_json()[0]

    assert respuesta.status_code == 200
    assert len(respuesta.get_json()) == 10
    assert set(producto["precio_por_unidad"]) == {"valor", "etiqueta"}


def test_catalogo_filtra_por_categoria(client):
    respuesta = client.get("/api/productos?categoria=Cocina")

    assert sorted(ids(respuesta)) == ["p4", "p5"]


def test_catalogo_busca_por_marca(client):
    respuesta = client.get("/api/productos?q=suavitel")

    assert ids(respuesta) == ["p9"]


def test_catalogo_ordena_por_precio(client):
    precios = [p["precio"] for p in
               client.get("/api/productos?orden=precio").get_json()]

    assert precios == sorted(precios)


def test_cotizacion_calcula_totales_y_vence_en_5_dias_habiles(client):
    respuesta = client.post("/api/cotizaciones", json={
        "items": [{"producto_id": "p4", "cantidad": 2}]})

    cuerpo = respuesta.get_json()
    assert respuesta.status_code == 201
    assert cuerpo["totales"]["subtotal"] == 17800
    assert cuerpo["vence"] == "2026-11-06"


def test_cotizacion_con_producto_inexistente_da_404(client):
    respuesta = client.post("/api/cotizaciones", json={
        "items": [{"producto_id": "nada", "cantidad": 1}]})

    assert respuesta.status_code == 404


def test_cotizacion_con_producto_agotado_da_409(client):
    respuesta = client.post("/api/cotizaciones", json={
        "items": [{"producto_id": "p3", "cantidad": 1}]})

    assert respuesta.status_code == 409
    assert respuesta.get_json()["error"] == "producto_no_disponible"
