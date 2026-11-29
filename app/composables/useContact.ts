import { createContactMessage } from '~/data/mock-store'
import type { ContactMessageDraft } from '~/data/mock-store'

export type { ContactMessageDraft } from '~/data/mock-store'

export function useContact() {
  const { state, commit } = useMockStore()
  const messages = computed(() => state.value.contactMessages)

  function submitMessage(draft: ContactMessageDraft) {
    return commit(current => createContactMessage(current, draft))
  }

  return {
    messages,
    submitMessage
  }
}
