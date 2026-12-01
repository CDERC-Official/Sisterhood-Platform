<script setup lang="ts">
import { productCategories } from '#shared/types'
import { catalogCards, filterCatalogCards } from '~/utils/marketplace-catalog'
import type { CatalogCard } from '~/utils/marketplace-catalog'

type CategoryFilter = string
type MakerFilter = string | 'all'
type CountryFilter = string | 'all'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const { localeText } = useLocaleText()
const { products: mockProducts } = useProducts()
const { makers } = useMakers()
const { data: catalog, status, error, refresh } = await useMarketplaceCatalog()
const isMercur = computed(() => catalog.value?.source === 'mercur')
const products = computed(() => catalogCards(catalog.value, !!error.value, mockProducts.value, makers.value))
const cardComponent = resolveComponent('NuxtLink')
const categoryItems = computed(() => isMercur.value
  ? [...new Map(products.value.flatMap(p => p.categories).map(category => [category.id, category])).values()]
  : productCategories.map(id => ({ id, name: t(`products.category.${id}`) })))

usePublicSeo(() => t('products.title'), () => t('seo.products'))

const search = ref('')
const selectedCategory = ref<CategoryFilter>('all')
const selectedMaker = ref<MakerFilter>('all')
const selectedCountry = ref<CountryFilter>('all')
const hasFilters = computed(() => !!search.value || selectedCategory.value !== 'all' || selectedMaker.value !== 'all' || selectedCountry.value !== 'all')

function resetFilters() {
  search.value = ''
  selectedCategory.value = 'all'
  selectedMaker.value = 'all'
  selectedCountry.value = 'all'
}

function countryFromPlace(place: string) {
  const parts = place.split(',')
  return (parts[parts.length - 1] ?? place).trim()
}

const makerById = computed(() => {
  const map = new Map<string, { displayName: string, place: string, country: string }>()
  for (const product of products.value) {
    if (!product.makerId) continue
    map.set(product.makerId, {
      displayName: product.makerName,
      place: product.place,
      country: countryFromPlace(product.place)
    })
  }
  return map
})

const makerItems = computed(() => [
  { label: t('products.all'), value: 'all' as const },
  ...[...makerById.value.entries()]
    .map(([id, maker]) => ({
      label: maker.displayName,
      value: id
    }))
    .sort((a, b) => a.label.localeCompare(b.label, locale.value))
])

const countryItems = computed(() => {
  const countries = [...new Set(
    [...makerById.value.values()].map(maker => maker.country).filter(Boolean)
  )].sort((a, b) => a.localeCompare(b, locale.value))

  return [
    { label: t('products.all'), value: 'all' as const },
    ...countries.map(country => ({ label: country, value: country }))
  ]
})

const filteredProducts = computed(() => filterCatalogCards(products.value, {
  search: search.value, category: selectedCategory.value, sellerId: selectedMaker.value,
  country: selectedCountry.value, locale: locale.value
}))

function categoryLabel(category: { id: string, name: string }) {
  return isMercur.value ? category.name : t(`products.category.${category.id}`)
}

function formatPrice(product: CatalogCard) {
  if (!product.price) return null

  return new Intl.NumberFormat(locale.value === 'de' ? 'de-AT' : 'en-GB', {
    style: 'currency',
    currency: product.price.currency,
    currencyDisplay: 'code'
  }).format(product.price.amount)
}

function selectCategory(category: CategoryFilter) {
  selectedCategory.value = category
}
</script>

<template>
  <UContainer>
    <div class="mx-auto flex w-full max-w-6xl flex-col gap-8 py-16">
      <header class="flex flex-col gap-2">
        <h1 class="text-2xl font-semibold text-highlighted">
          {{ t('products.title') }}
        </h1>
        <p class="text-muted">
          {{ isMercur ? t('catalog.lead') : t('products.lead') }}
        </p>
        <UButton
          v-if="isMercur"
          :to="localePath('/cart')"
          :label="t('commerce.cart')"
          variant="outline"
          icon="i-lucide-shopping-bag"
          class="self-start"
        />
      </header>

      <div class="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
        <aside class="flex flex-col gap-6 lg:sticky lg:top-24">
          <UFormField
            name="search"
            :label="t('products.search')"
          >
            <UInput
              v-model="search"
              type="search"
              :placeholder="t('products.searchPlaceholder')"
              icon="i-lucide-search"
              class="w-full"
            />
          </UFormField>

          <div class="flex flex-col gap-2">
            <p class="text-sm font-medium text-default">
              {{ t('products.categories') }}
            </p>
            <div
              class="flex flex-wrap gap-2 lg:flex-col lg:items-stretch"
              role="group"
              :aria-label="t('products.categories')"
            >
              <UButton
                :label="t('products.all')"
                size="sm"
                :variant="selectedCategory === 'all' ? 'solid' : 'outline'"
                :color="selectedCategory === 'all' ? 'primary' : 'neutral'"
                :aria-pressed="selectedCategory === 'all'"
                class="justify-start"
                @click="selectCategory('all')"
              />
              <UButton
                v-for="category in categoryItems"
                :key="category.id"
                :label="categoryLabel(category)"
                size="sm"
                :variant="selectedCategory === category.id ? 'solid' : 'outline'"
                :color="selectedCategory === category.id ? 'primary' : 'neutral'"
                :aria-pressed="selectedCategory === category.id"
                class="justify-start"
                @click="selectCategory(category.id)"
              />
            </div>
          </div>

          <UFormField
            name="maker"
            :label="t('products.maker')"
          >
            <USelect
              v-model="selectedMaker"
              :items="makerItems"
              class="w-full"
            />
          </UFormField>

          <UFormField
            v-if="!isMercur || countryItems.length > 1"
            name="country"
            :label="t('products.country')"
          >
            <USelect
              v-model="selectedCountry"
              :items="countryItems"
              class="w-full"
            />
          </UFormField>
          <UButton
            v-if="hasFilters"
            :label="t('catalog.resetFilters')"
            variant="outline"
            color="neutral"
            @click="resetFilters"
          />
        </aside>

        <div class="min-w-0">
          <p
            v-if="status === 'pending'"
            role="status"
            aria-live="polite"
          >
            {{ t('catalog.loading') }}
          </p>
          <div
            v-else-if="error"
            role="alert"
            class="flex flex-col gap-4"
          >
            <p>{{ t('catalog.error') }}</p>
            <UButton
              :label="t('catalog.retry')"
              variant="outline"
              @click="refresh()"
            />
          </div>
          <UEmpty
            v-else-if="filteredProducts.length === 0"
            :title="t('empty.title')"
            :description="t('products.empty')"
          />

          <div
            v-else
            class="grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            <component
              :is="cardComponent"
              v-for="product in filteredProducts"
              :key="product.id"
              :to="localePath({ path: `/products/${product.productId}`, query: isMercur ? { offer: product.id } : {} })"
              class="block h-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-forest"
            >
              <UCard
                class="h-full transition-colors hover:bg-muted/40"
                :ui="{ body: 'flex h-full flex-col gap-3' }"
              >
                <CatalogProductImage
                  :sources="product.imageUrls"
                  :title="localeText(product.title)"
                  :product-id="isMercur ? product.productId : undefined"
                />

                <div class="flex flex-1 flex-col gap-2">
                  <div class="flex flex-wrap items-center gap-2">
                    <UBadge
                      v-for="category in product.categories"
                      :key="category.id"
                      :label="categoryLabel(category)"
                      color="neutral"
                      variant="subtle"
                    />
                    <UBadge
                      v-if="product.categories.length === 0"
                      :label="t('catalog.uncategorized')"
                      color="neutral"
                      variant="subtle"
                    />
                    <p
                      v-if="product.price"
                      class="text-sm font-medium text-highlighted"
                    >
                      {{ formatPrice(product) }}
                    </p>
                  </div>

                  <h2 class="text-lg font-semibold text-highlighted">
                    {{ localeText(product.title) }}
                  </h2>

                  <p class="text-sm text-muted">
                    {{ product.makerName || t('catalog.unknownSeller') }}
                  </p>
                  <p
                    v-if="product.place"
                    class="text-sm text-muted"
                  >
                    {{ product.place }}
                  </p>
                  <template v-if="isMercur">
                    <p class="text-sm text-muted">
                      {{ product.availability === null ? t('catalog.availabilityUnknown') : product.availability ? t('catalog.inStock') : t('catalog.outOfStock') }}
                      <span v-if="product.availableQuantity !== null"> ({{ product.availableQuantity }})</span>
                    </p>
                    <p class="text-sm text-muted">
                      {{ t('commerce.viewDetails') }}
                    </p>
                  </template>
                </div>
              </UCard>
            </component>
          </div>
        </div>
      </div>
    </div>
  </UContainer>
</template>
