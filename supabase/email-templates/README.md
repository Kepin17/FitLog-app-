# Template email Supabase

Tempel tiap file ke **Authentication → Email Templates**; isi kolom *Subject* dengan baris pertama di bawah.

- `confirm-signup.html` → Subject: **Kode verifikasi FitLog**
- `reset-password.html` → Subject: **Kode reset kata sandi FitLog**
- `change-email.html` → Subject: **Kode verifikasi ubah email FitLog**
- `magic-link.html` → Subject: **Kode masuk FitLog** (template *Magic Link*; dipakai OTP saat login)

Semua memakai `{{ .Token }}` (kode OTP 6 digit). Empat template: Confirm signup, Reset Password, Change Email Address, dan Magic Link.
