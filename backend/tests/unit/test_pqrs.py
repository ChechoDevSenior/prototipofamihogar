from datetime import timedelta

import pytest

from famihogar.dominio.pqrs import Pqrs


def radicar(ahora, tipo="Queja", correo="ana@correo.com",
            mensaje="Llegó incompleto"):
    return Pqrs.radicar("PQRS-1", tipo, correo, mensaje, ahora)


def test_radicar_pqrs_valida_da_48_horas_de_plazo(ahora):
    resultado = radicar(ahora)

    assert resultado.ok is True
    assert resultado.valor.fecha_limite == ahora + timedelta(hours=48)


@pytest.mark.parametrize("campos, error", [
    ({"tipo": "Felicitación"}, "tipo_invalido"),
    ({"correo": "ana.correo.com"}, "correo_invalido"),
    ({"mensaje": "   "}, "mensaje_vacio"),
])
def test_radicar_con_datos_invalidos_falla(ahora, campos, error):
    resultado = radicar(ahora, **campos)

    assert resultado.ok is False
    assert resultado.error == error


def test_responder_guarda_la_respuesta(ahora):
    pqrs = radicar(ahora).valor

    resultado = pqrs.responder("Le enviamos el faltante hoy")

    assert resultado.ok is True
    assert pqrs.respuesta == "Le enviamos el faltante hoy"


def test_no_se_responde_dos_veces(ahora):
    pqrs = radicar(ahora).valor
    pqrs.responder("Primera respuesta")

    resultado = pqrs.responder("Segunda")

    assert resultado.ok is False
    assert resultado.error == "ya_respondida"
