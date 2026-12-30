import cityTimezones from 'city-timezones';
import { CityInfo } from './types';

// Curated high-frequency bilingual cities (繁體中文 + English) with verified coordinates & IANA timezones
export const FEATURED_CITIES: CityInfo[] = [
  { id: 'taipei', nameEn: 'Taipei', nameZh: '台北', countryEn: 'Taiwan', countryZh: '台灣', lat: 25.033, lng: 121.5654, timezone: 'Asia/Taipei' },
  { id: 'taichung', nameEn: 'Taichung', nameZh: '台中', countryEn: 'Taiwan', countryZh: '台灣', lat: 24.1477, lng: 120.6736, timezone: 'Asia/Taipei' },
  { id: 'kaohsiung', nameEn: 'Kaohsiung', nameZh: '高雄', countryEn: 'Taiwan', countryZh: '台灣', lat: 22.6273, lng: 120.3014, timezone: 'Asia/Taipei' },
  { id: 'tainan', nameEn: 'Tainan', nameZh: '台南', countryEn: 'Taiwan', countryZh: '台灣', lat: 22.9999, lng: 120.2269, timezone: 'Asia/Taipei' },
  { id: 'hsinchu', nameEn: 'Hsinchu', nameZh: '新竹', countryEn: 'Taiwan', countryZh: '台灣', lat: 24.8138, lng: 120.9675, timezone: 'Asia/Taipei' },
  { id: 'hong-kong', nameEn: 'Hong Kong', nameZh: '香港', countryEn: 'Hong Kong', countryZh: '香港', lat: 22.3193, lng: 114.1694, timezone: 'Asia/Hong_Kong' },
  { id: 'macau', nameEn: 'Macau', nameZh: '澳門', countryEn: 'Macau', countryZh: '澳門', lat: 22.1987, lng: 113.5439, timezone: 'Asia/Macau' },
  { id: 'singapore', nameEn: 'Singapore', nameZh: '新加坡', countryEn: 'Singapore', countryZh: '新加坡', lat: 1.3521, lng: 103.8198, timezone: 'Asia/Singapore' },
  { id: 'kuala-lumpur', nameEn: 'Kuala Lumpur', nameZh: '吉隆坡', countryEn: 'Malaysia', countryZh: '馬來西亞', lat: 3.139, lng: 101.6869, timezone: 'Asia/Kuala_Lumpur' },
  { id: 'penang', nameEn: 'Penang', nameZh: '檳城', countryEn: 'Malaysia', countryZh: '馬來西亞', lat: 5.4141, lng: 100.3288, timezone: 'Asia/Kuala_Lumpur' },
  { id: 'beijing', nameEn: 'Beijing', nameZh: '北京', countryEn: 'China', countryZh: '中國', lat: 39.9042, lng: 116.4074, timezone: 'Asia/Shanghai' },
  { id: 'shanghai', nameEn: 'Shanghai', nameZh: '上海', countryEn: 'China', countryZh: '中國', lat: 31.2304, lng: 121.4737, timezone: 'Asia/Shanghai' },
  { id: 'guangzhou', nameEn: 'Guangzhou', nameZh: '廣州', countryEn: 'China', countryZh: '中國', lat: 23.1291, lng: 113.2644, timezone: 'Asia/Shanghai' },
  { id: 'shenzhen', nameEn: 'Shenzhen', nameZh: '深圳', countryEn: 'China', countryZh: '中國', lat: 22.5431, lng: 114.0579, timezone: 'Asia/Shanghai' },
  { id: 'chengdu', nameEn: 'Chengdu', nameZh: '成都', countryEn: 'China', countryZh: '中國', lat: 30.5728, lng: 104.0668, timezone: 'Asia/Shanghai' },
  { id: 'hangzhou', nameEn: 'Hangzhou', nameZh: '杭州', countryEn: 'China', countryZh: '中國', lat: 30.2741, lng: 120.1551, timezone: 'Asia/Shanghai' },
  { id: 'tokyo', nameEn: 'Tokyo', nameZh: '東京', countryEn: 'Japan', countryZh: '日本', lat: 35.6762, lng: 139.6503, timezone: 'Asia/Tokyo' },
  { id: 'osaka', nameEn: 'Osaka', nameZh: '大阪', countryEn: 'Japan', countryZh: '日本', lat: 34.6937, lng: 135.5023, timezone: 'Asia/Tokyo' },
  { id: 'seoul', nameEn: 'Seoul', nameZh: '首爾', countryEn: 'South Korea', countryZh: '韓國', lat: 37.5665, lng: 126.978, timezone: 'Asia/Seoul' },
  { id: 'bangkok', nameEn: 'Bangkok', nameZh: '曼谷', countryEn: 'Thailand', countryZh: '泰國', lat: 13.7563, lng: 100.5018, timezone: 'Asia/Bangkok' },
  { id: 'new-york', nameEn: 'New York', nameZh: '紐約', countryEn: 'United States', countryZh: '美國', lat: 40.7128, lng: -74.006, timezone: 'America/New_York' },
  { id: 'los-angeles', nameEn: 'Los Angeles', nameZh: '洛杉磯', countryEn: 'United States', countryZh: '美國', lat: 34.0522, lng: -118.2437, timezone: 'America/Los_Angeles' },
  { id: 'san-francisco', nameEn: 'San Francisco', nameZh: '舊金山', countryEn: 'United States', countryZh: '美國', lat: 37.7749, lng: -122.4194, timezone: 'America/Los_Angeles' },
  { id: 'seattle', nameEn: 'Seattle', nameZh: '西雅圖', countryEn: 'United States', countryZh: '美國', lat: 47.6062, lng: -122.3321, timezone: 'America/Los_Angeles' },
  { id: 'chicago', nameEn: 'Chicago', nameZh: '芝加哥', countryEn: 'United States', countryZh: '美國', lat: 41.8781, lng: -87.6298, timezone: 'America/Chicago' },
  { id: 'toronto', nameEn: 'Toronto', nameZh: '多倫多', countryEn: 'Canada', countryZh: '加拿大', lat: 43.6532, lng: -79.3832, timezone: 'America/Toronto' },
  { id: 'vancouver', nameEn: 'Vancouver', nameZh: '溫哥華', countryEn: 'Canada', countryZh: '加拿大', lat: 49.2827, lng: -123.1207, timezone: 'America/Vancouver' },
  { id: 'london', nameEn: 'London', nameZh: '倫敦', countryEn: 'United Kingdom', countryZh: '英國', lat: 51.5074, lng: -0.1278, timezone: 'Europe/London' },
  { id: 'paris', nameEn: 'Paris', nameZh: '巴黎', countryEn: 'France', countryZh: '法國', lat: 48.8566, lng: 2.3522, timezone: 'Europe/Paris' },
  { id: 'berlin', nameEn: 'Berlin', nameZh: '柏林', countryEn: 'Germany', countryZh: '德國', lat: 52.52, lng: 13.405, timezone: 'Europe/Berlin' },
  { id: 'zurich', nameEn: 'Zurich', nameZh: '蘇黎世', countryEn: 'Switzerland', countryZh: '瑞士', lat: 47.3769, lng: 8.5417, timezone: 'Europe/Zurich' },
  { id: 'amsterdam', nameEn: 'Amsterdam', nameZh: '阿姆斯特丹', countryEn: 'Netherlands', countryZh: '荷蘭', lat: 52.3676, lng: 4.9041, timezone: 'Europe/Amsterdam' },
  { id: 'sydney', nameEn: 'Sydney', nameZh: '雪梨', countryEn: 'Australia', countryZh: '澳洲', lat: -33.8688, lng: 151.2093, timezone: 'Australia/Sydney' },
  { id: 'melbourne', nameEn: 'Melbourne', nameZh: '墨爾本', countryEn: 'Australia', countryZh: '澳洲', lat: -37.8136, lng: 144.9631, timezone: 'Australia/Melbourne' },
  { id: 'auckland', nameEn: 'Auckland', nameZh: '奧克蘭', countryEn: 'New Zealand', countryZh: '紐西蘭', lat: -36.8485, lng: 174.7633, timezone: 'Pacific/Auckland' },
  { id: 'dubai', nameEn: 'Dubai', nameZh: '杜拜', countryEn: 'UAE', countryZh: '阿聯酋', lat: 25.2048, lng: 55.2708, timezone: 'Asia/Dubai' },
];

export const DEFAULT_CITY: CityInfo = FEATURED_CITIES[0]; // Taipei

interface RawCityRow {
  city: string;
  city_ascii: string;
  lat: number;
  lng: number;
  pop: number;
  country: string;
  timezone: string;
  province?: string;
}

export function searchOfflineCities(query: string, limit = 14): CityInfo[] {
  const q = query.trim().toLowerCase();
  if (!q) return FEATURED_CITIES.slice(0, limit);

  const featuredMatches = FEATURED_CITIES.filter(
    (c) =>
      c.nameEn.toLowerCase().includes(q) ||
      c.nameZh.includes(q) ||
      c.countryEn.toLowerCase().includes(q) ||
      c.countryZh.includes(q)
  );

  if (featuredMatches.length >= limit) return featuredMatches.slice(0, limit);

  const seen = new Set(featuredMatches.map((c) => `${c.nameEn.toLowerCase()}|${c.countryEn.toLowerCase()}`));
  const rawList = (cityTimezones.cityMapping as RawCityRow[]) || [];
  const extraMatches: CityInfo[] = [];

  for (let i = 0; i < rawList.length; i++) {
    const row = rawList[i];
    if (!row.timezone) continue;
    const cityLow = (row.city || '').toLowerCase();
    const asciiLow = (row.city_ascii || '').toLowerCase();
    const countryLow = (row.country || '').toLowerCase();
    if (cityLow.includes(q) || asciiLow.includes(q) || countryLow.includes(q)) {
      const key = `${cityLow}|${countryLow}`;
      if (seen.has(key)) continue;
      seen.add(key);
      extraMatches.push({
        id: `ct-${i}-${asciiLow.replace(/[^a-z0-9]/g, '')}`,
        nameEn: row.city,
        nameZh: row.city,
        countryEn: row.country,
        countryZh: row.country,
        lat: Number(row.lat),
        lng: Number(row.lng),
        timezone: row.timezone,
      });
      if (extraMatches.length >= 40) break;
    }
  }

  return [...featuredMatches, ...extraMatches].slice(0, limit);
}
