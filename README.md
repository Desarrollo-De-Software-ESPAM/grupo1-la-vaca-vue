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
│   ├── organisms/     # Navbar, LoginForm
│   └── templates/     # AuthLayout, DashboardLayout
├── modules/           # Screaming Architecture por dominio (auth, profile, pools/vacas, contributions/aportes)
└── core/              # Configuración global, rutas y conexión con API
```

## Integrantes y Distribución de Trabajo

| Integrante | Cuenta GitHub | Responsabilidad |
|---|---|---|
| Geovanny Francisco Ríos Rodríguez | `riroguez-espam` | Base de estilos SCSS (`tokens`, `reset`, `utilities`), Átomos (`BaseButton`, `BaseInput`, `BaseLabel`, `BaseBadge`, `ProgressBar`, `BaseChip`), Moléculas (`FormField`, `VacaProgress`, `MemberChip`), Módulos `vacas` (`pools`) y `aportes` (`contributions`) |
| Alex Vázquez | `Winnova26EC` | Organismos (`Navbar`, `LoginForm`), Plantillas (`AuthLayout`, `DashboardLayout`), Módulos `auth` y `profile` |

## Módulos y Pantallas

- `auth`: Inicio de sesión (`/login`) y registro (`/register`)
- `profile`: Perfil y edición de datos del usuario (`/profile`)
- `pools` (vacas): Lista de vacas, detalle de vaca y creación de nueva vaca *(en rama de integración)*
- `contributions` (aportes): Registro e historial de aportes *(en rama de integración)*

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
