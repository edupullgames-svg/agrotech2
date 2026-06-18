// Shared helpers for the marketplace UI.

export function formatNAD(amount: number | string | null | undefined): string {
  const value = typeof amount === 'string' ? parseFloat(amount) : amount ?? 0
  return new Intl.NumberFormat('en-NA', {
    style: 'currency',
    currency: 'NAD',
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? (value as number) : 0)
}

// Builds a wa.me deep link from a raw phone number. Strips spaces, dashes and a
// leading +, returning null when there is no usable number.
export function whatsappLink(
  rawNumber: string | null | undefined,
  message?: string,
): string | null {
  if (!rawNumber) return null
  const digits = rawNumber.replace(/[^\d]/g, '')
  if (digits.length < 7) return null
  const base = `https://wa.me/${digits}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export const STAGE_COLORS: Record<string, string> = {
  land_preparation: 'bg-amber-100 text-amber-800 border-amber-200',
  planting: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  growing: 'bg-green-100 text-green-800 border-green-200',
  flowering: 'bg-pink-100 text-pink-800 border-pink-200',
  harvesting: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  completed: 'bg-blue-100 text-blue-800 border-blue-200',
}
