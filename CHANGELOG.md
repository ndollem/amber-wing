# Changelog

Yang terbaru di atas. Tulis apa yang berubah dan alasannya, bukan daftar berkas.

## Belum dirilis

### Cutscene manga
- Teks CX untuk cutscene baru 3.0 "Surat Mayor Wulan": satu halaman, 10 panel, hanya gambar yang belum ada.
- Penutup 3.2: tangan kanan Sekar di papan ketik memakai bentuk asli CX sampai garis luarnya, dan alis aslinya dikembalikan.
- Penutup 3.2 menjadi satu cutscene utuh (`gerak-tutup.json`, 22 panel, 1 menit 48 detik): halaman cincin disambung halaman direktur yang kini bergerak. Belum disetujui, jadi belum ditandai siap.
- Halaman geladak 3.1 bergerak mengikuti narator (`gerak-geladak.json`, 12 panel, 0:00 sampai 0:54). Belum bersuara di daftar: menunggu halaman kapten.
- Perbaikan gambar lewat kode: pita amber Bayu di lengan kiri, bendera di kacamatanya, kotak alat beroda tiga, senyum tipis Solheim, kotak penerjemah Bayu dan Cole, kerah seragam Bayu, dan uap di mangkuk sup.
- Enam bidikan halaman cincin 3.2 dirapikan lewat kode: bibir kacamata dan pergelangan Bayu, garis rahang dan dinding di belakangnya, jari Sekar, papan ketik di tengah bingkai, mulut Sekar yang mengikuti suara, dan mulut Bayu yang membuka di hanggar.
- Teks CX halaman kapten 3.1 dilepas: kelima jet mengikuti desain terbaru, dan tiap panel menyebut kotak penerjemah serta Bayu tanpa syal.
- Lima bidikan tenda dan api unggun 3.1 dirapikan lagi lewat kode: tangan Cole membawa bayangan aslinya, anggukan Zainab dan berdirinya Bayu dikecilkan supaya puncak kepalanya utuh, ujung jari Bayu tidak terpotong, dan celana Hana bersih.
- Delapan bidikan pembuka 3.2 dirapikan lewat kode: bangkai di kacamata Sekar, tong dan sup, dayung, Cole yang berjalan, tangan dan bayangannya di lambung, denyut damar, dan palang ikan. Latar di balik potongan kini diisi menurut arah gambar dengan bintik aslinya (`isi_bintik` dan `isi_miring` di `manga/gerak/bantu.py`), juga di halaman cincin.
- Halaman "Cincin apa?" 3.2 dibetulkan lewat kode (papan ketik di pangkuan Sekar, kotak penerjemah dan kerah Bayu), lalu digerakkan: `gerak-cincin.json`, paruh pertama penutup, menunggu halaman direktur. Hanggar meregang di belakang Bayu yang diam. Teks CX halaman geladak dan gali mengikuti Meridian berpeluncur ganda dan truk bermoncong bulat.
- Sepuluh bidikan tenda dan api unggun 3.1 dirapikan lewat kode: punggung saat peta digulung, topi dan tali Bayu, tiga kertas, bayangan tangan di peta, anggukan Zainab, uap napas dan jam saku Hana, Bayu yang duduk, kedua tangannya, dan Hana yang membungkuk.
- Halaman fjord 3.2 dibetulkan lewat kode (topi dan kain merah Bayu, kaki Cole, lirikan dan lampu penerjemah Mateo, tali jala), lalu digerakkan menjadi pembuka 3.2 mengikuti rekaman narator. Menunggu penilaian. Alat gerak bersama ada di `manga/gerak/bantu.py`.
- Halaman tenda dan api unggun 3.1 dibetulkan lewat kode (kotak penerjemah, mata Cole, layar di pergelangannya, baret di seberang api), lalu digerakkan mengikuti rekaman narator. `gerak-tenda.json` adalah cutscene utuh yang menunggu penilaian; `gerak-api.json` paruh kedua penutup, menunggu halaman menggali salju.
- Teks CX misi 3.2: tiga halaman, 24 panel. Antrean 3.1 diurutkan ulang: tenda dan api lebih dulu, sedangkan geladak, kapten, dan gali menunggu desain baru Meridian, jet Hana, dan truk.
- Fase 3 dimulai: teks CX untuk dua lembar tokoh baru (Zainab dan Cole; Mateo, Hana, dan Solheim) termasuk kotak penerjemah di telinga, dan teks CX lima halaman 3.1 (48 panel) mengikuti usulan narasinya. Acuan Meridian, jet skuadron, truk, dan peti obat dari sesi desain disimpan di `manga/acuan/fase-3/`.
- Narator Fase 3 (3.1 sampai 3.6, 13 cutscene) dalam bahasa Indonesia dan Inggris. Kalimat mesin yang ngawur di tenda 3.1 direkam terpisah dengan suara datar. Bunyi alat penerjemah menjadi efek tersendiri, dengan titik mulainya dicatat, supaya bisa diatur saat animasi. Ditambah penyambung 3.0 "Surat Mayor Wulan", dan bagian 4 pembuka 3.1 direkam ulang dengan kalimat barunya.
- Narator bahasa Inggris untuk 21 cutscene, Prolog sampai 2.4, dengan suara, emosi, dan jeda yang sama seperti versi Indonesia. Teksnya sama dengan subtitle Inggris, nama dan istilah Indonesia diperiksa pelafalannya, dan waktu tiap baris dicatat supaya gambar bisa mengikuti audionya.
- Suara narator bisa dibuat lewat Gemini API per paragraf, supaya bagian yang kurang cocok diulang sendiri tanpa membuat ulang yang lain. Uji kedua tiga paragraf Prolog memakai model Flash-Lite, gaya pendek yang sama di semua paragraf supaya suaranya tidak berubah, dan dua versi suara. Suara rancangan "Narator Tenang" dipilih karena dalam dan berwibawa. Prolog lengkap: tujuh paragraf, 125 detik. Misi 1.1 sampai 1.5 menyusul dengan suara yang sama: 47 bagian, sekitar 16 menit, menunggu didengar. Cutscene tengah 2.1 (balkon lantai dua belas) juga sudah bersuara: 10 bagian, 73 detik. Versi sebelumnya (222 detik) ditolak karena terlalu lama dan lambat, jadi narasinya dipendekkan dan temponya mendesak. Pembuka dan penutup misi 2.1 sampai 2.4 bersuara: delapan adegan, 12,6 menit, dengan emosi yang diarahkan per bagian, menunggu didengar. Cutscene laguna di tengah 2.3 menyusul: tujuh bagian, berbisik dan menegang lalu pecah di akhir. Biaya tiap rekaman dicatat.
- Cutscene berganti bentuk: halaman manga bergaya pixel dengan satu narator, digerakkan kamera lewat kode. Rencana, prompt gambar per halaman, dan lembar rekaman VO ada di `manga/`. Prolog dan 1.1 siap sebagai percobaan, belum ada gambar maupun pemutarnya.
- `tools/manga.py` membangun prompt dan lembar VO dari satu sumber per adegan, dan menolak kalau dialog naskah berubah.
- Desain Raka dan Bayu dipilih. Bayu memakai topi penerbang kulit dan kacamata bundar, bukan helm, jadi hidung dan mulutnya terlihat. Semua prompt halaman disesuaikan. Umur ibunya 28, mengikuti naskah 6.1.
- Panel manga tidak lagi kotak-kotak: tiap halaman punya tata letak sendiri dengan panel miring, bundar, atau penuh sampai tepi, dan tokoh boleh keluar dari garis. Pandangan Penjaga sengaja tetap rata dan tertutup.
- Enam lembar tokoh pendukung dan Pipit masuk. Prompt manga sekarang hemat: satu gambar sekali buat, diulang hanya untuk kesalahan besar, gambar yang sudah ada tidak dibuat ulang.
- Prolog dan 1.1 dipetakan ulang: satu klip narator satu panel, supaya tidak ada gambar yang tampil berulang. Panelnya dipadatkan menjadi sekitar 9 per gambar, jadi cukup 7 gambar untuk 58 panel, dan sekitar 133 gambar untuk seluruh game.
- Prompt gambar dan teks narator lengkap untuk seluruh Fase 1, dikelompokkan per misi: satu perintah untuk Codex dan satu berkas teks TTS per cutscene, dengan tag jeda dan napas.
- Suara narator dibuat lewat Antigravity dalam potongan pendek per misi, lalu disambung `tools/vo.py` menjadi satu mp3 per cutscene beserta daftar waktunya.
- `manga/daftar-cutscene.json` menghubungkan gambar, suara, waktu, dan subtitle ke nama cutscene di game, dibuat oleh `tools/daftar.py`.
- Lima lembar manga misi 1.1 lengkap. Tas Bayu yang tergambar dua kali di lembar 3 dibersihkan tanpa membuat ulang gambarnya.
- Sarung tangan, pita lengan, dan sepatu Bayu di 1.1 diseragamkan. Empat panel tangan yang salah gambar menunggu satu gambar tambalan (`manga/fase-1/1.1/tambalan-prompt.txt`).
- Waktu ganti panel Prolog dibaca dari suara narator yang sudah disetujui.
- Suara narator seluruh Fase 1 masuk ke daftar cutscene. Halaman tinjauan panel dibuat dengan `tools/tinjauan.py`, supaya pemilik game bisa menilai tiap panel sendiri.
- Arah baru: panel manga selalu bergerak dan punya kedalaman. Rencana gerak Prolog, teks CX berlapis, dan satu contoh teknik ada di `manga/GERAK.md`.
- Mesin panel bergerak (`manga/gerak/`) dan gerak Prolog panel 1 sampai 9 siap, tinggal dipasangi gambar CX. Ukuran ornamen dihitung dari jarak kamera supaya proporsional.
- Prolog panel 1 sampai 9 bergerak dengan gambar CX asli dan suara narator, menunggu penilaian pemilik game.
- Percobaan itu ditolak karena gerak benda dan tokohnya dipaksakan. Prolog diganti menjadi ilustrasi utuh dengan satu gerak kamera per panel, dan ornamen hanya seperlunya.
- Ilustrasi utuh Prolog panel 1 sampai 9 terpasang dengan kamera dan suara, menunggu penilaian pemilik game.
- Prolog lebih dramatis: laut bergelombang, ombak naik di belakang ibu, petir, hujan dua lapis, dan radio yang mengikuti suara. Tokoh dan benda tetap utuh.
- Prolog utuh, 18 panel dan penutup: badai yang kembali, cahaya di dasar laut, lampu kapal yang padam, cincin yang menutup, dan judul.
- Prolog diperbaiki dari 7 catatan pemilik game: peralihan yang berbeda-beda, tangan gemetar, gelembung, kaki melayang, pelukan yang bernapas, cincin yang mengikuti air, dan kapal yang menjauh di penutup dengan desis radio.
- Cutscene tengah misi 2.1, balkon lantai dua belas: teks gambar untuk Codex (9 panel cerita, 9 potongan berurutan dari satu sudut, 9 panel detail) dan urutan kameranya mengikuti suara. Menunggu gambar.
- `daftar-cutscene.json` mengenal cutscene bergerak: `gerak` menunjuk ke gerak.json, `siap` dihitung dari lapisan dan suaranya.
- Tiga usulan logo Amber Wing di `manga/logo/`, pixel art yang digambar dengan kode. Belum dipasang, menunggu pilihan pemilik game.
- Cutscene tengah misi 2.1: tiga gambar pertama ditolak pemilik game karena kaku. Rancangan baru: lima halaman manga dinamis dengan sudut kamera per panel, dan damar mengikuti tampilan di game (`manga/acuan/`). Naskah dan sketsanya disetujui, halaman pertama sedang digambar.
- Halaman pertama 2.1 dipilih pemilik game. Mengikuti narasi pendek sekitar 80 detik, sisanya diringkas dari empat menjadi tiga halaman.
- Pemutar cutscene bisa memutar halaman manga utuh dengan panel miring: kamera terbang antar panel dan tidak pernah keluar dari halamannya. Prolog tidak berubah.
- Misi 1.1 (pembuka dan penutup, 40 panel) dirakit bergerak dengan pemutar itu. Empat panel tangan sudah diganti dengan gambar tambalan. Versi pertama ditolak karena hanya zoom dan geser.
- Misi 1.1 kini hidup di tiap panelnya: tokoh, benda, dan latar dipisah menjadi lapisan yang bergerak sendiri (`manga/gerak/lapis.py`), dengan angin, laut, uap teh, asap, tetes oli, dan foto yang keluar bingkai. Tanpa gambar baru. Menunggu penilaian.
- Misi 1.1 diperbaiki sesuai masukan: tokoh lebih sering maju dari latar, rambut melentur dari pangkalnya, orang tertawa bergerak sendiri-sendiri, angin terlihat lewat daun dan goresan angin, dan tangan berputar dari siku.
- Adegan Gilang (2.1 tengah), halaman pertama: 14 detik gerak berlapis mengikuti narasi pendek. Jet datang dari jauh sampai melintas di atas ibu, dan damar menerjang ke kamera. Alat pemotong lapisannya kini dipakai bersama (`manga/gerak/panel.py`).
- Cutscene 1.1 (pembuka dan penutup) disetujui dan ditandai siap. Daftarnya kini menunjuk ke versi bergerak, bukan lembar diam.
- Adegan Gilang utuh, 73 detik, 25 adegan gerak dari empat halaman gambar (`manga/fase-2/2.1-tengah/gerak.py`). Menunggu penilaian.
- Misi 1.2 bergerak, pembuka dan penutup lengkap, sekitar 3 menit (`manga/fase-1/1.2/gerak.py`). Memakai gambar CX versi terakhir; ban lengan Bayu di panel papan nilai dipindah ke lengan kiri lewat kode. Menunggu penilaian.
- Misi 1.2 dan adegan Gilang diperbaiki: potongan tangan, foto, dan tokoh yang aneh dibuang. Gambarnya kembali utuh dan kamera yang bercerita. Gambar Raka mengikat tali sepatu perlu dibuat ulang (`manga/fase-1/1.2/panel-sepatu-prompt.txt`).
- Hasil ulasan adegan per adegan (putaran 1): bingkai wajah dibetulkan, gerak di tempat ditambahkan (gemetar, tawa, tekanan di saku, uap), tangan Gilang tidak lagi menembus kaca, dan bekas luka Raka dihapus. Menunggu pengecekan ulang.
- Misi 1.2 dan adegan Gilang: gerakan objek dikembalikan di semua panel yang dulu punya dan disetel ulang (poros di sendi, ancang-ancang, urutan dengan narasi), dengan latar di baliknya yang diisi lebih bersih.
- Gerak 1.2 dan adegan Gilang ditala lagi menurut arahan per panel: skala diganti putaran dari sendi, handuk ibu Gilang tersambar jet, asap menyusul jet, dan kepala tokoh ikut menoleh.
- Misi 1.2 (pembuka dan penutup) dan adegan Gilang (2.1 tengah) disetujui pemilik game dan ditandai siap.
- Misi 1.2: gambar baru Raka mengikat tali sepatu dari CX dipasang dengan gerakan (tangan menarik tali, berhenti, kepala terangkat). Sisa cacat dirapikan: dinding hanggar, papan lampu, serah terima foto, kaca helm Raka, dan hidung jet.
- Misi 1.3: teks CX ditulis ulang menjadi dua halaman dinamis dengan rencana gerak per panel (`manga/fase-1/1.3/RENCANA-GERAK.md`). Teks lama 1.4 dan 1.5 ditahan sampai ditulis ulang.
- Misi 1.4 dan 1.5: teks CX ditulis ulang dengan pola yang sama, dua dan lima halaman. Tidak ada bentuk pesawat di dalamnya, jadi tidak menunggu desain pesawat.
- Bentuk dan cat pesawat Fase 1 dan 2 ditetapkan. Panduan di `manga/README.md`, lembar acuan di `manga/acuan/pesawat/`, dan teks CX 1.3 sudah mengikutinya.
- Panduan pesawat diperbarui: semua Alap memakai loreng yang sama dan dibedakan ujung sirip (Bayu amber, Raka merah, Gilang kuning, Togar biru), kaca Pipit bening. Gambar yang sudah jadi belum diubah.
- Perbaikan gambar lewat kode (`manga/gerak/tambal.py`, gambar CX aslinya utuh): ajudan 1.3 tidak lagi mirip Mayor Wulan, jet 1.3 loreng dengan sirip Bayu amber, kepala Raka sejajar di dua panel kembar, jari dan lampu mobil di 1.4, syal Raka di 1.5. Adegan Gilang memakai loreng yang sama.
- Misi 1.3 bergerak: pembuka 48 detik dan penutup 82 detik di `manga/fase-1/1.3/gerak.py`. Belum dinilai pemilik game.
- Misi 1.4 bergerak: pembuka 43 detik dan penutup 62 detik di `manga/fase-1/1.4/gerak.py`. Landasan yang melesat dan langit hitam dibuat dengan kode. Belum dinilai pemilik game.
- Misi 1.3 dan 1.4 dirapikan menurut ulasan putaran 1: visor berputar di helm, map tertutup lalu dibuka di engselnya, tangan sampai ke saku, rahang Mayor Wulan mengikuti suara narator, lampu landasan lurus dan berekor, lantai bengkel tetap bertekstur saat pintu tertutup, dan tepi potongan yang sobek dibersihkan. Alat isian baru di `manga/gerak/rapi.py`.
- Misi 1.3 dan 1.4, putaran 2: lengan Bayu terangkat utuh dari siku bersama lengan bajunya, visor Raka turun rata, tepi dial pertama menyambung, dan beberapa serpih kecil dibersihkan.
- Misi 1.5 bergerak: pembuka 101 detik dan penutup 233 detik (hujan, lalu upacara), di `manga/fase-1/1.5/gerak.py` dan tiga berkas `halaman_*.py`. Papan nilai memakai ulang gambar misi 1.2 dengan lampu merah. Perbaikan gambar lewat kode: barisan kadet di panel bulat dikaburkan, ban lengan Bayu yang salah sisi dihapus, dan syal Raka digambar rapi. Belum dinilai pemilik game.
- Misi 1.5 dirapikan menurut ulasan putaran 1: kancing kerah benar-benar lepas dari lubangnya, tang masuk ke saku, syal terangkat dari air, jabat tangan menggenggam, tepuk tangan bertemu, Bayu punya badan di barisan belakang, tangan hormat berakhir di gambar aslinya, dan papan nilai bersuasana malam.
- Misi 1.5, putaran 2: lengan Bayu utuh saat membalas hormat, tang Gilang tetap di dalam saku, air dan pantulan di bekas syal bersih, Bayu berkerah dan berleher di balik barisan, serta kerah dan kertas pidato dirapikan.
- Cek ulang 72 temuan, Prolog: air merayap naik dan sepatu benar-benar hanyut, dua orang berlari masuk pintu, tangan ibu menarik simpul selendang, dan ombak peralihan menutup layar lebar. Versi yang sudah dinilai pemilik game untuk Prolog, 1.1, dan 1.2 ada di commit `e8ee769`; sampai versi baru dinilai, game mengambil dari sana (`tools/ambil-manga.py --dari e8ee769`).
- Cek ulang, misi 1.1: latar di balik tokoh memakai gambar aslinya (wajah kadet, badan Bayu, pelat pesawat, langit di balik Pipit), asap bergumpal, tetes oli lonjong, Togar ikut tertawa sebelum menunduk, dan bidikan akhir tetap menampilkan mata. Alat baru: `manga/gerak/tutup.py` (menutup lubang latar) dan `manga/gerak/cek_tambal.py` (mewarnai semua tambalan supaya yang terlihat ketahuan).
- Cek ulang, misi 1.2: Gilang berlari dari kiri ke kanan lalu tertawa dari dekat, dinding seng dibangun ulang dari alurnya sendiri, papan yang ditatap Mayor Wulan sama dengan papan nilai dan diselipkan di tengah ucapannya, foto dijepit dari telapak Bayu, tangan Wulan benar-benar pergi, reaksi orang di belakang Bayu, dan tekanan saku yang jelas.
- Cek ulang, misi 1.3: cermin ruang periksa memantulkan Bayu, dokter, dan lampu; mulut Bayu kecil dan bergerak mengikuti ucapannya; lengan baju, tangan dokter, kedip Togar, dan ayunan empat jet dirapikan. Wajah dokter yang berubah-ubah menunggu gambar CX.
- Cek ulang, misi 1.4: tendangan Sekar mengenai sepatu Bayu, pintu benar-benar menutup celah cahaya, mobil dinas pekat dan menapak di jalan, ucapan panjang Sekar diselingi wajah Bayu dan layar monitor, gelap di udara diisi pantulan panel di kacamata Bayu, dan mulut Mayor Wulan menutup di jeda.
- Cek ulang, misi 1.5. Pembuka: tang di mulut saku, kerah utuh, Marsekal bicara dan mundur selangkah, senyum Raka meredup, pengumuman bertulisan, wajah Gilang di tengah ucapan Togar. Hujan: dua jet berbentuk, Raka benar-benar jatuh, Bayu berlari mendekat, pantulan memudar di air, syal mengucur, jabat tangan utuh, riak ember. Upacara: hormat langsung di pose utuh, pidato bertahap (tenang, menahan tangis, pecah), kerah ungu bertepi emas, tepuk tangan bertemu lalu turun, Bayu di barisan tajam, senyum Raka, dan jaket Sekar yang sama.
- Teks CX baru: `manga/fase-1/tambahan/KIRIM-KE-CX.txt`, satu gambar berisi empat panel: dokter yang sama di tiga panel 1.3, dan Gilang serta Togar yang panik di pembuka 1.5.
- Cek ulang, putaran 2 (Prolog sampai 1.5): sisa dan kerusakan baru dibetulkan. Gambar CX tambahan dipasang: dokter yang sama di seluruh 1.3, Bayu bercerita dengan mulut kecil, Gilang dan Togar yang panik, serta enam wajah (Mayor Wulan, Sekar, Raka dan Marsekal, tiga tahap pidato Raka, senyumnya) yang menggantikan mulut buatan kode.
- Cek ulang, putaran 3: waktu panel di `daftar-cutscene.json` sekarang selalu diambil dari berkas gerak, jadi Togar benar-benar tertawa dulu di 1.1. Tepuk tangan upacara berayun penuh dengan tangan utuh, senyum Raka bertahan di ruang ganti, Marsekal terkatup di jedanya, dan sisa noda kecil di 1.1 sampai 1.5 dibersihkan.
- Catatan pemilik game: judul di akhir Prolog dihapus (cincin menutup pelan bersama desis radio, lalu gelap), foto dan kedua tangan Bayu di 1.1 bergerak sebagai satu benda, dan kaki di kolong Pipit dihapus. Sisa cek ulang: kusen jendela dan sudut foto 1.2, rambut dokter dan dada Bayu 1.3, lencana topi Marsekal 1.5.
- Gambar yang keluar garis panel tidak lagi ikut terang di panel sebelahnya (1.1, 1.2, 1.3). Alat baru `manga/gerak/tetangga.py`. Di 1.1 tangan Bayu tetap di dalam bingkai foto, dan noda di telinga Raka, ketiak Gilang, serta perut Pipit hilang. Cutscene 1.3, 1.4, dan 1.5 ditandai siap.
- Tiap panel yang bergerak disandingkan dengan halaman asli CX pada kamera yang sama, dan 11 potongan yang rusak dibetulkan: jaket dan permen karet Gilang serta mulut mesin (1.1), Mayor Wulan, lampu loker, dan bahu Gilang (1.2), tangan Marsekal, leher Gilang, barisan kadet, sepatu Raka, serta lengan hormat Bayu (1.5). Alat potong punya cara baru `bersih`, `skala`, `samakan`, `pasti`, dan `rapat` di `manga/gerak/rapi.py`.
- Noda kecil di 30 panel misi 1.1 sampai 1.5 dibersihkan dengan pembanding yang sama: tepi kaca dan kerah, bayangan di gudang, sudut foto, sirip jet, lengan dokter, alat ukur, hujan, jabat tangan, lengan Bayu, dan kerumunan. Isian hujan sekarang memakai `gerimis` yang tersebar rata.
- Dua temuan sesudahnya: serpihan gelap di antara lampu hijau (1.2) hilang, dan leher Gilang selama kepalanya terangkat (1.5 upacara) memakai kerah asli, warna kulit aslinya, dan bayangan dagu yang ikut kepalanya.
- Persiapan Fase 2: teks CX untuk satu lembar acuan berisi kapal raksasa, Kapten Laras, dan anak dengan toples (`manga/desain/4-laras-kapal-prompt.txt`), dengan bentuk kapal diambil dari game.
- Teks CX halaman manga misi 2.1, pembuka dan penutup: tiga halaman, 24 panel (`manga/fase-2/2.1/KIRIM-KE-CX.txt`).
- Halaman 1 misi 2.1 digabung lewat kode (`manga/fase-2/2.1/perbaiki.py`), teks CX misi 2.2 siap: tiga halaman, 24 panel (`manga/fase-2/2.2/KIRIM-KE-CX.txt`), dan semua lembar acuan pesawat disamakan dengan versi terbaru dari game.
- Pembuka dan penutup misi 2.1 bergerak: 24 panel mengikuti rekaman final (`manga/fase-2/2.1/gerak.py`). Pita lengan Raka di halaman 2 dibetulkan lewat kode. Belum ditandai siap, menunggu penilaian pemilik game.
- Teks CX misi 2.3 (dua halaman, 19 panel) dan 2.4 (tiga halaman, 30 panel). Gambar yang bisa dibuat dari gambar lain lewat kode tidak diminta ke CX.
- Pembuka dan penutup misi 2.2 bergerak: 24 bidikan dari 23 panel mengikuti rekaman final (`manga/fase-2/2.2/gerak.py`). Belum ditandai siap, menunggu penilaian pemilik game.
- Delapan bidikan cutscene Laguna 2.3 dirapikan lewat kode: perut jet dan bantalan yang menggembung, kepala Raka saat mengerem, siluet jet di ceruk, tiang titian, bayangan di balik kain, jari besar, perahu yang tergelincir, dan masuknya dua kapal besar.
- Cutscene tengah misi 2.3 (Laguna) bergerak utuh, 28 panel, 1 menit 59 detik, mengikuti suara narator: pendaratan dengan bantalan yang menggembung, desa, dan armada kapal segitiga. Empat gambar CX dibetulkan lewat kode: dua sirip ekor jet Bayu, helm bening Raka, desa gubuk di kejauhan, dan bayangan di pipi Raka. Disetujui pemilik game pada 27 Desember, siap dipasang.
- Halaman armada laguna 2.3 dibetulkan lewat kode: anak yang melompat di lensa Bayu, pantulan di kepala sosok kaca, dan cahaya di pipi Raka. Telapak sosok di halaman desa memakai gambar tangan aslinya. Lembar acuan kapal segitiga dirender dari model game (`manga/acuan/laguna/kapal.py`), dan teks CX satu gambar tambalan ditulis untuk tiga panel armada terakhir.
- Halaman desa cutscene laguna 2.3 dibetulkan lewat kode (`manga/fase-2/2.3-tengah/perbaiki.py`: jari anak, ibu jari sosok kaca, telapak di lutut, titik gelap) dan mulai bergerak: 10 panel, bagian 2 sampai 4 narasi (`gerak.py`, `gerak-desa.json`). Belum masuk daftar cutscene; halaman mendarat dan armada menyusul.
- Teks CX untuk cutscene tengah misi 2.3, Laguna: tiga halaman, 26 panel (`manga/fase-2/2.3-tengah/`), dengan lembar acuan sosok kaca, letak desa, dan bantalan udara Walet di `manga/acuan/laguna/`.
- Delapan cutscene pembuka dan penutup Fase 2 (2.1 sampai 2.4) diterima pemilik game dan ditandai siap di `manga/daftar-cutscene.json`, jadi bisa dipasang ke game.
- Dua perbaikan terakhir Fase 2: garis tambahan di jari sesudah syal robek (penutup 2.3) dihapus, dan tiang serta atap aula di balik tepi keemasan (pembuka 2.4) diteruskan lurus.
- Misi 2.4 dan penutup 2.3 dibetulkan sesudah pemeriksaan: lengan Mayor Wulan saat mencoret nama, pagar kapal yang tidak lagi ikut bergelombang, jari Bayu yang utuh, tutup pena, tangga kokpit, syal, telapak, dan ambang pintu. Bekas benda kini diisi langit atau kain yang mulus, bukan pixel terdekat.
- Kertas Sekar di penutup misi 2.2 digambar ulang lewat kode sebagai peta situasi kaldera (`manga/fase-2/2.2/denah.py`): tiga pesawat angkut, tiga jet, dan 17 jalur musuh yang semuanya membelok ke Bayu. Jalurnya tergambar berkelompok mengikuti narator.
- Pembuka dan penutup misi 2.4 bergerak: 33 bidikan dari 30 panel mengikuti rekaman final (`manga/fase-2/2.4/gerak.py`). Papan nilai di halaman pinjaman menjadi tepat dua puluh lampu hijau, pita dan lencana Bayu dirapikan. Penutup 2.3 dibetulkan: syal utuh sampai saat disentakkan, telapak Bayu, dan lampu teras yang dicabut. Belum ditandai siap, menunggu penilaian pemilik game.
- Pembuka dan penutup misi 2.3 bergerak: 26 bidikan dari 19 panel mengikuti rekaman final (`manga/fase-2/2.3/gerak.py`). Pita dan tali sepatu di halaman api, balutan Bayu di halaman abu 2.4, dan ujung jari Sekar di penutup 2.2 dibetulkan lewat kode. Belum ditandai siap, menunggu penilaian pemilik game.
- Sembilan perbaikan dari pemeriksaan ulang misi 2.1 dan 2.2: uap di kopi dingin Raka dihapus, bekas di balik kunci inggris, jari, kertas, dan anak itu digambar ulang mengikuti bentuk aslinya, dan sepatu yang berlari menjadi lapisan kaku bersendi.
- Misi 2.1 dibetulkan sesudah pemeriksaan per adegan: 14 temuan di pembuka dan penutup, di antaranya map GUGUR yang robek memakai halaman aslinya, kunci yang benar-benar menyentuh dada Bayu, dan jari Mayor Wulan yang utuh melewati garis panel.
- Halaman ikan misi 2.2 dibetulkan lewat kode (`manga/fase-2/2.2/perbaiki.py`): kacamata terbang Bayu di panel 4 dan 7, toples di panel 4.
- Adegan Gilang: cat jetnya disamakan dengan game (Gilang abu polos bersirip kuning, Togar biru) lewat `manga/gerak/cat.py`. Gerakannya tetap. Ujung sirip yang tertinggal di langit pada panel terakhir kini ikut terbang.
- Tiga usulan logo baru dari ide "menembus cincin", sebagai vektor halus yang digambar kode (`manga/logo/vektor.py`, hasil SVG di `manga/logo/vektor/`). Belum dipilih, belum dipasang.
- Teks gambar misi 1.2 ditulis ulang menjadi tiga halaman manga dinamis dengan kamera dan ekspresi per panel (`tools/halaman_cx.py`). Menunggu lembar Mayor Wulan.

### Tokoh
- Bentuk Raka dan Bayu yang pertama ditolak karena kaku dan kotak. Desain ulangnya dimulai dari gambar konsep 2D (`docs/gambar/konsep/`), modelnya belum diganti.
- Manusia pertama di game: Raka dan Bayu, dibuat dengan cara yang sama dengan jet supaya satu gaya. Rangkanya dipakai bersama oleh semua tokoh, dan semua angkanya ada di `src/people/cast.ts`.
- Enam ekspresi Raka, enam sikap tubuh Bayu (wajahnya tidak pernah dibuat), tujuh pose dasar, dan gerak patah 12 gambar per detik.
- Potret radio dirender dari model yang sama. Gambar lamanya ada di `docs/gambar/ditolak/`. Tokoh belum muncul di permainan.

### Tantangan ngarai dan tingkat kesulitan
- Tiga tingkat untuk seluruh game (Kadet, Pilot, Ace) dalam satu tabel, dipilih di menu dan diingat. Menggantikan tombol "Bantuan" di layar terbang, supaya pemain memilih sekali saja.
- Empat tantangan: Latihan, Longsor, Dikejar, Lawan Waktu, dengan rekor per tantangan dan tingkat. Rekor lama tidak dibawa karena jalurnya berubah.
- Miring punya tombol sendiri, dan tap Roll kembali menjadi barrel roll seperti di sandbox. Sebelumnya satu tombol punya dua arti.
- Celah wajib miring: lempeng batu dengan sela yang mustahil dilewati rata, menggantikan celah lama yang masih bisa dipaksa.
- Batu runtuh, longsor, dan pengejar bersenapan mesin. Semuanya memberi tanda dulu dan selalu menyisakan jalan aman.
- Teks layar pindah ke satu tempat dan tersedia dalam bahasa Indonesia dan Inggris, termasuk mode bebas. Bahasa diganti di panel Suara. Cara main mode bebas tidak berubah: gambar dan angkanya identik dengan build sebelumnya pada 7 situasi uji.

### Mode ngarai (prototipe rasa)
- Mode baru lewat tombol "Coba mode ngarai" di layar judul, atau `?mode=ngarai`: satu putaran 12 km di ngarai tertutup, untuk menilai apakah terbang di celah sempit seru dan adil dengan satu jempol. Aturan dan angka: `docs/GAMEPLAY.md`.
- Dinding bisa disenggol dan ditabrak. Menanjak otomatis diganti bantuan dinding tiga tingkat, karena yang lama mengangkat jet keluar dari ngarai.
- Tombol Rem, dan Roll yang menahan jet miring supaya muat di celah tersempit.
- Gerbang memakai rangka persegi, bukan cincin, karena cincin hanya milik misil Penjaga.
- Pindah mode tanpa memuat ulang halaman, supaya jalan juga dari berkas HTML lokal di HP.
- Ukuran petak dunia, jarak kabut, dan cahaya pantul sekarang bisa berbeda per mode. Sandbox tidak berubah: gambar dan angkanya identik dengan build sebelumnya pada 7 situasi uji.

### Cerita dan dokumen
- Misi 2.3: tambahan dari versi game dicatat di naskah dan gameplay, yaitu lampu sorot, sulur damar, jembatan batu, tiga pengejar waktu pulang, dan bintang meter Terlihat.
- Misi 1.2: ucapan radio baru Mayor Wulan (`1.2-04b`) tentang terbang rendah dan sasaran bergerak.
- Misi 2.2: dua aturan dari versi game dicatat di naskah dan gameplay, yaitu Bayu bisa terbungkus dan uap kawah membuat musuh kehilangan jejak.
- Naskah narator untuk cutscene di tengah misi 2.1, 10 bagian dengan tempo mendesak (`docs/naskah/vo/2.1-tengah.md`): janji Gilang kepada ibunya, cahaya yang melompat antar lantai, reaksi Raka dan Bayu. Dialog baru `2.1-12b`, `2.1-12c`, `2.1-12d`, `2.1-13b`. `2.1-13` dan `2.1-14` pindah dari radio ke cutscene.
- Radio saat terbang memakai teks dua bahasa dengan bunyi pendek, tanpa rekaman suara. Di 4.4 kalimat Turki aslinya ditampilkan supaya petunjuknya tetap adil.
- Baca ulang keenam naskah (`docs/naskah/BACA-ULANG.md`): dua dialog dibetulkan (`1.5-28`, `6.4-04`), beberapa keterangan adegan disambungkan, dan enam penjelasan ditambahkan: `1.4-01`, `1.5-06`, `6.0-07b`, `6.1-14b`, `6.4-01b`, serta nasib orang yang menjawab "tidak" lewat gambar.
- Desain Raka dan Bayu dipilih. Naskah enam fase disesuaikan: helm Bayu menjadi topi penerbang dan kacamata. Lima baris dialog berubah: `1.1-04`, `2.2-17`, `2.3-16`, `3.1-02`, `6.5-14`.
- Cutscene diganti halaman panel manga bergaya pixel dengan satu narator. Jalur tokoh 3D lewat Blender dihentikan.
- Lagu keroncong di prolog kini benar-benar putus sebelum kata terakhir, sesuai `LOKALISASI.md`.
- Tokoh dibuat 3D di Blender dan ditampilkan game sebagai pixel (`docs/JALUR-TOKOH.md`). Jalurnya sudah diuji dengan boneka: rangka, mimik, dan gerak sampai di Three.js. Prompt desain baru untuk Codex: `docs/codex/PROMPT-DESAIN.md`.
- Naskah skenario Fase 6 (`docs/naskah/fase-6.md`): pembuka, lima misi, dan dua akhir cerita. Naskah semua fase kini lengkap.
- Naskah skenario Fase 5 (`docs/naskah/fase-5.md`): empat misi, langit biru, dan kredit palsu.
- Pembuatan karakter dipindahkan ke Codex setelah dua desain ditolak. Paket brief, acuan, palet, dan prompt di `docs/codex/`, pemeriksa pixel di `tools/cek-pixel.py`.
- Perbandingan cara membuat cutscene, dari kode atau Google Flow (`docs/PRODUKSI-CUTSCENE.md`).
- Arah desain tokoh diganti menjadi rasa Studio Ghibli, karena desain pertama ditolak pemilik game. Panduan bentuk baru di `docs/CHARACTERS.md`.
- Naskah skenario Fase 4 (`docs/naskah/fase-4.md`): enam misi, dari mesin damar sampai gugurnya Mateo.
- Naskah skenario Fase 3 (`docs/naskah/fase-3.md`): enam misi, sampai jatuhnya Lumbung. Tiap pilot bersuara dalam bahasanya sendiri dengan subtitle dua bahasa.
- Naskah skenario Fase 2 (`docs/naskah/fase-2.md`): empat misi, sampai gugurnya Raka.
- Aturan narator: tidak dipakai kecuali cutscene terbukti membingungkan. Peralihan prolog ke 1.1 diperjelas lewat foto dan lagu.
- Naskah Prolog dan Fase 1 diubah dari tabel menjadi skenario, dengan suasana, gerak, mimik, dan posisi tokoh di antara dialog. Isi dialognya tidak berubah.
- Dialog Prolog dan Fase 1 ditulis ulang supaya terdengar seperti orang mengobrol. Batas subtitle dilonggarkan, ucapan panjang dipecah ke beberapa subtitle, dan tiap tokoh punya panduan cara bicara.
- Bayu bersuara seperti tokoh lain, laki-laki. Aturan lama yang menyembunyikan suara dan gendernya dihapus karena tidak dibutuhkan cerita.
- Misi 5.1 memakai retakan es terbuka, bukan gua, karena medan game tidak bisa beratap.
- Naskah dua bahasa dan lembar misi Prolog dan Fase 1 (`docs/naskah/fase-1.md`).
- Aturan dua bahasa (`docs/LOKALISASI.md`): suara Indonesia, subtitle Indonesia dan Inggris, petunjuk ejaan lama ditanam di 1.1 supaya pemain asing punya peluang yang sama.
- Cara kerja orkestrator dan sub sesi (`CLAUDE.md`), papan status dan catatan keputusan (`docs/STATUS.md`).
- Desain tokoh (`docs/CHARACTERS.md`): satu rangka tubuh bersama, siluet dan warna khas tiap tokoh, potret radio dirender dari model yang sama supaya konsisten.
- Bahasa kamera dan aturan cutscene (`docs/CUTSCENES.md`), dengan storyboard prolog dan seluruh Fase 1.
- Plan cerita (`docs/STORY.md`): prolog, 6 fase, 30 misi, twist, dan tahap build.

## Sebelum mode cerita
- Sandbox: dunia kepulauan, jet, misil udara dan darat, tiga musuh, roll dan flare, kokpit, radar, suara dan musik.
