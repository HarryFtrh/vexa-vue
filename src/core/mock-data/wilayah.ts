export interface WilayahItem {
  id: string;
  name: string;
}

export interface WilayahResponse {
  items: WilayahItem[];
  source: 'live' | 'fallback';
}

const API_BASE = 'https://www.emsifa.com/api-wilayah-indonesia/api';

// Coordinates [lat, lng] for Indonesian provinces by Kemendagri 2-digit prefix
export const PROVINCE_COORDS: Record<string, [number, number]> = {
  '11': [4.6951, 96.7494], // Aceh
  '12': [2.1154, 99.5451], // Sumatera Utara
  '13': [-0.7399, 100.8], // Sumatera Barat
  '14': [0.2933, 101.7068], // Riau
  '15': [-1.6101, 103.6131], // Jambi
  '16': [-3.3194, 103.9144], // Sumatera Selatan
  '17': [-3.5778, 102.3464], // Bengkulu
  '18': [-4.5586, 105.4068], // Lampung
  '19': [-2.7411, 106.4406], // Bangka Belitung
  '21': [3.9457, 108.1429], // Kepulauan Riau
  '31': [-6.2088, 106.8456], // DKI Jakarta
  '32': [-6.9175, 107.6191], // Jawa Barat
  '33': [-7.151, 110.1403], // Jawa Tengah
  '34': [-7.7956, 110.3695], // DI Yogyakarta
  '35': [-7.5361, 112.2384], // Jawa Timur
  '36': [-6.4058, 106.064], // Banten
  '51': [-8.4095, 115.1889], // Bali
  '52': [-8.6529, 117.3616], // NTB
  '53': [-8.6574, 121.0794], // NTT
  '61': [-0.2788, 111.4753], // Kalimantan Barat
  '62': [-1.6815, 113.3824], // Kalimantan Tengah
  '63': [-3.0926, 115.2838], // Kalimantan Selatan
  '64': [0.5387, 116.4194], // Kalimantan Timur
  '65': [3.0731, 116.0414], // Kalimantan Utara
  '71': [0.6247, 123.975], // Sulawesi Utara
  '72': [-1.43, 121.4456], // Sulawesi Tengah
  '73': [-3.6688, 119.9741], // Sulawesi Selatan
  '74': [-4.1449, 122.1746], // Sulawesi Tenggara
  '75': [0.6999, 122.4467], // Gorontalo
  '76': [-2.8441, 119.2321], // Sulawesi Barat
  '81': [-3.2385, 130.1453], // Maluku
  '82': [1.5709, 127.8088], // Maluku Utara
  '91': [-1.3361, 133.1747], // Papua Barat
  '92': [-0.8615, 131.25], // Papua Barat Daya
  '94': [-4.2699, 138.0804], // Papua
  '95': [-6.9, 139.6], // Papua Selatan
  '96': [-3.6, 136.5], // Papua Tengah
  '97': [-4.1, 139.0] // Papua Pegunungan
};

// Built-in offline fallback dataset (Provinsi -> Kab/Kota -> Kecamatan -> Kelurahan/Desa)
const FALLBACK_PROVINCES: WilayahItem[] = [
  { id: '31', name: 'DKI JAKARTA' },
  { id: '32', name: 'JAWA BARAT' },
  { id: '33', name: 'JAWA TENGAH' },
  { id: '34', name: 'DI YOGYAKARTA' },
  { id: '35', name: 'JAWA TIMUR' },
  { id: '36', name: 'BANTEN' },
  { id: '51', name: 'BALI' },
  { id: '12', name: 'SUMATERA UTARA' },
  { id: '64', name: 'KALIMANTAN TIMUR' },
  { id: '73', name: 'SULAWESI SELATAN' }
];

const FALLBACK_REGENCIES: Record<string, WilayahItem[]> = {
  '31': [
    { id: '3171', name: 'KOTA ADM. JAKARTA SELATAN' },
    { id: '3173', name: 'KOTA ADM. JAKARTA PUSAT' },
    { id: '3174', name: 'KOTA ADM. JAKARTA BARAT' },
    { id: '3175', name: 'KOTA ADM. JAKARTA TIMUR' }
  ],
  '32': [
    { id: '3273', name: 'KOTA BANDUNG' },
    { id: '3271', name: 'KOTA BOGOR' },
    { id: '3275', name: 'KOTA BEKASI' },
    { id: '3276', name: 'KOTA DEPOK' }
  ],
  '34': [
    { id: '3471', name: 'KOTA YOGYAKARTA' },
    { id: '3404', name: 'KAB. SLEMAN' }
  ],
  '35': [
    { id: '3578', name: 'KOTA SURABAYA' },
    { id: '3573', name: 'KOTA MALANG' }
  ],
  '51': [
    { id: '5171', name: 'KOTA DENPASAR' },
    { id: '5103', name: 'KAB. BADUNG' }
  ]
};

const FALLBACK_DISTRICTS: Record<string, WilayahItem[]> = {
  '3171': [
    { id: '3171070', name: 'KEBAYORAN BARU' },
    { id: '3171080', name: 'SETIABUDI' },
    { id: '3171060', name: 'MAMPANG PRAPATAN' }
  ],
  '3173': [
    { id: '3173010', name: 'TANAH ABANG' },
    { id: '3173020', name: 'MENTENG' }
  ],
  '3273': [
    { id: '3273190', name: 'COBLONG' },
    { id: '3273140', name: 'BANDUNG WETAN' }
  ],
  '3471': [
    { id: '3471100', name: 'GONDOKUSUMAN' },
    { id: '3471130', name: 'JETIS' }
  ],
  '3578': [
    { id: '3578160', name: 'GUBENG' },
    { id: '3578130', name: 'TEGALSARI' }
  ],
  '5171': [
    { id: '5171010', name: 'DENPASAR SELATAN' },
    { id: '5171030', name: 'DENPASAR BARAT' }
  ]
};

const FALLBACK_VILLAGES: Record<string, WilayahItem[]> = {
  '3171070': [
    { id: '3171070001', name: 'SENAYAN' },
    { id: '3171070002', name: 'SELONG' },
    { id: '3171070003', name: 'GUNUNG' },
    { id: '3171070004', name: 'MELAWAI' },
    { id: '3171070005', name: 'PETOGOGAN' }
  ],
  '3171080': [
    { id: '3171080001', name: 'KARET SEMANGGI' },
    { id: '3171080002', name: 'KARET KUNINGAN' },
    { id: '3171080003', name: 'KUNINGAN TIMUR' },
    { id: '3171080004', name: 'SETIABUDI' }
  ],
  '3273190': [
    { id: '3273190001', name: 'DAGO' },
    { id: '3273190002', name: 'LEBAK GEDE' },
    { id: '3273190003', name: 'SADANG SERANG' }
  ],
  '3578160': [
    { id: '3578160001', name: 'AIRLANGGA' },
    { id: '3578160002', name: 'GUBENG' },
    { id: '3578160003', name: 'MOJO' }
  ],
  '5171010': [
    { id: '5171010001', name: 'SANUR' },
    { id: '5171010002', name: 'RENON' },
    { id: '5171010003', name: 'PANJER' }
  ]
};

const cache = new Map<string, WilayahResponse>();

async function fetchWithFallback(url: string, fallback: WilayahItem[]): Promise<WilayahResponse> {
  const cached = cache.get(url);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as WilayahItem[];
    if (!Array.isArray(data) || data.length === 0) throw new Error('Empty payload');
    const result: WilayahResponse = { items: data, source: 'live' };
    cache.set(url, result);
    return result;
  } catch {
    const result: WilayahResponse = { items: fallback, source: 'fallback' };
    return result;
  }
}

export function fetchProvinces(): Promise<WilayahResponse> {
  return fetchWithFallback(`${API_BASE}/provinces.json`, FALLBACK_PROVINCES);
}

export function fetchRegencies(provinceId: string): Promise<WilayahResponse> {
  return fetchWithFallback(
    `${API_BASE}/regencies/${provinceId}.json`,
    FALLBACK_REGENCIES[provinceId] ?? [
      { id: `${provinceId}01`, name: 'KABUPATEN CONTOH' },
      { id: `${provinceId}71`, name: 'KOTA CONTOH' }
    ]
  );
}

export function fetchDistricts(regencyId: string): Promise<WilayahResponse> {
  return fetchWithFallback(
    `${API_BASE}/districts/${regencyId}.json`,
    FALLBACK_DISTRICTS[regencyId] ?? [
      { id: `${regencyId}010`, name: 'KECAMATAN PUSAT' },
      { id: `${regencyId}020`, name: 'KECAMATAN UTARA' }
    ]
  );
}

export function fetchVillages(districtId: string): Promise<WilayahResponse> {
  return fetchWithFallback(
    `${API_BASE}/villages/${districtId}.json`,
    FALLBACK_VILLAGES[districtId] ?? [
      { id: `${districtId}001`, name: 'KELURAHAN MERDEKA' },
      { id: `${districtId}002`, name: 'KELURAHAN SUKAMAJU' },
      { id: `${districtId}003`, name: 'DESA HARAPAN' }
    ]
  );
}

export function formatWilayahName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bDki\b/g, 'DKI')
    .replace(/\bDi\b/g, 'DI')
    .replace(/\bAdm\./g, 'Adm.');
}

export async function geocodeWilayah(query: string, fallback: [number, number]): Promise<[number, number]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=id&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    clearTimeout(timer);
    if (!res.ok) return fallback;
    const data = (await res.json()) as Array<{ lat: string; lon: string }>;
    if (data.length > 0) {
      return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
    }
    return fallback;
  } catch {
    return fallback;
  }
}
