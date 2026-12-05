from famihogar.dominio.result import Result


def test_exito_guarda_el_valor_y_no_tiene_error():
    resultado = Result.exito(42)

    assert resultado.ok is True
    assert resultado.valor == 42
    assert resultado.error is None


def test_fallo_guarda_el_codigo_de_error_y_no_tiene_valor():
    resultado = Result.fallo("stock_insuficiente")

    assert resultado.ok is False
    assert resultado.error == "stock_insuficiente"
    assert resultado.valor is None
