import pytest

from famihogar.dominio.usuario import Usuario


def crear(correo="ana@correo.com", contrasena="clave1234"):
    return Usuario.crear("Ana", "Pérez", correo, contrasena)


def test_crear_usuario_valido_no_guarda_la_contrasena_en_claro():
    resultado = crear()

    assert resultado.ok is True
    assert resultado.valor.hash_contrasena != "clave1234"


def test_verificar_contrasena_correcta_e_incorrecta():
    usuario = crear().valor

    assert usuario.verificar_contrasena("clave1234") is True
    assert usuario.verificar_contrasena("otra") is False


@pytest.mark.parametrize("correo", ["ana", "ana@", "@correo.com", ""])
def test_correo_invalido_falla(correo):
    resultado = crear(correo=correo)

    assert resultado.ok is False
    assert resultado.error == "correo_invalido"


def test_contrasena_de_menos_de_8_caracteres_falla():
    resultado = crear(contrasena="corta12")

    assert resultado.ok is False
    assert resultado.error == "contrasena_corta"
