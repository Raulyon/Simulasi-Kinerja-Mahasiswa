// ---------------------------------------------------------------------------
// Data contoh Program Studi Sistem Informasi
// Data disimpan sebagai mock agar aplikasi dapat langsung dijalankan tanpa
// backend. Prestasi baru yang ditambahkan lewat UI disimpan di localStorage.
// ---------------------------------------------------------------------------

// IPS dibuat menaik dari semester ke semester dan berpusat di sekitar IPK,
// serta tidak pernah melewati 4,00 (batas atas) maupun turun di bawah 2,60.
export function buildAcademic(gpa, semester) {
  const count = Math.min(14, Math.max(2, Math.round(Number(semester) || 2)));
  const half = (count - 1) / 2;
  const step = Math.max(0.02, Math.min(0.08, (4 - gpa) / Math.max(half, 1)));
  const shift = Math.min(0, 4 - (gpa + half * step));
  const rows = [];
  for (let i = 0; i < count; i++) {
    const ips = Math.min(4, Math.max(2.6, gpa + shift + (i - half) * step));
    const sks = 18 + (i % 4);
    rows.push({
      semester: i + 1,
      ips: Number(ips.toFixed(2)),
      sks,
      totalSks: Math.min(sks * (i + 1), 160),
    });
  }
  return rows;
}

const rawStudents = [
  {
    id: 's1', nim: '2105120401', name: 'Aulia Rahmawati', angkatan: 2021, semester: 8,
    status: 'Aktif', ipk: 3.86, sks: 144, gender: 'P', city: 'Bandung',
    email: 'aulia.rahmawati@student.univ.ac.id', phone: '0812-3100-4401',
    skills: ['UI/UX Design', 'Figma', 'React', 'Wireframing', 'Design System'],
    organizations: [
      { name: 'Himpunan Mahasiswa Sistem Informasi', role: 'Ketua Umum', period: '2023–2024' },
      { name: 'BEM Fakultas Ilmu Komputer', role: 'Staf Divisi Kreatif', period: '2022–2023' },
    ],
  },
  {
    id: 's2', nim: '2105120402', name: 'Bagas Pratama', angkatan: 2021, semester: 8,
    status: 'Aktif', ipk: 3.42, sks: 138, gender: 'L', city: 'Jakarta',
    email: 'bagas.pratama@student.univ.ac.id', phone: '0812-3100-4402',
    skills: ['Mobile Legends', 'Public Speaking', 'Game Design', 'Teamwork'],
    organizations: [
      { name: 'UKM E-Sport Kampus', role: 'Kapten Divisi MLBB', period: '2022–2024' },
    ],
  },
  {
    id: 's3', nim: '2205120403', name: 'Citra Dewi Lestari', angkatan: 2022, semester: 6,
    status: 'Aktif', ipk: 3.71, sks: 108, gender: 'P', city: 'Surabaya',
    email: 'citra.dewi@student.univ.ac.id', phone: '0812-3100-4403',
    skills: ['Desain Grafis', 'Adobe Illustrator', 'Fotografi', 'Copywriting'],
    organizations: [
      { name: 'UKM Seni & Budaya', role: 'Koordinator Divisi Desain', period: '2023–2024' },
    ],
  },
  {
    id: 's4', nim: '2205120404', name: 'Dimas Aryo Nugroho', angkatan: 2022, semester: 6,
    status: 'Aktif', ipk: 3.25, sks: 102, gender: 'L', city: 'Yogyakarta',
    email: 'dimas.aryo@student.univ.ac.id', phone: '0812-3100-4404',
    skills: ['HTML/CSS', 'JavaScript', 'Tailwind CSS', 'Web Design'],
    organizations: [
      { name: 'Komunitas Developer Kampus', role: 'Anggota Aktif', period: '2023–2024' },
    ],
  },
  {
    id: 's5', nim: '2205120405', name: 'Eka Putri Wulandari', angkatan: 2022, semester: 6,
    status: 'Aktif', ipk: 3.92, sks: 112, gender: 'P', city: 'Semarang',
    email: 'eka.putri@student.univ.ac.id', phone: '0812-3100-4405',
    skills: ['Python', 'Machine Learning', 'Data Visualization', 'SQL', 'Tableau'],
    organizations: [
      { name: 'Komunitas Data Science', role: 'Koordinator Riset', period: '2023–2024' },
      { name: 'Laboratorium Business Intelligence', role: 'Asisten Dosen', period: '2024–Sekarang' },
    ],
  },
  {
    id: 's6', nim: '2105120406', name: 'Fajar Ramadhan', angkatan: 2021, semester: 8,
    status: 'Cuti', ipk: 3.10, sks: 120, gender: 'L', city: 'Medan',
    email: 'fajar.ramadhan@student.univ.ac.id', phone: '0812-3100-4406',
    skills: ['Data Analyst', 'Excel', 'Power BI', 'Catur'],
    organizations: [],
  },
  {
    id: 's7', nim: '2305120407', name: 'Gita Nirmala Sari', angkatan: 2023, semester: 4,
    status: 'Aktif', ipk: 3.64, sks: 76, gender: 'P', city: 'Bogor',
    email: 'gita.nirmala@student.univ.ac.id', phone: '0812-3100-4407',
    skills: ['Karya Tulis Ilmiah', 'Riset Kualitatif', 'Public Speaking'],
    organizations: [
      { name: 'Himpunan Mahasiswa Sistem Informasi', role: 'Staf Departemen Riset', period: '2024–2025' },
    ],
  },
  {
    id: 's8', nim: '2305120408', name: 'Hendra Wijaya', angkatan: 2023, semester: 4,
    status: 'Aktif', ipk: 3.33, sks: 74, gender: 'L', city: 'Palembang',
    email: 'hendra.wijaya@student.univ.ac.id', phone: '0812-3100-4408',
    skills: ['Fotografi', 'Videografi', 'Adobe Premiere', 'Lightroom'],
    organizations: [
      { name: 'UKM Pers Kampus', role: 'Fotografer', period: '2024–Sekarang' },
    ],
  },
  {
    id: 's9', nim: '2305120409', name: 'Intan Permatasari', angkatan: 2023, semester: 4,
    status: 'Aktif', ipk: 3.78, sks: 80, gender: 'P', city: 'Makassar',
    email: 'intan.permata@student.univ.ac.id', phone: '0812-3100-4409',
    skills: ['Flutter', 'Dart', 'UI/UX', 'Product Management', 'Pitch Deck'],
    organizations: [
      { name: 'UKM Robotika & Teknologi', role: 'Ketua', period: '2024–2025' },
      { name: 'Google Developer Student Club', role: 'Mobile Lead', period: '2024–Sekarang' },
    ],
  },
  {
    id: 's10', nim: '2105120410', name: 'Joko Susilo', angkatan: 2021, semester: 8,
    status: 'Lulus', ipk: 3.55, sks: 146, gender: 'L', city: 'Malang',
    email: 'joko.susilo@student.univ.ac.id', phone: '0812-3100-4410',
    skills: ['Java', 'Algoritma', 'Competitive Programming', 'Backend'],
    organizations: [
      { name: 'Komunitas Competitive Programming', role: 'Mentor', period: '2022–2024' },
    ],
  },
  {
    id: 's11', nim: '2205120411', name: 'Kirana Ayu Lestari', angkatan: 2022, semester: 6,
    status: 'Aktif', ipk: 3.88, sks: 110, gender: 'P', city: 'Denpasar',
    email: 'kirana.ayu@student.univ.ac.id', phone: '0812-3100-4411',
    skills: ['Penulisan Akademik', 'Debat', 'Bahasa Inggris', 'Riset Pasar'],
    organizations: [
      { name: 'BEM Fakultas Ilmu Komputer', role: 'Sekretaris Umum', period: '2024–2025' },
    ],
  },
  {
    id: 's12', nim: '2305120412', name: 'Lukman Hakim', angkatan: 2023, semester: 4,
    status: 'Aktif', ipk: 3.15, sks: 70, gender: 'L', city: 'Padang',
    email: 'lukman.hakim@student.univ.ac.id', phone: '0812-3100-4412',
    skills: ['Futsal', 'Manajemen Tim', 'Komunikasi'],
    organizations: [
      { name: 'UKM Olahraga', role: 'Anggota Tim Futsal', period: '2024–Sekarang' },
    ],
  },
  {
    id: 's13', nim: '2405120413', name: 'Maya Anggraini', angkatan: 2024, semester: 2,
    status: 'Aktif', ipk: 3.60, sks: 40, gender: 'P', city: 'Pontianak',
    email: 'maya.anggraini@student.univ.ac.id', phone: '0812-3100-4413',
    skills: ['Public Speaking', 'Relawan', 'Manajemen Acara'],
    organizations: [
      { name: 'KSR PMI Unit Kampus', role: 'Relawan Aktif', period: '2024–Sekarang' },
    ],
  },
  {
    id: 's14', nim: '2405120414', name: 'Naufal Akbar', angkatan: 2024, semester: 2,
    status: 'Aktif', ipk: 3.47, sks: 38, gender: 'L', city: 'Balikpapan',
    email: 'naufal.akbar@student.univ.ac.id', phone: '0812-3100-4414',
    skills: ['Competitive Programming', 'C++', 'Problem Solving'],
    organizations: [],
  },
  {
    id: 's15', nim: '2405120415', name: 'Olivia Sabrina', angkatan: 2024, semester: 2,
    status: 'Aktif', ipk: 3.72, sks: 42, gender: 'P', city: 'Batam',
    email: 'olivia.sabrina@student.univ.ac.id', phone: '0812-3100-4415',
    skills: ['Karya Tulis', 'Paduan Suara', 'Bahasa Jepang'],
    organizations: [
      { name: 'UKM Paduan Suara', role: 'Anggota Sopran', period: '2024–Sekarang' },
    ],
  },
  {
    id: 's16', nim: '2205120416', name: 'Putra Aditya', angkatan: 2022, semester: 6,
    status: 'Aktif', ipk: 3.05, sks: 98, gender: 'L', city: 'Banjarmasin',
    email: 'putra.aditya@student.univ.ac.id', phone: '0812-3100-4416',
    skills: ['Networking', 'Cisco', 'Jaringan Komputer'],
    organizations: [],
  },
  {
    id: 's17', nim: '2305120417', name: 'Rani Kusuma', angkatan: 2023, semester: 4,
    status: 'Aktif', ipk: 3.69, sks: 78, gender: 'P', city: 'Solo',
    email: 'rani.kusuma@student.univ.ac.id', phone: '0812-3100-4417',
    skills: ['Digital Marketing', 'Business Plan', 'Market Research', 'SEO'],
    organizations: [
      { name: 'Kewirausahaan Mahasiswa', role: 'Wakil Ketua', period: '2024–2025' },
    ],
  },
  {
    id: 's18', nim: '2105120418', name: 'Satria Bagaskara', angkatan: 2021, semester: 8,
    status: 'Aktif', ipk: 3.50, sks: 140, gender: 'L', city: 'Tangerang',
    email: 'satria.bagas@student.univ.ac.id', phone: '0812-3100-4418',
    skills: ['Cyber Security', 'Basket', 'Kepemimpinan', 'Penetration Testing'],
    organizations: [
      { name: 'UKM Basket', role: 'Kapten Tim Putra', period: '2023–2024' },
    ],
  },
];

export const STUDENTS = rawStudents.map((student) => ({
  ...student,
  prodi: 'Sistem Informasi',
  academic: buildAcademic(student.ipk, student.semester),
}));

// ---------------------------------------------------------------------------
// Prestasi (akademik & non-akademik)
// category: 'Akademik' | 'Non-Akademik'
// level:    Internasional | Nasional | Provinsi | Universitas | Fakultas
// ---------------------------------------------------------------------------

export const ACHIEVEMENTS = [
  // Eka Putri Wulandari — s5
  { id: 'a1', studentId: 's5', title: 'Juara 1 International Data Science Competition', category: 'Akademik', field: 'Data Science', level: 'Internasional', rank: 'Juara 1', year: 2024, organizer: 'IEEE Student Branch' },
  { id: 'a2', studentId: 's5', title: 'Juara 2 National Business Plan Competition', category: 'Non-Akademik', field: 'Wirausaha', level: 'Nasional', rank: 'Juara 2', year: 2023, organizer: 'Kementerian Pendidikan' },
  { id: 'a3', studentId: 's5', title: 'Publikasi Jurnal Sinta 2: Analisis Sentimen Media Sosial', category: 'Akademik', field: 'Publikasi', level: 'Nasional', rank: 'Diterbitkan', year: 2024, organizer: 'Jurnal Ilmiah Terakreditasi' },
  { id: 'a4', studentId: 's5', title: 'Finalis Hackathon Nasional GEMASTIK', category: 'Non-Akademik', field: 'Teknologi', level: 'Nasional', rank: 'Finalis', year: 2023, organizer: 'Kemendikbudristek' },

  // Aulia Rahmawati — s1
  { id: 'a5', studentId: 's1', title: 'Juara 1 Lomba UI/UX Design Nasional', category: 'Non-Akademik', field: 'Teknologi', level: 'Nasional', rank: 'Juara 1', year: 2024, organizer: 'Asosiasi Desainer Indonesia' },
  { id: 'a6', studentId: 's1', title: 'Juara 3 Olimpiade Sains Nasional Informatika', category: 'Akademik', field: 'Olimpiade', level: 'Nasional', rank: 'Juara 3', year: 2023, organizer: 'Puspresnas' },
  { id: 'a7', studentId: 's1', title: 'Peserta ASEAN Student Exchange Program', category: 'Non-Akademik', field: 'Organisasi', level: 'Internasional', rank: 'Peserta', year: 2023, organizer: 'ASEAN University Network' },
  { id: 'a8', studentId: 's1', title: 'Juara 1 Competitive Programming Provinsi', category: 'Akademik', field: 'Teknologi', level: 'Provinsi', rank: 'Juara 1', year: 2023, organizer: 'Dinas Pendidikan Provinsi' },

  // Kirana Ayu Lestari — s11
  { id: 'a9', studentId: 's11', title: 'Juara 1 National Essay Competition', category: 'Akademik', field: 'Karya Tulis', level: 'Nasional', rank: 'Juara 1', year: 2024, organizer: 'Forum Mahasiswa Nasional' },
  { id: 'a10', studentId: 's11', title: 'Buku Antologi: Teknologi & Masyarakat Digital', category: 'Akademik', field: 'Publikasi', level: 'Nasional', rank: 'Diterbitkan', year: 2023, organizer: 'Penerbit Nasional' },
  { id: 'a11', studentId: 's11', title: 'Juara 2 Debat Bahasa Inggris Provinsi', category: 'Non-Akademik', field: 'Debat', level: 'Provinsi', rank: 'Juara 2', year: 2023, organizer: 'Dinas Pendidikan Provinsi' },

  // Intan Permatasari — s9
  { id: 'a12', studentId: 's9', title: 'Juara 1 Mobile App Competition', category: 'Non-Akademik', field: 'Teknologi', level: 'Nasional', rank: 'Juara 1', year: 2024, organizer: 'Google Developer Groups' },
  { id: 'a13', studentId: 's9', title: 'Juara 2 UI/UX Competition', category: 'Non-Akademik', field: 'Teknologi', level: 'Universitas', rank: 'Juara 2', year: 2023, organizer: 'Fakultas Ilmu Komputer' },
  { id: 'a14', studentId: 's9', title: 'Best Speaker Technopreneur Summit', category: 'Non-Akademik', field: 'Wirausaha', level: 'Universitas', rank: 'Terbaik', year: 2023, organizer: 'Inkubator Bisnis Kampus' },

  // Olivia Sabrina — s15
  { id: 'a15', studentId: 's15', title: 'Juara 1 Lomba Karya Tulis Ilmiah', category: 'Akademik', field: 'Karya Tulis', level: 'Provinsi', rank: 'Juara 1', year: 2024, organizer: 'Universitas Negeri' },
  { id: 'a16', studentId: 's15', title: 'Juara 3 Paduan Suara Mahasiswa', category: 'Non-Akademik', field: 'Seni', level: 'Universitas', rank: 'Juara 3', year: 2024, organizer: 'Kemahasiswaan Kampus' },

  // Citra Dewi Lestari — s3
  { id: 'a17', studentId: 's3', title: 'Juara 2 Lomba Desain Poster Nasional', category: 'Non-Akademik', field: 'Seni', level: 'Nasional', rank: 'Juara 2', year: 2023, organizer: 'Asosiasi Seni Visual' },
  { id: 'a18', studentId: 's3', title: 'Beasiswa Unggulan Kemendikbud', category: 'Akademik', field: 'Beasiswa', level: 'Nasional', rank: 'Terbaik', year: 2023, organizer: 'Kemendikbudristek' },
  { id: 'a19', studentId: 's3', title: 'Juara 1 Futsal Putri Antar Fakultas', category: 'Non-Akademik', field: 'Olahraga', level: 'Universitas', rank: 'Juara 1', year: 2024, organizer: 'BEM Universitas' },

  // Satria Bagaskara — s18
  { id: 'a20', studentId: 's18', title: 'Juara 1 Turnamen Basket Provinsi', category: 'Non-Akademik', field: 'Olahraga', level: 'Provinsi', rank: 'Juara 1', year: 2023, organizer: 'PERBASI Provinsi' },
  { id: 'a21', studentId: 's18', title: 'Juara 3 National Cyber Security Competition', category: 'Akademik', field: 'Teknologi', level: 'Nasional', rank: 'Juara 3', year: 2024, organizer: 'BSSN' },

  // Gita Nirmala Sari — s7
  { id: 'a22', studentId: 's7', title: 'Juara 2 Lomba Karya Tulis Ilmiah Nasional', category: 'Akademik', field: 'Karya Tulis', level: 'Nasional', rank: 'Juara 2', year: 2024, organizer: 'Forum Riset Mahasiswa' },
  { id: 'a23', studentId: 's7', title: 'Finalis Puteri Kampus', category: 'Non-Akademik', field: 'Seni', level: 'Universitas', rank: 'Finalis', year: 2023, organizer: 'Kemahasiswaan Kampus' },

  // Maya Anggraini — s13
  { id: 'a24', studentId: 's13', title: 'Juara 1 Lomba Cerdas Cermat', category: 'Akademik', field: 'Olimpiade', level: 'Fakultas', rank: 'Juara 1', year: 2024, organizer: 'Fakultas Ilmu Komputer' },
  { id: 'a25', studentId: 's13', title: 'Relawan Terbaik Penanggulangan Bencana', category: 'Non-Akademik', field: 'Volunteer', level: 'Provinsi', rank: 'Terbaik', year: 2024, organizer: 'PMI Provinsi' },

  // Rani Kusuma — s17
  { id: 'a26', studentId: 's17', title: 'Juara 2 Business Plan Competition', category: 'Non-Akademik', field: 'Wirausaha', level: 'Universitas', rank: 'Juara 2', year: 2024, organizer: 'Inkubator Bisnis Kampus' },
  { id: 'a27', studentId: 's17', title: 'Juara 3 Digital Marketing Challenge', category: 'Non-Akademik', field: 'Wirausaha', level: 'Provinsi', rank: 'Juara 3', year: 2023, organizer: 'Asosiasi Digital Marketing' },

  // Bagas Pratama — s2
  { id: 'a28', studentId: 's2', title: 'Juara 1 Turnamen E-Sport Mobile Legends', category: 'Non-Akademik', field: 'Olahraga', level: 'Universitas', rank: 'Juara 1', year: 2023, organizer: 'BEM Universitas' },
  { id: 'a29', studentId: 's2', title: 'Peserta GEMASTIK Divisi Penambangan Data', category: 'Non-Akademik', field: 'Teknologi', level: 'Nasional', rank: 'Peserta', year: 2023, organizer: 'Kemendikbudristek' },

  // Dimas Aryo Nugroho — s4
  { id: 'a30', studentId: 's4', title: 'Juara 3 Lomba Web Design', category: 'Non-Akademik', field: 'Teknologi', level: 'Fakultas', rank: 'Juara 3', year: 2024, organizer: 'Fakultas Ilmu Komputer' },

  // Fajar Ramadhan — s6
  { id: 'a31', studentId: 's6', title: 'Peserta Kompetisi Data Analyst Nasional', category: 'Akademik', field: 'Data Science', level: 'Nasional', rank: 'Peserta', year: 2022, organizer: 'Asosiasi Data Indonesia' },
  { id: 'a32', studentId: 's6', title: 'Juara 2 Turnamen Catur', category: 'Non-Akademik', field: 'Olahraga', level: 'Universitas', rank: 'Juara 2', year: 2022, organizer: 'UKM Olahraga' },

  // Hendra Wijaya — s8
  { id: 'a33', studentId: 's8', title: 'Juara 1 Lomba Fotografi', category: 'Non-Akademik', field: 'Seni', level: 'Fakultas', rank: 'Juara 1', year: 2024, organizer: 'UKM Pers Kampus' },

  // Joko Susilo — s10
  { id: 'a34', studentId: 's10', title: 'Juara 1 National Programming Contest', category: 'Akademik', field: 'Teknologi', level: 'Nasional', rank: 'Juara 1', year: 2023, organizer: 'Asosiasi Informatika Indonesia' },
  { id: 'a35', studentId: 's10', title: 'Publikasi Jurnal Nasional: Optimasi Algoritma Rute', category: 'Akademik', field: 'Publikasi', level: 'Nasional', rank: 'Diterbitkan', year: 2023, organizer: 'Jurnal Teknologi Informasi' },

  // Lukman Hakim — s12
  { id: 'a36', studentId: 's12', title: 'Juara 2 Turnamen Futsal Antar Fakultas', category: 'Non-Akademik', field: 'Olahraga', level: 'Fakultas', rank: 'Juara 2', year: 2024, organizer: 'BEM Fakultas' },

  // Naufal Akbar — s14
  { id: 'a37', studentId: 's14', title: 'Peserta National Hackathon', category: 'Non-Akademik', field: 'Teknologi', level: 'Nasional', rank: 'Peserta', year: 2024, organizer: 'Kominfo' },
  { id: 'a38', studentId: 's14', title: 'Juara 3 Lomba Cerdas Cermat', category: 'Akademik', field: 'Olimpiade', level: 'Universitas', rank: 'Juara 3', year: 2023, organizer: 'BEM Universitas' },

  // Putra Aditya — s16
  { id: 'a39', studentId: 's16', title: 'Juara 2 Kompetisi Jaringan Komputer', category: 'Akademik', field: 'Teknologi', level: 'Provinsi', rank: 'Juara 2', year: 2023, organizer: 'Cisco Networking Academy' },
];

export const LEVELS = ['Internasional', 'Nasional', 'Provinsi', 'Universitas', 'Fakultas'];
export const CATEGORIES = ['Akademik', 'Non-Akademik'];
export const RANKS = ['Juara 1', 'Juara 2', 'Juara 3', 'Finalis', 'Nominasi', 'Terbaik', 'Diterbitkan', 'Peserta'];
export const FIELDS = [
  'Teknologi', 'Data Science', 'Olimpiade', 'Karya Tulis', 'Publikasi', 'Beasiswa',
  'Olahraga', 'Seni', 'Wirausaha', 'Organisasi', 'Volunteer', 'Debat',
];

// ---------------------------------------------------------------------------
// Indeksasi publikasi & detail prestasi
// Publikasi ilmiah perlu menunjukkan tempat terindeksnya (Scopus, Sinta,
// Garuda, dsb). Detail prestasi (deskripsi & capaian) dibuat otomatis untuk
// data contoh, namun bisa ditimpa lewat ACHIEVEMENT_EXTRAS.
// ---------------------------------------------------------------------------

export const PUBLICATION_INDEX = [
  'Scopus', 'Web of Science', 'Sinta 1', 'Sinta 2', 'Sinta 3', 'Sinta 4',
  'Sinta 5', 'Sinta 6', 'Garuda', 'DOAJ', 'Google Scholar', 'Buku (ISBN)',
];

const ACHIEVEMENT_EXTRAS = {
  a3: {
    description:
      'Penelitian ini menganalisis sentimen masyarakat terhadap layanan publik digital di media sosial menggunakan pendekatan pemrosesan bahasa alami (NLP) dan model klasifikasi machine learning. Studi mencakup lebih dari 120 ribu cuitan yang dikumpulkan selama enam bulan.',
    outcome:
      'Artikel diterbitkan penuh (full paper) dan terindeks Sinta 2, serta dijadikan rujukan bagi dua penelitian lanjutan di laboratorium Business Intelligence.',
    publication: {
      index: 'Sinta 2',
      journal: 'Jurnal Sistem Informasi & Teknologi Informasi',
      volume: 'Vol. 12 No. 2 (2024)',
      pages: 'hlm. 145–158',
      doi: '10.23887/jsiti.v12i2.71234',
      url: '',
    },
  },
  a10: {
    description:
      'Buku antologi ini menghimpun esai kritis tentang dampak teknologi digital terhadap kehidupan sosial masyarakat, ditulis bersama 14 penulis terpilih dari berbagai perguruan tinggi.',
    outcome:
      'Naskah lolos kurasi penerbit nasional dan diterbitkan dengan ISBN, lalu didistribusikan ke perpustakaan kampus dan toko buku daring.',
    publication: {
      index: 'Buku (ISBN)',
      journal: 'Penerbit Nusantara Cendekia',
      volume: 'Cetakan ke-1',
      pages: '240 hlm',
      isbn: '978-602-1234-56-7',
      url: '',
    },
  },
  a35: {
    description:
      'Penelitian mengembangkan optimasi algoritma genetika untuk pencarian rute distribusi barang agar lebih efisien dibandingkan metode konvensional.',
    outcome:
      'Artikel diterbitkan pada jurnal nasional terakreditasi dan terindeks Garuda dengan hasil pengujian yang menghemat waktu tempuh hingga 18%.',
    publication: {
      index: 'Garuda',
      journal: 'Jurnal Teknologi Informasi Indonesia',
      volume: 'Vol. 8 No. 1 (2023)',
      pages: 'hlm. 33–44',
      doi: '10.31002/jtii.v8i1.2211',
      url: '',
    },
  },
};

function defaultDescription(a) {
  return `${a.title} merupakan capaian pada bidang ${a.field} tingkat ${a.level} yang diselenggarakan oleh ${a.organizer} pada tahun ${a.year}. Prestasi ini mencerminkan kompetensi, dedikasi, serta konsistensi mahasiswa dalam mengembangkan potensinya di bidang ${String(
    a.field,
  ).toLowerCase()}.`;
}

function defaultOutcome(a, publication) {
  if (publication) {
    const indexed =
      publication.index && publication.index !== 'Belum diindeks'
        ? ` dan terindeks ${publication.index}`
        : '';
    const where = publication.journal ? ` pada ${publication.journal}` : '';
    return `Karya berhasil diterbitkan${where}${indexed}.`;
  }
  if (a.rank && a.rank.startsWith('Juara')) {
    return `Meraih ${a.rank} pada tingkat ${a.level} dan mengharumkan nama program studi.`;
  }
  if (a.rank === 'Finalis') return `Berhasil menembus babak final tingkat ${a.level} sebagai finalis.`;
  if (a.rank === 'Peserta') return `Berpartisipasi aktif pada kegiatan tingkat ${a.level}.`;
  return `Memperoleh ${a.rank} pada tingkat ${a.level}.`;
}

export function buildAchievementDetail(achievement) {
  const a = achievement || {};
  const extra = ACHIEVEMENT_EXTRAS[a.id] ?? {};
  const publication =
    a.publication ??
    extra.publication ??
    (a.field === 'Publikasi'
      ? { index: 'Belum diindeks', journal: a.organizer || '', volume: '', pages: '', doi: '', url: '' }
      : null);
  return {
    description: a.description || extra.description || defaultDescription(a),
    outcome: a.outcome || extra.outcome || defaultOutcome(a, publication),
    publication,
  };
}
