<script setup lang="ts">
import type { MarketplaceProduct } from '#shared/types/marketplace'

const props = defineProps<{ product: MarketplaceProduct }>()
const { t, locale } = useI18n()
const { localeText } = useLocaleText()
const localePath = useLocalePath()
const route = useRoute()
const cart = useMarketplaceCart()
const selected = ref(typeof route.query.offer === 'string' ? route.query.offer : props.product.offers[0]?.id ?? '')
const offer = computed(() => props.product.offers.find(o => o.id === selected.value) ?? null)
const quantity = ref(1)
const selectedImage = ref(0)
const added = ref(false)
const images = computed(() => [props.product.imageUrls[selectedImage.value], ...props.product.imageUrls].filter((url): url is string => !!url))
const canAdd = computed(() => !!offer.value && offer.value.price?.currency === 'EUR' && offer.value.inStock !== false && (offer.value.availableQuantity === null || offer.value.availableQuantity >= quantity.value) && Number.isSafeInteger(quantity.value) && quantity.value > 0 && quantity.value <= 99)
const price = computed(() => offer.value?.price ? new Intl.NumberFormat(locale.value, { style: 'currency', currency: offer.value.price.currency }).format(offer.value.price.amount) : t('commerce.noPrice'))
watch(selected, () => {
  added.value = false
  quantity.value = 1
})
useSeoMeta({ title: () => `${localeText(props.product.title)} · Sisterhood`, description: () => localeText(props.product.description) })

async function add() {
  if (!offer.value || !canAdd.value) return
  added.value = await cart.mutate({ action: 'add', offerId: offer.value.id, quantity: quantity.value })
}
</script>

<template>
  <UContainer>
    <div class="mx-auto grid w-full max-w-6xl gap-10 py-16 lg:grid-cols-2 lg:items-start">
      <div class="flex flex-col gap-4">
        <CatalogProductImage
          :sources="images"
          :title="localeText(product.title)"
          :product-id="product.id"
        />
        <div
          v-if="product.imageUrls.length > 1"
          class="flex flex-wrap gap-2"
          role="group"
          :aria-label="t('commerce.gallery')"
        >
          <button
            v-for="(image, index) in product.imageUrls"
            :key="image"
            type="button"
            class="w-20 overflow-hidden rounded-lg border-2 focus-visible:outline-2 focus-visible:outline-forest"
            :class="index === selectedImage ? 'border-forest' : 'border-transparent'"
            :aria-label="t('commerce.image', { number: index + 1 })"
            :aria-pressed="index === selectedImage"
            @click="selectedImage = index"
          >
            <CatalogProductImage
              :sources="[image]"
              :title="localeText(product.title)"
            />
          </button>
        </div>
      </div>
      <div class="flex flex-col items-start gap-6">
        <UButton
          :to="localePath('/products')"
          :label="t('products.back')"
          variant="link"
          icon="i-lucide-arrow-left"
        />
        <div class="flex flex-wrap gap-2">
          <UBadge
            v-for="category in product.categories"
            :key="category.id"
            :label="category.name"
            color="neutral"
            variant="subtle"
          />
          <UBadge
            v-if="!product.categories.length"
            :label="t('catalog.uncategorized')"
            color="neutral"
            variant="subtle"
          />
        </div>
        <h1 class="text-3xl font-semibold text-highlighted">
          {{ localeText(product.title) }}
        </h1>
        <p class="whitespace-pre-line text-muted">
          {{ localeText(product.description) || t('commerce.noDescription') }}
        </p>
        <UFormField
          :label="t('commerce.offer')"
          class="w-full"
        >
          <USelect
            v-model="selected"
            :items="product.offers.map(o => ({ value: o.id, label: `${o.seller.name} · ${product.variants.find(v => v.id === o.variantId)?.title ?? ''}` }))"
            class="w-full"
          />
        </UFormField>
        <p
          v-if="offer"
          class="text-muted"
        >
          {{ offer.seller.name }}
        </p>
        <p class="text-2xl font-semibold text-highlighted">
          {{ price }}
        </p>
        <p>{{ offer?.inStock === null || !offer ? t('catalog.availabilityUnknown') : offer.inStock ? t('catalog.inStock') : t('catalog.outOfStock') }} <span v-if="offer?.availableQuantity !== null && offer?.availableQuantity !== undefined">({{ offer.availableQuantity }})</span></p>
        <UFormField :label="t('commerce.quantity')">
          <UInput
            v-model.number="quantity"
            type="number"
            :min="1"
            :max="Math.min(99, offer?.availableQuantity ?? 99)"
            class="w-28"
          />
        </UFormField>
        <UButton
          :label="t('commerce.add')"
          :disabled="!canAdd"
          :loading="cart.busy.value"
          icon="i-lucide-shopping-bag"
          @click="add"
        />
        <p
          v-if="added"
          role="status"
        >
          {{ t('commerce.added') }}
        </p>
        <p
          v-if="cart.failed.value"
          role="alert"
          class="text-error"
        >
          {{ t('commerce.cartError') }}
        </p>
        <UButton
          :to="localePath('/cart')"
          :label="t('commerce.cart')"
          variant="outline"
        />
        <p class="text-sm text-muted">
          {{ t('commerce.testNotice') }}
        </p>
      </div>
    </div>
  </UContainer>
</template>
