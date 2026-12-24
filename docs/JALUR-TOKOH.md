# Dari gambar sampai tokoh bergerak

> **DIHENTIKAN 2026-12-23.** Cutscene memakai halaman manga, jadi tokoh tidak dibuat sebagai model 3D. Dokumen ini dan `tools/blender/uji/` disimpan sebagai catatan kalau suatu saat dibutuhkan lagi.

**Keputusan pemilik game, 2026-12-22: tokoh dibuat sebagai model 3D di Blender dan digerakkan di Three.js, berpatokan pada gambar desain dari Codex.** Ini menggantikan usul lapisan 2D.

**Satu tokoh dulu: Raka.** Wajahnya terlihat, jadi dialah ujian yang sebenarnya. Tokoh lain tidak dimulai sebelum Raka disetujui.

## Yang sudah dicek dan yang masih dugaan

| Bagian | Status |
|---|---|
| Blender berjalan lewat skrip Python di sesi Claude (bpy 5.3.1) | **Dicek** |
| Rangka tulang, mimik (shape key), dan animasi diekspor ke GLB | **Dicek**, 157 KB untuk boneka 3.312 segitiga |
| GLB itu dimuat Three.js milik game ini, tulang dan mimiknya bergerak | **Dicek** |
| Tampil dengan ramp 4 nada, dither, dan garis tepi 1 pixel pada 640x360 | **Dicek**, lihat `gambar/uji-blender.png` |
| Wajah yang indah dan mirip gambar desain | **Belum.** Ini risiko terbesar |
| Alat gambar-ke-3D menghasilkan wajah yang layak | **Dugaan**, belum diuji |
| Kinerja beberapa tokoh di HP | **Belum diukur** |

Boneka uji cuma bola. Ia membuktikan pipanya jalan, bukan bahwa tokohnya akan bagus.

## Kenapa T3 gagal, dan bedanya sekarang
T3 membentuk wajah dari rumus di kode, tanpa gambar yang disetujui. Sekarang urutannya dibalik:
1. **Gambar disetujui dulu.** Model dinilai dengan ditumpuk di atas gambar itu dari sudut yang sama.
2. **Kepala tidak dibentuk lewat skrip dari nol.** Mulai dari kepala yang sudah bagus (langkah 2).
3. **Mata, alis, dan mulut bukan pahatan.** Itu gambar datar yang menempel pada wajah dan bisa diganti, cara yang lazim untuk tokoh 3D bergaya kartun. Hidung hanya tonjolan kecil.
4. **Arah cahaya di wajah dihaluskan** (normal dipinjam dari bentuk bulat), supaya bayangannya bersih dan tidak belang.

## Langkah

| # | Langkah | Dikerjakan | Berhenti untuk dinilai? |
|---|---|---|---|
| 1 | Desain Raka dan Bayu, gambar besar dengan model image (prompt desain, sudah diganti) | Codex, dijalankan pemilik game | **Ya**, dua kali |
| 2 | Kepala dan badan dasar Raka dalam 3D | Lihat di bawah | **Ya**: tampak depan, 3/4, samping, ditumpuk dengan gambarnya |
| 3 | Baju, syal, sepatu, rambut dirapikan. Rangka tulang | Sesi Claude (Opus) lewat skrip Blender | |
| 4 | Mimik: netral, sombong, senyum, sedih, marah, terkejut, kedip, mulut bicara | Sesi Claude, bentuknya mengikuti lembar ekspresi | **Ya**: lembar ekspresi pada 640x360 |
| 5 | Gerak: berdiri, berjalan, berlutut, memberi hormat, menoleh. 12 gambar per detik | Sesi Claude | |
| 6 | Pemuat GLB dan tampilan pixel di game | Sesi Claude | |
| 7 | **Uji akhir**: adegan hujan 1.5, sekitar 5 detik, di HP | Sesi Claude | **Ya**. Tokoh lain baru dimulai setelah ini |

### Langkah 2: tiga cara mendapatkan kepala yang bagus

| Cara | Kelebihan | Kekurangan |
|---|---|---|
| **A. VRoid Studio** sebagai dasar, disesuaikan dengan gambar | Wajah gaya animasi Jepang yang sudah jadi, lengkap dengan rangka dan ekspresi. Setahuku gratis | Dioperasikan tangan di komputer, jadi perlu pemilik game. Bisa terasa "anime umum" kalau tidak banyak disesuaikan |
| **B. Alat gambar-ke-3D** (misalnya Tripo, Meshy, Rodin, Hunyuan3D) | Paling dekat dengan gambar kita | Umumnya berbayar atau berkuota. Permukaannya berantakan, mata dan mulut tercetak mati, jadi mimik harus dibuat ulang |
| **C. Seniman 3D** membuat satu kepala | Paling pasti | Berbiaya |

**Saran: coba A dan B untuk Raka, tumpuk keduanya dengan gambar, lalu pilih.** Kalau dua-duanya gagal, C. Harga, kuota, dan izin pemakaian komersial tiap alat **belum dicek**, dan harus dicek sebelum dipakai.

## Batas teknis
- Sekitar 8.000 segitiga dan 1 MB per tokoh. Angka awal, disesuaikan setelah diukur di HP.
- Bahan memakai ramp 4 nada dari `codex/palet.json`. Kulit tanpa dither, baju dengan dither. Garis tepi 1 pixel, sama dengan jet.
- Sumber `.blend` atau skripnya disimpan di `tools/blender/`, hasil `.glb` di `public/tokoh/`.
- `src/people/` dari T3 dihapus setelah langkah 7 disetujui. Catatan posenya boleh dipakai ulang.
- Contoh yang sudah jalan: `tools/blender/uji/`.
