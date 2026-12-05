from famihogar.dominio.result import Result


def autenticar(correo: str, contrasena: str, repo_usuarios) -> Result:
    """Devuelve el usuario si el correo existe y la contraseña coincide."""
    usuario = repo_usuarios.buscar((correo or "").lower())
    if usuario is None:
        return Result.fallo("credenciales_invalidas")
    if not usuario.verificar_contrasena(contrasena or ""):
        return Result.fallo("credenciales_invalidas")
    return Result.exito(usuario)
