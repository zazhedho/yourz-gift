import { ImagePlus, Loader2, X } from 'lucide-react'
import { useRef, useState } from 'react'

import mediaService from '../../services/mediaService'
import { getErrorMessage, getResponseData } from '../../services/api'
import FormField from './FormField'

const ImageUploadField = ({ folder, label, onChange, value }) => {
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const inputRef = useRef(null)

  const handleFile = async (file) => {
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const response = await mediaService.uploadImage(file, folder)
      const data = getResponseData(response) || {}
      const nextUrl = data.url || ''
      const previousUrl = value
      onChange(nextUrl)
      if (previousUrl && nextUrl && previousUrl !== nextUrl) {
        mediaService.deleteImage(previousUrl).catch(() => {})
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to upload image'))
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const upload = (event) => handleFile(event.target.files?.[0])

  const removeImage = async (event) => {
    event.stopPropagation()
    if (!value || deleting) return
    setError('')
    setDeleting(true)
    try {
      await mediaService.deleteImage(value)
      onChange('')
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete image'))
    } finally {
      setDeleting(false)
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true)
    else if (e.type === 'dragleave') setDragActive(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  return (
    <div className="image-upload-field">
      <FormField error={error} label={label}>
        {!value ? (
          <div 
            className={`image-upload-field__dropzone${dragActive ? ' is-active' : ''}`}
            aria-disabled={uploading}
            aria-label={label}
            onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(event) => {
              if (!uploading && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault()
                inputRef.current?.click()
              }
            }}
            role="button"
            tabIndex={uploading ? -1 : 0}
          >
            <input className="image-upload-field__input" ref={inputRef} accept="image/*" disabled={uploading} onChange={upload} type="file" />
            {uploading ? (
              <>
                <Loader2 size={32} className="spinner" color="var(--color-pink-dark)" />
                <span className="image-upload-field__progress">Uploading your image...</span>
              </>
            ) : (
              <>
                <div className="image-upload-field__icon">
                  <ImagePlus size={24} />
                </div>
                <div className="image-upload-field__copy">
                  <p className="image-upload-field__prompt">Click to upload or drag and drop</p>
                  <p className="image-upload-field__hint">SVG, PNG, JPG or GIF (max. 5MB)</p>
                </div>
              </>
            )}
          </div>
        ) : (
          <div
            className={`image-upload-field__preview${dragActive ? ' is-active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <img alt="Uploaded preview" className="image-upload-field__preview-image" src={value} />
            {uploading ? (
              <div className="image-upload-field__overlay">
                <Loader2 size={28} className="spinner" color="var(--color-pink-dark)" />
              </div>
            ) : null}
            <input className="image-upload-field__input" ref={inputRef} accept="image/*" disabled={uploading || deleting} onChange={upload} type="file" />
            <div className="image-upload-field__actions">
              <button
                type="button"
                aria-label="Replace image"
                disabled={uploading || deleting}
                onClick={() => inputRef.current?.click()}
                className="image-upload-field__action"
                title="Replace image"
              >
                <ImagePlus size={18} />
              </button>
              <button
                type="button"
                disabled={uploading || deleting}
                onClick={removeImage}
                className="image-upload-field__action image-upload-field__action--remove"
                title="Remove image"
              >
                {deleting ? <Loader2 size={18} className="spinner" /> : <X size={18} />}
              </button>
            </div>
          </div>
        )}
      </FormField>
    </div>
  )
}

export default ImageUploadField
