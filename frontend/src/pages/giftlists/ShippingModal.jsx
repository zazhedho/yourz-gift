import { MapPin, Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { createPortal } from 'react-dom'

import Button from '../../components/common/Button'

const ShippingModal = ({ note, onClose }) => {
  const [copied, setCopied] = useState(false)

  if (note === null || note === undefined) return null

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(note || '')
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy', err)
    }
  }

  return createPortal(
    <div className="dialog-backdrop dialog-backdrop--elevated" role="presentation">
      <section aria-label="Shipping Address" aria-modal="true" className="dialog dialog--shipping" role="dialog">
        <span className="shipping-modal__icon"><MapPin size={25} /></span>
        <h2>Shipping details</h2>
        <div className="shipping-modal__note">
          <p>{note || 'No shipping details have been added to this list.'}</p>
        </div>
        {note ? (
          <Button className="button--ghost shipping-modal__action" onClick={handleCopy}>
            {copied ? <Check size={18} /> : <Copy size={18} />}
            {copied ? 'Copied to clipboard!' : 'Copy address'}
          </Button>
        ) : null}
        <Button className="button--secondary shipping-modal__action" onClick={onClose}>Close</Button>
      </section>
    </div>,
    document.body,
  )
}

export default ShippingModal
