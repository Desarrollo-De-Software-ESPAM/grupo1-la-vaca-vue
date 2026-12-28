<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import heroIllustration from '@/assets/hero-illustration.webp'
import { BaseBadge, BaseButton, ProgressBar } from '@/design-system/atoms'
import { MemberChip } from '@/design-system/molecules'
import { AppFooter } from '@/design-system/organisms'
import type { NavbarLink } from '@/design-system/organisms'
import AuthNavbar from '@/modules/auth/components/AuthNavbar.vue'
import { isAuthenticated } from '@/modules/auth/services/auth.service'
import type { Contribution } from '@/modules/contributions/models/contribution.model'
import { getContributionsByPool } from '@/modules/contributions/services/contributions.service'
import type { Pool, PoolMember } from '@/modules/pools/models/pool.model'
import { getPoolMembers, getPools } from '@/modules/pools/services/pools.service'

defineOptions({ name: 'LandingPage' })

const navLinks = computed<NavbarLink[]>(() => {
  const base: NavbarLink[] = [
    { label: '¿Cómo funciona?', to: '#como-funciona' },
    { label: 'Para la U', to: '#para-la-u' },
    { label: 'Preguntas', to: '#preguntas' },
  ]
  if (isAuthenticated.value) {
    base.push({ label: 'Proyectos', to: '/pools' })
  }
  return base
})

const footerLinks = computed(() =>
  isAuthenticated.value
    ? [
        { label: 'Inicio', to: '/' },
        { label: 'Proyectos', to: '/pools' },
      ]
    : [
        { label: 'Inicio', to: '/' },
        { label: 'Ingresar', to: '/login' },
      ],
)

interface LatestContributionToast {
  name: string
  amount: number
}

const userPools = ref<Pool[]>([])
const latestContribution = ref<LatestContributionToast | null>(null)
const loadingPools = ref(false)

const primaryPool = computed(() => userPools.value[0])
const secondaryPool = computed(() => userPools.value[1])

function getPoolPercentage(pool: Pool): number {
  if (pool.goalAmount <= 0) return 0
  return Math.min(100, Math.round((pool.collectedAmount / pool.goalAmount) * 100))
}

function resolveMemberFirstName(
  member: PoolMember | undefined,
  fallback: string,
): string {
  return (
    member?.firstName?.trim() ||
    member?.lastName?.trim() ||
    member?.email?.split('@')[0] ||
    fallback
  )
}

function selectLatestContribution(contributions: Contribution[]): Contribution | undefined {
  const sorted = [...contributions].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
  return (
    sorted.find((item) => item.status === 'approved') ??
    sorted.find((item) => item.status !== 'rejected')
  )
}

async function loadLatestContribution(pools: Pool[]): Promise<void> {
  const candidates = pools.filter((pool) => pool.contributionsCount > 0)
  for (const pool of candidates) {
    try {
      const [contributions, members] = await Promise.all([
        getContributionsByPool(pool.id),
        getPoolMembers(pool.id),
      ])
      const latest = selectLatestContribution(contributions)
      if (!latest) continue
      const member = members.find((item) => item.userId === latest.userId)
      latestContribution.value = {
        name: resolveMemberFirstName(member, latest.contributorName),
        amount: latest.amount,
      }
      return
    } catch {
      continue
    }
  }
  latestContribution.value = null
}

async function loadAuthenticatedPools(): Promise<void> {
  if (!isAuthenticated.value) {
    userPools.value = []
    latestContribution.value = null
    return
  }

  loadingPools.value = true
  try {
    userPools.value = await getPools()
    if (userPools.value.length > 0) {
      await loadLatestContribution(userPools.value)
    } else {
      latestContribution.value = null
    }
  } catch {
    userPools.value = []
    latestContribution.value = null
  } finally {
    loadingPools.value = false
  }
}

onMounted(() => {
  void loadAuthenticatedPools()
})

watch(isAuthenticated, () => {
  void loadAuthenticatedPools()
})

const steps = [
  {
    id: 'create',
    number: '1',
    title: 'Crea tu vaca',
    description: 'Dale un nombre, pon la meta y genera un link al instante.',
  },
  {
    id: 'invite',
    number: '2',
    title: 'Invita a tu grupo',
    description: 'Compártelo en WhatsApp. Cada quien aporta su parte en segundos.',
  },
  {
    id: 'celebrate',
    number: '3',
    title: 'Divide y celebra',
    description: 'Monitorea quién ya aportó. Sin cuentas en servilletas ni cobros incómodos.',
  },
]

const campusUseCases = [
  {
    emoji: '💻',
    title: 'Proyectos y laboratorios',
    description: 'Organiza la compra de componentes, impresiones o hosting para tu equipo.',
  },
  {
    emoji: '🍕',
    title: 'Pizza de viernes de estudio',
    description: 'Divide la comida del grupo en segundos antes de la entrega final.',
  },
  {
    emoji: '🎒',
    title: 'Paseos de fin de ciclo',
    description: 'Lleva el control claro de transporte y refrigerios para todo el curso.',
  },
]

const faqs = [
  {
    question: '¿Tiene comisiones ocultas?',
    answer: 'No. La Vaca es una herramienta pensada para estudiantes y mantiene cuentas claras sin cobros sorpresa.',
  },
  {
    question: '¿Necesito cuenta para ver las vacas?',
    answer: 'Puedes explorar la demo y los proyectos desde la plataforma; al ingresar podrás gestionar tu perfil y aportes.',
  },
  {
    question: '¿Puedo compartir mi vaca por WhatsApp?',
    answer: 'Sí, cada vaca tiene su enlace único para compartir directamente con tu grupo.',
  },
]
</script>

<template>
  <div class="landing-page">
    <AuthNavbar :links="navLinks" />

    <main>
      <section class="landing-hero">
        <div class="container landing-hero__grid">
          <div class="landing-hero__copy">
            <BaseBadge variant="info">
              <span aria-hidden="true">⚡</span>
              <span>Diseñado para universitarios</span>
            </BaseBadge>

            <h1 class="landing-hero__title">Hacer la vaca nunca fue tan fácil.</h1>

            <p class="landing-hero__subtitle">
              Junta dinero para el proyecto, la pizza o el viaje de fin de ciclo. Divide cuentas sin
              dramas y en tiempo real con tus amigos.
            </p>

            <div class="landing-hero__actions">
              <RouterLink
                :to="isAuthenticated ? '/pools/new' : '/register?redirect=/pools/new'"
                class="landing-hero__cta"
              >
                <BaseButton variant="primary" size="lg" block>Iniciar una vaca</BaseButton>
              </RouterLink>
              <a href="#demo" class="landing-hero__cta">
                <BaseButton variant="outline" size="lg" block>Ver demo interactiva</BaseButton>
              </a>
            </div>

            <ul class="landing-hero__checks">
              <li>
                <span class="landing-hero__check-icon" aria-hidden="true">✓</span>
                <span>Sin comisiones ocultas</span>
              </li>
              <li>
                <span class="landing-hero__check-icon" aria-hidden="true">✓</span>
                <span>Cuentas claras</span>
              </li>
            </ul>
          </div>

          <aside id="demo" class="landing-visual" aria-label="Vista previa interactiva de La Vaca">
            <img
              :src="heroIllustration"
              alt="Mascota de La Vaca con formas orgánicas"
              width="960"
              height="720"
              fetchpriority="high"
              class="landing-visual__art"
            />

            <div v-if="isAuthenticated" class="landing-visual__cards">
              <article v-if="loadingPools" class="floating-card floating-card--primary">
                <p class="floating-card__meta">Cargando tus vacas activas...</p>
              </article>

              <article v-else-if="!primaryPool" class="floating-card floating-card--primary">
                <h2 class="floating-card__title">Aún no tienes vacas activas</h2>
                <p class="floating-card__meta">
                  Crea tu primera vaca para empezar a llevar cuentas reales con tu grupo.
                </p>
                <div class="floating-card__footer">
                  <RouterLink to="/pools/new">
                    <BaseButton variant="primary" size="sm">Crear mi primera vaca</BaseButton>
                  </RouterLink>
                </div>
              </article>

              <template v-else>
                <article class="floating-card floating-card--primary">
                  <h2 class="floating-card__title">
                    <span aria-hidden="true">{{ primaryPool.emoji || '🐄' }}</span>
                    {{ primaryPool.name }}
                  </h2>
                  <p class="floating-card__meta tabular-nums">
                    <strong>${{ primaryPool.collectedAmount }}</strong> de
                    ${{ primaryPool.goalAmount }} · {{ getPoolPercentage(primaryPool) }}%
                  </p>
                  <ProgressBar
                    :value="primaryPool.collectedAmount"
                    :max="primaryPool.goalAmount"
                    :aria-label="`Progreso de ${primaryPool.name}`"
                  />
                  <div class="floating-card__footer">
                    <RouterLink :to="`/pools/${primaryPool.id}`">
                      <BaseButton variant="outline" size="sm">Ver detalle</BaseButton>
                    </RouterLink>
                    <BaseBadge variant="info">
                      {{ primaryPool.status === 'completed' ? 'Meta cumplida' : 'Activa' }}
                    </BaseBadge>
                  </div>
                </article>

                <article v-if="secondaryPool" class="floating-card floating-card--secondary">
                  <div class="floating-card__row">
                    <div>
                      <h2 class="floating-card__title">
                        <span aria-hidden="true">{{ secondaryPool.emoji || '🐄' }}</span>
                        {{ secondaryPool.name }}
                      </h2>
                      <p class="floating-card__meta tabular-nums">
                        <strong>${{ secondaryPool.collectedAmount }}</strong> recaudados ·
                        {{ secondaryPool.contributionsCount }} aportes
                      </p>
                    </div>
                    <span class="floating-card__star" aria-hidden="true">★</span>
                  </div>
                </article>

                <div v-if="latestContribution" class="landing-visual__toast">
                  <MemberChip
                    :name="latestContribution.name"
                    :amount="latestContribution.amount"
                  />
                </div>
              </template>
            </div>

            <div v-else class="landing-visual__cards">
              <article class="floating-card floating-card--primary">
                <h2 class="floating-card__title">
                  <span aria-hidden="true">🍕</span> Pizza de viernes de estudio
                </h2>
                <p class="floating-card__meta tabular-nums">
                  <strong>$45</strong> de $50 · 90%
                </p>
                <ProgressBar
                  :value="45"
                  :max="50"
                  aria-label="Progreso de Pizza de viernes de estudio"
                />
                <div class="floating-card__footer">
                  <div class="avatar-group" aria-label="Participantes recientes">
                    <span class="avatar-group__item">A</span>
                    <span class="avatar-group__item avatar-group__item--blue">G</span>
                    <span class="avatar-group__item avatar-group__item--yellow">M</span>
                  </div>
                  <BaseBadge variant="info">¡Casi listo!</BaseBadge>
                </div>
              </article>

              <article class="floating-card floating-card--secondary">
                <div class="floating-card__row">
                  <div>
                    <h2 class="floating-card__title">
                      <span aria-hidden="true">🎒</span> Fondo para el paseo de la U
                    </h2>
                    <p class="floating-card__meta tabular-nums">
                      <strong>$180</strong> recaudados · 12 aportes
                    </p>
                  </div>
                  <span class="floating-card__star" aria-hidden="true">★</span>
                </div>
              </article>

              <div class="landing-visual__toast">
                <MemberChip name="Mateo" :amount="10" />
              </div>
            </div>
          </aside>
        </div>

        <div id="como-funciona" class="container landing-steps-wrap">
          <section class="landing-steps" aria-label="Cómo funciona La Vaca">
            <article v-for="step in steps" :key="step.id" class="landing-step">
              <div class="landing-step__icon" aria-hidden="true">
                <svg
                  v-if="step.id === 'create'"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v8M8 12h8" />
                </svg>
                <svg
                  v-else-if="step.id === 'invite'"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <svg
                  v-else
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M7 7h11l-3-3" />
                  <path d="M17 17H6l3 3" />
                </svg>
              </div>

              <div class="landing-step__body">
                <h2 class="landing-step__title">{{ step.number }}. {{ step.title }}</h2>
                <p class="landing-step__desc">{{ step.description }}</p>
              </div>
            </article>
          </section>
        </div>
      </section>

      <section id="para-la-u" class="container landing-section">
        <header class="landing-section__header">
          <BaseBadge variant="primary">Para la U</BaseBadge>
          <h2 class="landing-section__title">Ideal para cada plan del semestre</h2>
        </header>

        <div class="landing-uses">
          <article v-for="item in campusUseCases" :key="item.title" class="landing-use-card">
            <span class="landing-use-card__emoji" aria-hidden="true">{{ item.emoji }}</span>
            <h3 class="landing-use-card__title">{{ item.title }}</h3>
            <p class="landing-use-card__desc">{{ item.description }}</p>
          </article>
        </div>

        <div class="landing-section__cta">
          <RouterLink to="/pools">
            <BaseButton variant="outline" size="md">Explorar proyectos</BaseButton>
          </RouterLink>
        </div>
      </section>

      <section id="preguntas" class="container landing-section landing-section--faq">
        <header class="landing-section__header">
          <BaseBadge variant="info">Preguntas</BaseBadge>
          <h2 class="landing-section__title">Preguntas frecuentes</h2>
        </header>

        <div class="landing-faq">
          <details v-for="faq in faqs" :key="faq.question" class="landing-faq__item">
            <summary class="landing-faq__question">{{ faq.question }}</summary>
            <p class="landing-faq__answer">{{ faq.answer }}</p>
          </details>
        </div>
      </section>
    </main>

    <AppFooter class="landing-footer" :links="footerLinks" />
  </div>
</template>

<style scoped lang="scss">
@use '../../../styles/tokens' as *;

.landing-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.landing-hero {
  padding-top: var(--space-8);
  padding-bottom: var(--space-10);
  background-image: var(--color-bg-gradient);

  @include respond-to(lg) {
    padding-top: var(--space-12);
    padding-bottom: var(--space-12);
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-10);
    align-items: center;

    @include respond-to(lg) {
      grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
      gap: var(--space-12);
    }
  }

  &__copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-5);
    min-width: 0;
  }

  &__title {
    font-size: var(--font-size-display);
    font-weight: var(--font-weight-extrabold);
    line-height: var(--line-height-tight);
    color: var(--color-text);
  }

  &__subtitle {
    max-width: 520px;
    font-size: var(--font-size-base);
    line-height: var(--line-height-normal);
    color: var(--color-text-secondary);

    @include respond-to(md) {
      font-size: var(--font-size-lg);
    }
  }

  &__actions {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    width: 100%;

    @include respond-to(sm) {
      flex-direction: row;
      width: auto;
      flex-wrap: wrap;
    }
  }

  &__cta {
    width: 100%;

    @include respond-to(sm) {
      width: auto;
    }
  }

  &__checks {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);

    li {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
    }
  }

  &__check-icon {
    color: var(--color-success-text);
    font-weight: var(--font-weight-bold);
  }
}

.landing-visual {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
  width: 100%;

  @include respond-to(md) {
    aspect-ratio: 4 / 3;
    max-width: 600px;
    margin-inline: auto;
    justify-content: center;
  }

  &__art {
    width: 100%;
    height: auto;
    display: block;
  }

  &__cards {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);

    @include respond-to(md) {
      position: absolute;
      inset: 0;
      display: block;
      pointer-events: none;
    }
  }

  &__toast {
    align-self: flex-end;

    @include respond-to(md) {
      position: absolute;
      bottom: 8%;
      right: 8%;
      pointer-events: auto;
    }
  }
}

.floating-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-4);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  min-width: 0;

  @include respond-to(md) {
    position: absolute;
    padding: var(--space-4);
    pointer-events: auto;
  }

  &--primary {
    width: 100%;

    @include respond-to(md) {
      top: 20%;
      left: 0;
      width: 58%;
      max-width: 340px;
    }
  }

  &--secondary {
    width: 100%;

    @include respond-to(md) {
      bottom: 22%;
      right: 0;
      width: 56%;
      max-width: 330px;
    }
  }

  &__title {
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
    line-height: var(--line-height-snug);
  }

  &__meta {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);

    strong {
      color: var(--color-text);
    }
  }

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
  }

  &__footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  &__star {
    color: var(--color-primary-active);
    font-size: var(--font-size-xl);
    line-height: 1;
    flex-shrink: 0;
  }
}

.avatar-group {
  display: inline-flex;
  align-items: center;

  &__item {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: var(--radius-full);
    background-color: var(--color-surface-subtle);
    color: var(--color-text);
    border: 2px solid var(--color-surface);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-bold);

    & + & {
      margin-left: -8px;
    }

    &--blue {
      background-color: var(--color-secondary-soft);
      color: var(--color-secondary-text);
    }

    &--yellow {
      background-color: var(--color-primary-soft);
      color: var(--color-text-on-primary);
    }
  }
}

.landing-steps-wrap {
  margin-top: var(--space-10);
}

.landing-steps {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-6);
  padding: var(--space-5);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);

  @include respond-to(md) {
    grid-template-columns: repeat(3, 1fr);
    gap: 0;
    padding: var(--space-6);
  }
}

.landing-step {
  display: flex;
  align-items: flex-start;
  gap: var(--space-4);

  @include respond-to(md) {
    padding-inline: var(--space-5);

    & + & {
      border-left: 1px solid var(--color-border);
    }
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    flex-shrink: 0;
    border-radius: var(--radius-md);
    background-color: var(--color-secondary-soft);
    color: var(--color-secondary-text);
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
  }

  &__title {
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__desc {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
    line-height: var(--line-height-normal);
  }
}

.landing-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
  padding-block: var(--space-10);

  &--faq {
    max-width: 780px;
  }

  &__header {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-2);
  }

  &__title {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-extrabold);
    color: var(--color-text);
  }

  &__cta {
    display: flex;
    justify-content: flex-start;
  }
}

.landing-uses {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);

  @include respond-to(md) {
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-6);
  }
}

.landing-use-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-5);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-xs);

  &__emoji {
    font-size: var(--font-size-2xl);
    line-height: 1;
  }

  &__title {
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-bold);
    color: var(--color-text);
  }

  &__desc {
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }
}

.landing-faq {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  &__item {
    padding: var(--space-4) var(--space-5);
    background-color: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
  }

  &__question {
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text);
    cursor: pointer;
    list-style: none;
  }

  &__answer {
    margin-top: var(--space-2);
    font-size: var(--font-size-sm);
    color: var(--color-text-secondary);
  }
}

.landing-footer {
  margin-top: auto;
}
</style>
