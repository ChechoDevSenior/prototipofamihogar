# FamiHogar - Frontend (Angular)

Interfaz web de FamiHogar construida con Angular 22 (componentes standalone y
signals). Consume la API Flask del directorio `backend/`.

## Estructura

```
src/app/
  modelos/     clases y tipos del negocio (Producto, Carrito, Pedido, Resultado)
  servicios/   ApiService (HTTP), sesión, carrito en el navegador, avisos, guardas
  paginas/     catalogo, carrito, pedidos, pqrs, ingreso, admin
  app.*        barra de navegación, rutas y configuración
```

El carrito vive en el navegador (`localStorage`) y aplica la misma regla de
stock que el backend. Al cotizar o confirmar el pedido se envían los productos
a la API, que vuelve a validar todo.

## Cómo correrlo

Requiere Node.js 22 o superior y el backend corriendo en `http://localhost:5000`.

```bash
cd frontend
npm install
npm start            # http://localhost:4200
npm test -- --watch=false
npm run build
```

La dirección de la API está en `src/app/config.ts`.

## Pantallas

| Ruta | Pantalla | Quién |
|---|---|---|
| `/` | Catálogo con búsqueda, filtro, orden y comparador de hasta 3 productos | Todos |
| `/carrito` | Carrito, cotización en PDF, entrega y método de pago | Todos (confirmar pide sesión) |
| `/pedidos` | Mis pedidos y reenvío del comprobante rechazado | Cliente |
| `/pqrs` | Radicar peticiones, quejas, reclamos y sugerencias | Todos |
| `/ingreso` | Ingreso y registro | Todos |
| `/admin` | Validación de pagos, despachos, inventario y respuesta de PQRS | Administrador |
