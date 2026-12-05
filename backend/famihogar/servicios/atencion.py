from datetime import datetime
from typing import Callable

from famihogar.dominio.pqrs import Pqrs
from famihogar.dominio.result import Result


def radicar_pqrs(datos: dict, repo_pqrs, ahora: datetime,
                 generar_id: Callable[[str], str]) -> Result:
    radicada = Pqrs.radicar(generar_id("PQRS"), datos.get("tipo", ""),
                            datos.get("correo", ""),
                            datos.get("mensaje", ""), ahora)
    if radicada.ok:
        repo_pqrs.guardar(radicada.valor)
    return radicada


def responder_pqrs(pqrs_id: str, texto: str, repo_pqrs) -> Result:
    pqrs = repo_pqrs.buscar(pqrs_id)
    if pqrs is None:
        return Result.fallo("pqrs_no_encontrada")
    respondida = pqrs.responder(texto or "")
    if not respondida.ok:
        return respondida
    repo_pqrs.guardar(pqrs)
    return Result.exito(pqrs)
