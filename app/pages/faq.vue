<script setup lang="ts">
import type { AccordionItem } from '@nuxt/ui'

const { t } = useI18n()

usePublicSeo(() => t('faq.title'), () => t('seo.faq'))

const questionKeys = ['makers', 'delivery', 'deliveryTime', 'payment', 'returns'] as const

const items = computed<AccordionItem[]>(() =>
  questionKeys.map(key => ({
    label: t(`faq.questions.${key}.label`),
    content: t(`faq.questions.${key}.content`)
  }))
)
</script>

<template>
  <UContainer>
    <div class="mx-auto flex w-full max-w-2xl flex-col gap-8 py-16">
      <header class="flex flex-col gap-2">
        <h1 class="text-2xl font-semibold text-highlighted">
          {{ t('faq.title') }}
        </h1>
        <p class="text-muted">
          {{ t('faq.lead') }}
        </p>
      </header>

      <UAccordion
        type="multiple"
        :items="items"
        :ui="{
          trigger: 'text-base text-forest',
          body: 'text-base text-muted'
        }"
      />
    </div>
  </UContainer>
</template>
