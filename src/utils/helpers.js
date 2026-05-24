// src/utils/helpers.js

export const EVENT_EMOJIS = {
  wedding: '💍', birthday: '🎂', corporate: '💼',
  college: '🎓', festival: '🎉', other: '📸',
}

export const EVENT_BADGE = {
  wedding: 'b-wedding', birthday: 'b-birthday', corporate: 'b-corporate',
  college: 'b-college', festival: 'b-festival', other: 'b-other',
}

export const EVENT_THUMB = {
  wedding: 'ev-wedding', birthday: 'ev-birthday', corporate: 'ev-corporate',
  college: 'ev-college', festival: 'ev-festival', other: 'ev-other',
}

/** Format Firestore Timestamp or ISO string → readable date */
export const fmtDate = (d) => {
  if (!d) return ''
  const dt = d?.toDate ? d.toDate() : new Date(d)
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

/** Compress canvas to dataUrl staying under maxBytes */
export const compressImage = (canvas, maxBytes = 200_000) => {
  let quality = 0.8
  let dataUrl  = canvas.toDataURL('image/jpeg', quality)
  while (dataUrl.length > maxBytes && quality > 0.2) {
    quality -= 0.1
    dataUrl   = canvas.toDataURL('image/jpeg', quality)
  }
  return dataUrl
}

/** Trigger a browser file download */
export const downloadDataUrl = (dataUrl, filename) => {
  const a = document.createElement('a')
  a.href     = dataUrl
  a.download = filename
  a.click()
}
