# CareerLens

**CareerLens** adalah platform rekomendasi karier berbasis **Artificial Intelligence** yang membantu mahasiswa, *fresh graduate*, dan pencari kerja menemukan jalur karier yang paling sesuai dengan minat, keterampilan, dan profil kepribadian mereka.

CareerLens berfokus pada empat bidang utama:
- **Teknologi Informasi & Software Development**
- **Data Science & Artificial Intelligence**
- **Desain Kreatif & UI/UX Design**
- **Digital Marketing & Analytics**

Melalui kombinasi **Machine Learning (TensorFlow/Keras)**, **Skill Gap Analysis**, dan **Tes Bakat RIASEC**, sistem memberikan rekomendasi peran karier yang terpersonalisasi beserta estimasi gaji, peta jalan belajar (*learning roadmap*), dan rekomendasi proyek (*dummy project*).

---

## Fitur Utama

- **3 Metode Analisis Karier:**
  - **Minat Karir** — Rekomendasi role berdasarkan bidang industri yang diminati.
  - **Analisis Skill** — Pencocokan keahlian pengguna dengan kebutuhan industri menggunakan model AI, lengkap dengan *Skill Gap Analysis* dan **Simulasi "What-If" Skill Gap**.
  - **Tes Bakat RIASEC** — 30 pertanyaan berbasis teori Holland (Realistic, Investigative, Artistic, Social, Enterprising, Conventional) beserta visualisasi grafik skor RIASEC.
- **Role Match & Perbandingan Role** — Persentase kecocokan profesi dan fitur **Bandingkan Role** secara berdampingan.
- **Peta Jalan Belajar & Rekomendasi Proyek** — *Learning roadmap* bertahap dengan tautan kursus serta rekomendasi proyek portofolio.
- **Profil Karir Terpadu** — Ringkasan terintegrasi dari hasil analisis yang telah diselesaikan.
- **Laporan PDF & Pengiriman Email** — Unduh laporan analisis dalam format PDF atau kirim langsung ke email menggunakan **Brevo**.
- **Mode Tamu (Guest) & Akun Terdaftar:**
  - *Guest Mode*: Seluruh fitur analisis tetap dapat diakses tanpa registrasi.
  - *Registered User*: Autentikasi berbasis HttpOnly JWT cookie, verifikasi email, reset password, **Riwayat Analisis & Detail**, **Karier Favorit Tersimpan**, dan **Pelacakan Progres Belajar**.
- **Analytics Dashboard (Streamlit)** — Dasbor eksplorasi data karier dan sumber belajar di `DATA_SCIENTIST/dashboard/`.

---

## Arsitektur & Tech Stack

CareerLens dibangun menggunakan arsitektur berbasis layanan (*service-oriented architecture*) yang memisahkan Frontend, Backend REST API, Database, AI Inference Service, Email Service, dan Analytics Dashboard.

<p align="center">
  <img src="FS_WEB_DEV/web-app/frondend/assets/arch_diagram.png" alt="System Architecture" width="720">
</p>

| Layer | Teknologi |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS, Recharts |
| Backend API | Node.js, Express.js |
| Database & ORM | PostgreSQL (Docker/Production), SQLite (Local Dev), Sequelize |
| AI Service | Python, FastAPI, TensorFlow, Keras |
| Data Processing & Dashboard | Pandas, NumPy, Scikit-Learn, Streamlit |
| Email & PDF | Brevo API / Nodemailer SMTP, PDFKit, html2pdf.js |
| Containerization | Docker, Docker Compose |

---

## Struktur Proyek

```text
CareerLens/
├── AI_ENGINEER/                    # AI Inference Service & Model ML
│   ├── api/                        # Aplikasi FastAPI (main.py, routes.py, schemas.py)
│   ├── src/                        # Training & inference pipeline
│   ├── dataset/                    # Dataset runtime untuk AI service
│   ├── saved_model/                # Pre-trained Keras models (RIASEC & Skill)
│   ├── Dockerfile
│   └── requirements.txt
│
├── DATA_SCIENTIST/                 # Analisis Data & Dashboard
│   ├── dashboard/                  # Streamlit analytics dashboard (app.py, Dockerfile)
│   ├── dataset/                    # Master dataset CSV (roles, skills, resources, projects)
│   ├── ab-testing/                 # Eksperimen A/B Testing
│   └── notebook/                   # Exploratory Data Analysis (EDA)
│
├── FS_WEB_DEV/                     # Aplikasi Web Full-Stack
│   ├── web-app/
│   │   ├── backend/                # Node.js / Express REST API
│   │   │   ├── config/             # Konfigurasi database & environment
│   │   │   ├── controllers/        # Handler request HTTP
│   │   │   ├── database/           # Skrip migrasi skema (migrate.js)
│   │   │   ├── dataset/            # Dataset CSV untuk seeder
│   │   │   ├── models/             # Model Sequelize
│   │   │   ├── repositories/       # Query database
│   │   │   ├── routes/             # Definisi endpoint API
│   │   │   ├── scripts/            # Seeder database (seed.js)
│   │   │   └── services/           # Logika bisnis, PDF, Email, AI client
│   │   └── frondend/               # React + Vite Frontend
│   │       ├── src/
│   │       └── package.json
│   └── docker-compose.yml          # Orkestrasi db, backend, ai_service, dashboard
│
├── Document/                       # Laporan proyek & dokumentasi screenshot
│   └── images/
├── REACTIVATION_REPORT.md          # Laporan reaktivasi & audit kualitas sistem
└── README.md
```

---

## Cara Menjalankan Proyek (Lokal)

### Prasyarat
- **Node.js** >= 18 & **npm**
- **Docker & Docker Compose** *(jika menjalankan full-stack via container)*
- **Python** >= 3.11 *(jika menjalankan AI Service / Dashboard tanpa Docker)*

---

### Opsi 1: Menggunakan Docker Compose (Full Stack — Recommended)

Menjalankan **PostgreSQL (`5432`)**, **Backend API (`5000`)**, **AI Service (`8000`)**, dan **Analytics Dashboard (`8501`)** sekaligus.

1. **Siapkan environment & jalankan container:**
   ```bash
   cd FS_WEB_DEV
   cp .env.example .env        # Windows PowerShell: copy .env.example .env
   docker compose up --build -d
   ```
2. **Inisialisasi database (cukup sekali pada database kosong):**
   ```bash
   docker compose exec backend npm run seed
   docker compose exec backend npm run migrate
   ```
   > **Catatan:** `npm run seed` bersifat non-destruktif secara default. Jangan gunakan `SEED_FORCE_SYNC=true` kecuali pada database disposable karena akan menghapus ulang tabel.

3. **Jalankan Frontend** (di terminal terpisah):
   ```bash
   cd FS_WEB_DEV/web-app/frondend
   npm install
   cp .env.example .env        # Windows PowerShell: copy .env.example .env
   npm run dev
   ```
4. **Akses aplikasi:** Buka `http://localhost:5173`.

Untuk menghentikan container:
```bash
cd FS_WEB_DEV
docker compose down
```

---

### Opsi 2: Manual Tanpa Docker (Cepat dengan SQLite)

Cocok untuk pengembangan cepat tanpa PostgreSQL lokal.

1. **Setup & jalankan Backend** (dari `FS_WEB_DEV/web-app/backend`):
   ```powershell
   cd FS_WEB_DEV/web-app/backend
   npm install

   # Gunakan SQLite lokal (atau atur .env untuk PostgreSQL lokal)
   $env:DB_DIALECT="sqlite"
   $env:DB_STORAGE="database.sqlite"
   $env:CORS_ORIGIN="http://localhost:5173"
   $env:FRONTEND_URL="http://localhost:5173"

   # Seed data awal (68 roles, 391 skills, learning resources, dummy projects)
   npm run seed

   # Jalankan server backend
   npm run dev
   ```
2. **Jalankan Frontend** (di terminal terpisah):
   ```powershell
   cd FS_WEB_DEV/web-app/frondend
   npm install
   npm run dev
   ```
   > Secara default, backend mengarah ke `AI_SERVICE_URL=https://shusiee-careerlens-api.hf.space`. Jika ingin memakai AI Service lokal, jalankan FastAPI di `AI_ENGINEER/` pada port `8000` dan ubah `AI_SERVICE_URL=http://localhost:8000`.

---

## Health Checks & Layanan Lokal

| Layanan | URL Lokal |
|---|---|
| Frontend Web App | `http://localhost:5173` |
| Backend Liveness | `http://localhost:5000/health` |
| Backend Readiness (DB) | `http://localhost:5000/ready` |
| AI Inference Service | `http://localhost:8000/health` |
| Analytics Dashboard | `http://localhost:8501` |

---

## Konfigurasi Environment

### 1. Environment Docker / Backend (`FS_WEB_DEV/.env` & `backend/.env`)

```env
PORT=5000
NODE_ENV=development

# Database (PostgreSQL atau SQLite)
DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5432
DB_NAME=careerlens
DB_USER=postgres
DB_PASSWORD=your_db_password

# AI Service & Frontend CORS
AI_SERVICE_URL=https://shusiee-careerlens-api.hf.space
AI_SERVICE_TIMEOUT=60000
FRONTEND_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173

# Authentication & Session Security
JWT_SECRET=change_me_jwt_secret_min_32_characters
JWT_EXPIRES_SECONDS=86400
COOKIE_SECURE=false        # Set true jika menggunakan HTTPS di production
COOKIE_SAMESITE=lax        # Set none jika frontend & backend berbeda domain (HTTPS)
RATE_LIMIT_AUTH_MAX=20
RATE_LIMIT_AUTH_EMAIL_MAX=5

# Email Delivery (Brevo API atau SMTP)
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender_email
BREVO_SENDER_NAME=CareerLens
EMAIL_REPLY_TO=your_verified_sender_email
```

### 2. Environment Frontend (`FS_WEB_DEV/web-app/frondend/.env`)

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_TITLE=CareerLens - Career Path Recommendation
```

> **Keamanan:** Jangan pernah melakukan commit file `.env` yang berisi kredensial asli ke Git. Gunakan `.env.example` sebagai template.

---

## Ringkasan Endpoint API Utama

| Group | Base Path | Endpoints |
|---|---|---|
| Health | `/` | `GET /health`, `GET /ready` |
| Recommendations | `/api/recommendations` | `POST /`, `POST /pdf`, `POST /email` |
| Auth | `/api/auth` | `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `PUT /profile`, `POST /change-password`, `POST /verify-email/request`, `POST /verify-email/confirm`, `POST /forgot-password`, `POST /reset-password` |
| History | `/api/history` | `GET /`, `GET /summary`, `POST /`, `GET /:id`, `POST /:id/pdf`, `DELETE /:id` |
| Saved Careers | `/api/saved-careers` | `GET /`, `POST /`, `DELETE /:roleId` |
| Progress Tracking | `/api/progress` | `GET /`, `POST /toggle`, `DELETE /:id` |

---
