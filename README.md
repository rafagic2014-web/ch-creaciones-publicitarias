# CH Creaciones Publicitarias

Catálogo web y cotizador para una imprenta publicitaria en Ecuador. Los precios cambian con frecuencia, por lo que el sitio no los publica: el cliente arma una **lista de cotización**, la envía, y el administrador responde por WhatsApp.

- **Frontend:** Angular 22 (`frontend-angular/`)
- **Backend:** Node.js + Express + MySQL (`Backend/`)
- `Frontend/` contiene la versión anterior en React; no se usa.

## Cómo funciona

1. El cliente explora el catálogo (productos y variantes) sin ver precios.
2. Inicia sesión, añade productos a su **lista de cotización** y envía la solicitud.
3. La solicitud se guarda en MySQL, se avisa por correo al administrador y se abre WhatsApp con el detalle.
4. El administrador gestiona productos, categorías (con fotos) y solicitudes (estados: nueva, cotizada, cerrada).

## Estructura

```
Backend/
  src/
    server_express.js
    bd/            conexión a MySQL y ch_creaciones.sql (base de datos)
    routes/  controllers/  middlewares/  lib/correo.js
  uploads/       fotos subidas desde el panel
frontend-angular/src/app/
  core/          servicios, interceptor y guards
  shared/        layout, producto-card, hero-carrusel, seccion-titulo, pipe imagenUrl
  features/      catalogo, login, carrito, solicitudes, admin, admin-solicitudes
  models/        interfaces TypeScript
```

## Requisitos

- Node.js 22 o superior (probado con 24)
- MySQL 8 (o compatible)

## Instalación

1. **Base de datos:** crea la base `ch_creaciones_publicitarias` e importa `Backend/src/bd/ch_creaciones.sql`.
2. **Backend:** copia `Backend/.env.example` a `Backend/.env` y completa los valores.
3. **Iniciar todo (Windows):** doble clic en `iniciar.bat`. Abre `http://localhost:4200`.

O manualmente, en dos terminales:

```
cd Backend            && npm install && npm run dev
cd frontend-angular   && npm install && npm start
```

El backend corre en `http://localhost:4000` y el frontend en `http://localhost:4200`.

## Cuenta de administrador

Regístrate desde el sitio y asigna el rol en MySQL:

```sql
UPDATE usuarios SET rol = 'admin' WHERE id = 1;
```

## API principal

| Ruta | Método | Acceso |
|---|---|---|
| `/api/productos`, `/api/categorias` | GET | Público (sin precios) |
| `/api/productos` | POST, PUT | Administrador |
| `/api/cotizaciones` | POST | Cliente con sesión |
| `/api/cotizaciones/mias` | GET | Cliente con sesión |
| `/api/cotizaciones/admin` | GET | Administrador |
| `/api/cotizaciones/:id/estado` | PATCH | Administrador |

## Conceptos de Angular aplicados

Entornos y estructura, componentes (`@Input`, `@Output`, `ng-content`, ciclo de vida), signals y pipes, eventos (`@HostListener`, `@for`, `@empty`) y estilos (SCSS, `ngClass`, temas). Detalle en la presentación `CH_Creaciones_Angular_presentacion.pptx`.
