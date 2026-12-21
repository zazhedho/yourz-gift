import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Package } from 'lucide-react'

import Button from '../../components/common/Button'
import ErrorBanner from '../../components/common/ErrorBanner'
import FormField from '../../components/common/FormField'
import ImageUploadField from '../../components/common/ImageUploadField'
import giftService from '../../services/giftService'
import { getErrorMessage } from '../../services/api'

const defaultForm = {
  name: '',
  description: '',
  product_url: '',
  image_url: '',
  price: '',
  currency: 'IDR',
  quantity: 1,
  priority: 0,
  is_active: true,
  is_archived: false,
}

const toPayload = (form) => ({
  ...form,
  price: form.price === '' ? null : Number(form.price),
  quantity: Number(form.quantity),
  priority: Number(form.priority || 0),
})

const GiftItemForm = () => {
  const { itemId, listId: routeListId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const editing = Boolean(itemId)
  const stateItem = location.state?.item
  const listId = routeListId || location.state?.listId || stateItem?.list_id
  const [form, setForm] = useState(() => ({ ...defaultForm, ...(stateItem || {}) }))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const update = (event) => {
    const { checked, name, type, value } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }
  const updateField = (name, value) => setForm((current) => ({ ...current, [name]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      if (editing) {
        await giftService.updateItem(itemId, toPayload(form))
      } else {
        await giftService.createItem(listId, toPayload(form))
      }
      navigate(`/lists/${listId}`)
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t save this gift. Try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (editing && !stateItem) {
    return (
      <section className="surface" style={{ textAlign: 'center', padding: '60px 20px', borderRadius: 'var(--radius-xl)' }}>
        <Package size={48} color="var(--color-muted)" style={{ marginBottom: '16px' }} />
        <h1 style={{ fontSize: '24px', fontWeight: 600, marginBottom: '12px' }}>Edit gift</h1>
        <p className="muted" style={{ maxWidth: '400px', margin: '0 auto 24px' }}>
          Open this page from a gift list to edit the gift.
        </p>
        <Link className="button button--secondary" to="/lists">Back to your lists</Link>
      </section>
    )
  }

  return (
    <section className="surface gift-item-form-page" style={{ padding: '40px' }}>
      <div className="page-header gift-item-form-header" style={{ marginBottom: '40px', borderBottom: '1px solid rgb(var(--color-black-rgb) / .06)', paddingBottom: '24px' }}>
        <div>
          <h1 className="page-title" style={{ fontSize: '32px', letterSpacing: '-0.02em', color: 'var(--color-ink)' }}>{editing ? 'Edit gift' : 'Add a gift'}</h1>
          <p className="page-subtitle" style={{ fontSize: '15px', color: 'var(--color-ink-soft)' }}>Add the details guests need before they reserve it.</p>
        </div>
      </div>

      <ErrorBanner message={error} />

      <form className="form gift-item-form" onSubmit={submit} style={{ display: 'grid', gap: '24px' }}>
        
        {/* Gift details */}
        <div style={{ background: 'rgb(var(--color-white-rgb) / .5)', padding: '32px', borderRadius: '24px', border: '1px solid rgb(var(--color-white-rgb) / .8)', boxShadow: '0 4px 12px rgb(var(--color-black-rgb) / .02)' }}>
          <h3 style={{ marginTop: 0, marginBottom: '24px', fontSize: '18px', fontWeight: 700, color: 'var(--color-ink)' }}>Gift details</h3>
          <div>
            <FormField label="Gift name">
              <input className="input" maxLength="100" name="name" onChange={update} required value={form.name} placeholder="e.g. Espresso Machine" style={{ background: 'rgb(var(--color-white-rgb) / .7)', borderRadius: '12px' }} />
            </FormField>
          </div>
          <div style={{ marginTop: '20px' }}>
            <FormField label="Description">
              <textarea className="textarea" maxLength="1000" name="description" onChange={update} value={form.description} placeholder="For example, a colour or size" style={{ background: 'rgb(var(--color-white-rgb) / .7)', borderRadius: '12px' }} />
            </FormField>
          </div>
        </div>

        {/* Price and quantity */}
        <div style={{ background: 'rgb(var(--color-white-rgb) / .5)', padding: '32px', borderRadius: '24px', border: '1px solid rgb(var(--color-white-rgb) / .8)', boxShadow: '0 4px 12px rgb(var(--color-black-rgb) / .02)' }}>
          <h3 style={{ marginTop: 0, marginBottom: '24px', fontSize: '18px', fontWeight: 700, color: 'var(--color-ink)' }}>Price and quantity</h3>
          <div className="form-grid pricing-quantity-grid">
            <FormField label="Currency">
              <div style={{ position: 'relative' }}>
                <select className="select" name="currency" onChange={update} value={form.currency} style={{ background: 'rgb(var(--color-white-rgb) / .7)', borderRadius: '12px' }}>
                  <button><selectedcontent></selectedcontent></button>
                  <option value="IDR">IDR - Rupiah</option>
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                  <option value="SGD">SGD - Singapore Dollar</option>
                  <option value="AUD">AUD - Australian Dollar</option>
                </select>
              </div>
            </FormField>
            <FormField label="Estimated price">
              <div className="price-input">
                <span className="price-input__currency">{form.currency}</span>
                <input className="input price-input__control" min="0" max="999999999999" name="price" onChange={update} onBlur={(e) => { if (Number(e.target.value) > 999999999999) updateField('price', 999999999999) }} onKeyDown={(e) => ['e', 'E', '+', '-', '.', ','].includes(e.key) && e.preventDefault()} type="number" value={form.price ?? ''} placeholder="0" style={{ background: 'rgb(var(--color-white-rgb) / .7)', borderRadius: '12px' }} />
              </div>
            </FormField>
            <FormField label="Quantity">
              <input className="input" min="1" max="999" name="quantity" onChange={update} onBlur={(e) => { const val = Number(e.target.value); if (!e.target.value || val < 1) updateField('quantity', 1); else if (val > 999) updateField('quantity', 999); }} onKeyDown={(e) => { if (['e', 'E', '+', '-', '.', ','].includes(e.key)) e.preventDefault(); if (e.key === '0' && (e.target.value === '' || e.target.value === '0')) e.preventDefault(); }} required type="number" value={form.quantity} style={{ background: 'rgb(var(--color-white-rgb) / .7)', borderRadius: '12px' }} />
            </FormField>
          </div>
        </div>

        {/* Links and photos */}
        <div style={{ background: 'rgb(var(--color-white-rgb) / .5)', padding: '32px', borderRadius: '24px', border: '1px solid rgb(var(--color-white-rgb) / .8)', boxShadow: '0 4px 12px rgb(var(--color-black-rgb) / .02)' }}>
          <h3 style={{ marginTop: 0, marginBottom: '24px', fontSize: '18px', fontWeight: 700, color: 'var(--color-ink)' }}>Links and photos</h3>
          <ImageUploadField
            folder="gift-items"
            label="Item image"
            onChange={(url) => updateField('image_url', url)}
            value={form.image_url}
          />
          <div style={{ marginTop: '24px' }}>
            <FormField label="Product URL">
              <input className="input" name="product_url" onChange={update} value={form.product_url} placeholder="https://store.com/item" style={{ background: 'rgb(var(--color-white-rgb) / .7)', borderRadius: '12px' }} />
            </FormField>
          </div>
        </div>

        {/* Visibility */}
        <div style={{ background: 'rgb(var(--color-white-rgb) / .5)', padding: '32px', borderRadius: '24px', border: '1px solid rgb(var(--color-white-rgb) / .8)', boxShadow: '0 4px 12px rgb(var(--color-black-rgb) / .02)' }}>
          <h3 style={{ marginTop: 0, marginBottom: '24px', fontSize: '18px', fontWeight: 700, color: 'var(--color-ink)' }}>Visibility</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <label className="checkbox-row" style={{ fontWeight: 600, cursor: 'pointer', color: 'var(--color-ink)' }}>
              <input checked={form.is_active} name="is_active" onChange={update} type="checkbox" style={{ accentColor: 'var(--color-pink)', width: '20px', height: '20px' }} />
              Show this gift to guests
            </label>
            <label className="checkbox-row" style={{ fontWeight: 600, cursor: 'pointer', color: 'var(--color-ink-soft)' }}>
              <input checked={form.is_archived} name="is_archived" onChange={update} type="checkbox" style={{ accentColor: 'var(--color-violet)', width: '20px', height: '20px' }} />
              Keep this gift in your archive
            </label>
          </div>
        </div>

        <div style={{ marginTop: '36px', paddingTop: '28px', borderTop: '1px solid rgb(var(--color-black-rgb) / .06)' }}>
          <div className="gift-item-form-actions">
            <Link className="button button--ghost form-btn-cancel" to={`/lists/${listId}`}>Cancel</Link>
            <Button isLoading={submitting} type="submit" onClick={submit} className="button form-btn-submit">{editing ? 'Save changes' : 'Add gift'}</Button>
          </div>
        </div>
      </form>
    </section>
  )
}

export default GiftItemForm
