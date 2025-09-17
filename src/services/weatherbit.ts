import axios from 'axios';
import type {WeatherSummary} from '../types';

export const WEATHERBIT_KEY = '836afe5ccf9c46e1bc2fa3a894f676b3';

interface WeatherbitResponse {
  data: Array<{
    weather: {description: string; icon: string; code: number};
    precip: number;
    snow: number;
    vis: number;
    wind_spd: number;
    temp: number;
    rh: number;
  }>;
}

export async function getWeatherForPoint(
  lat: number,
  lon: number,
): Promise<WeatherbitResponse> {
  const url = 'https://api.weatherbit.io/v2.0/current';
  const params = {
    lat,
    lon,
    key: WEATHERBIT_KEY,
    units: 'M',
  } as const;
  const res = await axios.get<WeatherbitResponse>(url, {params});
  return res.data;
}

export function toWeatherSummary(
  resp?: WeatherbitResponse,
): WeatherSummary | undefined {
  const point = resp?.data?.[0];
  if (!point) {
    return undefined;
  }

  const severity = deriveSeverity(point);
  return {
    description: point.weather.description,
    temperatureC: point.temp,
    precipitationChance: Math.round(point.rh),
    icon: point.weather.icon,
    severity,
  };
}

function deriveSeverity(
  point: WeatherbitResponse['data'][number],
): WeatherSummary['severity'] {
  if (
    point.snow > 0.1 ||
    point.precip > 2 ||
    point.wind_spd > 14 ||
    point.vis < 2
  ) {
    return 'severe';
  }
  if (point.precip > 0.2 || point.wind_spd > 9) {
    return 'moderate';
  }
  return 'normal';
}
