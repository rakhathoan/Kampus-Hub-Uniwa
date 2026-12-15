# KampusHub UNIWA

Sistem informasi mahasiswa Universitas Wahidiyah Kediri. Dibangun dengan Express.js, REST API, JWT, dan UI responsif.

## Fitur

- Login dan registrasi mahasiswa berbasis JWT
- Admin CRUD mahasiswa
- Admin CRUD mata kuliah
- Admin kelola pertemuan untuk tiap mata kuliah (`one-to-many`)
- Admin daftarkan mahasiswa ke mata kuliah melalui KRS (`many-to-many`)
- Dashboard mahasiswa: mata kuliah diambil, SKS, dan detail pertemuan
- Admin CRUD berita kampus
- Halaman berita publik
- Forum aktivitas: pengguna membuat post dan mengomentari post pengguna lain
- Logo UNIWA dan tampilan mobile responsif

## Teknologi

- Node.js
- Express.js
- JSON Web Token
- bcryptjs
- HTML, CSS, JavaScript

## Instalasi

```bash
npm install
npm start
```

Buka `http://localhost:3000`.

Untuk mode pengembangan:

```bash
npm run dev
```

## Akun Demo

| Peran | Identitas | Password |
| --- | --- | --- |
| Admin | `admin@uniwa.ac.id` | `admin123` |
| Mahasiswa | `202400101` | `mahasiswa123` |

NIM `202400104` tersedia untuk pengujian registrasi mahasiswa baru.

## Relasi Data

```text
Mata Kuliah 1 ─── N Pertemuan
Mahasiswa    N ─── N Mata Kuliah (melalui KRS)
```

## Endpoint Utama

| Endpoint | Akses | Fungsi |
| --- | --- | --- |
| `POST /api/auth/login` | Public | Login admin atau mahasiswa |
| `POST /api/auth/register` | Public | Registrasi mahasiswa berdasarkan NIM |
| `GET /api/news` | Public | Daftar berita kampus |
| `/api/admin/mahasiswa` | Admin | CRUD mahasiswa |
| `/api/admin/mata-kuliah` | Admin | CRUD mata kuliah |
| `/api/admin/mata-kuliah/:id/pertemuan` | Admin | Tambah pertemuan mata kuliah |
| `/api/admin/krs` | Admin | Daftar atau batalkan KRS mahasiswa |
| `/api/admin/berita` | Admin | CRUD berita |
| `GET /api/mahasiswa/mata-kuliah` | Mahasiswa | Mata kuliah dan pertemuan mahasiswa |
| `GET, POST /api/forum/posts` | Pengguna login | Lihat dan buat post aktivitas |
| `POST /api/forum/posts/:id/comments` | Pengguna login | Tambah komentar pada post |

## Struktur Proyek

```text
.
├── public/
│   ├── app.js
│   ├── index.html
│   ├── logo-uniwa.png
│   └── style.css
├── server.js
├── package.json
└── README.md
```

## Catatan

Data aplikasi sementara masih disimpan di memori server. Saat server restart, perubahan CRUD kembali ke data awal.

Saat dibuka melalui GitHub Pages, aplikasi otomatis memakai mode demo berbasis `localStorage` karena GitHub Pages tidak dapat menjalankan server Express. Login akun demo dan fitur CRUD tetap dapat dicoba pada browser, tetapi data demo hanya tersimpan di browser tersebut.
