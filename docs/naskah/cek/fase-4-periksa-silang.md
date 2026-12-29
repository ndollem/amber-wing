# Periksa silang narasi Fase 4

Diperiksa 2026-12-29, sebelum direkam. Teks yang diperiksa: `docs/naskah/vo/4.1.md` sampai `4.6.md` di branch `claude/keen-rubin-wjomnj`, commit 005bd6a. Dibandingkan dengan `fase-1.md` sampai `fase-6.md`, narasi Prolog sampai 3.6, `STORY.md`, `CHARACTERS.md`, `CUTSCENES.md`, `LOKALISASI.md`, dan desain Fase 4 (commit 170a854).

Ukuran yang dipakai: orang yang hanya mendengar narator harus bisa mengikuti ceritanya, juga kalau ia tidak memainkan misinya (keputusan 2026-12-28 untuk penutup 3.3).

**Hasil: 24 temuan di teks (4 berat, 15 sedang, 5 ringan), 1 catatan gambar, 2 titik untuk pemilik game.** Semua dialog sama persis dengan `fase-4.md` dalam dua bahasa. Tidak ada rahasia yang terbuka terlalu awal di teksnya.

Tingkat:
- **Berat**: bertentangan dengan cerita, atau pendengar pasti kehilangan maknanya.
- **Sedang**: ada lubang, atau pendengar bisa salah paham.
- **Ringan**: memperjelas.

Nomor baris menunjuk ke berkas pada commit di atas. Di teks pengganti, kalimat dialog tidak berubah. Tanda jeda boleh disesuaikan.

---

## Berat

### 1. Kain merah di leher Cermin tidak pernah disebut
- **Tempat.** 4.3 penutup, bagian 1 "Tidak menembak".
- **Sekarang.** "Bayu sudah kehabisan misil. Dan Cermin tepat di atasnya. Tapi ia tidak menembak."
- **Masalah.** Di bagian 2, Bayu berteriak "Dan kainnya, aku lihat sendiri kainnya!" (`4.3-07`). Kain itu tidak ada di narasi dan tidak ada di daftar gambar bagian 1. Naskahnya menyebut jelas (`fase-4.md` baris 252): "Di lehernya, separuh tertutup, ada sepotong kain. Merah. Kusam." Ini petunjuk terpenting di 4.3.
- **Ganti.**
```text
Bayu sudah kehabisan misil. Dan Cermin tepat di atasnya. Kokpit berhadapan dengan kokpit. <short pause> Di leher pilotnya, ada sepotong kain. Merah. Kusam. <short pause> Ia tidak menembak. <short pause> Ia pergi, sambil menggoyangkan sayapnya. Kiri. Kanan. Kiri.
```
- **Inggris.** Bayu was out of missiles. And the Mirror was right above him. Cockpit facing cockpit. // Around the pilot's neck was a strip of cloth. Red. Faded. // It didn't fire. // It flew away, rocking its wings. Left. Right. Left.
- **Gambar (1)** ditambah: di leher sosok itu, separuh tertutup, sepotong kain merah kusam.
- Narator hanya menyebut yang terlihat, tidak menghubungkannya dengan Raka.

### 2. Nama "Aksoy" muncul tanpa pernah dikenalkan
- **Tempat.** 4.4 pembuka, bagian 2 "Dokter Leyla".
- **Sekarang.** Narator selalu berkata "Dokter Leyla". Di penutup, Solheim berkata "Dan sekarang Dr. Aksoy" (`4.4-09`).
- **Masalah.** Nama belakang itu tidak pernah terdengar sebelumnya di narasi mana pun. Pendengar mengira ada korban lain.
- **Ganti.** Digabung dengan temuan 13, lihat di sana.

### 3. "Andes, siang itu" bertentangan dengan "ini besok"
- **Tempat.** 4.6 pembuka, bagian 1 "Dapur Mamá Rosa".
- **Sekarang.** "Andes, siang itu." / "The Andes, midday."
- **Masalah.** 4.5 berakhir waktu subuh dengan "Yu, ini besok" (`4.5-13`). "Siang itu" terdengar seperti hari yang sama. Selain itu Mamá Rosa tidak pernah disebut sebagai ibu Mateo, padahal seluruh penutup 4.6 bertumpu pada itu.
- **Ganti.**
```text
Andes, keesokan harinya. Di dapur yang sempit dan penuh asap, Mamá Rosa, ibu Mateo, mengaduk panci sebesar ember.
```
- **Inggris.** The Andes, the next day. In a cramped, smoky kitchen, // Mateo's mother, Mamá Rosa, stirred a pot the size of a bucket.
- Kata "siang" dihilangkan karena misinya sore (`fase-4.md` baris 564) dan menyambung langsung.

### 4. Kepingan inti "berdenyut", padahal denyut milik orang di dalam damar
- **Tempat.** 4.5 penutup, bagian 1 "Isi tas". Juga baris **Musik** penutup itu: "Detak kepingan inti makin jelas".
- **Sekarang.** "Kepingan inti yang berdenyut." / "A pulsing piece of core."
- **Masalah.** `STORY.md` bagian 6 dan penjagaan di 4.1 sendiri: denyut pelan yang berulang hanya milik orang di dalam damar. Kalau kepingan mesin ikut berdenyut, petunjuk 2.1, 6.1, dan 6.2 menjadi kabur. Pendengar juga bisa mengira ini potongan inti dari 4.1; Sekar mengambilnya di Norwegia (3.2).
- **Ganti.** Lihat temuan 15, bagian yang sama. Musik: "Dengung kepingan inti makin jelas sejak bagian 2."
- Denyut satu kali di 3.2 sudah direkam dan diterima, tidak perlu disentuh.

---

## Sedang

### 5. 4.1 pembuka, bagian 1: tidak disebut bahwa sekarang giliran Bayu
- **Masalah.** Sesudah pembuka, pemain langsung menerbangkan uji terbang. Narasinya hanya menyebut dua pilot yang cedera, lalu urusan lencana.
- **Tambahkan di akhir bagian.** `<short pause> Hari ini, giliran Bayu.`
- **Inggris.** // Today, it was Bayu's turn.

### 6. 4.1 pembuka, bagian 2: tidak jelas siapa yang memanggil "Jarum"
- **Sekarang.** Ucapan Sekar langsung disambung "Itu mesin, Jarum. Mesin ya berdengung."
- **Masalah.** Yang berbicara Cole, tetapi tidak disebut. "Jarum" adalah panggilan radio Sekar dan belum pernah terdengar di narasi mana pun. Tiga kalimat kemudian narator berkata "Jarum-jarum yang sejak tadi gemetar", jadi pendengar mengira itu benda yang sama.
- **Sisipkan sebelum ucapan Cole.** `Cole ikut menempelkan telinganya, lalu menggeleng.`
- **Inggris.** Cole pressed his ear to it too, then shook his head.

### 7. 4.1 pembuka, bagian 3: ucapan Zainab tanpa nama
- **Masalah.** "Mesin itu cuma mau mendengarkan kamu" terdengar seperti lanjutan Cole atau Sekar. Yang berbicara Zainab, dan yang ia lihat jarumnya, bukan Bayu (`4.1-03`).
- **Ganti.**
```text
Bayu mendekat. Ia belum menyentuh apa-apa. <short pause> Inti itu menyala lebih terang. Jarum-jarum di panelnya, yang sejak tadi gemetar, mendadak tenang. <short pause> Zainab memperhatikannya. <short pause> "Mesin itu cuma mau mendengarkan kamu."
```
- **Inggris.** Bayu came closer. He hadn't touched a thing. // The core glowed brighter. The needles on its panel, trembling all along, went suddenly still. // Zainab was watching them. // "That engine listens to no one but you."

### 8. 4.2 pembuka, bagian 1: enam jet yang tidak ada, dan Mateo tidak disebut
- **Sekarang.** "Di balik air terjun, lima jet bersembunyi. ... Ada enam pilot muda dari skuadron kedua".
- **Masalah.** Zainab berkata "Kita berlima, mereka berenam", dan di misi enam jet mereka terbungkus. Dengan "lima jet", keenam pilot itu tidak punya pesawat. Ucapan ke anak itu juga tidak disebut milik Mateo, padahal penutupnya (Mateo melipat selimut) bergantung pada kedekatan itu.
- **Ganti.**
```text
Amazon, menjelang fajar. Di balik air terjun, skuadron itu bersembunyi. <short pause> Kali ini mereka tidak sendirian. Ada skuadron kedua. Enam pilot muda, dengan enam jet abu-abu, berbagi roti. <short pause> Yang termuda melukis lampu amber di helmnya sendiri. Mateo menunjuknya. <short pause> "Lampu kecil itu, kamu yang lukis? Lebih bagus daripada punya kami."
```
- **Inggris.** The Amazon, just before dawn. Behind a waterfall, the squadron lay hidden. // This time they weren't alone. There was a second squadron. // Six young pilots, with six gray jets, sharing bread. // The youngest had painted an amber lamp on his own helmet. Mateo pointed at it. // "That little lamp, did you paint it yourself? It's better than ours."
- **Gambar (1)**: tambahkan enam jet abu-abu di belakang lima jet itu. Warnanya mengikuti desain jet skuadron kedua yang sudah disetujui.

### 9. 4.2 pembuka, bagian 2: sasaran misinya tidak pernah disebut
- **Masalah.** Pendengar tidak tahu rencana apa yang digambar Zainab. Lalu penutup berkata "Pos musuh itu ternyata kosong", pos yang belum pernah dikenalkan. Kalimat terakhir juga janggal: burung yang tidak bersuara tidak bisa didengar dari balik air terjun yang bergemuruh.
- **Ganti.**
```text
Anak itu nyengir. <short pause> Di puncak tebing, ada pos pengintai musuh. Zainab menggambar rencana serangannya dengan air, di atas batu. Gambarnya langsung mengering. <short pause> "Tidak ada yang tahu kita di sini. Kita berlima, mereka berenam, dan Direktorat." <long pause> Di luar, langit di atas hutan kosong. Tidak ada satu pun burung.
```
- **Inggris.** The boy grinned. // On the clifftop was an enemy lookout post. // Zainab drew the plan of attack in water, on the stone. It dried at once. // "No one knows we're here. The five of us, the six of them, and the Directorate." // Outside, the sky above the forest was empty. Not a single bird.

### 10. 4.2 penutup, bagian 4: kenapa gambar itu terasa seperti batu
- **Sekarang.** "Di dalam sepatunya masih ada gambar dari Bromo. Rasanya seperti batu."
- **Masalah.** Gambar itu terakhir terdengar di penutup 2.2. Yang lupa tidak akan mengerti rasa bersalah Sekar, padahal inilah yang meledak di 4.4. Isinya bukan rahasia: Sekar sendiri mengatakannya kepada Bayu di `2.2-10`.
- **Ganti dua kalimat terakhir.** `Di dalam sepatunya masih ada gambar dari Bromo. Semua garisnya mengarah ke Bayu. <short pause> Rasanya seperti batu.`
- **Inggris.** In her shoe was still the drawing from Bromo. Every line in it led to Bayu. // It felt like a stone.
- Baris penjagaan "Narator tidak menjelaskan isinya lagi" ikut disesuaikan.

### 11. 4.3 pembuka, bagian 1 dan 2: Bayu tidak disebut, dan sebuah titik yang "bergerak persis Bayu"
- **Masalah.** Pilot jet kecil itu tidak disebut, dan tidak jelas ia sendirian, jadi ucapan Zainab "Jangan pergi sendirian" datang tiba-tiba. "Gerakannya persis gerakan Bayu" dikatakan tentang sebuah titik di cakrawala, padahal itu dilihat di Amazon. "Kapal ramping dari Amazon" terdengar seperti asalnya dari sana. Ucapan Zainab tanpa nama.
- **Ganti akhir bagian 1.** `Di tengahnya, satu jet kecil. Bayu, sendirian.`
- **Inggris.** And between them, one small jet. Bayu, alone.
- **Ganti awal bagian 2.**
```text
Di cakrawala muncul satu titik. Kapal ramping yang mereka temui di Amazon. Yang terbangnya persis seperti Bayu. <short pause> Mereka menyebutnya Cermin. <short pause> Suara Zainab masuk di radio. <short pause> "Karam, tunggu kami. Jangan pergi sendirian." <short pause> "Dia juga sendirian, Kapten. Kayaknya memang sengaja."
```
- **Inggris.** On the horizon, a single point appeared. The slender ship they had met in the Amazon. // The one that flew exactly like Bayu. // They called it the Mirror. // Zainab's voice came over the radio. // "Karam, wait for us. Don't go alone." // "It's alone too, Captain. I think it's on purpose."

### 12. 4.4 penutup, bagian 1: alasan Bayu dituduh hilang
- **Masalah.** Cole berkata "Karam... itu datangnya dari sisimu" (`4.4-08`), dan itulah titik baliknya. Karena hanya ada di radio, pendengar cutscene tidak tahu kenapa Bayu langsung disidang malam itu. "Satu jet" tidak disebut milik siapa, dan dua ucapan Solheim tanpa nama.
- **Ganti.** (boleh dipecah menjadi dua bagian)
```text
Dokter Leyla tidak pernah sampai. Pesawatnya dihantam misil. Tanpa cincin. <short pause> Kata Cole, misil itu datang dari sisi Bayu. <short pause> Malam itu juga, Bayu berdiri di tengah ruang sidang. Di meja, sebuah peta. Semua garis serangan mengarah ke satu jet. Jetnya. <short pause> Solheim bertanya, lembut sekali. <short pause> "Jepang. Kano. Amazon. Dan sekarang Dr. Aksoy." <short pause> "Mereka selalu menemukanmu, Bayu. Bisa kamu jelaskan?" <short pause> "Saya nggak tahu. Sumpah, saya juga pengin tahu kenapa."
```
- **Inggris.** Doctor Leyla never arrived. A missile struck her plane. There was no ring. // Cole said it had come from Bayu's side. // That same night, Bayu stood in the middle of a courtroom. // On the table lay a map. Every line of attack led to one jet. His. // Solheim asked, ever so gently. // "Japan. Kano. The Amazon. And now Dr. Aksoy." // "They always find you, Bayu. Can you explain that?" // "I don't know. I swear, I want to know why as much as you do."
- Narator tetap tidak menyebut siapa yang menembak. Ia hanya mengutip Cole.

### 13. 4.4 pembuka, bagian 2: tugas Bayu tidak disebut
- **Sekarang.** "Bayu datang menjemput Dokter Leyla, ilmuwan Direktorat."
- **Masalah.** Di misi, Leyla naik pesawatnya sendiri dan Bayu mengawal. "Menjemput" terdengar seperti ia ikut jet Bayu. "Topi tua itu" juga belum jelas milik siapa (versi Inggrisnya sudah: "his old hat").
- **Ganti awal bagian** (sekaligus menutup temuan 2).
```text
Bayu ditugaskan mengawal Dokter Leyla Aksoy, ilmuwan Direktorat, ke tempat konferensi. <short pause> Leyla menyentuh topi tua Bayu dengan ujung jarinya. Lalu ia berbicara, dalam bahasa Turki.
```
- **Inggris.** Bayu was to escort Doctor Leyla Aksoy, a scientist of the Directorate, to the conference. // Leyla touched his old hat with her fingertips. Then she spoke, in Turkish.

### 14. 4.4 penutup, bagian 2: kertas itu di sepatu atau di loker, dan ucapan Sekar tanpa nama
- **Masalah.** Di 4.2 kertasnya ada di dalam sepatu Sekar. Di sini "Itu dari lokerku" (`4.4-11`). Sekar juga tidak disebut sebagai yang berbicara.
- **Ganti awal bagian.**
```text
Cole melangkah maju. Di tangannya, selembar kertas. Bekas lipatannya kecil sekali. <short pause> Sekar mengenalinya. Kertas yang dulu ia sembunyikan di sepatunya. <short pause> "Cole, jangan. Itu dari lokerku. Kamu nggak ngerti itu gambar apa..."
```
- **Inggris.** Cole stepped forward. In his hand was a sheet of paper. It had been folded very small. // Sekar knew it at once. The one she used to hide in her shoe. // "Cole, don't. You took that from my locker. You don't know what that is..."

### 15. 4.5 penutup, bagian 1: tidak ada yang pernah berkata bahwa merekalah pengejarnya
- **Sekarang.** "Cole, Mateo, dan Zainab melepaskan mereka."
- **Masalah.** Pembuka berakhir di sirene. Tanpa memainkan misinya, pendengar tidak tahu ketiga kawan itu yang dikirim mengejar.
- **Ganti** (sekaligus menutup temuan 4).
```text
Cole, Mateo, dan Zainab dikirim mengejar mereka. Ketiganya membiarkan mereka lolos. <short pause> Subuh, di sebuah pantai kosong. Sekar menyebar isi tasnya di atas jaket. <short pause> Sepatu anak, cuma sebelah. Kepingan inti dari Norwegia, masih menyala. Dan selembar kertas gosong, dari koper Dokter Leyla.
```
- **Inggris.** Cole, Mateo, and Zainab had been sent after them. All three let them get away. // Daybreak, on an empty beach. Sekar spread the contents of her bag on a jacket. // A child's shoe, just one. A piece of core from Norway, still glowing. // And a scorched sheet of paper, from Doctor Leyla's suitcase.

### 16. 4.5 pembuka, bagian 4: tusuk gigi yang nanti "masih kusimpan"
- **Masalah.** Di 4.6 Bayu berkata kepada Cole, "Tusuk giginya masih kusimpan" (`4.6-08`). Di 4.5 yang memungutnya Sekar, dan tidak pernah terlihat pindah ke Bayu.
- **Tambahkan sesudah "Ini bukan kerjaanku."** `<short pause> Bayu mengambil tusuk gigi itu, dan menyimpannya di saku.`
- **Inggris.** // Bayu took the toothpick, and slipped it into his pocket.
- **Gambar** ditambah: tusuk gigi berpindah dari jari Sekar ke jari Bayu. Tetap jangan disebut milik siapa.

### 17. 4.5 penutup, bagian 4: "Pipit" yang mana
- **Sekarang.** "Pipit tidak akan sanggup menyeberangi samudra. ... Lalu mesin Pipit."
- **Masalah.** Di pembuka ia dikenalkan sebagai "sepupunya Pipit". Pipit yang asli terbungkus damar di hanggar akademi sejak 2.4 dan baru kembali di 6.5. Menyebut keduanya "Pipit" membuat pendengar mengira pesawat yang sama.
- **Ganti.** `Pesawat tua itu tidak akan sanggup menyeberangi samudra. <short pause> Sekar menatap kepingan inti itu. Lalu mesin pesawatnya. Lalu kepingan itu lagi.`
- **Inggris.** That old plane could never make it across an ocean. // Sekar looked at the piece of core. Then at the plane's engine. Then at the core again.

### 18. 4.6 penutup, bagian 1 dan 3: "Rajawali", dan topi rajut yang tiba-tiba ada di tangan Cole
- **Masalah.** Nama pesawat "Rajawali" belum pernah terdengar di narasi mana pun, jadi "Empat kali Rajawali mengangkut orang" bisa terdengar seperti seekor burung. Tidak disebut bahwa Bayu yang menerbangkannya. Lalu di bagian 3 Cole menekan "topi rajut itu", tanpa pernah diceritakan bahwa itu milik Mateo dan kenapa ada padanya. Mateo memasangkannya di `4.6-12`, dan itu hanya di radio.
- **Ganti bagian 1.**
```text
Empat kali Bayu mengangkut orang keluar dari lembah. <short pause> Lalu Mateo memasangkan topi rajutnya ke kepala Cole. Dan kembali, untuk sebelas anak di sekolah kecil di puncak. <short pause> Jetnya sempat terbang. <long pause> Lalu semuanya putih.
```
- **Inggris.** Four times, Bayu flew people out of the valley. // Then Mateo pulled his knitted cap onto Cole's head. // And went back, for eleven children in the little school at the top. // His jet made it into the air. // Then everything went white.
- **Ganti kalimat pertama bagian 3.** `Cole menekan topi rajut Mateo ke wajahnya.` / Cole pressed Mateo's knitted cap to his face.
- **Gambar bagian 1** ditambah: tangan Mateo memasangkan topi itu sampai menutupi alis Cole.

### 19. 4.6 penutup, bagian 5: "Selesai. Aku keluar." tanpa nama
- **Masalah.** Bagian sebelumnya berakhir dengan ucapan Solheim, dan bagian ini langsung dibuka dengan kutipan. Terdengar seperti Solheim yang berhenti.
- **Sisipkan di awal.** `Cole berdiri dan meraih layar itu, siap melemparnya ke jurang. <short pause>`
- **Inggris.** Cole stood up and grabbed the screen, ready to hurl it off the cliff. //

---

## Ringan

### 20. 4.1 penutup, bagian 2: dengung apa
- **Ganti.** "Dari dalam dengungnya" menjadi `Dari dalam dengung inti itu, jauh sekali, muncul beberapa nada.` Intinya belum disebut di penutup ini.
- **Inggris.** From inside the core's hum, very far away, came a few notes.

### 21. 4.2 penutup, bagian 1: tempatnya pindah tanpa diberitahu
- **Masalah.** Pendengar masih membayangkan gua di Amazon, padahal ini Meridian. "Mereka sudah ditunggu" juga tidak jelas siapa yang menunggu.
- **Ganti.** `Pos itu ternyata kosong. Musuhnya sudah menunggu di luar. <short pause> Enam pilot muda itu tidak ikut pulang. <long pause> Di Meridian, yang tersisa enam ranjang, dan setengah potong roti.`
- **Inggris.** The post had been empty. The enemy was already waiting outside. // The six young pilots did not come home. // On the Meridian, what remained were six beds, and half a piece of bread.

### 22. 4.3 penutup, bagian 3: rekaman apa
- **Ganti.** "menonton rekaman itu" menjadi `menonton rekaman duel itu`. Rekamannya belum pernah disebut.
- **Inggris.** watched the recording of the duel.

### 23. 4.4 penutup, bagian 4 dan 5: "Bawa dia"
- **Masalah.** "Terima kasih, Letnan. Bawa dia." diucapkan tepat sesudah Hana bicara, tanpa nama pembicara. Bisa terdengar Hana yang dibawa pergi.
- **Sisipkan sebelum ucapan Solheim.** `Solheim berdiri, dan memotongnya. <short pause>` / Solheim rose, and cut her off. //
- **Ganti awal bagian 5.** `Pengawal memegang lengan Bayu. Di depan Marsekal, ia berhenti. Marsekal tetap menatap meja.`
- **Inggris.** The guards took Bayu by the arms. In front of the Marshal, he stopped. // The Marshal kept staring at the table.

### 24. 4.5 pembuka bagian 2, dan penutup bagian 3
- **Pembuka bagian 2.** "Pakai ini" tanpa menyebut apa, lalu di bagian 3 "Nampan itu turun" padahal nampannya belum pernah disebut. **Ganti awalnya:** `Bunyi kunci. Yang masuk bukan sipir. Sekar, dengan seragam dapur yang kebesaran, membawa nampan. <short pause> Di bawah tutupnya bukan makanan. Foto, lencana, dan kain merah.`
- **Inggris.** The sound of a key. It wasn't the guard. It was Sekar, in a kitchen uniform much too big for her. // She was carrying a tray. Under the lid, there was no food. The photo, the badge, and the red cloth.
- **Penutup bagian 3.** Bagian sebelumnya ditutup ucapan Bayu, lalu langsung ucapan Sekar. **Sisipkan di awal:** `Sekar memegang lengannya. <short pause>` / Sekar caught his arm. //

---

## Catatan gambar (tidak mengubah rekaman)

- Daftar penjagaan 4.1, 4.2, 4.3, 4.4, dan 4.6 tidak lagi memuat "Lencana elang di dada, kain merah di pergelangan kiri" yang ada di semua berkas Fase 3. Tambahkan lagi, karena lencana dan kain itu dipakai di 4.1, 4.3, dan 4.5.
- `CHARACTERS.md` bagian perubahan per fase: mulai Fase 4, garis damar amber tipis tampak di sarung tangan Bayu. Belum ada di catatan gambar mana pun.

---

## Untuk diputuskan pemilik game (jangan diubah dulu)

### A. Armada musuh di Andes tidak pernah terlihat
Solheim berkata "Fajar menghancurkan sepertiga armada mereka" (`4.6-17`), tetapi di 4.6 tidak ada satu kapal musuh pun: tidak di dapur, tidak di misi, tidak di gambar. Jadi tidak jelas kenapa Direktorat menjatuhkan bom di lembah itu. **Saran:** tambahkan satu kalimat dan satu gambar di pembuka 4.6, misalnya "Di balik gunung, armada Kolektor sedang berkumpul", dan armada itu terlihat jauh di latar misinya. Dialog tidak berubah.

### B. Desain Kapal Cermin melarang warna merah
`docs/pesawat/fase-4.md` (branch desain) menulis "tidak ada merah, lencana, atau bagian buatan manusia", sedangkan naskah 4.3 yang sudah final memperlihatkan kain merah kusam di leher pilotnya. **Saran:** ikuti naskah. Kain itu tidak terlihat di 4.2, dan baru terlihat dari dekat di akhir 4.3.

---

## Yang diperiksa dan sudah bersih

- **4.1**: pembuka bagian 4 dan 5, penutup bagian 1 dan 3. Empat belas tahun cocok (ditemukan umur 6, sekarang 20). Lagu putus sebelum kata terakhir. Inti dari bangkai Lumbung cocok dengan 3.6 dan dengan rahasia Fase 6.
- **4.2**: penutup bagian 2 dan 3. Jepang, Kano, Amazon cocok dengan 3.3, 3.4, dan 4.2.
- **4.3**: penutup bagian 2, 4, dan 5. Lima kata lampu meja sama persis dengan lampu teras di 2.3. Narator tidak pernah menghubungkan Cermin dengan Raka.
- **4.4**: pembuka bagian 1 dan 3, penutup bagian 3. Salah terjemah "soru" tetap hanya di radio.
- **4.5**: pembuka bagian 1, 3, dan 5, penutup bagian 2. Kata "Fajar" tidak dipakai untuk waktu.
- **4.6**: pembuka bagian 2 dan 3, penutup bagian 2, 4, 6, dan 7. Nasib sebelas anak dan orang di dalam damar tidak diucapkan. Yang berkumpul di akhir cocok dengan pembuka 5.1.
- **Gilang, Raka, dan nenek Hana** tidak pernah disebut mati. Tidak ada langit biru, tahun, atau mata Bayu.
- **Alap Damar** satu inti di tengah, cocok dengan versi A. Narasi 4.2 tidak menyebut mesin siapa pun, jadi tidak bertentangan dengan "hanya jet Bayu yang bermesin damar".
- **Inggris dan Indonesia** sama artinya di semua bagian, dan jumlah jedanya wajar. Satu subtitle Inggris 101 huruf di 4.1 penutup bagian 3; Fase 3 yang sudah dipasang juga punya yang 101 dan 102.

---

## Pemeriksaan ulang

Commit `5dad0a3` di `claude/keen-rubin-wjomnj` dibaca baris demi baris, bersama kalimat di sekitarnya.

- **24 dari 24 temuan sudah dibetulkan**, dalam bahasa Indonesia dan Inggris. Catatan gambar juga sudah masuk.
- Dialog tetap sama persis dengan `fase-4.md`, dan `fase-4.md` tidak berubah.
- Dua penghalusan dari sesi cerita, keduanya cocok dengan naskah: musuh di 4.2 menunggu "di balik awan" (`fase-4.md` baris 149), dan pembuka sidang 4.4 dipecah menjadi dua bagian.
- Halaman "Narasi Fase 4" memuat teks yang sama. Panjangnya sekarang sekitar 15 menit.
- Tidak ada masalah baru.
- **Titik A diputuskan 2026-12-29: ditambahkan** (commit `90b2101`, sudah diperiksa ulang). Pembuka 4.6 sekarang: "Andes, keesokan harinya. Di balik gunung, armada Kolektor sedang berkumpul. Tapi di sebuah dapur yang sempit dan penuh asap, Mamá Rosa, ibu Mateo, mengaduk panci sebesar ember." Gambar pembuka dan catatan latar misi 4.6 ikut ditambah. Dialog tidak berubah.
- Titik B (kain merah di desain Cermin) masih terbuka, dan tidak menahan rekaman.
