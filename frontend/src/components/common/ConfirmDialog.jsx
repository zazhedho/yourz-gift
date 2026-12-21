import { AlertTriangle } from 'lucide-react'
import { createPortal } from 'react-dom'
import Button from './Button'

const ConfirmDialog = ({ confirmLabel = 'Confirm', message, onCancel, onConfirm, open, title = 'Confirm action' }) => {
  if (!open) return null

  const modalContent = (
    <div className="dialog-backdrop" role="presentation">
      <div className="dialog dialog--confirm" role="dialog" aria-modal="true" aria-label={title}>
        <div aria-hidden="true" className="confirm-dialog__icon"><AlertTriangle size={23} /></div>
        <h2>{title}</h2>
        <p>{message}</p>
        <div className="confirm-dialog__actions">
          <Button className="confirm-dialog__cancel" variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button className="confirm-dialog__confirm" variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}

export default ConfirmDialog
