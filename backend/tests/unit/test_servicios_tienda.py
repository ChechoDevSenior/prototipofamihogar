from datetime import timedelta

from famihogar.servicios.catalogo import listar_productos
from famihogar.servicios.compras import armar_carrito
from famihogar.servicios.cuentas import autenticar
from famihogar.servicios.registro import registrar_usuario
from tests.conftest import RepoEnMemoria, un_producto


class RepoProductos(RepoEnMemoria):
    def __init__(self, *productos):
        super().__init__("id")
        for producto in productos:
            self.guardar(producto)

    def listar(self):
        return list(self.items.values())


def catalogo():
    barato = un_producto(id="a", precio=10000, tamano=2000)
    caro = un_producto(id="b", precio=9000, tamano=500)
    caro.categoria, caro.nombre = "Cocina", "Lavaloza"
    caro.valoracion = 4.9
    return RepoProductos(barato, caro)


def test_listar_ordena_por_precio_por_unidad_por_defecto():
    ids = [p.id for p in listar_productos(catalogo())]

    assert ids == ["a", "b"]


def test_listar_filtra_por_categoria_y_texto():
    repo = catalogo()

    assert [p.id for p in listar_productos(repo, categoria="Cocina")] == ["b"]
    assert [p.id for p in listar_productos(repo, q="lavaloza")] == ["b"]


def test_listar_ordena_por_precio_y_por_valoracion():
    repo = catalogo()

    assert [p.id for p in listar_productos(repo, orden="precio")] == \
        ["b", "a"]
    assert [p.id for p in listar_productos(repo, orden="valoracion")] == \
        ["b", "a"]


def test_armar_carrito_con_items_validos():
    resultado = armar_carrito([{"producto_id": "a", "cantidad": 2}],
                              catalogo())

    assert resultado.ok is True
    assert resultado.valor.cantidad_de("a") == 2


def test_armar_carrito_con_producto_inexistente_falla():
    resultado = armar_carrito([{"producto_id": "zz", "cantidad": 1}],
                              catalogo())

    assert resultado.error == "producto_no_encontrado"


def test_armar_carrito_con_items_mal_formados_falla():
    for items in (None, "x", [{"producto_id": "a"}],
                  [{"producto_id": "a", "cantidad": "2"}]):
        assert armar_carrito(items, catalogo()).error == "datos_invalidos"


def test_armar_carrito_que_supera_el_stock_falla():
    resultado = armar_carrito([{"producto_id": "a", "cantidad": 99}],
                              catalogo())

    assert resultado.error == "stock_insuficiente"


def test_autenticar_con_clave_correcta_e_incorrecta():
    repo = RepoEnMemoria("correo")
    registrar_usuario({"nombres": "Ana", "apellidos": "P",
                       "correo": "ana@correo.com",
                       "contrasena": "clave1234"}, repo)

    assert autenticar("ANA@correo.com", "clave1234", repo).ok is True
    assert autenticar("ana@correo.com", "mala", repo).error == \
        "credenciales_invalidas"
    assert autenticar("otro@correo.com", "x", repo).error == \
        "credenciales_invalidas"
