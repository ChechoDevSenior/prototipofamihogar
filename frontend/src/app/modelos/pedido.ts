export type EstadoPedido =
  | 'Pendiente de validación'
  | 'Pago rechazado'
  | 'Confirmado'
  | 'En camino'
  | 'Listo para recoger'
  | 'Entregado';

export interface Pedido {
  id: string;
  fecha: string;
  items: { producto_id: string; nombre: string; precio: number; cantidad: number }[];
  entrega: 'domicilio' | 'recoger';
  direccion: string | null;
  pago: 'nequi' | 'corresponsal' | 'efectivo';
  comprobante: string | null;
  totales: { subtotal: number; domicilio: number; descuento: number; total: number };
  estado: EstadoPedido;
  plazo_reenvio: string | null;
  cliente: string | null;
}

/** Acciones que el administrador puede hacer en cada estado. */
export const ACCIONES_POR_ESTADO: Record<EstadoPedido, { accion: string; texto: string }[]> = {
  'Pendiente de validación': [
    { accion: 'aprobar', texto: 'Aprobar pago' },
    { accion: 'rechazar', texto: 'Rechazar pago' },
  ],
  'Pago rechazado': [],
  Confirmado: [{ accion: 'despachar', texto: 'Despachar' }],
  'En camino': [{ accion: 'entregar', texto: 'Marcar entregado' }],
  'Listo para recoger': [{ accion: 'entregar', texto: 'Marcar entregado' }],
  Entregado: [],
};

export function puedeReenviar(pedido: Pedido, ahora = new Date()): boolean {
  if (pedido.estado !== 'Pago rechazado' || !pedido.plazo_reenvio) return false;
  return ahora <= new Date(pedido.plazo_reenvio);
}
