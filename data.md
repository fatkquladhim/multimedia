PROJECT SPECIFICATION: MULTIMEDIA & ORGANIZATION ERP SYSTEM
1. CORE PROJECT OVERVIEW
Sistem Manajemen Multimedia terintegrasi dengan sistem kedisiplinan asrama (Pondok). Sistem ini menggunakan Matrix Organization di mana anggota melapor kepada dua jalur (Divisi & Platform) dan dipantau kinerjanya secara holistik melalui sistem Tiering/Grade (A-E) yang dipengaruhi oleh tugas teknis dan perilaku kedisiplinan.
2. USER ROLES & ACCESS SCOPING
Sistem menggunakan Role-Based Access Control (RBAC) dengan ketentuan khusus:
Admin: Kendali penuh sistem.
Ketua 1: Menangani seluruh Divisi KECUALI Divisi Cyber.
Ketua 2: Menangani Divisi Cyber dan koordinasi keamanan terkait.
Sekretaris: Administrasi, penomoran surat otomatis, dan notulensi.
Bendahara: Cashflow, iuran, penyewaan alat, dan laporan keuangan.
SDM: Rekap tugas, manajemen Grade (A-E), dan penerbitan SP (Surat Peringatan).
Bagian Alat: Inventaris, peminjaman berdasarkan Grade, dan penyewaan eksternal.
Bagian Keamanan: Izin malam, manajemen Password Wifi, dan verifikasi kepulangan.
Kepala Kamar: Monitoring harian (ngaji, hafalan, perilaku) di asrama.
Anggota: Pelaksana teknis di bawah Ketua Divisi (Skill) dan Ketua Platform (Output).

3. DATABASE SCHEMA (SQL STRUCTURE)
1. Modul Core & Keanggotaan
Table: roles
Menyimpan definisi peran statis.
id: int (PK)
role_name: varchar (Admin, Ketua 1, Ketua 2, SDM, dll)
permissions: json (Menyimpan flag seperti can_approve_task, can_manage_tools, dll)
Table: divisions
id: int (PK)
division_name: varchar (Cyber, Video, Design, dll)
is_cyber: boolean (Flag khusus untuk filter akses Ketua 1 vs Ketua 2)
Table: platforms
id: int (PK)
platform_name: varchar (YouTube, Instagram, TikTok)
Table: users
id: int (PK)
name: varchar
email: varchar (Unique)
password: varchar (Hashed)
role_id: int (FK to roles)
division_id: int (FK to divisions)
platform_id: int (FK to platforms, nullable)
kamar_id: int (FK to rooms)
member_grade: enum ('A', 'B', 'C', 'D', 'E') (Default: 'E')
total_technical_points: int (Default: 0)
sp_status: int (0: Normal, 1: SP1, 2: SP2, 3: SP3)
is_active: boolean

2. Modul Multimedia & Pointing
Table: tasks
id: int (PK)
user_id: int (FK to users)
title: varchar
description: text
file_url: varchar
status: enum ('pending', 'approved_division', 'approved_platform', 'rejected')
points_earned: int
created_at: timestamp
Table: point_logs
Record setiap perubahan poin untuk audit trail.
id: int (PK)
user_id: int (FK to users)
amount: int (Bisa positif/negatif)
reason: varchar (e.g., "Task Video Approved", "Penalty Late")
created_at: timestamp

3. Modul Pondok & Kedisiplinan
Table: rooms
id: int (PK)
room_name: varchar
kepala_kamar_id: int (FK to users)
Table: daily_monitoring
id: int (PK)
user_id: int (FK to users)
checker_id: int (FK to users - Kepala Kamar)
ngaji_status: boolean
hafalan_progress: text
behavior_score: int (1-10)
note: text
created_at: date
Table: disiplin_reports
id: int (PK)
user_id: int (FK to users)
reporter_id: int (FK to users)
violation_type: enum ('ringan', 'sedang', 'berat')
description: text
sp_issued: int (0, 1, 2, 3)
created_at: timestamp

4. Modul Logistik & Inventaris
Table: assets
id: int (PK)
asset_name: varchar
min_grade_required: enum ('A', 'B', 'C', 'D', 'E')
stock_total: int
stock_available: int
is_for_rental: boolean (Bisa disewa pihak luar)
Table: asset_loans
id: int (PK)
asset_id: int (FK to assets)
user_id: int (FK to users)
loan_date: timestamp
return_date: timestamp (Nullable)
status: enum ('requested', 'borrowed', 'returned', 'rejected')
security_approval: boolean (Approval dari Bagian Keamanan)

5. Modul Administrasi & Keuangan
Table: financial_logs
id: int (PK)
category: enum ('iuran', 'sewa_alat', 'operasional', 'lainnya')
type: enum ('income', 'expense')
amount: decimal (15,2)
description: text
evidence_url: varchar (Bukti transfer/nota)
bendahara_id: int (FK to users)
created_at: timestamp
Table: documents (Sekretaris)
id: int (PK)
doc_number: varchar (Unique - Auto generated)
title: varchar
type: enum ('surat_masuk', 'surat_keluar', 'notulensi')
file_url: varchar
created_at: timestamp

Table: night_permits
Tabel ini mencatat setiap pengajuan izin keluar malam atau lembur di area multimedia.
Column Name
Data Type
Constraint
Description
id
int
Primary Key
ID Unik pengajuan.
user_id
int
Foreign Key
Merujuk ke users.id (siapa yang mengajukan).
reason
text
Not Null
Alasan izin (misal: "Liputan malam" atau "Izin keluarga").
destination
varchar
Not Null
Lokasi tujuan.
start_time
timestamp
Not Null
Waktu mulai izin/keluar.
end_time
timestamp
Not Null
Estimasi waktu kembali.
actual_return
timestamp
Nullable
Waktu kembali asli (diinput oleh Keamanan saat santri tiba).
permit_type
enum
Not Null
('tugas', 'pribadi', 'darurat').
status
enum
Default: 'pending'
('pending', 'approved', 'rejected', 'expired').
security_id
int
Foreign Key
Merujuk ke users.id (Bagian Keamanan yang memvalidasi).
rejection_note
text
Nullable
Alasan jika izin ditolak.
is_auto_approved
boolean
Default: false
Flag jika sistem menyetujui otomatis karena Grade A.


6. Logika Query Penting (Logic Reference)
Filter Ketua 1: SELECT * FROM tasks JOIN users ON tasks.user_id = users.id WHERE users.division_id != [ID_CYBER]
Filter Ketua 2: SELECT * FROM tasks JOIN users ON tasks.user_id = users.id WHERE users.division_id = [ID_CYBER]
Auto-Update Grade (Trigger/Background Job): IF total_technical_points > 1000 AND sp_status = 0 THEN SET member_grade = 'A'
Akses Alat: IF user.member_grade <= asset.min_grade_required THEN SHOW "Lock Icon" ELSE SHOW "Borrow Button"
Validasi Grade (Auto-Approval):
Jika user.member_grade == 'A', maka saat form disubmit, status otomatis menjadi approved dan is_auto_approved menjadi true.
Jika user.member_grade di bawah 'A', status tetap pending sampai dikonfirmasi secara manual oleh Bagian Keamanan.
Blokir Izin (Disiplin):
Sistem harus mengecek users.sp_status. Jika user sedang dalam masa SP2 atau SP3, tombol pengajuan izin malam di dashboard mereka harus di-disable (dinonaktifkan).
Sinkronisasi Kedatangan:
Saat Anggota kembali ke pondok, Bagian Keamanan melakukan klik pada kolom actual_return.
Jika actual_return > end_time, sistem akan menandai sebagai "Terlambat" dan mengirimkan notifikasi ke dashboard SDM dan Kepala Kamar.
Infrastruktur (Password Wifi):
Hanya Anggota dengan status izin approved (atau yang sedang bertugas) yang bisa melihat kolom Password Wifi di dashboard mereka (jika fitur keamanan wifi diaktifkan).

Ringkasan Relasi untuk AI Agent:
users (1) ---- (N) night_permits (Seorang user bisa punya banyak riwayat izin).
night_permits (N) ---- (1) users (as security_id) (Seorang staf keamanan bisa memvalidasi banyak izin).




4. CORE BUSINESS LOGIC (FOR AI IMPLEMENTATION)
A. Automated Tiering System
Kenaikan Grade: Berdasarkan akumulasi points_earned dari tabel tasks.
Example: >1000 Poin = Grade A (Jika sp_status = 0).
Penurunan Grade: Jika SDM menerbitkan SP (berdasarkan laporan Kepala Kamar), Grade turun 1 level secara otomatis meskipun poin mencukupi.
B. Permission Logic (Scoping)
Ketua 1 Filter: SELECT * FROM tasks WHERE division_id != [CYBER_ID].
Ketua 2 Filter: SELECT * FROM tasks WHERE division_id = [CYBER_ID].
C. Asset & Permit Rule
Booking Alat: Cek user.member_grade >= asset.min_grade_required. Jika tidak memenuhi, tombol booking di-disable.
Izin Malam: Grade A mendapatkan is_auto_approved = true. User dengan sp_status >= 2 dilarang mengajukan izin.

5. SYSTEM CAPABILITIES REQUIRED
Dashboarding: Visualisasi progres poin (Technical vs Behavior).
Reporting: Export PDF/Excel untuk Rekap SDM & Laporan Keuangan Bendahara.
Real-time Notification: Notifikasi kenaikan Grade dan penerbitan SP.
File Management: Preview multimedia (Video/Gambar) di dalam dashboard.

