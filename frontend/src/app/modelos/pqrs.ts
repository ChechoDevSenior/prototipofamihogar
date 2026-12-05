export type TipoPqrs = 'Petición' | 'Queja' | 'Reclamo' | 'Sugerencia';

export interface Pqrs {
  id: string;
  fecha: string;
  tipo: TipoPqrs;
  correo: string;
  mensaje: string;
  fecha_limite: string;
  respuesta: string | null;
}
