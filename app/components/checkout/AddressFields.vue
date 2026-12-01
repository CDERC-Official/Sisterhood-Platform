<script setup lang="ts">
import type { CheckoutAddress } from '#shared/types/marketplace'

defineProps<{ address: CheckoutAddress, disabled: boolean, prefix: string }>()
const emit = defineEmits<{ update: [key: keyof CheckoutAddress, value: string] }>()
const { t } = useI18n()
const fields = ['firstName', 'lastName', 'address1', 'address2', 'postalCode', 'city'] as const
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2">
    <UFormField
      v-for="field in fields"
      :key="field"
      :label="t(`checkout.${field}`)"
      :required="field !== 'address2'"
      :class="field.startsWith('address') ? 'sm:col-span-2' : ''"
    >
      <UInput
        :id="`${prefix}-${field}`"
        :model-value="address[field]"
        :name="`${prefix}-${field}`"
        :required="field !== 'address2'"
        :disabled="disabled"
        :maxlength="field.startsWith('address') ? 200 : field === 'postalCode' ? 4 : 100"
        :pattern="field === 'postalCode' ? '[0-9]{4}' : undefined"
        class="w-full"
        @update:model-value="emit('update', field, String($event))"
      />
    </UFormField>
    <UFormField :label="t('checkout.country')">
      <UInput
        :model-value="t('checkout.austria')"
        disabled
        class="w-full"
      />
    </UFormField>
  </div>
</template>
