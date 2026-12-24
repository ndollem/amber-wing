# Desain karakter untuk halaman manga: ringkasan

Pengganti `PROMPT-DESAIN.md` (jalur Blender, dihentikan).

**Isi pokok**
- Hanya image generation. Dilarang menggambar lewat kode.
- Gaya pixel art besar, dengan cahaya senja amber, serasi dengan tangkapan layar game di `acuan/`.
- **Tahap 1**, cari tokoh: `raka-1` sampai `raka-4`, `bayu-a-1` dan `-2` (helm tertutup), `bayu-b-1` dan `-2` (topi kulit dan kacamata). Lalu berhenti untuk dipilih.
- **Tahap 2**, setelah dipilih: badan, ekspresi, dan pose tiap tokoh, ditambah `uji-panel-hujan`.

**Ada dua versi prompt untuk pekerjaan yang sama. Pakai salah satu saja.**

| Versi | Branch Codex | Folder |
|---|---|---|
| Sesi manga: `manga/desain/1-raka-bayu-prompt.txt` di branch `claude/dazzling-ritchie-0w5tpo` | `codex/manga` | `manga/desain/calon/` |
| Ringkasan yang dikirim sesi lain | `codex/manga-karakter` | `docs/gambar/manga/karakter/tahap-1/` dan `tahap-2/` |

Saran: **versi sesi manga**, karena semua prompt halamannya sudah merujuk ke folder itu.

**Tahap 1 mungkin tidak perlu diulang.** Kedelapan gambar yang diminta sudah dibuat Codex pada 2026-12-22 di branch `codex/desain`, folder `docs/gambar/desain/a/`, dan sudah bergaya pixel senja. Kalau pemilik game memilih dari situ, langsung ke lembar acuan (langkah B di prompt sesi manga).
