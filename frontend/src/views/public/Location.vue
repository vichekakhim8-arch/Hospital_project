<template>
  <div>
    <PageHero
      :kicker="t('publicViews.location.kicker')"
      :title="t('publicViews.location.title')"
      :description="t('publicViews.location.description')"
      :crumbs="[{ label: t('publicViews.location.crumb') }]"
    />

    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <!-- ===== MAP + ADDRESS ===== -->
      <div class="grid gap-6 lg:grid-cols-3">
        <!-- Map -->
        <div class="overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-sm shadow-ink-900/5 dark:border-slate-700 dark:bg-slate-900 lg:col-span-2">
          <div class="relative">
            <div ref="mapEl" class="h-[380px] w-full sm:h-[460px]"></div>

            <!-- Overlay actions -->
            <div class="absolute left-4 top-4 flex flex-col gap-2">
              <a
                :href="googleMapsUrl"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-ink-800 shadow-lg ring-1 ring-ink-200/70 transition hover:bg-medical-50 hover:text-medical-700 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700"
              >
                <i class="bi bi-sign-turn-right-fill text-medical-600" aria-hidden="true"></i>
                {{ t('publicViews.location.googleMaps') }}
              </a>
              <a
                :href="wazeUrl"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-ink-800 shadow-lg ring-1 ring-ink-200/70 transition hover:bg-teal-50 hover:text-teal-700 dark:bg-slate-900 dark:text-slate-100 dark:ring-slate-700"
              >
                <i class="bi bi-navigation-fill text-teal-600" aria-hidden="true"></i>
                {{ t('publicViews.location.waze') }}
              </a>
            </div>

            <!-- Status chip -->
            <div class="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-teal-700 shadow-lg ring-1 ring-teal-200/60 backdrop-blur dark:bg-slate-900/95 dark:text-teal-300 dark:ring-slate-700">
              <span class="h-2 w-2 animate-pulse rounded-full bg-teal-500"></span>
              {{ t('publicViews.location.openStatus') }}
            </div>
          </div>
        </div>

        <!-- Address card -->
        <div class="flex flex-col rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 dark:border-slate-700 dark:bg-slate-900 sm:p-8">
          <span class="grid h-12 w-12 place-items-center rounded-xl bg-medical-50 text-xl text-medical-600 dark:bg-slate-800"><i class="bi bi-geo-alt-fill" aria-hidden="true"></i></span>
          <h2 class="mt-4 font-display text-xl font-800 text-ink-900 dark:text-slate-100">{{ hospitalAddress.line1 }}</h2>
          <p class="mt-1 text-sm text-ink-500 dark:text-slate-400">{{ hospitalAddress.line2 }} · {{ hospitalAddress.city }}, {{ hospitalAddress.zip }}</p>

          <div class="mt-6 space-y-4 text-sm text-ink-600 dark:text-slate-300">
            <p class="flex items-start gap-3">
              <i class="bi bi-telephone mt-0.5 text-medical-600" aria-hidden="true"></i>
              <span><a :href="`tel:${hospitalAddress.phone.replace(/[^0-9+]/g, '')}`" class="transition hover:text-medical-700">{{ hospitalAddress.phone }}</a></span>
            </p>
            <p class="flex items-start gap-3">
              <i class="bi bi-printer mt-0.5 text-medical-600" aria-hidden="true"></i>
              <span>{{ hospitalAddress.fax }}</span>
            </p>
            <p class="flex items-start gap-3">
              <i class="bi bi-envelope mt-0.5 text-medical-600" aria-hidden="true"></i>
              <span><a :href="`mailto:${hospitalAddress.email}`" class="transition hover:text-medical-700">{{ hospitalAddress.email }}</a></span>
            </p>
            <p class="flex items-start gap-3">
              <i class="bi bi-clock mt-0.5 text-medical-600" aria-hidden="true"></i>
              <span>{{ hospitalAddress.hours }}</span>
            </p>
          </div>

          <div class="mt-auto pt-6">
            <a
              :href="googleMapsDirectionsUrl"
              target="_blank"
              rel="noopener"
              class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-medical-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-medical-600/25 transition hover:bg-medical-700"
            >
              <i class="bi bi-sign-turn-right-fill" aria-hidden="true"></i>
              {{ t('publicViews.location.getDirections') }}
            </a>
          </div>
        </div>
      </div>

      <!-- ===== GETTING HERE ===== -->
      <div class="mt-14">
        <h2 class="font-display text-2xl font-800 text-ink-900 dark:text-slate-100">{{ t('publicViews.location.gettingHere') }}</h2>
        <p class="mt-2 max-w-2xl text-sm leading-relaxed text-ink-500 dark:text-slate-400">{{ t('publicViews.location.gettingHereDesc') }}</p>

        <div class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <article v-for="option in transport" :key="option.title" class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900">
            <span class="grid h-12 w-12 place-items-center rounded-xl text-xl" :class="option.color"><i :class="option.icon" aria-hidden="true"></i></span>
            <h3 class="mt-4 font-display text-base font-800 text-ink-900 dark:text-slate-100">{{ option.title }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-500 dark:text-slate-400">{{ option.text }}</p>
          </article>
        </div>
      </div>

      <!-- ===== NEARBY LANDMARKS ===== -->
      <div class="mt-14 rounded-2xl border border-ink-200/70 bg-gradient-to-br from-medical-50/70 to-teal-50/70 p-6 sm:p-8 dark:border-slate-700 dark:from-slate-900 dark:to-slate-800">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 class="font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicViews.location.nearbyTitle') }}</h2>
            <p class="mt-1 text-sm text-ink-500 dark:text-slate-400">{{ t('publicViews.location.nearbyDesc') }}</p>
          </div>
          <span class="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-medical-700 ring-1 ring-medical-200/70 dark:bg-slate-800 dark:text-medical-300 dark:ring-slate-700">
            <i class="bi bi-geo-alt" aria-hidden="true"></i>
            {{ t('publicViews.location.districtChip') }}
          </span>
        </div>

        <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="place in nearby" :key="place.name" class="flex items-center gap-4 rounded-xl bg-white p-4 ring-1 ring-ink-200/60 dark:bg-slate-900 dark:ring-slate-700">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-medical-50 text-medical-600 dark:bg-slate-800"><i :class="place.icon" aria-hidden="true"></i></span>
            <div class="min-w-0">
              <h3 class="truncate text-sm font-800 text-ink-900 dark:text-slate-100">{{ place.name }}</h3>
              <p class="text-xs text-ink-500 dark:text-slate-400">{{ place.note }}</p>
            </div>
            <span class="ms-auto shrink-0 rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700 dark:bg-teal-500/20 dark:text-teal-300">{{ place.distance }}</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useI18n } from 'vue-i18n'

import PageHero from '../../components/public/common/PageHero.vue'
import { hospitalAddress } from '../../data/publicSite.js'

const { t } = useI18n()

const mapEl = ref(null)
let map = null
let marker = null

const mapsQuery = `${hospitalAddress.line1}, ${hospitalAddress.city}, ${hospitalAddress.zip}`

const googleMapsUrl = computed(() => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`)
const googleMapsDirectionsUrl = computed(
  () => `https://www.google.com/maps/dir/?api=1&destination=${hospitalAddress.lat},${hospitalAddress.lng}`
)
const wazeUrl = computed(() => `https://waze.com/ul?q=${encodeURIComponent(mapsQuery)}&navigate=yes`)

const transport = computed(() => [
  { title: t('publicViews.location.transport.carTitle'), icon: 'bi bi-car-front', color: 'bg-medical-50 text-medical-600 dark:bg-slate-800 dark:text-medical-300', text: t('publicViews.location.transport.carText') },
  { title: t('publicViews.location.transport.busTitle'), icon: 'bi bi-bus-front', color: 'bg-teal-50 text-teal-700 dark:bg-slate-800 dark:text-teal-300', text: t('publicViews.location.transport.busText') },
  { title: t('publicViews.location.transport.rideshareTitle'), icon: 'bi bi-taxi-front', color: 'bg-amber-50 text-amber-700 dark:bg-slate-800 dark:text-amber-300', text: t('publicViews.location.transport.rideshareText') },
  { title: t('publicViews.location.transport.accessibilityTitle'), icon: 'bi bi-person-wheelchair', color: 'bg-violet-50 text-violet-700 dark:bg-slate-800 dark:text-violet-300', text: t('publicViews.location.transport.accessibilityText') },
])

const nearby = computed(() => [
  { name: 'Medical District Station', note: t('publicViews.location.nearby.stationNote'), distance: '3 min', icon: 'bi bi-bus-front' },
  { name: 'Springfield Central Park', note: t('publicViews.location.nearby.parkNote'), distance: '8 min', icon: 'bi bi-tree' },
  { name: 'Wellness Plaza', note: t('publicViews.location.nearby.plazaNote'), distance: '5 min', icon: 'bi bi-shop' },
  { name: 'Springfield Community Centre', note: t('publicViews.location.nearby.centreNote'), distance: '10 min', icon: 'bi bi-people' },
])

onMounted(() => {
  map = L.map(mapEl.value, {
    center: [hospitalAddress.lat, hospitalAddress.lng],
    zoom: 15,
    scrollWheelZoom: false,
  })

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map)

  const icon = L.divIcon({
    className: 'hospital-pin',
    html: `
      <svg width="42" height="52" viewBox="0 0 42 52" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M21 0C9.4 0 0 9.4 0 21c0 15.75 21 31 21 31s21-15.25 21-31C42 9.4 32.6 0 21 0Z" fill="#1a5fc7"/>
        <path d="M21 4C12.72 4 6 10.72 6 19c0 13 15 25.7 15 25.7S36 32 36 19c0-8.28-6.72-15-15-15Z" fill="#2a7de1"/>
        <rect x="19" y="13" width="4" height="12" rx="1.5" fill="#fff"/>
        <rect x="15" y="17" width="12" height="4" rx="1.5" fill="#fff"/>
      </svg>`,
    iconSize: [42, 52],
    iconAnchor: [21, 50],
    popupAnchor: [0, -44],
  })

  marker = L.marker([hospitalAddress.lat, hospitalAddress.lng], { icon, riseOnHover: true }).addTo(map)

  marker.bindPopup(`
    <div style="font-family: Inter, sans-serif; text-align: center; padding: 2px 4px;">
      <strong style="color: #2a2f3d; font-size: 13px;">Smart Hospital</strong>
      <div style="color: #69748e; font-size: 12px; margin-top: 2px;">${hospitalAddress.line1}<br/>${hospitalAddress.city}, ${hospitalAddress.zip}</div>
    </div>
  `).openPopup()
})

onBeforeUnmount(() => {
  if (map) {
    map.remove()
    map = null
    marker = null
  }
})
</script>

<style scoped>
:deep(.hospital-pin) {
  background: transparent;
  border: none;
  filter: drop-shadow(0 6px 12px rgba(26, 95, 199, 0.35));
}

:deep(.leaflet-container) {
  font-family: inherit;
  border-radius: 0;
}

:deep(.leaflet-popup-content-wrapper) {
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(16, 24, 40, 0.14);
}

:deep(.leaflet-popup-content) {
  margin: 12px 16px;
}

:deep(.leaflet-control-attribution) {
  font-size: 10px;
  background: rgba(255, 255, 255, 0.85);
}

:deep(.leaflet-control-zoom a) {
  color: #2a2f3d;
}

.dark :deep(.leaflet-control-attribution) {
  background: rgba(17, 26, 46, 0.85);
  color: #94a3b8;
}

.dark :deep(.leaflet-control-zoom a) {
  background: #111a2e;
  color: #e2e8f0;
  border-color: #1e293b;
}

.dark :deep(.leaflet-control-zoom a:hover) {
  background: #1e293b;
}
</style>