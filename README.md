# La Vaca — Frontend

Aplicación web para juntar dinero entre varios participantes (**La Vaca**), desarrollada con **Vue 3**, **TypeScript** y **SCSS** siguiendo **Atomic Design** y **Screaming Architecture**. Conectada directamente al backend real ([`grupo1_rios_vazquez`](https://github.com/Arquitectura-de-Software-ESPAM-MFL/grupo1_rios_vazquez)).

- **Repositorio GitHub:** https://github.com/Desarrollo-De-Software-ESPAM/la-vaca-vue-rios-vazquez
- **Asignatura:** Desarrollo Web · Unidad III · Actividad intermedia 1 [RC]

## Integrantes y Distribución de Trabajo

| Integrante | Cuenta GitHub | Responsabilidad |
|---|---|---|
| Geovanny Francisco Ríos Rodríguez | `riroguez-espam` | Base de estilos SCSS (`tokens`, `reset`, `utilities`), Átomos (`BaseButton`, `BaseInput`, `BaseLabel`, `BaseBadge`, `ProgressBar`, `BaseChip`), Moléculas (`FormField`, `VacaProgress`, `MemberChip`, `ActionToolbar`), Módulos `pools` (vacas) y `contributions` (aportes) |
| Alex Vázquez | `Winnova26EC` | Organismos (`Navbar`, `AppFooter`, `PoolCard`, `PoolList`, `LoginForm`, `UserMenu`, `ToastContainer`, `ConfirmDialog`), Plantillas (`AuthLayout`, `DashboardLayout`), Módulos `landing`, `auth`, `profile` y `errors` |

## Stack Tecnológico y Reglas de Diseño

- **Framework elegido:** Vue 3 (`<script setup lang="ts">`)
- **Lenguaje:** TypeScript (tipado estricto)
- **Estilos:** SCSS propio (`tokens.scss`, `reset.scss`, `utilities.scss`) con diseño **mobile-first desde `320px`** — **sin librerías externas de componentes** (sin Material, Bootstrap, PrimeNG, etc.)
- **Enrutamiento:** Vue Router (rutas *lazy-loaded* y *guards* de autenticación)
- **Empaquetador:** Vite
- **Pruebas:** Vitest + Vue Test Utils
- **Calidad:** `oxlint`, `eslint` y `vue-tsc`

## Estructura del Proyecto

La arquitectura combina **Atomic Design** (`src/design-system/`) con **Screaming Architecture** (`src/modules/`), evitando datos *mock* o *fixtures* en producción:

```text
src/
├── assets/            # Recursos estáticos optimizados (hero-illustration.webp)
├── styles/            # Base de estilos: tokens.scss, reset.scss, utilities.scss, main.scss
├── design-system/     # Sistema de diseño propio (Atomic Design, sin lógica de dominio)
│   ├── atoms/         # BaseButton, BaseInput, BaseLabel, BaseBadge, ProgressBar, BaseChip
│   ├── molecules/     # FormField, VacaProgress, MemberChip, ActionToolbar
│   ├── organisms/     # Navbar, AppFooter, PoolCard, PoolList, LoginForm, UserMenu, ToastContainer, ConfirmDialog
│   └── templates/     # AuthLayout, DashboardLayout (solo slots)
├── modules/           # Screaming Architecture — módulos por dominio de negocio
│   ├── landing/       # pages/, landing.routes.ts
│   ├── auth/          # components/, models/, services/, pages/, auth.routes.ts
│   ├── pools/         # components/, models/, services/, pages/, pools.routes.ts
│   ├── contributions/ # models/, services/, pages/, contributions.routes.ts
│   ├── profile/       # components/, models/, services/, pages/, profile.routes.ts
│   └── errors/        # pages/, errors.routes.ts
├── router/            # Composición global de rutas y guards (index.ts)
└── shared/            # Cliente HTTP nativo (http-client.ts), env.ts, validadores y notificaciones
```

Cada módulo de negocio contiene sus propias carpetas `models/`, `services/`, `components/` (solo piezas exclusivas del módulo), `pages/` y `<dominio>.routes.ts`. La carpeta `design-system/` nunca importa desde `modules/` ni `router/`.

## Módulos y Pantallas

- **`landing` (Inicio)**
  - `LandingPage` (`/`) — Presentación de La Vaca, flujo en 3 pasos, casos de uso universitarios y FAQs; con sesión iniciada carga las vacas reales del usuario.
- **`auth` (Autenticación)**
  - `LoginPage` (`/login`) — Inicio de sesión contra `POST /api/auth/login`.
  - `RegisterPage` (`/register`) — Registro de usuario contra `POST /api/auth/register`.
  - `ConfirmEmailPage` (`/confirm-email`) — Verificación y reenvío de confirmación de correo.
  - `ForgotPasswordPage` (`/forgot-password`) — Solicitud de enlace de recuperación.
  - `ResetPasswordPage` (`/reset-password`) — Restablecimiento de contraseña con token.
- **`pools` (Vacas)**
  - `PoolListPage` (`/pools`) — Listado de vacas del usuario (`GET /api/goals`).
  - `PoolCreatePage` (`/pools/new`) — Creación de nueva vaca con selector de emoji (`POST /api/goals`).
  - `PoolDetailPage` (`/pools/:id`) — Detalle de la vaca, barra superior `ActionToolbar` (`← Volver a mis vacas`, `Editar` y `Cerrar vaca` con `ConfirmDialog`), aprobación/rechazo de aportes, acciones de invitación (WhatsApp, correo, copiar enlace) y lista de miembros.
  - `PoolEditPage` (`/pools/:id/edit`) — Edición de vaca (`PATCH /api/goals/:id`).
  - `PoolJoinPage` (`/join/:inviteCode`) — Unirse a una vaca mediante código de invitación (`POST /api/goals/join`).
- **`contributions` (Aportes)**
  - `ContributionCreatePage` (`/pools/:id/contribute`) — Registro de aporte (`POST /api/contributions`).
- **`profile` (Perfil)**
  - `ProfilePage` (`/profile`) — Consulta y edición de perfil (`GET /api/users/me`, `PATCH /api/users/:id`), carga de avatar (`POST /api/users/me/avatar`) con `AvatarDropzone` y cambio de contraseña (`PATCH /api/users/me/password`).
- **`errors` (Manejo de errores)**
  - `NotFoundPage` (`/:pathMatch(.*)*`) — Página 404.
  - `ErrorFallbackPage` (`/error`) — Pantalla de respaldo ante errores inesperados.

## Integración con la API Real

Todo el flujo de datos se conecta directamente al backend `la-vaca-server` (PostgreSQL), sin *mocks* ni *fixtures* en código de producción.

1. Copia `.env.example` a `.env` y define la URL base de la API:
   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   ```
2. Asegúrate de tener corriendo el servidor `la-vaca-server` y PostgreSQL con sus migraciones aplicadas.

## Flujo de Trabajo Colaborativo

- Repositorio compartido en GitHub con commits firmados desde las cuentas de ambos integrantes (`riroguez-espam` y `Winnova26EC`).
- Desarrollo en ramas por funcionalidad (`feat/...`, `feature/...`) e integración hacia `main` mediante Pull Requests / merges descriptivos.
- Convención de commits semánticos: `feat(atoms): ...`, `feat(pools): ...`, `fix(...): ...`.

## Comandos de Desarrollo

```sh
# Instalar dependencias
npm install

# Servidor de desarrollo
npm run dev

# Ejecutar pruebas unitarias y de integración (Vitest)
npm run test

# Ejecutar pruebas con reporte de cobertura
npm run test:coverage

# Linter (oxlint + eslint)
npm run lint

# Verificación de tipos y compilación de producción
npm run build
```

## Empaquetado (`.zip`)

Para generar el archivo `.zip` de entrega, **excluir `node_modules/`**, **`dist/`** y archivos temporales (`.git/`, `.env`, caches):

```sh
zip -r la-vaca-web.zip . -x "node_modules/*" "dist/*" ".git/*" ".env"
```
