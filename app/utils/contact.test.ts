import { describe, expect, it } from 'vitest'
import {
  hasContactFormErrors,
  validateContactForm
} from './contact'

describe('validateContactForm', () => {
  it('requires name, email, and message', () => {
    expect(validateContactForm({ name: ' ', email: '', message: '' })).toEqual({
      name: 'required',
      email: 'required',
      message: 'required'
    })
  })

  it('rejects an invalid email', () => {
    expect(validateContactForm({
      name: 'Afi',
      email: 'not-an-email',
      message: 'Hello'
    })).toEqual({ email: 'invalid' })
  })

  it('accepts a complete draft', () => {
    const errors = validateContactForm({
      name: 'Afi',
      email: 'afi@example.com',
      message: 'Hello'
    })
    expect(errors).toEqual({})
    expect(hasContactFormErrors(errors)).toBe(false)
  })
})
