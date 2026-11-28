import { isAxiosError } from 'axios'
import { apiError } from '@/lib/api'

const unavailable: Record<string, string> = {
  'A required ingredient is inactive.': 'Səbətdəki məhsullardan birinin vacib inqrediyenti hazırda mövcud deyil.',
  'A requested product is unavailable.': 'Səbətdəki məhsullardan biri hazırda mövcud deyil.',
  'Invalid or repeated ingredient addition.': 'Əlavə inqrediyentlərdən biri dəyişib.',
  'Invalid or repeated ingredient removal.': 'Çıxarılan inqrediyentlərdən biri dəyişib.',
}

const validation: Record<string, string> = {
  'A delivery address of up to 500 characters is required.': 'Çatdırılma ünvanını daxil edin. Maksimum 500 simvol.',
  'The calculated price is outside the supported range.': 'Sifarişin məbləği qəbul edilən həddi aşır. Səbətinizi yoxlayın.',
}

export function checkoutError(error: unknown) {
  const message = apiError(error)
  if (isAxiosError(error) && error.response?.status === 400) {
    if (Object.hasOwn(unavailable, message)) return { message: unavailable[message], unavailable: true }
    return { message: validation[message] ?? 'Sifariş məlumatlarında xəta var. Səbətinizi yoxlayın.', unavailable: false }
  }
  return { message, unavailable: false }
}
