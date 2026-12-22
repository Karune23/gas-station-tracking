import { useState, type FormEvent } from 'react'

interface Props {
  onSubmit: (postalCode: string) => void
  autoFocus?: boolean
}

export function PostalCodeForm({ onSubmit, autoFocus }: Props) {
  const [postalCode, setPostalCode] = useState('')
  const isValid = /^\d{4}$/.test(postalCode)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isValid) onSubmit(postalCode)
  }

  return (
    <form className="postal-form" onSubmit={handleSubmit}>
      <label className="visually-hidden" htmlFor="postal-code">
        Code postal belge
      </label>
      <input
        id="postal-code"
        inputMode="numeric"
        autoComplete="postal-code"
        enterKeyHint="search"
        placeholder="Code postal, ex. 4000"
        maxLength={4}
        autoFocus={autoFocus}
        value={postalCode}
        onChange={(event) => setPostalCode(event.target.value.replace(/\D/g, ''))}
      />
      <button type="submit" disabled={!isValid}>
        Chercher
      </button>
    </form>
  )
}
