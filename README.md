# La Vaca — Frontend

Aplicación web para juntar dinero entre varios participantes, construida con **Atomic Design** y **Screaming Architecture**.

## Stack Tecnológico

- **Framework:** Vue 3 (`<script setup lang="ts">`)
- **Lenguaje:** TypeScript
- **Estilos:** SCSS (tokens de diseño propios, sin librerías externas de componentes)
- **Enrutamiento:** Vue Router
- **Empaquetador:** Vite

## Estructura del Proyecto

```text
src/
├── styles/            # Base de estilos: tokens.scss, reset.scss, utilities.scss, main.scss
├── design-system/     # Sistema de diseño propio (Atomic Design)
│   ├── atoms/         # BaseButton, BaseInput, BaseLabel, BaseBadge, ProgressBar, BaseChip
│   ├── molecules/     # FormField, VacaProgress, MemberChip
│   ├── organisms/     # Navbar, PoolCard, PoolList, LoginForm
│   └── templates/     # AuthLayout, DashboardLayout
├── modules/           # Screaming Architecture por dominio (landing, auth, pools, contributions, profile)
└── core/              # Configuración global, rutas y conexión con API
```

## Integrantes y Distribución de Trabajo

| Integrante | Cuenta GitHub | Responsabilidad |
|---|---|---|
| Geovanny Francisco Ríos Rodríguez | `riroguez-espam` | Base de estilos SCSS (`tokens`, `reset`, `utilities`), Átomos (`BaseButton`, `BaseInput`, `BaseLabel`, `BaseBadge`, `ProgressBar`, `BaseChip`), Moléculas (`FormField`, `VacaProgress`, `MemberChip`), Módulos `pools` (vacas) y `contributions` (aportes) |
| Alex Vázquez | `Winnova26EC` | Organismos (`Navbar`, `PoolCard`, `PoolList`, `LoginForm`), Plantillas (`AuthLayout`, `DashboardLayout`), Módulos `landing`, `auth` y `profile` |

## Módulos y Pantallas

- `landing`:
  - `LandingPage` (`/`) — Pantalla de inicio según mockup
- `pools` (vacas):
  - `PoolListPage` (`/pools`) — Listado de vacas
  - `PoolCreatePage` (`/pools/new`) — Crear nueva vaca
  - `PoolDetailPage` (`/pools/:id`) — Detalle de vaca y aportes recientes
- `contributions` (aportes):
  - `ContributionCreatePage` (`/pools/:id/contribute`) — Registrar aporte
- `auth`:
  - `LoginPage` (`/login`) — Inicio de sesión
  - `RegisterPage` (`/register`) — Registro de usuario
- `profile`:
  - `ProfilePage` (`/profile`) — Perfil y edición de datos del usuario

## Empaquetado (.zip)

Al generar el archivo `.zip` para entrega, excluir **`node_modules/`**, **`dist/`** y archivos temporales.

## Comandos de Desarrollo

```sh
# Instalar dependencias
npm install

# Servidor de desarrollo
npm run dev

# Verificación de tipos y compilación de producción
npm run build

# Linter (oxlint + eslint)
npm run lint
```
