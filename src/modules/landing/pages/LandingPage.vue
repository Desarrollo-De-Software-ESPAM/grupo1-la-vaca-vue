<script setup lang="ts">
import { useRouter } from 'vue-router'
import { BaseBadge, BaseButton } from '@/design-system/atoms'
import { MemberChip } from '@/design-system/molecules'
import { Navbar, PoolCard } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'

defineOptions({ name: 'LandingPage' })

const router = useRouter()

const navLinks: NavbarLink[] = [
  { label: 'Proyectos', to: '/pools' },
  { label: 'Iniciar sesión', to: '/login' },
  { label: 'Perfil', to: '/profile' },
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

function goToRegister(): void {
  router.push('/register')
}
</script>

<template>
  <div class="landing-page">
    <Navbar
      brand="La Vaca"
      brand-to="/"
      :links="navLinks"
      secondary-action-label="Ingresar"
      secondary-action-to="/login"
      action-label="Crear Vaca"
      action-to="/pools/new"
    />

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
              <RouterLink to="/pools/new">
                <BaseButton variant="primary" size="lg">Iniciar una vaca</BaseButton>
              </RouterLink>
              <a href="#demo">
                <BaseButton variant="outline" size="lg">Ver demo interactiva</BaseButton>
              </a>
            </div>

            <p class="landing-hero__checks">✓ Sin comisiones ocultas · ✓ Cuentas claras</p>
          </div>

          <aside id="demo" class="landing-preview" aria-label="Vista previa interactiva de una vaca">
            <PoolCard
              id="demo-pool"
              title="Asado fin de semestre"
              description="Cooperación para parrilla, bebidas y snacks del curso de Introducción Web."
              :collected="60"
              :goal="100"
              status="active"
              :members-count="4"
            >
              <template #actions>
                <div class="landing-preview__extra">
                  <div class="landing-preview__chips">
                    <MemberChip name="Alex" :amount="15" />
                    <MemberChip name="Geovanny" :amount="20" />
                    <MemberChip name="Camila" :amount="15" />
                    <MemberChip name="Mateo" :amount="10" />
                  </div>
                  <BaseButton variant="secondary" size="sm" block @click="goToRegister">
                    Aportar a esta vaca
                  </BaseButton>
                </div>
              </template>
            </PoolCard>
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
  &__extra {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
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
