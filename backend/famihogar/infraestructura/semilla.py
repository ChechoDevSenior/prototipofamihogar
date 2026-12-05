"""Datos iniciales: catálogo del prototipo y usuario administrador."""
from famihogar.dominio.producto import Producto
from famihogar.dominio.usuario import Usuario
from famihogar.infraestructura.repositorios import (RepoProductos,
                                                    RepoUsuarios)

ADMIN_CORREO = "admin@famihogar.co"

PRODUCTOS = [
    ("p1", "Detergente líquido", "Ariel", "Ropa", 32900, 3000, "ml", 25,
     4.7, ["concentrado"], "🧴"),
    ("p2", "Detergente líquido", "Fab", "Ropa", 21500, 2000, "ml", 18,
     4.3, ["biodegradable"], "🧴"),
    ("p3", "Detergente en polvo", "Rindex", "Ropa", 18900, 2000, "g", 0,
     4.1, [], "📦"),
    ("p4", "Lavaloza crema", "Axion", "Cocina", 8900, 450, "g", 40,
     4.6, ["concentrado"], "🍽️"),
    ("p5", "Lavaloza líquido", "Dersa", "Cocina", 7200, 500, "ml", 30,
     4.2, ["biodegradable", "hipoalergénico"], "🍽️"),
    ("p6", "Limpiador multiusos", "Fabuloso", "Pisos", 11900, 2000, "ml",
     22, 4.5, [], "🧽"),
    ("p7", "Limpiador multiusos", "Mr. Músculo", "Pisos", 9800, 900, "ml",
     12, 4.4, ["concentrado"], "🧽"),
    ("p8", "Blanqueador", "Clorox", "Baño", 6900, 1000, "ml", 35, 4.8, [],
     "🫧"),
    ("p9", "Suavizante", "Suavitel", "Ropa", 14500, 1500, "ml", 3, 4.6,
     ["hipoalergénico"], "🌸"),
    ("p10", "Papel higiénico x12", "Familia", "Baño", 23900, 12, "und", 50,
     4.7, [], "🧻"),
]


def sembrar(db, contrasena_admin: str) -> None:
    """Carga productos y admin solo si todavía no existen."""
    productos = RepoProductos(db.productos)
    for fila in PRODUCTOS:
        if productos.buscar(fila[0]) is None:
            productos.guardar(Producto.crear(*fila).valor)
    usuarios = RepoUsuarios(db.usuarios)
    if usuarios.buscar(ADMIN_CORREO) is None:
        admin = Usuario.crear("Administrador", "FamiHogar", ADMIN_CORREO,
                              contrasena_admin, rol="admin")
        usuarios.guardar(admin.valor)
