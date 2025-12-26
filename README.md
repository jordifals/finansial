# 💰 Aplikasi Pencatatan Keuangan Harian (Single User)

Aplikasi web modern untuk mencatat pemasukan dan pengeluaran harian dengan visualisasi premium menggunakan Vue 3, Quasar, Tailwind CSS, dan Backend Node.js dengan database Apache Doris.

## 🚀 Fitur Utama
- **Dashboard Interactive**: Summary Pemasukan, Pengeluaran, dan Saldo dengan efek Glassmorphism.
- **Manajemen Transaksi**: Tambah transaksi dengan kategori kustom dan jumlah cepat.
- **Riwayat Transaksi**: Daftar transaksi dengan filter jenis dan sorting tanggal.
- **Rekap Harian**: Tabel ringkasan per hari untuk monitoring arus kas.
- **Design Premium**: Dark theme dengan aksen gradient dan micro-animations.

## 🛠️ Tech Stack
- **Frontend**: Vue 3, Vite, Quasar Framework, Tailwind CSS, Element Plus.
- **Backend**: Node.js, Express, MySQL2 (Connector for Apache Doris).
- **Database**: Apache Doris (MySQL Protocol compatible).

---

## 📂 Struktur Folder
```
projectkan/
├── backend/                # API Server (Node.js/Express)
│   ├── src/
│   │   ├── config/         # Database Connection
│   │   ├── controllers/    # Business Logic
│   │   └── routes/         # API Endpoints
│   ├── sql/                # Schema Database (Doris)
│   └── .env                # Variabel Lingkungan
│
└── frontend/               # UI Application (Vue 3/Vite)
    ├── src/
    │   ├── components/     # Reusable Vue Components
    │   ├── layouts/        # Page Layouts (Quasar)
    │   ├── pages/          # View Pages
    │   └── services/       # API Services (Axios)
    └── vite.config.js      # Konfigurasi Vite & Proxy
```

---

## 💻 Cara Menjalankan (Lokal)

### 1. Database Setup
Pastikan Apache Doris sudah jalan dan eksekusi SQL di `backend/sql/schema.sql`.

### 2. Backend
```bash
cd backend
npm install
# Konfigurasi .env (sesuaikan DB_HOST, DB_PORT, dll)
npm run dev
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Akses di: `http://localhost:5173`

---

## 🐳 Panduan DevOps (Docker & K8s)

Informasi krusial untuk proses Dockerization dan Deployment:

### Port List
| Service | Port | Description |
|---------|------|-------------|
| Backend | 3000 | API Express Server |
| Frontend | 5173 | Vite Dev Server |
| Frontend (Prod) | 80 | Nginx (Recommended) |
| Doris (MySQL) | 9030 | Query Port |

### Environment Variables
- `DB_HOST`: Host Doris (misal: `doris-fe-service`)
- `DB_PORT`: `9030`
- `DB_USER`: `root`
- `DB_PASSWORD`: (Password Anda)
- `DB_NAME`: `keuangan`
- `PORT`: `3000`

### Dockerization
- **Backend**: Node base image (e.g., `node:18-alpine`).
- **Frontend**: Multi-stage build (Stage 1: Build source, Stage 2: Serve using Nginx).
- **Doris**: Membutuhkan `PersistentVolume` untuk data dan pengaturan resource memory limit.

---

## 📝 Catatan Penting
- Aplikasi ini menggunakan **Quasar Vite Plugin** (bukan Quasar CLI).
- Styling menggunakan kombinasi **Tailwind CSS** (Utility) dan **Element Plus** (UI Components).
- Database Doris menggunakan model **UNIQUE KEY** untuk mendukung operasi `DELETE`.

---
*Created with ❤️ for Magang Kemnaker.*
