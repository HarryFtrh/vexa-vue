export type AppLocale = 'id' | 'en';

// Comprehensive EN -> ID phrase dictionary covering all 28 Vexa Dashboard pages
const EN_TO_ID: Record<string, string> = {
  // Sidebar Headings & Nav
  WORKSPACE: 'WORKSPACE',
  ACCOUNT: 'AKUN',
  'APPS & PAGES': 'APLIKASI & HALAMAN',
  'ENTERPRISE & OPS': 'ENTERPRISE & OPERASI',
  'COMPONENTS & DATA': 'KOMPONEN & DATA',
  'ACCOUNT & AUTH': 'AKUN & AUTENTIKASI',
  'SYSTEM & OPS': 'SISTEM & OPERASI',
  Dashboards: 'Dasbor',
  Apps: 'Aplikasi',
  Operations: 'Operasi',
  'Account & Billing': 'Akun & Tagihan',
  Components: 'Komponen',
  'File Manager': 'Manajer Berkas',
  'CSV Import & Schema': 'Impor CSV & Skema',
  'Design Tokens': 'Token Desain',
  'Billing & Usage': 'Tagihan & Pemakaian',
  Analytics: 'Analitik',
  Overview: 'Ringkasan',
  CRM: 'CRM',
  eCommerce: 'e-Commerce',
  Users: 'Pengguna',
  'Roles & RBAC': 'Peran & RBAC',
  Roles: 'Peran',
  Invoice: 'Faktur',
  Invoices: 'Faktur',
  Kanban: 'Kanban',
  'Kanban Board': 'Papan Kanban',
  Chat: 'Obrolan',
  Email: 'Email',
  Calendar: 'Kalender',
  'Indonesia Map': 'Peta Indonesia',
  'Audit Logs': 'Log Audit',
  'Feature Flags': 'Feature Flags',
  'Health & Queues': 'Kesehatan & Antrean',
  'Queues & Health': 'Antrean & Kesehatan',
  'UI Kit': 'Kit UI',
  Charts: 'Grafik',
  'Data Tables': 'Tabel Data',
  'Forms & Wizard': 'Formulir & Wizard',
  'User Profile': 'Profil Pengguna',
  'Account Settings': 'Pengaturan Akun',
  Pricing: 'Harga',
  'Pricing Plans': 'Paket Harga',
  Authentication: 'Autentikasi',
  Login: 'Masuk',
  Register: 'Daftar',
  'Forgot Password': 'Lupa Kata Sandi',
  'Reset Password': 'Atur Ulang Kata Sandi',
  'Two-Factor Auth': 'Autentikasi 2 Faktor',
  'Two-Factor (2FA)': 'Autentikasi 2 Faktor (2FA)',
  '403 Forbidden': '403 Akses Ditolak',
  '503 Maintenance': '503 Pemeliharaan',

  // Topbar, Search, Appearance, Notifications, Profile
  'Search...': 'Cari...',
  'Search or jump to...': 'Cari atau buka halaman...',
  'Jump to any page or search records...': 'Cari halaman atau data...',
  'Jump to any page, action, or search records...': 'Cari halaman, aksi, atau data...',
  'Theme & Palette': 'Tema & Palet',
  'Accent Palette': 'Palet Aksen',
  'Font Family': 'Jenis Font',
  'Custom Hex': 'Warna Kustom',
  'Radius, layout & RTL settings': 'Pengaturan radius, tata letak & RTL',
  'Appearance & Theme': 'Tampilan & Tema',
  'View all notifications →': 'Lihat semua notifikasi →',
  Typography: 'Tipografi',
  Primitives: 'Primitif',
  'Inputs & Forms': 'Input & Formulir',
  'Overlays & Feedback': 'Overlay & Umpan Balik',
  'Data & Media': 'Data & Media',
  '48 Components': '48 Komponen',
  'Records (Scout Search)': 'Data (Pencarian Scout)',
  Notifications: 'Notifikasi',
  'Mark all read': 'Tandai semua dibaca',
  Profile: 'Profil',
  Settings: 'Pengaturan',
  'Billing & Plans': 'Tagihan & Paket',
  'Sign out': 'Keluar',
  'Sign in': 'Masuk',
  'Sign up': 'Daftar',
  'All systems normal': 'Semua sistem normal',
  Appearance: 'Tampilan',
  'Live workspace theme tokens': 'Kustomisasi tema secara langsung',
  'Accent Color': 'Warna Aksen',
  'Surface Mode': 'Mode Tema',
  'Surface Style': 'Gaya Kartu',
  Navigation: 'Navigasi',
  'Container Width': 'Lebar Konten',
  Direction: 'Arah Teks',
  light: 'terang',
  dark: 'gelap',
  'semi-dark': 'semi-gelap',
  crisp: 'datar',
  elevated: 'bayangan',
  vertical: 'vertikal',
  horizontal: 'horizontal',
  fluid: 'penuh',
  boxed: 'kotak',
  'Tenant & Branch (RLS)': 'Organisasi & Cabang (RLS)',
  Organization: 'Organisasi',
  'Branch / Location': 'Cabang / Lokasi',

  // Dashboards
  'Revenue, traffic sources, and workspace performance.':
    'Pendapatan, sumber trafik, dan performa workspace.',
  'Real-time product telemetry, revenue velocity, and infrastructure health.':
    'Telemetri produk real-time, kecepatan pendapatan, dan kesehatan infrastruktur.',
  'Workspace Setup Checklist': 'Daftar Persiapan Workspace',
  'Finish these 4 steps to launch your production tenant':
    'Selesaikan 4 langkah ini untuk meluncurkan tenant produksi',
  'Configure tenant branding & theme': 'Atur branding & tema tenant',
  'Review active Enterprise billing & quotas': 'Tinjau tagihan & kuota Enterprise',
  'Create a scoped API key or webhook': 'Buat kunci API atau webhook',
  'Invite workspace operators & assign RBAC roles': 'Undang operator & atur peran RBAC',
  'Enterprise cohort': 'Kohort Enterprise',
  '99.98% uptime': '99,98% aktif',
  Recent: 'Terbaru',
  Visits: 'Kunjungan',
  Conversions: 'Konversi',
  'Directory Total': 'Total Direktori',
  'Active Rate': 'Tingkat Aktif',
  'Enterprise Tier': 'Paket Enterprise',
  'Bulk Selection': 'Pilihan Massal',
  'Priority SLA seats': 'Kursi SLA prioritas',
  'Select rows to act': 'Pilih baris untuk aksi',
  'Ready for bulk action': 'Siap untuk aksi massal',
  'Mark Active': 'Tandai Aktif',
  'Visible Columns': 'Kolom Terlihat',
  'Show all columns': 'Tampilkan semua kolom',
  'No records found': 'Data tidak ditemukan',
  'Try adjusting your search or filter criteria.': 'Coba ubah kata kunci atau filter pencarian.',
  'Quick Status Override': 'Ubah Status Cepat',
  'Copy Email': 'Salin Email',
  'Search name, email, role, region...': 'Cari nama, email, peran, wilayah...',
  'Reusable VDataTable with instant search, 3-state sort, density, column toggles, bulk actions & row inspector.':
    'VDataTable reusable dengan pencarian instan, urutkan 3 status, kerapatan, toggle kolom, aksi massal & inspektor baris.',
  '48 components organized into primitives, navigation, overlays, widgets, and shells.':
    '48 komponen terstruktur rapi: primitif, navigasi, overlay, widget, dan shell.',
  'Gross Revenue': 'Pendapatan Kotor',
  'Active Workspaces': 'Workspace Aktif',
  'Net Retention': 'Retensi Bersih',
  'API P95 Latency': 'Latensi API P95',
  'Traffic & Conversion Velocity': 'Kecepatan Trafik & Konversi',
  'Explore all charts →': 'Lihat semua grafik →',
  'Acquisition Channels': 'Kanal Akuisisi',
  'Share of qualified signups': 'Proporsi pendaftaran berkualitas',
  'Total attributed': 'Total terukur',
  'Regional Revenue': 'Pendapatan per Wilayah',
  'Top markets by net billing': 'Pasar utama berdasarkan tagihan bersih',
  'Service Deployments': 'Deployment Layanan',
  'Latest production & staging rollouts': 'Rilis produksi & staging terbaru',
  'Live feed': 'Aliran langsung',
  'Revenue & Pipeline': 'Pendapatan & Pipeline',
  'Enterprise deal velocity, billing ledger, and team activity.':
    'Kecepatan transaksi enterprise, buku tagihan, dan aktivitas tim.',
  'Open Pipeline': 'Pipeline Terbuka',
  'Win Rate': 'Tingkat Kemenangan',
  'Avg. Deal Cycle': 'Rata-rata Siklus Deal',
  'Closed Won': 'Deal Berhasil',
  'Monthly Velocity': 'Kecepatan Bulanan',
  'Enterprise Pipeline': 'Pipeline Enterprise',
  'Weighted close probability': 'Probabilitas penutupan berbobot',
  'Billing Ledger': 'Buku Tagihan',
  'Activity Feed': 'Aktivitas Terbaru',
  'Commerce Operations': 'Operasi Commerce',
  'Order volume, net settlements, SKU inventory, and fulfillment ledger.':
    'Volume pesanan, penyelesaian bersih, stok SKU, dan daftar pengiriman.',
  'View Invoices': 'Lihat Faktur',
  'Gross Volume': 'Volume Kotor',
  'Total Orders': 'Total Pesanan',
  'Conversion Rate': 'Tingkat Konversi',
  'Avg. Order Value': 'Rata-rata Nilai Pesanan',
  'Net Volume vs Refunds': 'Volume Bersih vs Pengembalian',
  'Top Performing SKUs': 'SKU Terlaris',
  'Inventory & unit velocity': 'Stok & kecepatan penjualan',
  'Recent Orders': 'Pesanan Terbaru',
  'Latest 5': '5 Terbaru',

  // Users, Invoice, Kanban, Chat, Email, Calendar
  'Users & Members': 'Pengguna & Anggota',
  'Total Users': 'Total Pengguna',
  Active: 'Aktif',
  Pending: 'Menunggu',
  Inactive: 'Nonaktif',
  'Enterprise Plans': 'Paket Enterprise',
  'Search user...': 'Cari pengguna...',
  'All Roles': 'Semua Peran',
  'All Status': 'Semua Status',
  'Add User': 'Tambah Pengguna',
  'Add New User': 'Tambah Pengguna Baru',
  'Full Name': 'Nama Lengkap',
  Role: 'Peran',
  Plan: 'Paket',
  Billing: 'Tagihan',
  Status: 'Status',
  Actions: 'Aksi',
  Action: 'Aksi',
  Cancel: 'Batal',
  'Create User': 'Buat Pengguna',
  'Back to Invoices': 'Kembali ke Faktur',
  'Print Invoice': 'Cetak Faktur',
  'Search invoice...': 'Cari faktur...',
  Preview: 'Pratinjau',
  Client: 'Klien',
  Total: 'Total',
  'Issued Date': 'Tanggal Terbit',
  'Balance Due': 'Sisa Tagihan',
  'Organize tasks, add cards, and move items across workflow stages':
    'Kelola tugas, tambah kartu, dan pindahkan item antar tahap kerja',
  'In Progress': 'Sedang Dikerjakan',
  'In Review': 'Dalam Tinjauan',
  Done: 'Selesai',
  '+ Add task...': '+ Tambah tugas...',
  'Search contacts...': 'Cari kontak...',
  'Type your message here...': 'Ketik pesan Anda di sini...',
  Send: 'Kirim',
  Compose: 'Tulis Email',
  'Compose Mail': 'Tulis Email Baru',
  'Send Mail': 'Kirim Email',
  Inbox: 'Kotak Masuk',
  Sent: 'Terkirim',
  Drafts: 'Draf',
  Starred: 'Berbintang',
  'Search mail...': 'Cari email...',
  'No emails in this folder.': 'Tidak ada email di folder ini.',
  Back: 'Kembali',
  'Add Event': 'Tambah Acara',
  'Create Calendar Event': 'Buat Acara Kalender',
  'Event Filters': 'Filter Acara',
  Upcoming: 'Akan Datang',
  Business: 'Bisnis',
  Personal: 'Pribadi',
  Family: 'Keluarga',
  Holiday: 'Hari Libur',
  'Event title': 'Judul acara',
  'Event date': 'Tanggal acara',

  // UI Kit, DatePicker, FileUpload, Charts, Tables, Forms
  'UI Kit & Components': 'Kit UI & Komponen',
  'DatePicker & Date Range': 'Pemilih Tanggal & Rentang',
  'Single date, range selection, and quick presets': 'Tanggal tunggal, rentang tanggal, dan preset cepat',
  'Single Date': 'Tanggal Tunggal',
  'Date Range': 'Rentang Tanggal',
  'Month Picker': 'Pilih Bulan',
  'Year Picker': 'Pilih Tahun',
  'Pick a date': 'Pilih tanggal',
  'Pick date range': 'Pilih rentang tanggal',
  'Pick month': 'Pilih bulan',
  'Pick year': 'Pilih tahun',
  'Select date...': 'Pilih tanggal...',
  Today: 'Hari Ini',
  'This Month': 'Bulan Ini',
  'This Year': 'Tahun Ini',
  January: 'Januari',
  February: 'Februari',
  March: 'Maret',
  April: 'April',
  May: 'Mei',
  June: 'Juni',
  July: 'Juli',
  August: 'Agustus',
  September: 'September',
  October: 'Oktober',
  November: 'November',
  December: 'Desember',
  'Global Toast Notifications': 'Notifikasi Toast Global',
  'Success Toast': 'Toast Sukses',
  'Info Toast': 'Toast Info',
  'Warning Toast': 'Toast Peringatan',
  'Error Toast': 'Toast Error',
  'With Action': 'Dengan Aksi',
  'File Upload Dropzone & Progress Queue': 'Area Unggah File & Antrean Progres',
  'Click to upload or drag and drop': 'Klik untuk unggah atau tarik & lepas file',
  'Buttons & Dialog': 'Tombol & Dialog',
  'Open Modal': 'Buka Modal',
  'Badges & Status Pills': 'Lencana & Status',
  Alerts: 'Peringatan',
  Tabs: 'Tab',
  Accordion: 'Akordeon',
  'Got it': 'Mengerti',
  'Charts (Apache ECharts)': 'Grafik (Apache ECharts)',
  'MRR & Expansion Growth': 'Pertumbuhan MRR & Ekspansi',
  'Quarterly Net Sales': 'Penjualan Bersih Kuartalan',
  'Acquisition Share': 'Proporsi Akuisisi',
  'Platform Benchmark': 'Tolok Ukur Platform',
  'Deployment Activity Heatmap': 'Peta Panas Aktivitas Rilis',
  'Interactive Data Table': 'Tabel Data Interaktif',
  'Filter records...': 'Filter data...',
  'Export CSV': 'Ekspor CSV',
  Name: 'Nama',
  Country: 'Negara',
  Joined: 'Bergabung',
  'DatePicker Controls': 'Kontrol Pemilih Tanggal',
  'Target Launch Date': 'Tanggal Target Rilis',
  'Reporting Date Range': 'Rentang Tanggal Laporan',
  'Attachments (Upload with Progress)': 'Lampiran (Unggah dengan Progres)',
  'Account Details': 'Detail Akun',
  'Personal Info': 'Info Pribadi',
  'Review & Submit': 'Tinjau & Kirim',
  Previous: 'Sebelumnya',
  'Next Step': 'Langkah Berikutnya',
  Submit: 'Kirim',
  'Reset Wizard': 'Ulangi Wizard',

  // Profile, Settings, Pricing, Auth, Errors
  'Edit Profile': 'Edit Profil',
  About: 'Tentang',
  'Teams & Contributions': 'Tim & Kontribusi',
  'First Name': 'Nama Depan',
  'Last Name': 'Nama Belakang',
  'Save Changes': 'Simpan Perubahan',
  'Current Password': 'Kata Sandi Saat Ini',
  'New Password': 'Kata Sandi Baru',
  'Update Password': 'Perbarui Kata Sandi',
  Monthly: 'Bulanan',
  Annually: 'Tahunan',
  'Save 20%': 'Hemat 20%',
  Popular: 'Populer',
  'Your Current Plan': 'Paket Anda Saat Ini',
  'Upgrade Plan': 'Upgrade Paket',
  'Sign in to Vexa': 'Masuk ke Vexa',
  Password: 'Kata Sandi',
  'Forgot password?': 'Lupa kata sandi?',
  'New here?': 'Baru di sini?',
  'Create an account': 'Buat akun baru',
  'Already have an account?': 'Sudah punya akun?',
  'Sign in instead': 'Masuk saja',
  'Send Reset Link': 'Kirim Tautan Reset',
  'Back to login': 'Kembali ke halaman masuk',
  'Back to Home': 'Kembali ke Beranda',
  'Page Not Found ⚠️': 'Halaman Tidak Ditemukan ⚠️',
  'Syncing...': 'Menyinkronkan...',

  // Enterprise SaaS Pages (RBAC, Audit Logs, Feature Flags, Queues, 2FA, Passkeys, Webhooks)
  'Roles & Permissions (RBAC)': 'Peran & Hak Akses (RBAC)',
  'Module / Resource': 'Modul / Sumber Daya',
  'Synced with JWT & Session Guard': 'Tersinkron dengan JWT & Session Guard',
  'Click any capability cell to toggle live authorization rules for this role.':
    'Klik sel hak akses mana pun untuk mengubah aturan otorisasi peran ini secara langsung.',
  'Immutable Audit Logs': 'Log Audit Permanen',
  'All Actions': 'Semua Aksi',
  'Search actor, model, record ID...': 'Cari aktor, model, ID data...',
  Timestamp: 'Waktu',
  Actor: 'Aktor',
  Resource: 'Sumber Daya',
  'Origin IP / Tenant': 'IP Asal / Organisasi',
  Payload: 'Muatan Data',
  'Inspect Diff': 'Lihat Perubahan',
  'Before State': 'Data Sebelum',
  'After State': 'Data Sesudah',
  'No audit log entries match the current filter.':
    'Tidak ada entri log audit yang cocok dengan filter saat ini.',
  'Feature Flags (Pennant)': 'Feature Flags (Pennant)',
  'Progressive Rollout Weight': 'Bobot Rilis Bertahap',
  'Active for 100% of cluster traffic': 'Aktif untuk 100% trafik klaster',
  'System Health & Queue Monitor': 'Kesehatan Sistem & Monitor Antrean',
  'Refresh Probes': 'Segarkan Probe',
  'Pending / In-Flight': 'Menunggu / Diproses',
  'Completed Today': 'Selesai Hari Ini',
  'Dead-Letter Queue (DLQ)': 'Antrean Gagal (DLQ)',
  'Workers · Drain Timeout': 'Worker · Batas Waktu Drain',
  'Retry All': 'Coba Ulang Semua',
  'Flush DLQ': 'Kosongkan DLQ',
  Retry: 'Coba Ulang',
  'Job & Queue': 'Job & Antrean',
  Attempts: 'Percobaan',
  'Last Error & Payload': 'Error Terakhir & Payload',
  'Failed At': 'Gagal Pada',
  'Dead-letter queue is completely clean — 0 failed background jobs.':
    'Antrean gagal bersih sepenuhnya — 0 job latar belakang yang gagal.',
  Account: 'Akun',
  'Security & 2FA': 'Keamanan & 2FA',
  'API Keys & Webhooks': 'API Key & Webhook',
  'Password Rotation (Argon2id)': 'Rotasi Kata Sandi (Argon2id)',
  'Two-Factor Authentication (TOTP)': 'Autentikasi Dua Faktor (TOTP)',
  Enabled: 'Aktif',
  Disabled: 'Nonaktif',
  'Copy Key': 'Salin Kunci',
  'Disable 2FA': 'Nonaktifkan 2FA',
  'Enable 2FA': 'Aktifkan 2FA',
  'Test 2FA Challenge →': 'Uji Tantangan 2FA →',
  'Hardware & Biometric Passkeys': 'Passkey Perangkat Keras & Biometrik',
  'Add Passkey': 'Tambah Passkey',
  'Token Name': 'Nama Token',
  'Generate Token': 'Buat Token',
  Revoke: 'Cabut',
  'Payload URL': 'URL Tujuan',
  'Add Endpoint': 'Tambah Endpoint',
  Paused: 'Dijeda',
  'Sign in with Passkey (WebAuthn)': 'Masuk dengan Passkey (WebAuthn)',
  'or email': 'atau email',
  'Remember session': 'Ingat sesi saya',
  '2FA Challenge': 'Tantangan 2FA',
  'Signing in...': 'Sedang masuk...'
};

const lowerLookup = new Map<string, string>();
for (const [en, id] of Object.entries(EN_TO_ID)) {
  lowerLookup.set(en.toLowerCase(), id);
}

const originalTextMap = new WeakMap<Text, string>();
const originalAttrMap = new WeakMap<Element, { placeholder?: string; title?: string }>();

let activeLocale: AppLocale = 'en';
let observer: MutationObserver | null = null;
let isApplying = false;

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'NOSCRIPT', 'SVG']);

function shouldSkip(node: Node | null): boolean {
  let el: Element | null = node instanceof Element ? node : (node?.parentElement ?? null);
  while (el) {
    if (SKIP_TAGS.has(el.tagName) || el.hasAttribute('data-no-translate')) return true;
    // Preserve <select> values when <option> has no explicit value="..." attribute
    if (el.tagName === 'OPTION' && !el.hasAttribute('value')) return true;
    el = el.parentElement;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Offline auto-translate engine (no API, no per-page phrase list).
// Order: exact phrase -> dynamic pattern -> word-by-word glossary + ID word order.
// New pages/buttons get translated automatically as long as their words are
// common dashboard vocabulary. Add `data-no-translate` to opt an element out.
// ---------------------------------------------------------------------------

const WORDS: Record<string, string> = {
  // verbs / actions
  add: 'tambah',
  create: 'buat',
  new: 'baru',
  edit: 'edit',
  update: 'perbarui',
  delete: 'hapus',
  remove: 'hapus',
  save: 'simpan',
  cancel: 'batal',
  close: 'tutup',
  open: 'buka',
  view: 'lihat',
  show: 'tampilkan',
  hide: 'sembunyikan',
  search: 'cari',
  filter: 'filter',
  sort: 'urutkan',
  export: 'ekspor',
  import: 'impor',
  upload: 'unggah',
  download: 'unduh',
  send: 'kirim',
  submit: 'kirim',
  confirm: 'konfirmasi',
  select: 'pilih',
  choose: 'pilih',
  manage: 'kelola',
  invite: 'undang',
  generate: 'buat',
  copy: 'salin',
  print: 'cetak',
  refresh: 'segarkan',
  reset: 'atur ulang',
  retry: 'coba ulang',
  back: 'kembali',
  continue: 'lanjutkan',
  next: 'berikutnya',
  previous: 'sebelumnya',
  approve: 'setujui',
  reject: 'tolak',
  assign: 'tugaskan',
  archive: 'arsipkan',
  restore: 'pulihkan',
  enable: 'aktifkan',
  disable: 'nonaktifkan',
  connect: 'hubungkan',
  disconnect: 'putuskan',
  sync: 'sinkronkan',
  apply: 'terapkan',
  clear: 'bersihkan',
  publish: 'terbitkan',
  schedule: 'jadwalkan',
  pay: 'bayar',
  start: 'mulai',
  stop: 'hentikan',
  run: 'jalankan',
  // adjectives / states
  active: 'aktif',
  inactive: 'nonaktif',
  pending: 'menunggu',
  failed: 'gagal',
  completed: 'selesai',
  paid: 'lunas',
  unpaid: 'belum lunas',
  overdue: 'jatuh tempo',
  draft: 'draf',
  recent: 'terbaru',
  latest: 'terbaru',
  last: 'terakhir',
  current: 'saat ini',
  upcoming: 'mendatang',
  total: 'total',
  all: 'semua',
  monthly: 'bulanan',
  weekly: 'mingguan',
  daily: 'harian',
  yearly: 'tahunan',
  annual: 'tahunan',
  global: 'global',
  public: 'publik',
  private: 'privat',
  default: 'bawaan',
  custom: 'kustom',
  advanced: 'lanjutan',
  basic: 'dasar',
  general: 'umum',
  available: 'tersedia',
  enabled: 'aktif',
  disabled: 'nonaktif',
  online: 'daring',
  offline: 'luring',
  top: 'teratas',
  primary: 'utama',
  main: 'utama',
  quick: 'cepat',
  selected: 'terpilih',
  recorded: 'tercatat',
  // nouns
  user: 'pengguna',
  member: 'anggota',
  team: 'tim',
  role: 'peran',
  permission: 'izin',
  account: 'akun',
  login: 'masuk',
  logout: 'keluar',
  profile: 'profil',
  setting: 'pengaturan',
  report: 'laporan',
  invoice: 'faktur',
  payment: 'pembayaran',
  order: 'pesanan',
  product: 'produk',
  customer: 'pelanggan',
  client: 'klien',
  employee: 'karyawan',
  salary: 'gaji',
  payroll: 'penggajian',
  expense: 'pengeluaran',
  revenue: 'pendapatan',
  income: 'pemasukan',
  sale: 'penjualan',
  sales: 'penjualan',
  transaction: 'transaksi',
  balance: 'saldo',
  budget: 'anggaran',
  tax: 'pajak',
  discount: 'diskon',
  price: 'harga',
  amount: 'jumlah',
  quantity: 'kuantitas',
  stock: 'stok',
  inventory: 'inventaris',
  warehouse: 'gudang',
  supplier: 'pemasok',
  vendor: 'vendor',
  branch: 'cabang',
  location: 'lokasi',
  organization: 'organisasi',
  company: 'perusahaan',
  department: 'departemen',
  project: 'proyek',
  task: 'tugas',
  event: 'acara',
  message: 'pesan',
  notification: 'notifikasi',
  file: 'berkas',
  document: 'dokumen',
  attachment: 'lampiran',
  image: 'gambar',
  date: 'tanggal',
  time: 'waktu',
  day: 'hari',
  week: 'minggu',
  month: 'bulan',
  year: 'tahun',
  name: 'nama',
  address: 'alamat',
  phone: 'telepon',
  password: 'kata sandi',
  detail: 'detail',
  description: 'deskripsi',
  note: 'catatan',
  category: 'kategori',
  type: 'tipe',
  status: 'status',
  history: 'riwayat',
  activity: 'aktivitas',
  log: 'log',
  list: 'daftar',
  table: 'tabel',
  record: 'data',
  data: 'data',
  item: 'item',
  page: 'halaman',
  overview: 'ringkasan',
  summary: 'ringkasan',
  dashboard: 'dasbor',
  analytics: 'analitik',
  chart: 'grafik',
  statistic: 'statistik',
  metric: 'metrik',
  queue: 'antrean',
  job: 'job',
  worker: 'worker',
  health: 'kesehatan',
  system: 'sistem',
  service: 'layanan',
  security: 'keamanan',
  key: 'kunci',
  token: 'token',
  webhook: 'webhook',
  feature: 'fitur',
  plan: 'paket',
  subscription: 'langganan',
  billing: 'tagihan',
  approval: 'persetujuan',
  request: 'permintaan',
  result: 'hasil',
  change: 'perubahan',
  error: 'error',
  warning: 'peringatan',
  success: 'sukses',
  option: 'opsi',
  action: 'aksi',
  step: 'langkah',
  group: 'grup',
  channel: 'kanal',
  contact: 'kontak',
  attendance: 'kehadiran',
  leave: 'cuti',
  shift: 'shift',
  asset: 'aset',
  // function words
  to: 'ke',
  of: 'dari',
  for: 'untuk',
  with: 'dengan',
  in: 'di',
  on: 'pada',
  by: 'oleh',
  from: 'dari',
  and: 'dan',
  or: 'atau',
  per: 'per',
  via: 'via',
  no: 'tidak ada',
  not: 'tidak',
  your: 'Anda',
  my: 'saya',
  this: 'ini',
  today: 'hari ini',
  now: 'sekarang',
  here: 'di sini',
  more: 'lainnya',
  yes: 'ya'
};

const ARTICLES = new Set(['the', 'a', 'an']);
const FUNCTION_WORDS = new Set([
  'to',
  'of',
  'for',
  'with',
  'in',
  'on',
  'by',
  'from',
  'and',
  'or',
  'per',
  'via',
  'not',
  'your',
  'my',
  'this',
  'here',
  '&',
  '/'
]);
const LEADING_VERBS = new Set([
  'add',
  'create',
  'edit',
  'update',
  'delete',
  'remove',
  'save',
  'cancel',
  'close',
  'open',
  'view',
  'show',
  'hide',
  'search',
  'filter',
  'sort',
  'export',
  'import',
  'upload',
  'download',
  'send',
  'submit',
  'confirm',
  'select',
  'choose',
  'manage',
  'invite',
  'generate',
  'copy',
  'print',
  'refresh',
  'reset',
  'retry',
  'approve',
  'reject',
  'assign',
  'archive',
  'restore',
  'enable',
  'disable',
  'connect',
  'disconnect',
  'sync',
  'apply',
  'clear',
  'publish',
  'schedule',
  'pay',
  'start',
  'stop',
  'run'
]);
const LEADING_QUANT = new Set(['all', 'total', 'no']);

const PREFIXES: Array<[RegExp, string]> = [
  [/^updated\s+/i, 'Diperbarui '],
  [/^last used\s+/i, 'Terakhir dipakai '],
  [/^added\s+/i, 'Ditambahkan '],
  [/^created\s+/i, 'Dibuat '],
  [/^scoped to\s+/i, 'Dibatasi untuk '],
  [/^signed in as\s+/i, 'Masuk sebagai ']
];

const memo = new Map<string, string | null>();

function lookupWord(word: string): string | null {
  const lower = word.toLowerCase();
  if (WORDS[lower]) return WORDS[lower];
  if (lower.endsWith('ies') && WORDS[`${lower.slice(0, -3)}y`]) return WORDS[`${lower.slice(0, -3)}y`];
  if (lower.endsWith('es') && WORDS[lower.slice(0, -2)]) return WORDS[lower.slice(0, -2)];
  if (lower.endsWith('s') && WORDS[lower.slice(0, -1)]) return WORDS[lower.slice(0, -1)];
  return null;
}

function matchCase(src: string, out: string): string {
  if (src.length > 1 && src === src.toUpperCase() && /[A-Z]/.test(src)) return out.toUpperCase();
  if (/^[A-Z]/.test(src)) return out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}

function translateWords(text: string): string | null {
  if (text.length > 60 || /[@_]|::|:\/\/|[{}<>=]/.test(text)) return null;
  const lead = text.match(/^[^\p{L}\p{N}]*/u)?.[0] ?? '';
  const tail = text.match(/[^\p{L}\p{N}]*$/u)?.[0] ?? '';
  const body = text.slice(lead.length, text.length - tail.length);
  if (!body) return null;
  const words = body.split(/\s+/);
  if (words.length > 7) return null;

  let known = 0;
  let unknown = 0;
  let hasFunctionWord = false;
  const out: Array<{ src: string; dst: string; verb: boolean; quant: boolean }> = [];

  for (const w of words) {
    const lower = w.toLowerCase();
    if (ARTICLES.has(lower)) continue;
    if (FUNCTION_WORDS.has(lower)) hasFunctionWord = true;
    const isNeutral = /\d/.test(w) || /^[A-Z0-9]{2,6}$/.test(w) || !/\p{L}/u.test(w);
    const tr = isNeutral ? null : lookupWord(w);
    if (tr) known++;
    else if (!isNeutral) unknown++;
    out.push({
      src: w,
      dst: tr ? matchCase(w, tr) : w,
      verb: LEADING_VERBS.has(lower),
      quant: LEADING_QUANT.has(lower)
    });
  }

  if (known === 0 || unknown > Math.floor(out.length / 3)) return null;

  // Indonesian noun phrases are head-first: "Active Users" -> "Pengguna Aktif"
  let ordered = out;
  if (!hasFunctionWord && out.length > 1) {
    let start = 0;
    while (start < out.length && (out[start].verb || out[start].quant || /^\d[\d.,]*$/.test(out[start].src)))
      start++;
    ordered = [...out.slice(0, start), ...out.slice(start).reverse()];
    // Re-apply capitalization style by position (Title vs sentence case)
    const titleCase = out.every((t) => /^[A-Z0-9]/.test(t.src));
    ordered = ordered.map((t, i) => ({
      ...t,
      dst:
        titleCase || i === 0
          ? t.dst.charAt(0).toUpperCase() + t.dst.slice(1)
          : t.dst.toLowerCase() === t.dst
            ? t.dst
            : t.dst.charAt(0).toLowerCase() + t.dst.slice(1)
    }));
  }

  const result = `${lead}${ordered.map((t) => t.dst).join(' ')}${tail}`;
  return result === text ? null : result;
}

function translateCore(text: string): string | null {
  if (memo.has(text)) return memo.get(text) ?? null;
  let result: string | null = EN_TO_ID[text] ?? lowerLookup.get(text.toLowerCase()) ?? null;

  if (!result) {
    // Dynamic dashboard & table patterns
    const pctComplete = text.match(/^(\d+)%\s+complete$/i);
    const vsPrevDays = text.match(/^vs\s+prev\s+(\d+)\s+days$/i);
    const interactiveEcharts = text.match(/^Interactive ECharts bar \+ trend line \((\d+)D\)$/i);
    const newSignups = text.match(/^([\d.,]+)\s+new\s+signups$/i);
    const matchingFilters = text.match(/^(\d+)\s+matching\s+filters$/i);
    const activeAccounts = text.match(/^(\d+)\s+active\s+accounts$/i);
    const rowsSelected = text.match(/^(\d+)\s+row(?:s)?\s+selected$/i);
    const perPage = text.match(/^(\d+)\s+\/\s+page$/i);

    if (pctComplete) result = `${pctComplete[1]}% selesai`;
    else if (vsPrevDays) result = `vs ${vsPrevDays[1]} hari lalu`;
    else if (interactiveEcharts) result = `Grafik batang & garis tren interaktif (${interactiveEcharts[1]}H)`;
    else if (newSignups) result = `${newSignups[1]} pendaftaran baru`;
    else if (matchingFilters) result = `${matchingFilters[1]} cocok filter`;
    else if (activeAccounts) result = `${activeAccounts[1]} akun aktif`;
    else if (rowsSelected) result = `${rowsSelected[1]} baris dipilih`;
    else if (perPage) result = `${perPage[1]} / halaman`;
  }

  if (!result) {
    // "12 mins ago", "3 hours ago", "2 days ago"
    const ago = text.match(/^(\d+)\s+(mins?|minutes?|hrs?|hours?|days?|weeks?|months?)\s+ago$/i);
    if (ago) {
      const unit = ago[2].toLowerCase();
      const idUnit =
        unit.startsWith('m') && !unit.startsWith('mo')
          ? 'menit'
          : unit.startsWith('h')
            ? 'jam'
            : unit.startsWith('d')
              ? 'hari'
              : unit.startsWith('w')
                ? 'minggu'
                : 'bulan';
      result = `${ago[1]} ${idUnit} lalu`;
    } else if (/^just now$/i.test(text)) result = 'Baru saja';
    else if (/^yesterday$/i.test(text)) result = 'Kemarin';
    else if (/^never$/i.test(text)) result = 'Belum pernah';
  }

  if (!result) {
    for (const [re, idPrefix] of PREFIXES) {
      if (re.test(text)) {
        const rest = text.replace(re, '');
        result = `${idPrefix}${translateCore(rest) ?? rest}`;
        break;
      }
    }
  }

  if (!result) {
    // "4 members", "3 subsystems monitored", "Showing 1 to 10 of 50"
    const showing = text.match(/^showing\s+(\d+)\s*(?:-|to)\s*(\d+)\s+of\s+(\d+)(.*)$/i);
    const counted = text.match(/^([\d.,]+)\s+(.+)$/);
    if (showing) {
      result = `Menampilkan ${showing[1]}–${showing[2]} dari ${showing[3]}${showing[4] ? ` ${translateCore(showing[4].trim()) ?? showing[4].trim()}` : ''}`;
    } else if (counted) {
      const inner = translateCore(counted[2]);
      if (inner) result = `${counted[1]} ${inner}`;
    }
  }

  if (!result) result = translateWords(text);

  memo.set(text, result);
  return result;
}

function translatePhrase(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || !/\p{L}/u.test(trimmed)) return null;
  const translated = translateCore(trimmed);
  if (!translated) return null;
  const lead = raw.match(/^\s*/)?.[0] ?? '';
  const trail = raw.match(/\s*$/)?.[0] ?? '';
  return `${lead}${translated}${trail}`;
}

/** Translate a single string with the same engine used by the DOM observer (handy for toasts/tests). */
export function autoTranslate(text: string, locale: AppLocale = activeLocale): string {
  if (locale === 'en') return text;
  return translatePhrase(text) ?? text;
}

function processTextNode(node: Text) {
  if (shouldSkip(node)) return;
  const current = node.nodeValue ?? '';
  if (!current.trim()) return;

  if (activeLocale === 'en') {
    const orig = originalTextMap.get(node);
    if (orig !== undefined && orig !== current) {
      node.nodeValue = orig;
    }
    return;
  }

  // activeLocale === 'id'
  const orig = originalTextMap.get(node);
  if (orig !== undefined) {
    const expected = translatePhrase(orig);
    // Ignore delayed MutationObserver microtasks triggered by our own translation
    if (expected === current) return;
  }

  const source = orig ?? current;
  const translated = translatePhrase(source);
  if (translated && translated !== current) {
    if (!orig) originalTextMap.set(node, current);
    node.nodeValue = translated;
  } else if (orig && current !== orig) {
    // Framework updated the text node to a brand-new dynamic English phrase
    const nextTranslated = translatePhrase(current);
    if (nextTranslated) {
      originalTextMap.set(node, current);
      node.nodeValue = nextTranslated;
    } else {
      originalTextMap.delete(node);
    }
  }
}

function processElementAttrs(el: Element) {
  if (shouldSkip(el)) return;
  for (const attr of ['placeholder', 'title'] as const) {
    const val = el.getAttribute(attr);
    if (!val) continue;
    const saved = originalAttrMap.get(el) ?? {};
    if (activeLocale === 'en') {
      const origVal = saved[attr];
      if (origVal && origVal !== val) el.setAttribute(attr, origVal);
    } else {
      const origVal = saved[attr];
      if (origVal && translatePhrase(origVal) === val) continue;
      const src = origVal ?? val;
      const tr = translatePhrase(src);
      if (tr && tr !== val) {
        saved[attr] = src;
        originalAttrMap.set(el, saved);
        el.setAttribute(attr, tr);
      }
    }
  }
}

function walkAndApply(root: Node) {
  if (typeof document === 'undefined') return;
  isApplying = true;
  try {
    if (root.nodeType === Node.TEXT_NODE) {
      processTextNode(root as Text);
      return;
    }
    if (root instanceof Element) {
      processElementAttrs(root);
      const elems = root.querySelectorAll('[placeholder], [title]');
      elems.forEach(processElementAttrs);
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let current = walker.nextNode();
    while (current) {
      processTextNode(current as Text);
      current = walker.nextNode();
    }
  } finally {
    // Flush any queued mutations caused by our own DOM writes before releasing guard
    observer?.takeRecords();
    isApplying = false;
  }
}

export function registerTranslations(extra: Record<string, string>): void {
  memo.clear();
  for (const [en, id] of Object.entries(extra)) {
    EN_TO_ID[en] = id;
    lowerLookup.set(en.toLowerCase(), id);
  }
  if (typeof document !== 'undefined' && activeLocale === 'id') {
    walkAndApply(document.body);
  }
}

function ensureObserver(): void {
  if (typeof document === 'undefined' || observer) return;
  observer = new MutationObserver((mutations) => {
    if (isApplying || activeLocale === 'en') return;
    for (const m of mutations) {
      if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
        isApplying = true;
        try {
          processTextNode(m.target as Text);
        } finally {
          observer?.takeRecords();
          isApplying = false;
        }
      } else if (m.type === 'childList') {
        for (const added of Array.from(m.addedNodes)) {
          walkAndApply(added);
        }
      }
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true
  });
}

export function setAutoTranslateLocale(locale: AppLocale): void {
  activeLocale = locale;
  if (typeof document === 'undefined') return;
  document.documentElement.lang = locale;
  if (locale === 'id') {
    ensureObserver();
    walkAndApply(document.body);
  } else {
    walkAndApply(document.body);
    observer?.disconnect();
    observer = null;
  }
}

export function startAutoTranslate(initialLocale: AppLocale): () => void {
  activeLocale = initialLocale;
  if (typeof document === 'undefined') return () => {};
  document.documentElement.lang = initialLocale;

  if (initialLocale === 'id') {
    walkAndApply(document.body);
    ensureObserver();
  }

  return () => {
    observer?.disconnect();
    observer = null;
  };
}
