import { NextResponse } from 'next/server'

// Coordinates for Namibian regions (approximate regional centers)
const REGION_COORDS: Record<string, { lat: number; lng: number }> = {
  Zambezi: { lat: -17.5, lng: 24.27 },
  'Kavango East': { lat: -18.0, lng: 20.5 },
  'Kavango West': { lat: -18.0, lng: 19.5 },
  Oshana: { lat: -17.85, lng: 15.7 },
  Omusati: { lat: -17.9, lng: 14.9 },
  Ohangwena: { lat: -17.5, lng: 16.3 },
  Oshikoto: { lat: -18.4, lng: 16.9 },
  Otjozondjupa: { lat: -20.5, lng: 17.3 },
  Khomas: { lat: -22.57, lng: 17.08 },
  Hardap: { lat: -24.5, lng: 17.5 },
  Karas: { lat: -27.0, lng: 17.7 },
  Kunene: { lat: -19.5, lng: 13.9 },
  Erongo: { lat: -22.0, lng: 14.8 },
}

const WEATHER_CODES: Record<number, { label: string; group: string }> = {
  0: { label: 'Clear sky', group: 'clear' },
  1: { label: 'Mainly clear', group: 'clear' },
  2: { label: 'Partly cloudy', group: 'cloudy' },
  3: { label: 'Overcast', group: 'cloudy' },
  45: { label: 'Foggy', group: 'cloudy' },
  48: { label: 'Rime fog', group: 'cloudy' },
  51: { label: 'Light drizzle', group: 'rain' },
  53: { label: 'Drizzle', group: 'rain' },
  55: { label: 'Heavy drizzle', group: 'rain' },
  61: { label: 'Light rain', group: 'rain' },
  63: { label: 'Rain', group: 'rain' },
  65: { label: 'Heavy rain', group: 'rain' },
  80: { label: 'Rain showers', group: 'rain' },
  81: { label: 'Rain showers', group: 'rain' },
  82: { label: 'Violent showers', group: 'rain' },
  95: { label: 'Thunderstorm', group: 'storm' },
  96: { label: 'Thunderstorm', group: 'storm' },
  99: { label: 'Thunderstorm', group: 'storm' },
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const region = searchParams.get('region') || 'Khomas'
    const coords = REGION_COORDS[region] || REGION_COORDS.Khomas

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lng}` +
      `&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code` +
      `&timezone=Africa%2FWindhoek&forecast_days=5`

    const res = await fetch(url, { next: { revalidate: 1800 } })

    if (!res.ok) {
      return NextResponse.json({ error: 'Weather service unavailable' }, { status: 502 })
    }

    const data = await res.json()
    const code = data.current?.weather_code ?? 0
    const condition = WEATHER_CODES[code] || { label: 'Clear', group: 'clear' }

    const forecast = (data.daily?.time || []).map((date: string, i: number) => ({
      date,
      max: Math.round(data.daily.temperature_2m_max[i]),
      min: Math.round(data.daily.temperature_2m_min[i]),
      precipitation: Math.round((data.daily.precipitation_sum[i] || 0) * 10) / 10,
      condition: (WEATHER_CODES[data.daily.weather_code[i]] || condition).group,
    }))

    return NextResponse.json({
      region,
      current: {
        temp: Math.round(data.current?.temperature_2m ?? 0),
        humidity: Math.round(data.current?.relative_humidity_2m ?? 0),
        precipitation: Math.round((data.current?.precipitation ?? 0) * 10) / 10,
        windSpeed: Math.round(data.current?.wind_speed_10m ?? 0),
        condition: condition.label,
        group: condition.group,
      },
      forecast,
    })
  } catch (error) {
    console.error('Weather error:', error)
    return NextResponse.json({ error: 'Failed to fetch weather' }, { status: 500 })
  }
}
