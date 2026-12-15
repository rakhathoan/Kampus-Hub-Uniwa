import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'ganti-rahasia-uniwa-sebelum-produksi';
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const students = [
  { id: 1, nim: '202400101', name: 'Maulana Ibrahim', email: 'ibra@mahasiswa.uniwa.ac.id', major: 'Informatika', semester: 3, status: 'Aktif', password: bcrypt.hashSync('mahasiswa123', 10) },
  { id: 2, nim: '202400102', name: 'Rohma Nurhanipia', email: 'hanip@mahasiswa.uniwa.ac.id', major: 'Sistem Informasi', semester: 3, status: 'Aktif', password: bcrypt.hashSync('mahasiswa123', 10) },
  { id: 3, nim: '202300221', name: 'Citra Maharani', email: 'citra@mahasiswa.uniwa.ac.id', major: 'Manajemen', semester: 5, status: 'Aktif', password: bcrypt.hashSync('mahasiswa123', 10) },
  { id: 4, nim: '202400104', name: 'Dimas Saputra', email: '', major: 'Informatika', semester: 3, status: 'Aktif', password: null }
];
const admins = [{ id: 1, name: 'Admin Akademik', email: 'admin@uniwa.ac.id', password: bcrypt.hashSync('admin123', 10) }];
const courses = [
  { id: 1, code: 'SI301', name: 'Pemrograman Web', sks: 3, description: 'Dasar pengembangan aplikasi web.' },
  { id: 2, code: 'SI302', name: 'Basis Data', sks: 3, description: 'Perancangan basis data relasional.' },
  { id: 3, code: 'SI303', name: 'Analisis Sistem', sks: 3, description: 'Analisis kebutuhan sistem informasi.' }
];
const meetings = [
  { id: 1, courseId: 1, number: 1, topic: 'Pengenalan Express.js', date: '2026-09-15' },
  { id: 2, courseId: 1, number: 2, topic: 'Routing dan middleware', date: '2026-09-22' },
  { id: 3, courseId: 1, number: 3, topic: 'REST API dan autentikasi', date: '2026-09-29' },
  { id: 4, courseId: 2, number: 1, topic: 'Model data relasional', date: '2026-09-16' },
  { id: 5, courseId: 3, number: 1, topic: 'Analisis kebutuhan', date: '2026-09-17' }
];
const enrollments = [
  { id: 1, studentId: 1, courseId: 1, semester: 'Ganjil 2026/2027' }, { id: 2, studentId: 1, courseId: 2, semester: 'Ganjil 2026/2027' }, { id: 3, studentId: 1, courseId: 3, semester: 'Ganjil 2026/2027' }, { id: 4, studentId: 2, courseId: 1, semester: 'Ganjil 2026/2027' }
];
const news = [
  { id: 1, title: 'Pembayaran UKT semester ganjil dibuka', excerpt: 'Mahasiswa dapat melakukan pembayaran UKT melalui kanal resmi universitas.', content: 'Pembayaran UKT semester ganjil telah dibuka. Pastikan melakukan pembayaran sebelum batas waktu yang ditentukan.', publishedAt: '2026-08-12' },
  { id: 2, title: 'Jadwal perkuliahan semester ganjil', excerpt: 'Perkuliahan aktif dimulai pada pertengahan September 2026.', content: 'Jadwal perkuliahan dapat dilihat pada sistem akademik. Hubungi program studi jika terdapat jadwal yang berbenturan.', publishedAt: '2026-08-28' }
];
const forumPosts = [
  { id: 1, userId: 2, author: 'Rohma Nurhanipia', faculty: 'Sistem Informasi', activity: 'Hari ini kelompok kami selesai membuat prototype untuk tugas aplikasi kampus. Terima kasih untuk teman-teman yang sudah membantu!', createdAt: '2026-12-15T07:30:00.000Z', comments: [{ id: 1, userId: 1, author: 'Maulana Ibrahim', text: 'Keren, semoga presentasinya lancar!', createdAt: '2026-12-15T08:05:00.000Z' }] },
  { id: 2, userId: 3, author: 'Citra Maharani', faculty: 'Manajemen', activity: 'Baru selesai ikut kegiatan bersih-bersih taman kampus. Seru bisa berkegiatan bareng teman-teman lintas fakultas.', createdAt: '2026-12-15T04:15:00.000Z', comments: [{ id: 1, userId: 2, author: 'Rohma Nurhanipia', text: 'Mantap, kegiatan positif seperti ini harus rutin.', createdAt: '2026-12-15T05:00:00.000Z' }] }
];

const nextId = (items) => Math.max(0, ...items.map((item) => item.id)) + 1;
const safeStudent = (student) => { const { password, ...data } = student; return data; };
const publicCourse = (course) => ({ ...course, meetings: meetings.filter((item) => item.courseId === course.id).sort((a, b) => a.number - b.number) });
const courseForStudent = (studentId) => enrollments.filter((item) => item.studentId === studentId).map((item) => { const course = courses.find((row) => row.id === item.courseId); return course ? { ...publicCourse(course), enrollmentId: item.id, semester: item.semester } : null; }).filter(Boolean);
const valid = (body, fields) => fields.every((field) => String(body[field] ?? '').trim());
function tokenFor(user) { return jwt.sign({ id: user.id, role: user.role, name: user.name, nim: user.nim }, JWT_SECRET, { expiresIn: '8h' }); }
function auth(role) { return (req, res, next) => { const token = req.headers.authorization?.replace('Bearer ', ''); if (!token) return res.status(401).json({ message: 'Token diperlukan.' }); try { req.user = jwt.verify(token, JWT_SECRET); if (role && req.user.role !== role) return res.status(403).json({ message: 'Akses ditolak.' }); next(); } catch { res.status(401).json({ message: 'Token tidak valid atau sudah berakhir.' }); } }; }

app.post('/api/auth/register', async (req, res) => { const { nim, name, email, password, major = 'Belum diisi' } = req.body; if (!nim || !name || !email || !password) return res.status(400).json({ message: 'NIM, nama, email, password wajib diisi.' }); const student = students.find((item) => item.nim === nim); if (!student) return res.status(404).json({ message: 'NIM belum terdaftar di data mahasiswa.' }); if (student.password) return res.status(409).json({ message: 'Akun untuk NIM ini sudah terdaftar. Silakan login.' }); Object.assign(student, { name, email, major, password: await bcrypt.hash(password, 10) }); res.status(201).json({ message: 'Registrasi berhasil. Silakan login.', student: safeStudent(student) }); });
app.post('/api/auth/login', async (req, res) => { const { identity, password } = req.body; const admin = admins.find((item) => item.email === identity); const student = students.find((item) => item.email === identity || item.nim === identity); const user = admin || student; if (!user || !user.password || !(await bcrypt.compare(password || '', user.password))) return res.status(401).json({ message: 'Email/NIM atau password salah.' }); const role = admin ? 'admin' : 'mahasiswa'; res.json({ token: tokenFor({ ...user, role }), role, user: safeStudent(user) }); });

app.get('/api/news', (req, res) => res.json([...news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))));
app.get('/api/news/:id', (req, res) => { const item = news.find((row) => row.id === Number(req.params.id)); if (!item) return res.status(404).json({ message: 'Berita tidak ditemukan.' }); res.json(item); });

app.get('/api/forum/posts', auth(), (req, res) => res.json([...forumPosts].sort((a, b) => b.createdAt.localeCompare(a.createdAt))));
app.post('/api/forum/posts', auth(), (req, res) => { const { activity } = req.body; if (!String(activity || '').trim()) return res.status(400).json({ message: 'Aktivitas tidak boleh kosong.' }); const student = students.find((item) => item.id === req.user.id); const item = { id: nextId(forumPosts), userId: req.user.id, author: student?.name || req.user.name, faculty: student?.major || 'Admin Akademik', activity: activity.trim(), createdAt: new Date().toISOString(), comments: [] }; forumPosts.push(item); res.status(201).json(item); });
app.post('/api/forum/posts/:id/comments', auth(), (req, res) => { const post = forumPosts.find((item) => item.id === Number(req.params.id)); const { text } = req.body; if (!post) return res.status(404).json({ message: 'Postingan tidak ditemukan.' }); if (!String(text || '').trim()) return res.status(400).json({ message: 'Komentar tidak boleh kosong.' }); const student = students.find((item) => item.id === req.user.id); const comment = { id: nextId(post.comments), userId: req.user.id, author: student?.name || req.user.name, text: text.trim(), createdAt: new Date().toISOString() }; post.comments.push(comment); res.status(201).json(comment); });

app.get('/api/admin/mahasiswa', auth('admin'), (req, res) => res.json(students.map(safeStudent)));
app.post('/api/admin/mahasiswa', auth('admin'), async (req, res) => { const { nim, name, email, major, semester = 1, status = 'Aktif', password = 'mahasiswa123' } = req.body; if (!valid(req.body, ['nim', 'name', 'email', 'major'])) return res.status(400).json({ message: 'Data mahasiswa belum lengkap.' }); if (students.some((item) => item.nim === nim)) return res.status(409).json({ message: 'NIM sudah digunakan.' }); const student = { id: nextId(students), nim, name, email, major, semester: Number(semester), status, password: await bcrypt.hash(password, 10) }; students.push(student); res.status(201).json(safeStudent(student)); });
app.put('/api/admin/mahasiswa/:id', auth('admin'), (req, res) => { const item = students.find((row) => row.id === Number(req.params.id)); if (!item) return res.status(404).json({ message: 'Mahasiswa tidak ditemukan.' }); Object.assign(item, { ...req.body, id: item.id, password: item.password, semester: Number(req.body.semester || item.semester) }); res.json(safeStudent(item)); });
app.delete('/api/admin/mahasiswa/:id', auth('admin'), (req, res) => { const index = students.findIndex((row) => row.id === Number(req.params.id)); if (index < 0) return res.status(404).json({ message: 'Mahasiswa tidak ditemukan.' }); const id = students[index].id; students.splice(index, 1); for (let i = enrollments.length - 1; i >= 0; i -= 1) if (enrollments[i].studentId === id) enrollments.splice(i, 1); res.status(204).end(); });

app.get('/api/admin/mata-kuliah', auth('admin'), (req, res) => res.json(courses.map(publicCourse)));
app.post('/api/admin/mata-kuliah', auth('admin'), (req, res) => { const { code, name, sks, description = '' } = req.body; if (!valid(req.body, ['code', 'name', 'sks'])) return res.status(400).json({ message: 'Kode, nama, dan SKS wajib diisi.' }); if (courses.some((item) => item.code === code)) return res.status(409).json({ message: 'Kode mata kuliah sudah digunakan.' }); const item = { id: nextId(courses), code, name, sks: Number(sks), description }; courses.push(item); res.status(201).json(publicCourse(item)); });
app.put('/api/admin/mata-kuliah/:id', auth('admin'), (req, res) => { const item = courses.find((row) => row.id === Number(req.params.id)); const { code, name, sks, description = '' } = req.body; if (!item) return res.status(404).json({ message: 'Mata kuliah tidak ditemukan.' }); if (!valid(req.body, ['code', 'name', 'sks'])) return res.status(400).json({ message: 'Kode, nama, dan SKS wajib diisi.' }); if (courses.some((row) => row.code === code && row.id !== item.id)) return res.status(409).json({ message: 'Kode mata kuliah sudah digunakan.' }); Object.assign(item, { code, name, sks: Number(sks), description }); res.json(publicCourse(item)); });
app.delete('/api/admin/mata-kuliah/:id', auth('admin'), (req, res) => { const id = Number(req.params.id); const index = courses.findIndex((row) => row.id === id); if (index < 0) return res.status(404).json({ message: 'Mata kuliah tidak ditemukan.' }); courses.splice(index, 1); for (let i = meetings.length - 1; i >= 0; i -= 1) if (meetings[i].courseId === id) meetings.splice(i, 1); for (let i = enrollments.length - 1; i >= 0; i -= 1) if (enrollments[i].courseId === id) enrollments.splice(i, 1); res.status(204).end(); });

app.post('/api/admin/mata-kuliah/:id/pertemuan', auth('admin'), (req, res) => { const courseId = Number(req.params.id); const { number, topic, date } = req.body; if (!courses.some((item) => item.id === courseId)) return res.status(404).json({ message: 'Mata kuliah tidak ditemukan.' }); if (!valid(req.body, ['number', 'topic', 'date'])) return res.status(400).json({ message: 'Nomor, topik, dan tanggal wajib diisi.' }); const item = { id: nextId(meetings), courseId, number: Number(number), topic, date }; meetings.push(item); res.status(201).json(item); });
app.put('/api/admin/pertemuan/:id', auth('admin'), (req, res) => { const item = meetings.find((row) => row.id === Number(req.params.id)); const { number, topic, date } = req.body; if (!item) return res.status(404).json({ message: 'Pertemuan tidak ditemukan.' }); if (!valid(req.body, ['number', 'topic', 'date'])) return res.status(400).json({ message: 'Nomor, topik, dan tanggal wajib diisi.' }); Object.assign(item, { number: Number(number), topic, date }); res.json(item); });
app.delete('/api/admin/pertemuan/:id', auth('admin'), (req, res) => { const index = meetings.findIndex((row) => row.id === Number(req.params.id)); if (index < 0) return res.status(404).json({ message: 'Pertemuan tidak ditemukan.' }); meetings.splice(index, 1); res.status(204).end(); });

app.get('/api/admin/krs', auth('admin'), (req, res) => res.json(enrollments.map((item) => ({ ...item, student: safeStudent(students.find((student) => student.id === item.studentId)), course: courses.find((course) => course.id === item.courseId) }))));
app.post('/api/admin/krs', auth('admin'), (req, res) => { const { studentId, courseId, semester = 'Ganjil 2026/2027' } = req.body; const student = students.find((item) => item.id === Number(studentId)); const course = courses.find((item) => item.id === Number(courseId)); if (!student || !course) return res.status(400).json({ message: 'Mahasiswa atau mata kuliah tidak valid.' }); if (enrollments.some((item) => item.studentId === student.id && item.courseId === course.id && item.semester === semester)) return res.status(409).json({ message: 'Mahasiswa sudah terdaftar pada mata kuliah ini.' }); const item = { id: nextId(enrollments), studentId: student.id, courseId: course.id, semester }; enrollments.push(item); res.status(201).json(item); });
app.delete('/api/admin/krs/:id', auth('admin'), (req, res) => { const index = enrollments.findIndex((row) => row.id === Number(req.params.id)); if (index < 0) return res.status(404).json({ message: 'Data KRS tidak ditemukan.' }); enrollments.splice(index, 1); res.status(204).end(); });

app.get('/api/admin/berita', auth('admin'), (req, res) => res.json([...news].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))));
app.post('/api/admin/berita', auth('admin'), (req, res) => { const { title, excerpt, content, publishedAt } = req.body; if (!valid(req.body, ['title', 'excerpt', 'content', 'publishedAt'])) return res.status(400).json({ message: 'Judul, ringkasan, isi, dan tanggal wajib diisi.' }); const item = { id: nextId(news), title, excerpt, content, publishedAt }; news.push(item); res.status(201).json(item); });
app.put('/api/admin/berita/:id', auth('admin'), (req, res) => { const item = news.find((row) => row.id === Number(req.params.id)); const { title, excerpt, content, publishedAt } = req.body; if (!item) return res.status(404).json({ message: 'Berita tidak ditemukan.' }); if (!valid(req.body, ['title', 'excerpt', 'content', 'publishedAt'])) return res.status(400).json({ message: 'Judul, ringkasan, isi, dan tanggal wajib diisi.' }); Object.assign(item, { title, excerpt, content, publishedAt }); res.json(item); });
app.delete('/api/admin/berita/:id', auth('admin'), (req, res) => { const index = news.findIndex((row) => row.id === Number(req.params.id)); if (index < 0) return res.status(404).json({ message: 'Berita tidak ditemukan.' }); news.splice(index, 1); res.status(204).end(); });

app.get('/api/mahasiswa/profile', auth('mahasiswa'), (req, res) => { const student = students.find((item) => item.id === req.user.id); if (!student) return res.status(404).json({ message: 'Profil tidak ditemukan.' }); res.json({ ...safeStudent(student), krs: courseForStudent(student.id) }); });
app.get('/api/mahasiswa/mata-kuliah', auth('mahasiswa'), (req, res) => res.json(courseForStudent(req.user.id)));
app.listen(PORT, () => console.log(`KampusHub ready: http://localhost:${PORT}`));
