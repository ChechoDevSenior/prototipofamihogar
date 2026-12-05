# FamiHogar

Tienda en línea de productos de aseo para el hogar en Usaquén (Bogotá):
catálogo con comparación de precio por litro o kilo, carrito, cotización en
PDF, pago por Nequi, corresponsal o efectivo, domicilio o recogida, PQRS y
panel de administración.

Proyecto de Software - Corporación Universitaria Iberoamericana, Ingeniería
de Software, 2026.

**Integrantes:** Jorge Armando Guzmán Lozano, Ronald David Zambrano Salas y
Sergio Arturo Peña Chaparro.

## Estructura del repositorio

| Carpeta | Qué contiene | Tecnología |
|---|---|---|
| `backend/` | API REST, reglas de negocio y pruebas | Python 3.11+, Flask, MongoDB |
| `frontend/` | Aplicación web | Angular 22, TypeScript |
| `src/` (raíz) | Prototipo funcional de la actividad 4 | React, TanStack Start (Lovable) |

```
┌─────────────┐  HTTP/JSON  ┌──────────────────────────────┐   ┌──────────┐
│  Angular    │ ──────────► │ Flask                        │──►│ MongoDB  │
│  :4200      │  token      │ api → servicios → dominio    │   │ :27017   │
└─────────────┘             │        infraestructura (repos)│   └──────────┘
                            └──────────────────────────────┘
```

## Cómo correr el proyecto

1. **MongoDB** en `mongodb://localhost:27017` (local o con Docker):

   ```bash
   docker run -d --name famihogar-mongo -p 27017:27017 mongo:7
   ```

2. **Backend** (http://localhost:5000):

   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate        # Windows (Linux/Mac: source .venv/bin/activate)
   pip install -r requirements.txt
   python run.py
   ```

   Al arrancar carga los 10 productos de ejemplo y crea el usuario
   administrador `admin@famihogar.co` con la contraseña de la variable
   `ADMIN_PASSWORD` (por defecto `admin1234`, solo para desarrollo).

   | Variable | Por defecto |
   |---|---|
   | `MONGO_URI` | `mongodb://localhost:27017` |
   | `MONGO_DB` | `famihogar` |
   | `SECRET_KEY` | `cambiar-en-produccion` |
   | `ADMIN_PASSWORD` | `admin1234` |
   | `PORT` | `5000` |

3. **Frontend** (http://localhost:4200):

   ```bash
   cd frontend
   npm install
   npm start
   ```

## Pruebas

```bash
cd backend && python -m pytest -q          # unitarias + integración (mongomock)
cd frontend && npm test -- --watch=false   # modelos del frontend (Vitest)
```

## Reglas de negocio

| Regla | Dónde |
|---|---|
| Comparación por precio por litro, kilo o unidad | `Producto` |
| No se vende más de lo que hay en stock; agotado = "Producto no disponible" | `Carrito` (backend y frontend) |
| Total = Σ(precio × cantidad) + $5.000 de domicilio − descuentos | `Totales` |
| Cotización con precio reservado por 5 días hábiles | `Cotizacion` |
| Nequi y corresponsal requieren comprobante y validación; efectivo se confirma | `Pedido` |
| Pago rechazado: el cliente tiene 24 horas para reenviar el comprobante | `Pedido` |
| Estados: Pendiente → Confirmado → En camino / Listo para recoger → Entregado | `Pedido` |
| PQRS con radicado y respuesta en máximo 48 horas | `Pqrs` |
| Contraseña de mínimo 8 caracteres guardada con hash (PBKDF2 + sal) | `Usuario` |

## API

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/api/auth/registro` | Público |
| POST | `/api/auth/login` | Público |
| GET | `/api/productos?q=&categoria=&orden=unidad\|precio\|valoracion` | Público |
| POST | `/api/cotizaciones` | Público |
| POST | `/api/pqrs` | Público |
| POST | `/api/pedidos` | Cliente |
| GET | `/api/pedidos/mios` | Cliente |
| POST | `/api/pedidos/<id>/comprobante` | Cliente |
| GET | `/api/admin/pedidos` | Administrador |
| POST | `/api/admin/pedidos/<id>/aprobar\|rechazar\|despachar\|entregar` | Administrador |
| PATCH | `/api/admin/productos/<id>/stock` | Administrador |
| GET | `/api/admin/pqrs` | Administrador |
| POST | `/api/admin/pqrs/<id>/responder` | Administrador |

Los errores responden `{"error": "<codigo>"}`: 400 datos inválidos, 401 sin
sesión, 403 sin permiso, 404 no existe y 409 conflicto con una regla de
negocio (sin stock, correo duplicado, transición de estado no permitida).

## Prototipo de la actividad 4

El prototipo funcional hecho con Lovable sigue en la raíz (`src/`,
`package.json`). Publicado en https://prototipofamihogar.lovable.app.

```bash
npm install
npm run dev
```
