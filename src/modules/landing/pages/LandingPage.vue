<script setup lang="ts">
import { BaseBadge, BaseButton } from '@/design-system/atoms'
import { MemberChip, VacaProgress } from '@/design-system/molecules'

defineOptions({ name: 'LandingPage' })

const navLinks = [
  { label: '¿Cómo funciona?', href: '#como-funciona' },
  { label: 'Proyectos', href: '#demo' },
  { label: 'Para la U', href: '#demo' },
  { label: 'Preguntas', href: '#como-funciona' },
]

const steps = [
  {
    number: '1',
    title: 'Crea tu vaca',
    description: 'Define el objetivo, la meta en dólares y la fecha límite en segundos.',
  },
  {
    number: '2',
    title: 'Invita a tu grupo',
    description: 'Comparte el enlace con tus compañeros para que cada uno aporte su parte.',
  },
  {
    number: '3',
    title: 'Divide y celebra',
    description: 'Lleva cuentas claras en tiempo real y celebra al llegar a la meta.',
  },
]
</script>

<template>
  <div class="landing-page">
    <header class="landing-nav">
      <div class="container landing-nav__inner">
        <RouterLink to="/" class="landing-nav__brand">
          <span class="landing-nav__brand-mark" aria-hidden="true">V</span>
          <span>La Vaca</span>
        </RouterLink>

        <nav class="landing-nav__links" aria-label="Navegación principal">
          <a v-for="link in navLinks" :key="link.label" :href="link.href" class="landing-nav__link">
            {{ link.label }}
          </a>
        </nav>

        <div class="landing-nav__actions">
          <RouterLink to="/login">
            <BaseButton variant="ghost" size="sm">Ingresar</BaseButton>
          </RouterLink>
          <RouterLink to="/register">
            <BaseButton variant="primary" size="sm">Crear Vaca</BaseButton>
          </RouterLink>
        </div>
      </div>
    </header>

    <main>
      <section class="landing-hero">
        <div class="container landing-hero__grid">
          <div class="landing-hero__copy">
            <BaseBadge variant="primary">⚡ Diseñado para universitarios</BaseBadge>

            <h1 class="landing-hero__title">Hacer la vaca nunca fue tan fácil.</h1>

            <p class="landing-hero__subtitle">
              Reúne dinero con tus amigos, compañeros de curso o roommates sin hojas de cálculo ni
              mensajes perdidos.
            </p>

            <div class="landing-hero__actions">
              <RouterLink to="/register">
                <BaseButton variant="primary" size="lg">Iniciar una vaca</BaseButton>
              </RouterLink>
              <a href="#demo">
                <BaseButton variant="outline" size="lg">Ver demo interactiva</BaseButton>
              </a>
            </div>

            <p class="landing-hero__checks">✓ Sin comisiones ocultas · ✓ Cuentas claras</p>
          </div>

          <aside id="demo" class="landing-preview" aria-label="Vista previa interactiva de una vaca">
            <div class="landing-preview__card">
              <div class="landing-preview__header">
                <BaseBadge variant="info">Activa</BaseBadge>
                <span class="landing-preview__members">4 participantes</span>
              </div>

              <h2 class="landing-preview__title">Asado fin de semestre</h2>
              <p class="landing-preview__desc">
                Cooperación para parrilla, bebidas y snacks del curso de Introducción Web.
              </p>

              <VacaProgress :collected="60" :goal="100" />

              <div class="landing-preview__chips">
                <MemberChip name="Alex" :amount="15" />
                <MemberChip name="Geovanny" :amount="20" />
                <MemberChip name="Camila" :amount="15" />
                <MemberChip name="Mateo" :amount="10" />
              </div>

              <RouterLink to="/register">
                <BaseButton variant="secondary" size="sm" block>Aportar a esta vaca</BaseButton>
              </RouterLink>
            </div>
          </aside>
        </div>
      </section>

      <section id="como-funciona" class="landing-steps">
        <div class="container">
          <div class="landing-steps__grid">
            <article v-for="step in steps" :key="step.number" class="landing-steps__item">
              <span class="landing-steps__number">{{ step.number }}</span>
              <div>
                <h2 class="landing-steps__title">{{ step.title }}</h2>
                <p class="landing-steps__desc">{{ step.description }}</p>
              </div>
            </article>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped lang="scss">
@use '../../../styles/tokens' as *;

.landing-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--color-bg);
  background-image: var(--color-bg-gradient);
}

.landing-nav {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  min-height: var(--navbar-height);
  display: flex;
  align-items: center;
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-xs);

  &__inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding-block: var(--space-3);
  }

  &__brand {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-extrabold);
    color: var(--color-text);
  }

  &__brand-mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: var(--radius-sm);
    background-color: var(--color-primary);
    color: var(--color-text-on-primary);
    font-weight: var(--font-weight-extrabold);
  }

  &__links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    order: 3;
    width: 100%;

    @include respond-to(md) {
      order: 2;
      width: auto;
      gap: var(--space-4);
    }
  }

  &__link {
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-full);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary);

    &:hover {
      background-color: var(--color-surface-subtle);
      color: var(--color-text);
    }
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    order: 2;

    @include respond-to(md) {
      order: 3;
    }
  }
}

.landing-hero {
  padding-block: var(--space-10);

  @include respond-to(lg) {
    padding-block: var(--space-16);
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-8);
    align-items: center;

    @include respond-to(lg) {
      grid-template-columns: 1.1fr 0.9fr;
      gap: var(--space-12);
    }
  }

  &__copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-5);
  }

  &__title {
    font-size: var(--font-size-display);
    font-weight: var(--font-weight-extrabold);
    line-height: var(--line-height-tight);
    color: var(--color-text);
  }

  &__subtitle {
    max-width: 52ch;
    font-size: var(--font-size-lg);
    color: var(--color-text-secondary);
    line-height: var(--line-height-normal);
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }

  &__checks {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary);
  }
}

.landing-preview {
  &__card {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-6);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-lg);
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  &__members {
    font-size: var(--font-size-xs);
    color: var(--color-text-muted);
  }

  &__title {
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__desc {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }

  &__chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
}

.landing-steps {
  padding-block: var(--space-8);
  border-top: 1px solid var(--color-border);
  background-color: var(--color-surface);

  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-6);

    @include respond-to(md) {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  &__item {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
  }

  &__number {
    width: 32px;
    height: 32px;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: var(--radius-full);
    background-color: var(--color-primary-soft);
    color: var(--color-text-on-primary);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-extrabold);
  }

  &__title {
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__desc {
    margin-top: var(--space-1);
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }
}
</style>
