<script setup lang="ts">
import type { MarketplaceDetail } from '#shared/types/marketplace'

const route = useRoute()
const { t } = useI18n()
const localePath = useLocalePath()
const id = computed(() => String(route.params.id ?? ''))
const { data, status, error, refresh } = await useFetch<MarketplaceDetail>(() => '/api/marketplace/products/' + encodeURIComponent(id.value), { retry: 0 })
</script>

<template>
  <UContainer v-if="error || !data">
    <div
      class="mx-auto flex max-w-3xl flex-col items-start gap-6 py-16"
      aria-live="polite"
    >
      <p :role="error ? 'alert' : 'status'">
        {{ error ? t('commerce.detailError') : t('catalog.loading') }}
      </p>
      <UButton
        v-if="error"
        :label="t('catalog.retry')"
        :loading="status === 'pending'"
        @click="refresh()"
      />
      <UButton
        :to="localePath('/products')"
        :label="t('products.back')"
        variant="outline"
      />
    </div>
  </UContainer>
  <ProductsMockProductDetail
    v-else-if="data.source === 'mock'"
    :key="id"
  />
  <ProductsLiveProductDetail
    v-else-if="data.product"
    :key="id"
    :product="data.product"
  />
</template>
