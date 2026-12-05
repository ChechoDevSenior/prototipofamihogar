from famihogar.dominio.result import Result


def ajustar_stock(producto_id: str, stock, repo_productos) -> Result:
    producto = repo_productos.buscar(producto_id)
    if producto is None:
        return Result.fallo("producto_no_encontrado")
    ajustado = producto.ajustar_stock(stock)
    if ajustado.ok:
        repo_productos.guardar(producto)
    return ajustado
