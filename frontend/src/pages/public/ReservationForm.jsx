import { Gift, X } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'

import Button from '../../components/common/Button'
import ErrorBanner from '../../components/common/ErrorBanner'
import FormField from '../../components/common/FormField'
import giftService from '../../services/giftService'
import { getErrorMessage } from '../../services/api'

const clampQuantity = (value, maxQuantity) => {
  if (value === '') return ''
  const quantity = Number(value)
  if (!Number.isFinite(quantity) || quantity < 1) return 1
  return Math.min(quantity, maxQuantity)
}

const ReservationForm = ({ code, item, onClose, onReserved }) => {
  const [form, setForm] = useState({
    guest_email: '',
    guest_name: '',
    quantity: 1,
    note: '',
    show_name: true,
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const maxQuantity = Math.max(1, Number(item.quantity_remaining ?? item.quantity ?? 1))

  const update = (event) => {
    const { checked, name, type, value } = event.target
    setForm((current) => ({
      ...current,
      [name]: name === 'quantity' ? clampQuantity(value, maxQuantity) : type === 'checkbox' ? checked : value,
    }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const quantity = clampQuantity(form.quantity, maxQuantity) || 1
      await giftService.reservePublicItem(code, item.id, {
        ...form,
        quantity,
      })
      onReserved(quantity)
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to reserve gift'))
    } finally {
      setSubmitting(false)
    }
  }

  const modalContent = (
    <div className="dialog-backdrop dialog-backdrop--elevated" role="presentation">
      <section className="dialog dialog--reservation-form" role="dialog" aria-modal="true" aria-label={`Reserve ${item.name}`}>
        <button aria-label="Close reservation form" className="dialog__close" onClick={onClose} type="button"><X size={20} /></button>
        <div className="reservation-form__header">
          <div className="reservation-form__icon">
            <Gift size={24} />
          </div>
          <h2>Reserve this gift</h2>
          <p>
            Let the owner know you plan to get <strong>{item.name}</strong>.
          </p>
        </div>
        <ErrorBanner message={error} />
        <form className="form reservation-form__form" onSubmit={submit}>
          <FormField label="Email">
            <input className="input" name="guest_email" onChange={update} required type="email" value={form.guest_email} placeholder="Where can we reach you?" />
          </FormField>
          <FormField label="Name (Optional)">
            <input className="input" name="guest_name" onChange={update} value={form.guest_name} placeholder="Your name" />
          </FormField>
          <FormField label="Quantity">
            <input className="input" max={maxQuantity} min="1" name="quantity" onChange={update} required type="number" value={form.quantity} />
          </FormField>
          <FormField label="Note (Optional)">
            <textarea className="textarea" name="note" onChange={update} value={form.note} placeholder="Any message for the owner?" rows={2} />
          </FormField>
          <label className="checkbox-row reservation-form__visibility">
            <input checked={form.show_name} name="show_name" onChange={update} type="checkbox" />
            <span>Show my name to the owner</span>
          </label>
          <div className="actions reservation-form__actions">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button isLoading={submitting} type="submit">Confirm</Button>
          </div>
        </form>
      </section>
    </div>
  )

  return createPortal(modalContent, document.body)
}

export default ReservationForm
