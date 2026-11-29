export type ContactFormInput = {
  name: string
  email: string
  message: string
}

export type ContactFormErrors = {
  name?: 'required'
  email?: 'required' | 'invalid'
  message?: 'required'
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

/** Validate a contact draft. Empty or invalid fields return field-level errors. */
export function validateContactForm(input: ContactFormInput): ContactFormErrors {
  const errors: ContactFormErrors = {}
  if (!input.name.trim()) errors.name = 'required'
  if (!input.email.trim()) errors.email = 'required'
  else if (!isEmail(input.email)) errors.email = 'invalid'
  if (!input.message.trim()) errors.message = 'required'
  return errors
}

export function hasContactFormErrors(errors: ContactFormErrors): boolean {
  return !!(errors.name || errors.email || errors.message)
}
