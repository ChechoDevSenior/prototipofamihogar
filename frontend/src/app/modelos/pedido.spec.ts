import { ACCIONES_POR_ESTADO, Pedido, puedeReenviar } from './pedido';

function pedido(estado: Pedido['estado'], plazo: string | null): Pedido {
  return {
    id: 'PED-1', fecha: '2026-10-30T10:00:00', items: [], entrega: 'recoger',
    direccion: null, pago: 'nequi', comprobante: 'pago.png',
    totales: { subtotal: 0, domicilio: 0, descuento: 0, total: 0 },
    estado, plazo_reenvio: plazo, cliente: 'ana@correo.com',
  };
}

describe('Pedido', () => {
  const plazo = '2026-10-31T10:00:00';

  it('permite reenviar el comprobante dentro de las 24 horas', () => {
    expect(puedeReenviar(pedido('Pago rechazado', plazo), new Date('2026-10-31T09:00:00'))).toBe(true);
  });

  it('no permite reenviar fuera del plazo o en otro estado', () => {
    expect(puedeReenviar(pedido('Pago rechazado', plazo), new Date('2026-10-31T11:00:00'))).toBe(false);
    expect(puedeReenviar(pedido('Confirmado', plazo), new Date('2026-10-31T09:00:00'))).toBe(false);
  });

  it('un pedido entregado no tiene más acciones', () => {
    expect(ACCIONES_POR_ESTADO['Entregado']).toEqual([]);
  });
});
