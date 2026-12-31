# REDLOAD — Netlify

## Deploy
1. Ekstrak ZIP ini.
2. Upload folder `redload-netlify` ke repository GitHub.
3. Di Netlify pilih **Add new site → Import an existing project**.
4. Pilih repository. Build command kosong, Publish directory `.`.
5. Deploy.

## Status fitur
- UI responsive dark-red, animasi, deteksi domain, validasi URL, paste clipboard, pilihan kualitas UI, riwayat lokal: aktif.
- Pemrosesan/unduhan video platform: belum aktif sampai API penyedia yang sah dihubungkan.
- Integrasi backend berada di `netlify/functions/resolve.js`.
- Simpan API key di Netlify Environment Variables, jangan pernah menaruh secret di `script.js`.

Gunakan hanya untuk konten yang kamu miliki atau yang pengunduhannya diizinkan. Jangan melewati akun privat, paywall, atau pembatasan akses platform.
