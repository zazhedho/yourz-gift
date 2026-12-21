import { Camera } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'

import Button from '../../components/common/Button'
import ErrorBanner from '../../components/common/ErrorBanner'
import FloatingStickers from '../../components/common/FloatingStickers'
import FormField from '../../components/common/FormField'
import useAuth from '../../hooks/useAuth'
import authService from '../../services/authService'
import giftService from '../../services/giftService'
import mediaService from '../../services/mediaService'
import { getErrorMessage, getListData, getResponseData } from '../../services/api'
import { isGiftListCurrent } from '../../utils/giftDisplay'
import { cssUrl } from '../../utils/cssUrl'

const defaultStats = { activeLists: 0, itemsWished: 0, pastLists: 0 }

const Profile = () => {
  const auth = useAuth()
  const fileRef = useRef(null)
  const [form, setForm] = useState(() => ({
    avatar_url: auth.user?.avatar_url || '',
    email: auth.user?.email || '',
    name: auth.user?.name || '',
    phone: auth.user?.phone || '',
  }))
  const [stats, setStats] = useState(defaultStats)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const userInitial = (form.name || form.email || 'Y').charAt(0).toUpperCase()

  const loadStats = useCallback(async () => {
    try {
      const listResponse = await giftService.listLists()
      const lists = getListData(listResponse)
      const activeLists = lists.filter(isGiftListCurrent).length
      const pastLists = lists.length - activeLists
      const itemResponses = await Promise.all(lists.map((list) => giftService.listItems(list.id)))
      const itemsWished = itemResponses.reduce((total, response) => total + getListData(response).length, 0)
      setStats({ activeLists, itemsWished, pastLists })
    } catch {
      setStats(defaultStats)
    }
  }, [])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  const update = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const saveProfile = async (payload, successMessage = 'Profile updated') => {
    const response = await authService.updateProfile(payload)
    const user = getResponseData(response)
    auth.setUser?.(user)
    setForm((current) => ({ ...current, ...user }))
    setNotice(successMessage)
    return user
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      await saveProfile(form)
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t update your profile. Try again.'))
    } finally {
      setSaving(false)
    }
  }

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    const previousUrl = form.avatar_url
    setUploadingAvatar(true)
    setError('')
    setNotice('')
    try {
      const uploadResponse = await mediaService.uploadImage(file, 'avatars')
      const avatarUrl = getResponseData(uploadResponse)?.url || ''
      if (!avatarUrl) return
      await saveProfile({ ...form, avatar_url: avatarUrl }, 'Avatar updated')
      if (previousUrl && previousUrl !== avatarUrl) {
        mediaService.deleteImage(previousUrl).catch(() => {})
      }
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t update your photo. Try again.'))
    } finally {
      setUploadingAvatar(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <section className="profile-page">
      <div className="profile-hero">
        {form.avatar_url && (
          <div className="profile-hero__bg" style={{ backgroundImage: cssUrl(form.avatar_url) }} />
        )}
        <FloatingStickers variant="hero" />
        <div className="profile-hero__content">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">
              {form.avatar_url ? <img alt="" src={form.avatar_url} /> : userInitial}
            </div>
            <input ref={fileRef} accept="image/*" onChange={uploadAvatar} style={{ display: 'none' }} type="file" />
            <button aria-label="Change avatar" className="profile-avatar-edit" disabled={uploadingAvatar} onClick={() => fileRef.current?.click()} type="button">
              <Camera size={18} />
            </button>
          </div>
          <div className="profile-hero__identity">
            <h1>{form.name || 'You'}</h1>
            <p>Your gift lists and details, all in one place.</p>
          </div>
          <div className="profile-stats" aria-label="Profile stats">
            <span>{stats.activeLists} active {stats.activeLists === 1 ? 'list' : 'lists'}</span>
            <span aria-hidden="true">·</span>
            <span>{stats.itemsWished} gifts on your lists</span>
            <span aria-hidden="true">·</span>
            <span>{stats.pastLists} past {stats.pastLists === 1 ? 'list' : 'lists'}</span>
          </div>
        </div>
        <div className="profile-hero__wave">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <path fill="currentColor" d="M0,82 C220,108 420,108 650,90 C890,72 1055,68 1240,74 C1330,77 1395,82 1440,78 L1440,120 L0,120 Z"></path>
          </svg>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-card__intro">
          <h2>Personal details</h2>
          <p>Keep your name and contact details up to date.</p>
        </div>
        <ErrorBanner message={error} />
        {notice ? <div className="alert alert--success">{notice}</div> : null}

        <form className="form" onSubmit={submit}>
          <div className="form-grid">
            <FormField label="Full name">
              <input className="input" name="name" onChange={update} required value={form.name} />
            </FormField>
            <FormField label="Email address">
              <input className="input" disabled name="email" onChange={update} required type="email" value={form.email} />
            </FormField>
            <FormField label="Phone number">
              <input className="input" name="phone" onChange={update} value={form.phone || ''} />
            </FormField>
          </div>

          <div className="profile-actions">
            <Button className="button--primary" isLoading={saving} type="submit">Save changes</Button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default Profile
