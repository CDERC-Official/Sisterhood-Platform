<script setup lang="ts">
import { nextProductImage, productImageUrls } from '#shared/utils/product-images'
import { demoProductImage } from '~/utils/demo-product-images'

const props = defineProps<{ sources: string[], title: string, productId?: string }>()
const { t } = useI18n()
const image = ref<HTMLImageElement | null>(null)
const failed = ref(new Set<string>())
const illustration = computed(() => demoProductImage(props.productId))
const urls = computed(() => [...productImageUrls(props.sources), ...(illustration.value ? [illustration.value.url] : [])])
const currentUrl = computed(() => nextProductImage(urls.value, failed.value))
const isIllustration = computed(() => !!illustration.value && currentUrl.value === illustration.value.url)

watch(() => JSON.stringify(urls.value), () => {
  failed.value = new Set()
})

function markFailed(element: HTMLImageElement | null) {
  const url = element?.getAttribute('src')
  if (url) failed.value.add(url)
}

function onImageError(event: Event) {
  markFailed(event.currentTarget as HTMLImageElement)
}

// A cached failure may occur before hydration attaches the error listener.
onMounted(() => {
  if (image.value?.complete && image.value.naturalWidth === 0) markFailed(image.value)
})
</script>

<template>
  <figure class="flex flex-col gap-2">
    <div class="aspect-4/3 overflow-hidden rounded-lg bg-muted">
      <img
        v-if="currentUrl"
        ref="image"
        :key="currentUrl"
        :src="currentUrl"
        :alt="isIllustration ? t('catalog.demoImageAlt') : title"
        class="size-full object-cover"
        width="640"
        height="480"
        loading="lazy"
        @error="onImageError"
      >
      <HomeImagePlaceholder
        v-else
        :label="t('products.homeImageFallback', { title })"
        tone="porcelain"
        class="h-full"
        style="min-height: 0; border-radius: 0"
      />
    </div>
    <figcaption
      v-if="isIllustration || (productId && !currentUrl)"
      class="text-xs leading-relaxed text-muted"
    >
      {{ isIllustration ? t('catalog.demoImage') : t('catalog.photoPending') }}
    </figcaption>
  </figure>
</template>
