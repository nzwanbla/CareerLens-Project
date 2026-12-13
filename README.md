# CareerLens

CareerLens adalah platform berbasis Artificial Intelligence yang dirancang untuk membantu mahasiswa, fresh graduate, dan pencari kerja dalam menemukan jalur karier yang sesuai dengan minat, keterampilan, dan bakat yang dimiliki.

CareerLens berfokus pada empat bidang utama:

- Teknologi Informasi & Software Development
- Data Science & Artificial Intelligence
- Desain Kreatif & UI/UX
- Digital Marketing & Analytics

Melalui kombinasi Machine Learning, Skill Analysis, dan Tes Bakat RIASEC, sistem memberikan rekomendasi karier yang personal, disertai roadmap pembelajaran serta rekomendasi proyek yang relevan.

---

# Live Demo

| Service | URL |
|----------|----------|
| Frontend | https://careerlens-livid.vercel.app |
| Backend API | https://careerlens-fork-production.up.railway.app |
| AI Service | https://shusiee-careerlens-api.hf.space |

---

## Features

- Career Interest Analysis — Analisis minat karir berdasarkan bidang yang dipilih pengguna
- Skill Analysis — Analisis skill pengguna menggunakan model AI
- RIASEC Personality Test — Tes bakat berbasis teori Holland (RIASEC)
- Career Recommendation — Rekomendasi karir berdasarkan hasil analisis
- Role Match Analysis — Persentase kecocokan dengan berbagai profesi
- Skill Gap Analysis — Identifikasi skill yang perlu ditingkatkan
- Learning Roadmap — Jalur pembelajaran yang dipersonalisasi
- Project Recommendation — Rekomendasi proyek sesuai jalur karir
- PDF Report Generation — Generate laporan hasil analisis dalam format PDF
- Email Report Delivery — Pengiriman laporan PDF melalui email menggunakan Brevo
- Optional User Accounts (Guest & Registered Mode) — Mode Guest tetap dapat mengakses seluruh analisis tanpa registrasi; Registered User mendapatkan penyimpanan riwayat otomatis
- Analysis History & Detail — Melihat riwayat analisis sebelumnya, membuka kembali detail hasil analisis, mengunduh ulang PDF, dan menghapus riwayat
- Saved Careers & Progress Tracking — Menyimpan karier favorit dan melacak progres penyelesaian skill serta tahapan roadmap belajar

---
# 🛠️ System Architecture

# Architecture

CareerLens dibangun menggunakan arsitektur berbasis layanan (service-oriented architecture) yang terdiri dari frontend, backend, PostgreSQL database, AI inference service, dan email delivery service. Arsitektur ini memungkinkan sistem memberikan rekomendasi karier yang personal berdasarkan analisis minat, keterampilan, dan hasil tes bakat pengguna.
<p align="center">
  <img src="https://github.com/user-attachments/assets/18dd7fdb-748b-4dcb-bc94-cf735c9cdf30" alt="System Architecture" width="700">
</p>

# Tech Stack

| Layer | Technology |
|---------|-----------|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Sequelize |
| AI Service | Python |
| Machine Learning | TensorFlow, Keras |
| Data Processing | Pandas, NumPy, Scikit-Learn |
| Email Service | Brevo |
| Containerization | Docker, Docker Compose |
| Deployment | Vercel, Railway, Hugging Face Spaces |
| Version Control | Git, GitHub |

---

# 📂 Project Structure

```text
CareerLens/
├── AI_ENGINEER/                    # AI Service & Machine Learning Models
│   ├── api/                        # FastAPI application
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── routes.py
│   │   └── schemas.py
│   ├── src/                        # Model training & inference
│   │   ├── model.py
│   │   ├── train.py
│   │   ├── inference.py
│   │   ├── data_loader.py
│   │   ├── preprocessing.py
│   │   ├── callbacks.py
│   │   ├── layers.py
│   │   ├── losses.py
│   │   └── utils.py
│   ├── saved_model/                # Pre-trained Keras models
│   │   ├── riasec_model_best.keras
│   │   ├── riasec_model_final.keras
│   │   ├── skill_model_best.keras
│   │   └── skill_model_final.keras
│   ├── notebooks/
│   │   └── CareerLens.ipynb
│   ├── logs/                       # TensorFlow event logs
│   ├── Dockerfile
│   ├── requirements.txt
│   └── README_AI.md
│
├── DATA_SCIENTIST/                 # Data Processing & Dashboard
│   ├── dashboard/                  # Streamlit analytics dashboard
│   │   ├── app.py
│   │   ├── data_loader.py
│   │   ├── requirements.txt
│   │   ├── modules/
│   │   └── dataset/
│   ├── dataset/                    # Processed datasets
│   │   ├── master_roles.csv
│   │   ├── master_feature_final.csv
│   │   ├── learning_resources.csv
│   │   ├── roles.csv
│   │   ├── fields.csv
│   │   ├── dummy_projects.csv
│   │   └── ...
│   ├── ab-testing/                # A/B Testing experiments
│   │   └── dataset_learning_resources/
│   │   └── outpue_ab/
│   │   └── README.md
│   │   └── ab_testing_script.py
│   │   └── ab_testing_visualization.py                 
│   ├── notebook/
│   │   └── EDA_CareerLens.ipynb
│   ├── report/
│   │   └── Laporan Teknis.pdf
│   ├── README_DS.md
│   └── data_dictionary.md
│
├── FS_WEB_DEV/                     # Frontend & Backend Web Application
│   ├── web-app/
│   │   ├── backend/                # Node.js/Express API
│   │   │   ├── controllers/
│   │   │   ├── models/
│   │   │   ├── repositories/
│   │   │   ├── routes/
│   │   │   ├── services/
│   │   │   ├── config/
│   │   │   ├── database/
│   │   │   ├── scripts/
│   │   │   ├── app.js
│   │   │   ├── server.js
│   │   │   ├── package.json
│   │   │   ├── Dockerfile
│   │   │   ├── .env.example
│   │   │   └── README.md
│   │   │
│   │   └── frondend/               # React/Vite Frontend (note: folder name has typo)
│   │       ├── src/
│   │       ├── assets/
│   │       ├── index.html
│   │       ├── package.json
│   │       ├── vite.config.js
│   │       ├── vercel.json
│   │       └── .gitignore
│   │
│   ├── docker-compose.yml          # Docker Compose configuration
│   ├── Dockerfile                  # AI Service Dockerfile
│   └── README.md
│
├── README.md                       # Main documentation (this file)
└── [Other project files]
```

---

# 🚀 Getting Started

## Prerequisites

Pastikan perangkat telah terinstal:

- Node.js >= 18
- npm atau yarn
- Python >= 3.11
- Docker
- Docker Compose
- Git

Layanan eksternal yang digunakan:

- PostgreSQL
- Brevo
- Hugging Face Spaces

---

## 1. Clone Repository


---

## Local Reactivation (Recommended: Docker Compose)

The legacy deployment links may have been suspended. Use this local stack first to verify functionality. From the repository root (`CareerLens/`):

```bash
cd FS_WEB_DEV
cp .env.example .env   # Windows: copy .env.example .env
docker compose up --build -d
```

Wait for the database and AI service health checks. Initialize an empty database once:

```bash
docker compose exec backend npm run seed
```

**Warning:** seed is intended for an empty/new database. It does not drop tables by default. `SEED_FORCE_SYNC=true` is destructive and should only be used for a disposable database.

## Frontend Setup

In another terminal from the repository root:

```bash
cd FS_WEB_DEV/web-app/frondend
npm ci
copy .env.example .env   # Windows CMD; use cp on Git Bash
npm run dev
```

The local web app is at `http://localhost:5173`. The `.env.example` points to the local API (`http://localhost:5000/api`).

## Local Health Checks

- Backend: `http://localhost:5000/health`
- Backend readiness including PostgreSQL: `http://localhost:5000/ready`
- AI API: `http://localhost:8000/health`
- Analytics dashboard: `http://localhost:8501` (health: `http://localhost:8501/_stcore/health`)

To stop the stack, run `docker compose down` from `FS_WEB_DEV`. `docker compose down -v` removes the database volume and should only be used if you intend to erase local database data.

## Manual Backend Setup (without Docker)

Backend folder: `FS_WEB_DEV/web-app/backend`. Install with `npm ci`, copy `.env.example` to `.env`, set PostgreSQL credentials and `AI_SERVICE_URL`, then run `npm run dev`. The dataset required by the seeder is included under `backend/dataset`.

Dashboard analytics: install `DATA_SCIENTIST/dashboard/requirements.txt`, then run `streamlit run DATA_SCIENTIST/dashboard/app.py` from repository root.

---

# Database Setup (PostgreSQL)

CareerLens uses PostgreSQL. The Docker Compose development stack uses a local development password from `.env.example`; **do not use those credentials on a public deployment**. For hosted deployment, use a managed PostgreSQL database and store credentials as host environment variables/secrets.

# Email Setup

CareerLens menggunakan Brevo untuk mengirim laporan hasil analisis karier dalam format PDF kepada pengguna.

### Email Configuration

| Service | Purpose | Environment Variable |
|----------|----------|----------------------|
| Brevo API | Mengirim email laporan hasil analisis | BREVO_API_KEY |
| Sender Email | Email pengirim laporan | BREVO_SENDER_EMAIL |

Tambahkan konfigurasi berikut pada file `.env` backend:

```env
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_email

# Alternative SMTP configuration (if using SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email
SMTP_PASSWORD=your_app_password
EMAIL_FROM=your_email
```

### Setup Steps

1. Buat akun pada Brevo
2. Verifikasi email atau domain pengirim
3. Generate API Key
4. Tambahkan API Key ke file `.env`
5. Pastikan alamat email pengirim sudah terverifikasi

---

# AI Models

Model yang digunakan dalam CareerLens dapat diakses melalui:

- [CareerLens Models](https://drive.google.com/drive/folders/1m9pCoNPWp6gRV1Qn5iMAYHUvtyoS8ju2?usp=sharing)

---

# Docker Setup

CareerLens menyediakan konfigurasi Docker untuk menjalankan seluruh layanan secara lokal.

### Services

| Service | Port | Description |
|----------|---------|-------------|
| PostgreSQL | 5432 | Database utama aplikasi |
| Backend API | 5000 | Express.js REST API |
| AI Service | 8000 | FastAPI inference service |
| Analytics Dashboard | 8501 | Streamlit analytics |

### Run All Services

```bash
docker compose up --build -d
```

### Run in Background

```bash
docker compose up -d
```

### Stop Services

```bash
docker compose down
```

---


## Reaktivasi Sistem & Checklist Kualitas (2026)

> Deployment lama mungkin sudah tidak aktif atau mengalami cold-start. URL pada bagian Live Demo adalah referensi historis; lakukan health check sebelum menganggapnya tersedia.

### Struktur dataset yang dibutuhkan

- Backend seeder: `FS_WEB_DEV/web-app/backend/dataset/` (roles, master_roles, learning resources, projects, mapping).
- AI service: `AI_ENGINEER/dataset/` (master feature, learning resources, projects, mapping).
Dataset tersebut disalin dari `DATA_SCIENTIST/dataset` agar proses lokal/container tidak bergantung pada working directory.

### Jalankan lokal dengan Docker

1. Install Docker Desktop dan jalankan.
2. Dari folder `FS_WEB_DEV`, jalankan `docker compose up --build -d`.
3. Tunggu database dan AI service sehat; backend menunggu DB dan AI.
4. Seeder hanya untuk database baru/kosong: masuk backend container dan jalankan `npm run seed`. Seeder tidak melakukan drop tabel secara default.
5. Frontend: dari `FS_WEB_DEV/web-app/frondend`, `npm install`, salin `.env.example` menjadi `.env`, lalu `npm run dev`.
6. Buka `http://localhost:5173`.

### Health checks

- Backend liveness: `http://localhost:5000/health`
- Backend readiness (termasuk koneksi database): `http://localhost:5000/ready`
- AI service: `http://localhost:8000/health`
- Dashboard analytics: jalankan `streamlit run DATA_SCIENTIST/dashboard/app.py` setelah instalasi requirements dashboard.

### Kriteria verifikasi sesuai Project Charter & Rencana Manajemen Kualitas

- [ ] 3 metode input utama (minat, skill, RIASEC) dapat diselesaikan.
- [ ] Skill gap, learning roadmap, dummy project, rekomendasi role dan PDF report berfungsi.
- [ ] Model AI: evaluasi ulang accuracy, precision, recall, F1 pada test set; target accuracy >85% (target dokumen, bukan klaim hasil uji baru).
- [ ] Inference: uji 50 request, laporkan rata-rata dan P95; target <2 detik.
- [ ] Email PDF: 10 uji end-to-end; target berhasil 10/10 dan <10 detik (butuh kredensial email terkonfigurasi).
- [ ] Security: tidak ada secret di repository; checklist OWASP dasar; CORS hanya origin yang diizinkan.
- [ ] UAT: minimal 20 responden, SUS >=68, alur utama <=6 menit.
- [ ] Availability: health-check seluruh komponen selama masa uji; target >=95%.
- [ ] Dokumentasi README, API contract, data dictionary dan perubahan diperiksa; perubahan melalui PR/code review.

### Deployment notes

- Vercel frontend: set `VITE_API_URL` ke backend API public URL dengan suffix `/api`.
- Backend host: set environment variables dari `backend/.env.example`; `CORS_ORIGIN` berisi daftar origin frontend, dipisahkan koma.
- AI host/container: deploy dari repository root dengan `AI_ENGINEER/Dockerfile`; dataset dan model dibundel.
- PostgreSQL: gunakan managed DB atau Docker lokal; jangan gunakan kredensial default pada deployment publik.
- Secrets (DB password, SMTP/Brevo keys) hanya di host environment/secret manager, bukan Git.

---

## Authentication & Personal Career Tracking (2026)

CareerLens mendukung 2 mode penggunaan:
- **Guest Mode:** Seluruh fitur analisis karier (Minat, Skill, Tes Bakat RIASEC) tetap dapat diakses tanpa login, namun hasil analisis tidak disimpan ke database akun.
- **Registered User:** Mendukung registrasi, login/logout (HttpOnly JWT cookie), verifikasi email, reset password, ubah profil/password, riwayat analisis, simpan karier favorit, dan progress tracking.

### Database Migration

Selain `npm run seed` untuk database baru, jalankan migrasi tabel akun & tracking bila database sudah ada sebelumnya:

```bash
cd FS_WEB_DEV
docker compose exec backend npm run migrate
```

Migrasi ini membuat tabel/kolom yang diperlukan (`users`, `auth_tokens`, `saved_careers`, `user_progress_items`, serta relasi `user_id` pada `user_analyses`) secara aman menggunakan `IF NOT EXISTS`.

### Environment Variables Tambahan (`FS_WEB_DEV/.env`)

```env
FRONTEND_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173

# Authentication & Session Security
JWT_SECRET=change_me_jwt_secret_min_32_characters
JWT_EXPIRES_SECONDS=86400
COOKIE_SECURE=false        # set true jika menggunakan HTTPS di production
COOKIE_SAMESITE=lax        # set none jika frontend & backend berbeda domain (HTTPS)
RATE_LIMIT_AUTH_MAX=20
RATE_LIMIT_AUTH_EMAIL_MAX=5
```

### Ringkasan Endpoint Baru

| Group | Endpoints |
|---|---|
| Auth (`/api/auth`) | `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `PUT /profile`, `POST /change-password`, `POST /verify-email/request`, `POST /verify-email/confirm`, `POST /forgot-password`, `POST /reset-password` |
| History (`/api/history`) | `GET /`, `GET /summary`, `POST /`, `GET /:id`, `POST /:id/pdf`, `DELETE /:id` |
| Saved Careers (`/api/saved-careers`) | `GET /`, `POST /`, `DELETE /:roleId` |
| Progress (`/api/progress`) | `GET /`, `POST /toggle`, `DELETE /:id` |
