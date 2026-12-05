from famihogar.dominio.result import Result
from famihogar.dominio.usuario import Usuario


def registrar_usuario(datos: dict, repo_usuarios) -> Result:
    """Crea el usuario si los datos son válidos y el correo es nuevo."""
    creado = Usuario.crear(datos.get("nombres", ""),
                           datos.get("apellidos", ""),
                           datos.get("correo", ""),
                           datos.get("contrasena", ""))
    if not creado.ok:
        return creado
    if repo_usuarios.buscar(creado.valor.correo):
        return Result.fallo("correo_duplicado")
    repo_usuarios.guardar(creado.valor)
    return creado
