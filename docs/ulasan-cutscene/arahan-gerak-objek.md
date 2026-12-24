# Arahan gerak objek per panel, dari versi f96691b

Dasar: masukan pemilik game 24 Des 19.44. Ia mau gerak objek versi sebelumnya, ditala sampai masuk akal. Bukan diganti gerak kamera.
Yang ditarik dari `putaran-1.md`: bagian "Supaya tidak terlalu diam" yang melarang potongan. Yang tetap berlaku: B1, B3, B4 (wajah terpotong), B5, B12 (bekas luka), C1, C2 (tangan menembus kaca), C7, dan catatan prompt CX.
Acuan rasa: cutscene 1.1, yang sudah disetujui. Di sana potongannya sama banyak, tetapi perjalanannya pendek dan berputar dari sendi.
Detik = detik di halaman tonton. Angka adalah titik awal untuk ditala, bukan harga mati.

## Penyebab yang berulang
| Kode | Penyebab | Cara membereskan |
|---|---|---|
| S1 | **Lubang di belakang objek ditambal petak acak** (`isi_latar`). Di dinding seng, gedung, dan jalan, garisnya jadi patah dan bertangga | Isi menurut bentuk latarnya: dinding seng diteruskan searah alurnya, langit dan uap diisi warna halus, dinding polos disalin dari bagian bersih halaman yang sama (misalnya seng kosong di G5 atau G6 untuk G2). Lihat gambar `-L-latar` sendirian dulu: kalau tampak seperti foto ruangan kosong, baru dipakai |
| S2 | **Objek berjalan jauh dari tempat aslinya**, jadi lubangnya terbuka lebar (bayangan 330 px, damar 170 px, jet 560 px) | Objek besar masuk dari luar panel atau sudah menutupi lubangnya sejak awal. Gerak di dalam panel dibuat pendek, dan lapisannya selalu menutup lubang di setiap frame |
| S3 | **Meluncur tanpa sendi**: tangan, kaki, dan badan bergeser sebagai stiker | Putar dari sendi yang benar (siku atau bahu, kalau perlu di luar panel). Selalu ancang-ancang, gerak utama, sedikit lewat, lalu diam |
| S4 | **Membesar sendiri**: telapak atau kepalan diskala 20 sampai 100 persen sementara lengannya diam | Skala paling banyak 6 sampai 8 persen, dan lengannya ikut dalam satu lapisan. Kesan maju didapat dari putaran, jarak lapisan, dan bayangan |
| S5 | **Benda yang bersentuhan bergerak dengan kunci berbeda**: foto dan jari, tangan dan saku, jet dan handuk | Satu lapisan, atau satu kunci yang sama selama bersentuhan |
| S6 | **Tepi terang di sekeliling siluet** dan objek kembar, karena latar dan tokoh diskala dari titik berbeda | Titik skala latar sama dengan titik kamera. Sisa tepi tokoh di latar dibuang sebelum ditambal (`celah` lebih lebar) |
| S7 | **Waktunya tidak ikut narator** | Kunci gerak ditaruh di kata yang menyebutnya, bukan di awal panel |

## Misi 1.2
| Panel | Yang bergerak di f96691b | Kenapa terasa aneh | Seharusnya |
|---|---|---|---|
| G1 | Rumput tertiup, jangkrik melompat | Geraknya bagus. Dinding di balik rumput bertangga (S1) | Pertahankan. Tambal dinding searah papannya |
| G2 | Bayangan kurus mengendap masuk, bayangan besar masuk saat disebut | Ide terbaik di adegan ini, tetapi seng di belakangnya hancur (S1, S2), siluet bertepi terang (S6), dan langkahnya meluncur (S3) | Dinding seng bersih dulu. Yang kurus: 4 langkah, badan naik 4 px dan condong 1,5 derajat tiap langkah, berhenti, lalu menoleh. Yang besar muncul di "Yang satu lagi besar sekali", pelan dari kanan dan sedikit lebih besar saat mendekati lampu. Karena bayangan, boleh menembus rak |
| G3 | Misil diangkat dari rak | Misil lepas dari tangan dan bahunya, ujungnya berbekas (S5, S1) | Misil dan tangan satu lapisan, berputar dari ekor misil di kanan bawah. Bahu ikut naik separuhnya. Tertahan berat, turun 3 px, lalu terangkat 16 px di "Biar kelihatannya" |
| G4 | Yang besar gemetar memeluk misil | Peti di bawahnya bolong (S1) | Pertahankan gemetarnya. Tambah kepala menoleh ke pintu sekali di "kalau ketahuan" (putar 3 derajat dari leher) dan bahu naik |
| G5 | Siluet berjingkat masuk, berhenti | Kaki beku di langkah lebar sambil bergeser: seperti stiker (S3). Ujung misil tertinggal (S5) | Pisahkan kaki depan, kaki belakang, badan dengan misil. Dua langkah pendek 25 px, kaki berputar dari pinggul 6 derajat, badan naik turun. Di "berhenti": rem, condong ke depan, balik |
| G5b | Terkikik di tempat | Baik, terlalu lama tanpa perubahan | Pertahankan. Bahu dan topi terguncang dalam 3 kelompok tawa, dengan jeda napas. Kaki diam. Jangan mendekat ke badan |
| G6 | Dua kait kosong berayun, Togar bernapas | Kaitnya bagus. Togar bertepi terang (S6) | Pertahankan ayunannya, mereda sampai akhir. Napas Togar lewat bahu, bukan seluruh badan membesar |
| G7 | Tangan menekan sakelar | Tangan membawa potongan logam sakelar (S5), lalu gelap 3,5 detik | Jari maju, sakelar turun bersama ujung jari, klik, baru gelap. Gelap cukup 1,2 detik, lalu buka panel berikutnya lebih awal kalau suaranya mengizinkan |
| G8 | Lampu menyala satu per satu | Baik | Pertahankan. Bayu mendongak sedikit saat lampu amber menyala |
| G9 | Bayu maju, tali topi tertiup, pantulan berdenyut | Baik, ini pola yang ia suka | Pertahankan |
| A1 | Lengan Wulan masuk 60 px, Bayu maju | Papan catatan berbekas di latar (S1), Wulan bergeser tanpa langkah (S3) | Wulan melangkah masuk: satu ayunan turun naik, lengan dan papan berputar 2 derajat dari bahu, berhenti di "Mayor". Bayu maju tetap |
| A2 | Wulan maju, cahaya hijau berdenyut | Gerak baik, matanya terpotong (B3) | Pertahankan geraknya. Tambah mata atau kepala terangkat tipis di "Yang ia tatap lampunya" |
| A3 | Tangan datang, tertahan, ditarik | Idenya tepat. Lengannya bergeser lurus, jendela di belakangnya hancur (S3, S1), dan menariknya terlambat (S7) | Tangan dan manset satu lapisan, berputar dari siku di luar panel kiri bawah. Turun mendekati bahu di "hampir menepuk", berhenti 4 cm di atasnya dengan jari sedikit menekuk, lalu lengkung mundur keluar panel di "lalu masuk kembali". Sambung ke A4 tepat di "ke saku" |
| A4 | Wulan berjalan menjauh | Meninggalkan dirinya sendiri di pintu terang (S1), dan mengecil lewat lantai (S3) | Pintu terang diisi warna rata. Berjalan 6 langkah: badan naik turun 1,5 px dan bergoyang 1 derajat bergantian, titik kakinya mengikuti garis lantai ke pintu |
| A5 | Bayu maju, uap | Baik. Uapnya keluar dari lampu, bukan dari kamar mandi | Pertahankan. Pindahkan uap ke belakang kiri. Foto di telapak ikut miring tipis bersama tangannya |
| A6 | Tangan menyambar dari atas, Bayu meraih | Tangan datang sudah memegang foto, jadi tidak terlihat merebut (S7), ujung lengannya terpotong (S2) | Foto mulai di telapak Bayu. Tangan kosong turun cepat 0,25 detik, menjepit, lalu foto dan tangan naik bersama. Telapak Bayu menutup terlambat dan mengejar ke atas. Kalau tangan kosong tidak bisa dibuat dari gambar ini: mulai saat tangan sudah menjepit foto di telapak, lalu tarik ke atas. Lengannya dipanjangkan sampai jauh di luar panel |
| A7 | Gilang tertawa, lengan mengacungkan foto | Baik, tetapi kepala, foto, dan lampunya terpotong tepi atas (105-110) | Pertahankan. Badan memantul di bangku, lengan melambai dari bahu, lampu ikut bergoyang. Foto harus terlihat saat tulisannya dibacakan |
| A8 | Foto miring di tangan | Bagus, mirip contoh foto yang ia puji. Tulisan terpotong di akhir | Pertahankan miringnya, jempol ikut (S5). Berhenti selagi seluruh tulisan terbaca |
| A9 | Gilang dan empat penonton tertawa | Bagus dan ramai. Ada serpih di belakang kepala dan pelipis kuning di tepi (S1) | Pertahankan semuanya, dengan waktu berbeda per orang. Bersihkan tepinya |
| K1 | Dua orang besar tertawa, lainnya di belakang | Orang kanan meninggalkan badan kembar yang luntur (S6, S1) | Pertahankan tawanya. Jarak lapisan orang kanan dikurangi. Kepalan kiri memukul loker sekali, loker bergetar, handuk di udara berputar |
| K2 | Tangan terulur, gemetar | Telapak membesar dari 0,8 ke 1,03 sendirian (S4), lubang di pergelangan, wajah kembar di kiri (S6) | Tangan dan lengan satu lapisan dari bahu. Terulur dalam 0,8 detik: putar dari bahu dan bergeser 30 px, skala 0,95 ke 1,0. Setelah itu gemetar kecil terus, jari sedikit bergantian. Di "Cuma itu yang aku punya" jarinya turun sedikit |
| K3 | Dua tangan menarik tali | Tidak ada tali di jarinya, sepatu bukan di kakinya. Tidak bisa dibereskan lewat gerak | Gambar baru. Sesudahnya: tali dan jari satu lapisan, tarik kencang dua kali berlawanan arah, lalu berhenti tepat di "Tangannya berhenti", kepala terangkat 1 detik kemudian |
| K4 | Gilang maju, bergoyang | Baik, matanya terpotong (B4) | Pertahankan. Keringat turun di pelipis, mata melirik lewat geser kepala 2 px |
| K5 | Tangan menagih, Raka berdiri, tetes keran | Telapak mengembang dari 0,7 (S4) dan berbayang | Lengan dan telapak satu lapisan, terayun dari bahu 14 derajat dalam 0,6 detik, sedikit lewat, lalu diam tegas. Raka diam seperti tiang. Di "Kembalikan" telapaknya menyentak sekali |
| K6 | Foto dioper | Foto lepas dari kedua tangan (S5), lengan Raka buntung dan bercak di balik foto (S1) | Fase 1: foto dan tangan kiri satu lapisan maju. Fase 2: tangan kanan datang, menjepit, foto turun 1 px. Fase 3: tangan kiri lepas dan mundur, foto kini satu lapisan dengan tangan kanan. Lengan Raka diteruskan utuh di balik foto |
| K7 | Tangan menekan saku dua kali, Raka berjalan pergi | Isi ceritanya tepat. Saku di balik tangan luntur (S1), foto tidak terlihat masuk | Kain saku diisi satu warna dengan lipatan lurus. Tekanan: angkat 5 px, turun cepat, kain saku ikut melesak 2 px (S5). Dua kali, tepat di "Dua kali". Langkah Raka menjauh dipertahankan |

## Adegan Gilang
| Panel | Yang bergerak di f96691b | Kenapa terasa aneh | Seharusnya |
|---|---|---|---|
| A1 | Gedung mendekat, kokpit bergetar | Bagus. Ada celah biru di tepi kanan | Pertahankan. Lebarkan lapisan depannya melewati tepi |
| A2 | Ibu dan Gilang tertawa, telapak jadi jet | Telapaknya mewakili pesawat: idenya bagus. Kaus di balik tangan bergaris (S1), mata ibu terpotong | Pertahankan. Telapak melayang melengkung seperti pesawat, miring ke arah geraknya. Kain di baliknya satu warna |
| A3 | Getar, tetes | Baik | Pertahankan |
| A4 | Damar naik per lantai, mobil terangkat | Ide kuat. Jalan dan gedung di balik damar kacau (S1, S2) | Damar mulai sudah menutupi seluruh jalan, jadi lubangnya tidak pernah terlihat. Naik menyentak di "satu", "tiga", "lima". Mobil terangkat dan berguling 8 derajat, terbawa permukaan |
| A5 | Kepalan mendorong tuas | Kepalan mengembang dari 0,9 ke 1,24 (S4), tuas kacau (S1) | Kepalan, tuas, dan lengan satu lapisan. Didorong: turun 14 px dan maju 8 persen di "Tidak ada waktu", lalu bergetar tertahan. Gigi terkatup ikut terguncang |
| A6 | Jet Gilang patah dari barisan, tiga jet lain terbang | Jet berputar 60 derajat di tempat seperti tempelan (S3), jejak asapnya sudah ada sebelum jetnya lewat (S7) | Mulai di samping tiga jet dan searah mereka, lalu menikung melengkung ke kiri sambil miring dan membesar pelan. Putaran mengikuti arah geraknya. Asap muncul di belakang jet, bukan lebih dulu |
| A7 | Raka menoleh, syal berkibar, jet menjauh | Gerak bagus. Beberapa helai rambut menembus kaca helm, tepi luntur | Pertahankan. Hapus helai yang di luar kaca. Kepala saja yang menoleh, bahu menyusul |
| A8 | Getar, air mata | Baik | Pertahankan |
| A9 | Bayu bergetar, jet mengecil di kedua kaca | Bagus | Pertahankan. Dada terangkat saat menarik napas |
| M1 | Jet setitik membesar, ibu maju, rambut tertiup | Baik. Bekas kepala di gedung (S6) | Pertahankan. Kepala ibu mendongak 3 derajat dari leher di kata "mendongak" |
| M2 | Damar naik, pot terlempar | Pot melayang naik pelan dan meninggalkan noda (S1) | Pot terlempar melengkung sambil berputar, lalu jatuh kembali. Jemuran tertiup ke atas |
| M3 | Jet mendekat, tangan, handuk berkibar | Baik. Kacanya tidak bergetar | Pertahankan. Kaca bergetar makin kuat seiring jet mendekat, jari mencengkeram pagar |
| M4 | Damar menyala | Baik | Pertahankan |
| M5 | Jet melintas, handuk tersambar | Jet masuk membuka langit kosong yang kacau (S1, S2), handuk terbang dari dada ibu ke hidung jet (S5) | Langit di balik jet diisi gradasi malam bersih. Jet masuk cepat dari kanan luar panel. Handuk lepas dari bahu ibu saat hidung jet lewat, terseret angin ke arah yang sama, tersangkut di hidungnya. Rok dan rambut ibu tertiup sesaat kemudian |
| M6 | Telapak Raka menghantam kaca | Telapak mengembang dari 0,55 ke 1,14 (S4) dari balik tepi, gedung di baliknya kacau | Telapak datang dari kanan bawah dengan putaran dari siku, menghantam sekali, kaca berguncang, jari memutih rapat. Skala 0,94 ke 1,0. Menghantam lagi di "tolong" |
| N1 | Ibu melambai | Bagus | Pertahankan. Lambaian pertama 16 derajat, lalu mengecil dan tidak rata |
| N2 | Telapak Gilang menempel ke kaca | Telapak mengecil dari 1,32 (S4), bekas jari di sekitarnya (S1) | Telapak naik dari bawah dengan putaran pergelangan, menempel, jari merapat satu per satu, embun muncul |
| N3 | Tangan Gilang melambai | Tangan di luar kokpit yang tertutup, pagar kacau | Lihat C2. Kalau dipakai lagi: balasan lambaian 6 derajat, pagar disambung lurus |
| N4 | Damar menutup dari atas dan bawah, jet bergetar | Bagus dan paling dramatis | Pertahankan sepenuhnya. Bersihkan sulur di luar garis kiri |
| N6 | Cahaya berdenyut | Tenang, tepat | Pertahankan |
| N5 | Ibu dan Gilang saling mendekat | Gerak tepat. Bayangan jari kembar (S6) dan tangan menembus kaca (C1) | Pertahankan geraknya, pelan. Berhenti sebelum bersentuhan. Rambut dan butiran damar melayang sangat pelan |
| R1 | Togar maju, damar bergerak, air mata | Bagus | Pertahankan. Bibir bergetar tipis di "Lang...?" |
| R2 | Rambut Raka tertiup, telapak melorot, air mata | Bagus | Pertahankan. Melorotnya sedikit lebih jauh, 22 px |
| R4 | Tiga jet, damar | Baik. Bintik gelap di damar kanan bawah | Pertahankan |
| R3 | Cahaya bergeser di kacamata, getar | Baik | Pertahankan |
| R4b | Jet melesat, damar mengejar | Damar memecah sulurnya dan luntur di tepi bawah (S2) | Pertahankan melesatnya. Damar naik dengan puncak dan sulur satu lapisan, tepi bawahnya dilebihkan |

## Urutan kerja yang disarankan
1. Latar bersih dulu untuk G2, A3, A4 (1.2), K2, K6, K7, lalu A4, A5, M5, M6 (Gilang). Hampir semua keanehan berasal dari sini.
2. Ganti skala menjadi putaran dari sendi: K2, K5, A5, M6, N2.
3. Satukan yang bersentuhan: G3, K6, K7, M5.
4. Baru tala waktunya ke kata narator.

## Cara menilai putaran berikutnya
Untuk tiap panel: (1) objek yang bergerak di f96691b masih bergerak, tidak kurang, dan (2) geraknya masuk akal. Panel yang kehilangan gerak objeknya dihitung belum beres.
