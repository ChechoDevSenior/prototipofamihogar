/** Mensajes en lenguaje simple para cada código de error de la API. */
const MENSAJES: Record<string, string> = {
  producto_no_disponible: 'Producto no disponible',
  stock_insuficiente: 'No hay más unidades en stock',
  cantidad_invalida: 'La cantidad no es válida',
  carrito_vacio: 'Tu carrito está vacío',
  direccion_invalida: 'Escribe la dirección de entrega',
  comprobante_requerido: 'Adjunta el comprobante de pago',
  correo_invalido: 'El correo no es válido',
  contrasena_corta: 'La contraseña debe tener mínimo 8 caracteres',
  correo_duplicado: 'Ya existe una cuenta con ese correo',
  credenciales_invalidas: 'Correo o contraseña incorrectos',
  no_autenticado: 'Inicia sesión para continuar',
  no_autorizado: 'No tienes permiso para esta acción',
  transicion_invalida: 'Esa acción no aplica en el estado actual del pedido',
  plazo_vencido: 'Pasaron las 24 horas para corregir el comprobante',
  ya_respondida: 'Esta PQRS ya fue respondida',
  mensaje_vacio: 'Escribe el mensaje',
  tipo_invalido: 'Elige el tipo de solicitud',
  stock_invalido: 'El stock debe ser un número entero de 0 o más',
  producto_no_encontrado: 'El producto ya no existe',
};

export function mensajeDeError(codigo: string | null | undefined): string {
  return (codigo && MENSAJES[codigo]) || 'No pudimos completar la acción, intenta de nuevo';
}
