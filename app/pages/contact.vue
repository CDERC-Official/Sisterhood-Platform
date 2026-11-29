<script setup lang="ts">
import {
  hasContactFormErrors,
  validateContactForm,
  type ContactFormErrors
} from '~/utils/contact'

type ContactState = {
  name: string
  email: string
  message: string
}

const { t } = useI18n()
const { submitMessage } = useContact()

usePublicSeo(() => t('contact.title'), () => t('seo.contact'))

const form = reactive<ContactState>({
  name: '',
  email: '',
  message: ''
})
const formErrors = ref<ContactFormErrors>({})
const submitted = ref(false)
const sending = ref(false)

function fieldError(key: keyof ContactFormErrors) {
  const code = formErrors.value[key]
  return code ? t(`contact.errors.${key}.${code}`) : undefined
}

function clearForm() {
  form.name = ''
  form.email = ''
  form.message = ''
  formErrors.value = {}
}

function onSubmit() {
  const errors = validateContactForm(form)
  formErrors.value = errors
  if (hasContactFormErrors(errors) || sending.value) return

  sending.value = true
  const created = submitMessage({
    name: form.name,
    email: form.email,
    message: form.message
  })
  sending.value = false

  if (!created) {
    formErrors.value = validateContactForm(form)
    return
  }

  clearForm()
  submitted.value = true
}
</script>

<template>
  <UContainer>
    <div class="mx-auto flex w-full max-w-2xl flex-col gap-8 py-16">
      <header class="flex flex-col gap-2">
        <h1 class="text-2xl font-semibold text-highlighted">
          {{ t('contact.title') }}
        </h1>
        <p class="text-muted">
          {{ t('contact.lead') }}
        </p>
      </header>

      <UAlert
        v-if="submitted"
        color="success"
        variant="subtle"
        icon="i-lucide-circle-check"
        role="status"
        :title="t('contact.successTitle')"
        :description="t('contact.successText')"
      />

      <UCard :ui="{ body: 'flex flex-col gap-4' }">
        <UForm
          :state="form"
          class="flex flex-col gap-4"
          @submit="onSubmit"
        >
          <UFormField
            :label="t('contact.name')"
            name="name"
            :error="fieldError('name')"
            required
          >
            <UInput
              v-model="form.name"
              autocomplete="name"
              class="w-full"
            />
          </UFormField>

          <UFormField
            :label="t('contact.email')"
            name="email"
            :error="fieldError('email')"
            required
          >
            <UInput
              v-model="form.email"
              type="email"
              autocomplete="email"
              class="w-full"
            />
          </UFormField>

          <UFormField
            :label="t('contact.message')"
            name="message"
            :error="fieldError('message')"
            required
          >
            <UTextarea
              v-model="form.message"
              :rows="5"
              autoresize
              class="w-full"
            />
          </UFormField>

          <p class="text-sm text-muted">
            {{ t('contact.demoNote') }}
          </p>

          <div>
            <UButton
              type="submit"
              :label="t('contact.send')"
              :loading="sending"
              size="lg"
            />
          </div>
        </UForm>
      </UCard>
    </div>
  </UContainer>
</template>
