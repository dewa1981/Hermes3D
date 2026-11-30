# ANO99 Virtual Office

**Kantor Virtual Tim AI Ano99 Group** — demo lokal berbasis Hermes3D. Checkout: `/opt/data/office/hermes3d`, branch `ano99-branding`. Sumber: `https://github.com/dewa1981/Hermes3D`, basis `beb76292747b816ef317aa6f9a3992e0014f81d9`.

## Perubahan

- `/` membuka `/office`. Ringkasan kantor memakai kanvas Phaser asli, bukan gambar latar. Direktori mengikuti roster runtime; pilih agen untuk membuka obrolan. Tugas, rapat, log, dan pengaturan memakai panel Studio. **Jelajahi kantor** membuka penjelajah asli; renderer 2D/3D dapat dipilih di Pengaturan.
- Identitas ANO99, UI utama Indonesia, latar `#0b0b0d`, aksen `#f7d774`, font lokal sistem. Tidak ada layanan AI, font daring, atau kunci baru yang diperlukan untuk ringkasan demo.
- Satu seed bersama untuk gateway demo dan fallback luring: Chokdi (Lead Orchestrator), Mila (Konten), Lila (Desain), Dewi (SEO), Ucok (Operasional), Patty (Admin), Suhu (Riset). Setelah tersambung, Studio memuat ulang roster gateway. Profil backend non-demo tidak diisi seed ANO99.
- Denah dan legenda: Ruang Utama, Ruang Rapat, Studio Desain, Meja SEO, Lab Riset, Ruang Santai. Enam plakat di peta dan dinding 3D: SLOT161, VIP579, FASTBET99, STARBET99, HOKIBET99, NEXIABET.
- Menambahkan lockfile pnpm dan mendeklarasikan dua dependensi yang sudah dipakai upstream (`postprocessing`, `zustand`). Tanpa deklarasi langsung, resolusi modul pnpm awal gagal. Kontrak WebSocket dan pembatasan jaringan gateway tetap digunakan.

## Menjalankan

Diuji pada Node 22.23.2 dan pnpm 9.15.4. Tidak perlu Docker, `.env`, Hermes API, atau akun eksternal. Jalankan dari root repo pada kedua terminal.

```sh
cd /opt/data/office/hermes3d
pnpm install --frozen-lockfile
NEXT_TELEMETRY_DISABLED=1 pnpm build
pnpm typecheck
```

Terminal 1 — gateway simulasi, hanya loopback:

```sh
DEMO_ADAPTER_PORT=19210 pnpm demo-gateway
```

Terminal 2 — Studio produksi, hanya loopback, dengan penyimpanan terisolasi dari konfigurasi Hermes pribadi. `node server/index.js` adalah perintah di balik `pnpm start`.

```sh
env -i PATH="$PATH" HOME="$PWD/.hermes" HERMES_STATE_DIR="$PWD/.hermes" \
  NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 DEBUG=0 HOST=127.0.0.1 PORT=3210 \
  UPSTREAM_ALLOWLIST=localhost,127.0.0.1 DEMO_ADAPTER_PORT=19210 \
  HERMES3D_GATEWAY_ADAPTER_TYPE=demo HERMES3D_GATEWAY_URL=ws://127.0.0.1:19210 \
  node server/index.js
```

Buka **http://127.0.0.1:3210/office** dari devbox. Label **Demo terhubung** berarti WebSocket tersambung. Untuk pengembangan gunakan perintah Studio yang sama dengan `NODE_ENV=development` dan `node server/index.js --dev` (entry point `pnpm dev`). Jangan jalankan dua Studio pada port yang sama. Untuk mencoba fallback, hentikan hanya gateway demo, biarkan Studio aktif, lalu muat ulang `/office`; roster dan denah tetap dapat dibuka. Nyalakan lagi gateway lalu gunakan **Pengaturan → Sambungkan**. Hentikan masing-masing proses foreground dengan Ctrl+C.

## Verifikasi dan screenshot

- `pnpm build` dan `pnpm typecheck` lulus. Pengujian terarah mencakup 98 tes di 14 berkas (seed, proxy, piksel, pengaturan Studio, chat, serta papan tugas); ini bukan klaim bahwa seluruh suite upstream dijalankan.
- Playwright memeriksa respons `agents.list` aktual melalui `/api/gateway/ws`, kanvas, judul, tagline, tujuh nama dan peran, posisi dalam viewport, tidak tertutup elemen lain, serta dimensi PNG. Screenshot diambil dari build produksi dalam dua konteks browser bersih, tanpa menyuntikkan data agen ke halaman.

```sh
CHROME_BIN=/usr/bin/google-chrome node scripts/capture-office.mjs
# Tanpa Chrome sistem: pnpm exec playwright install chromium
# lalu: node scripts/capture-office.mjs
```

| Tampilan | Berkas |
| --- | --- |
| Desktop, 1440×900 | `/opt/data/office/hermes3d/out/office-desktop.png` |
| Mobile, 390×844 | `/opt/data/office/hermes3d/out/office-mobile.png` |

## Tiga batasan

1. Gateway demo memakai simulasi dalam memori. Balasan bukan pekerjaan AI nyata dan riwayat gateway hilang setelah restart. Saat gateway luring, kantor masih tampil tetapi chat tidak menerima balasan.
2. Alamat di atas hanya dapat diakses dari devbox. Tidak ada publikasi internet, konfigurasi Cloudflare/R2, atau layanan auto-start setelah reboot.
3. Lokalisasi mencakup alur utama kantor. Sebagian panel lanjutan, editor, dan diagnostik upstream masih berbahasa Inggris. Screenshot menunjukkan tampilan ringkasan 2D, bukan uji performa 3D pada HP fisik.
