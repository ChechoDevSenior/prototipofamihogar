/** Resultado de una operación que puede fallar por una regla de negocio. */
export class Resultado {
  private constructor(
    readonly ok: boolean,
    readonly error: string | null,
  ) {}

  static exito(): Resultado {
    return new Resultado(true, null);
  }

  static fallo(error: string): Resultado {
    return new Resultado(false, error);
  }
}
