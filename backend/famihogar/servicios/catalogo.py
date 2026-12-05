from famihogar.dominio.producto import Producto

ORDENES = {
    "unidad": (lambda p: p.precio_por_unidad()[0], False),
    "precio": (lambda p: p.precio, False),
    "valoracion": (lambda p: p.valoracion, True),
}


def _coincide(producto: Producto, q: str, categoria: str | None) -> bool:
    if categoria and producto.categoria != categoria:
        return False
    texto = f"{producto.nombre} {producto.marca}".lower()
    return q.lower() in texto


def listar_productos(repo_productos, q: str = "",
                     categoria: str | None = None,
                     orden: str = "unidad") -> list[Producto]:
    """Catálogo filtrado por texto y categoría, ordenado según `orden`."""
    clave, descendente = ORDENES.get(orden, ORDENES["unidad"])
    productos = [p for p in repo_productos.listar()
                 if _coincide(p, q or "", categoria)]
    return sorted(productos, key=clave, reverse=descendente)
