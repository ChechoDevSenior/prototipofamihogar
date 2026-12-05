# FamiHogar - Backend (Flask)

API del prototipo FamiHogar: catálogo de productos de aseo, carrito,
cotización, pedidos con validación de pago, PQRS y registro de usuarios.

## Estructura

```
backend/
  famihogar/
    dominio/          clases del negocio (Producto, Carrito, Pedido, Pqrs...)
    servicios/        casos de uso que coordinan dominio y repositorios
    infraestructura/  repositorios MongoDB
    api/              endpoints Flask
  tests/
    unit/             pruebas del dominio y los servicios
```

El dominio no depende de Flask ni de MongoDB. Los errores esperables del
negocio (sin stock, dirección inválida, correo duplicado) se devuelven con
`Result`; las excepciones quedan para fallas de infraestructura.

## Cómo correrlo

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows (en Linux/Mac: source .venv/bin/activate)
pip install -r requirements.txt
python -m pytest -q
```

## Reglas de negocio cubiertas

| Regla | Clase |
|---|---|
| Precio por litro, kilo o unidad para comparar | `Producto` |
| No se agrega más de lo que hay en stock | `Carrito` |
| Total = subtotal + $5.000 de domicilio - descuento | `Totales` |
| Cotización válida por 5 días hábiles | `Cotizacion` |
| Nequi o corresponsal requieren comprobante; efectivo se confirma | `Pedido` |
| Pago rechazado: 24 horas para reenviar el comprobante | `Pedido` |
| PQRS con respuesta en máximo 48 horas | `Pqrs` |
| Contraseña de mínimo 8 caracteres guardada con hash | `Usuario` |
