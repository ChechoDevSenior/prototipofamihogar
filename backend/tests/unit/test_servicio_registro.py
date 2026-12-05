from famihogar.servicios.registro import registrar_usuario
from tests.conftest import RepoEnMemoria

DATOS = {"nombres": "Ana", "apellidos": "Pérez",
         "correo": "ana@correo.com", "contrasena": "clave1234"}


def test_registrar_usuario_nuevo_lo_guarda():
    repo = RepoEnMemoria("correo")

    resultado = registrar_usuario(DATOS, repo)

    assert resultado.ok is True
    assert repo.buscar("ana@correo.com") is not None


def test_registrar_correo_existente_falla_sin_guardar_otro():
    repo = RepoEnMemoria("correo")
    registrar_usuario(DATOS, repo)

    resultado = registrar_usuario(DATOS, repo)

    assert resultado.ok is False
    assert resultado.error == "correo_duplicado"
    assert len(repo.items) == 1


def test_datos_invalidos_no_llegan_al_repositorio():
    repo = RepoEnMemoria("correo")

    resultado = registrar_usuario({**DATOS, "contrasena": "x"}, repo)

    assert resultado.ok is False
    assert repo.items == {}
