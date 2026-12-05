import { HttpErrorResponse } from '@angular/common/http';
import { mensajeDeError } from '../modelos/mensajes';

/** Saca el código de error que manda Flask ({"error": "..."}). */
export function mensajeHttp(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.status === 0) {
    return 'No hay conexión con el servidor';
  }
  const codigo = error instanceof HttpErrorResponse ? error.error?.error : null;
  return mensajeDeError(codigo);
}
