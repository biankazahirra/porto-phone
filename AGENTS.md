# Deploy workflow

Saat user menulis `deploy` atau meminta deploy perubahan, jalankan alur ini tanpa bertanya lagi:

1. Jalankan `npm test`, `npm run lint`, dan `npm run build`. Hentikan jika ada yang gagal.
2. Jalankan `git status --short`. Jika tidak ada perubahan, laporkan bahwa tidak ada yang di-deploy lalu berhenti.
3. Tinjau `git diff` dan file baru. Jangan pernah commit secret, token, atau file `.env*`.
4. Stage semua perubahan dan commit dengan pesan Conventional Commits yang mengikuti gaya repo ini (`feat:`, `fix:`, `chore:`, dan sejenisnya).
5. Push ke `origin` pada branch saat ini.
6. Vercel deploy otomatis melalui integrasi GitHub. Verifikasi status commit dengan konteks `Vercel` lewat GitHub API, lalu laporkan SHA commit, hasil verifikasi, dan URL dashboard.
7. Jika status deploy bukan `success`, laporkan kondisi tersebut beserta link dashboard. Jangan mengklaim deploy berhasil.
