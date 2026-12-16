import { waBase } from '../config/site'

// Build a wa.me link. The full message is encoded exactly once.
export function waLink(message) {
  return message ? `${waBase}?text=${encodeURIComponent(message)}` : waBase
}

export const rateMsg = (item, extra = '') =>
  `Hello JL Sand Suppliers, please share today's rate for ${item}${extra ? ` (${extra})` : ''}. My delivery area: `

export function quoteMessage(f) {
  const lines = [
    'New material enquiry — JL Sand Suppliers website',
    '',
    `Name: ${f.name}`,
    `Mobile: ${f.phone}`,
    `Delivery area: ${f.area}`,
    `Material: ${f.material || '-'}`,
    `Grade / size: ${f.grade || '-'}`,
    `Estimated quantity: ${f.quantity || '-'}`,
    `Lorry type: ${f.lorry || '-'}`,
    `Preferred date: ${f.date || '-'}`,
    `Additional requirements: ${f.notes || '-'}`,
  ]
  return lines.join('\n')
}

export function validateQuote(f) {
  const e = {}
  if (!f.name.trim()) e.name = 'Please enter your name.'
  const digits = f.phone.trim()
  if (!/^[6-9]\d{9}$/.test(digits)) e.phone = 'Enter a valid 10-digit Indian mobile number.'
  if (!f.area.trim()) e.area = 'Please enter your delivery area.'
  if (!f.material.trim()) e.material = 'Please select a material.'
  if (!f.grade.trim()) e.grade = 'Please enter or select a grade or size.'
  if (!f.quantity.trim()) e.quantity = 'Please enter the estimated quantity.'
  if (!f.lorry.trim()) e.lorry = 'Please select a lorry type.'
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' })
  if (!f.date) e.date = 'Please select a delivery date.'
  else if (f.date < today) e.date = 'Delivery date cannot be in the past.'
  return e
}
