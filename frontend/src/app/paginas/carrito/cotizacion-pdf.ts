import { cop } from '../../modelos/formato';
import { Carrito } from '../../modelos/carrito';
import { Cotizacion } from '../../servicios/api.service';

/** Genera y descarga el PDF de la cotización que devolvió la API. */
export async function descargarCotizacion(cotizacion: Cotizacion, carrito: Carrito): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  const vence = new Date(`${cotizacion.vence}T00:00:00`).toLocaleDateString('es-CO');
  doc.setFontSize(20).text('FamiHogar - Cotización', 14, 20);
  doc.setFontSize(11).text(`N° ${cotizacion.id}   Fecha: ${new Date(cotizacion.fecha).toLocaleDateString('es-CO')}`, 14, 30);
  doc.text(`Vigencia: hasta ${vence} (5 días hábiles, precio reservado)`, 14, 37);
  let y = 50;
  doc.setFont('helvetica', 'bold').text('Producto', 14, y).text('Cant.', 120, y).text('Subtotal', 160, y);
  doc.setFont('helvetica', 'normal');
  for (const linea of carrito.lineas) {
    y += 8;
    doc.text(`${linea.producto.descripcion} (${linea.producto.tamano} ${linea.producto.unidad})`, 14, y);
    doc.text(String(linea.cantidad), 120, y);
    doc.text(cop(linea.subtotal), 160, y);
  }
    y += 12;
  doc.setFont('helvetica', 'normal');
  doc.text(`Subtotal productos: ${cop(cotizacion.totales.subtotal)}`, 120, y);

  y += 8;
  doc.text(`Domicilio: ${cop(cotizacion.totales.domicilio)}`, 120, y);

  y += 10;
  doc.setFont('helvetica', 'bold');
  doc.text(`TOTAL: ${cop(cotizacion.totales.total)}`, 120, y);

  doc.save('cotizacion-famihogar.pdf');
}
