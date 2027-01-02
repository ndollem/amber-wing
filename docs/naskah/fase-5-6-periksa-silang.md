STATUS: SELESAI

# Periksa silang narasi Fase 5 dan 6

Diperiksa 2026-12-29, sebelum direkam. Teks yang diperiksa: `docs/naskah/vo/5.1.md` sampai `6.5-akhir-penjaga.md` di branch `claude/keen-rubin-wjomnj`, commit 58e577d. Dibandingkan dengan `fase-1.md` sampai `fase-6.md`, narasi Prolog sampai 4.6, `STORY.md`, `CHARACTERS.md`, `CUTSCENES.md`, dan `LOKALISASI.md`.

Ukuran yang dipakai sama dengan Fase 4: orang yang hanya mendengar narator harus bisa mengikuti ceritanya, juga kalau ia tidak memainkan misinya. Radio saat terbang cuma teks, jadi isinya dianggap tidak terdengar.

**Hasil: 40 temuan (4 berat, 25 sedang, 11 ringan), 2 catatan gambar.** Semua dialog sama persis dengan naskah dalam dua bahasa. Tidak ada orang di dalam damar yang disebut mati. Tidak ada temuan yang mengubah alur atau kedua akhir. Satu titik boleh diputuskan lain oleh pemilik game: temuan 21.

Tingkat:
- **Berat**: bertentangan dengan cerita, atau pendengar pasti kehilangan maknanya. Wajib dibetulkan sebelum rekaman.
- **Sedang**: ada lubang, atau pendengar bisa salah paham.
- **Ringan**: memperjelas.

Nomor baris menunjuk ke berkas pada commit di atas (baris teks Indonesia / baris Inggris). Dialog tidak berubah; hanya kalimat narator yang diganti. Tanda `…` berarti sisa teks di bagian itu tetap. Tanda jeda boleh disesuaikan. Tabel detik di tiap berkas perlu disesuaikan sesudah teksnya diganti.

---

## Berat

### 1. Duel Cermin di 5.4 tidak pernah diceritakan
- **Tempat.** `5.4.md` baris 119 / 122, penutup bagian 1.
- **Sekarang.** "Bayu menembak. Cermin tidak menghindar."
- **Masalah.** Cermin tiba-tiba ada. Pendengar tidak tahu ia menunggu di depan Jantung, menutupinya dengan badannya, dan menggoyangkan sayap. Padahal 6.0 bertumpu pada adegan ini. Tanpa itu, juga tidak jelas kenapa Bayu yang di 4.3 yakin itu Raka sekarang tetap menembak.
- **Ganti dengan dua bagian.**

Bagian "Cermin menunggu":
```text
Di depan Jantung, Cermin sudah menunggu. Kali ini ia menyerang lebih dulu, seperti orang yang kehabisan waktu. <short pause> Lalu, tiba-tiba, ia berhenti. <short pause> Ia membentangkan sayapnya, menutupi Jantung itu dengan badannya sendiri. <short pause> Kiri. Kanan. Kiri. <long pause> Bayu tidak mau berharap lagi.
```
**Inggris.** The Mirror was waiting, in front of the Heart. // This time it attacked first, like someone running out of time. // Then, suddenly, it stopped. // It spread its wings, and covered the Heart with its own body. // Left. Right. Left. // Bayu would not let himself hope again.

Bagian "Satu tembakan":
```text
Bayu menembak. <short pause> Cermin tidak menghindar. Ia juga tidak membalas. <short pause> Kapal ramping itu jatuh, menjauh ke arah bumi. Dan Jantung itu retak. <long pause> Dari seluruh dinding lorong, terdengar satu tarikan napas. Panjang sekali.
```
**Inggris.** Bayu fired. // The Mirror did not dodge. It did not fire back. // It fell away, down toward the earth. And the Heart cracked. // From all along the corridor walls came a single drawn breath. A very long one.
- Narator tidak menyebut Raka di sini.

### 2. Kapal utama, perisai, dan Jantung tidak pernah dikenalkan
- **Tempat.** `5.1.md` baris 77 / 81, pembuka bagian 3. Juga baris **Gambar** bagian itu.
- **Sekarang.** "Mereka datang untuk menyelesaikan perang ini."
- **Masalah.** Seluruh Fase 5 adalah serangan ke Jantung di kapal utama, dan kata-kata itu baru muncul di 5.4 tanpa penjelasan. Sekar menyebut "perisai mereka" seolah pendengar sudah tahu.
- **Ganti.** Boleh dipecah menjadi dua bagian.
```text
Kapal utama musuh ada jauh di atas langit, di balik perisai yang belum pernah bisa ditembus. Di dalamnya ada Jantung. <short pause> Hancurkan Jantung itu, kata Direktorat, dan perang ini selesai. <short pause> Sekar jongkok di depan layarnya, bibirnya membiru. <short pause> "Inti yang di bawah itu tua banget." <short pause> "Kalau dipasang di jet kita, perisai mereka bakal mengira kita punya mereka." <short pause> "Kita bisa masuk lewat pintu depan."
```
**Inggris.** The enemy's main ship was far above the sky, behind a shield no one had ever broken through. // Inside it was the Heart. // Destroy the Heart, said the Directorate, and this war is over. // Sekar crouched in front of her screen, her lips turning blue. // "That core down there is ancient." // "Put it in our jets, and their shield will think we're one of them." // "We can walk right in through the front door."
- **Istilah.** "Mothership" sudah dipakai untuk Lumbung di 3.6. Pakai **"main ship"** di seluruh Fase 5 dan 6, termasuk `5.4.md` baris 81.
- **Gambar (3)** sekarang memperlihatkan perisai keemasan yang mengelilingi bumi. Itu membocorkan kejutan 5.4, bahwa perisai itulah warna langit mereka. Gambar garis di layar saja, tanpa warna.

### 3. "Bu bir soru" belum pernah terdengar sebelum 6.0
- **Tempat.** `6.0.md` baris 198 / 201, bagian 10.
- **Sekarang.** "Sekar memutar rekaman terakhir Dokter Leyla. 'Bu bir soru.'"
- **Masalah.** Kalimat itu dan salah terjemahnya ("itu masalah") cuma ada di radio 4.4, dan narasi 4.4 sengaja tidak menyinggungnya. Untuk pendengar, Sekar membetulkan kesalahan yang tidak pernah mereka dengar. Salah satu jawaban terbesar di cerita jadi lewat begitu saja.
- **Ganti.** Cukup dua kalimat pengantar dan arti lamanya.
```text
Sesaat sebelum pesawatnya dihantam misil, Dokter Leyla sempat bicara di radio. Tentang cincin itu. Sekar memutar rekamannya. <short pause> "Bu bir soru. Bu bir soru!" <short pause> Waktu itu, alat penerjemah mengartikannya, "itu masalah". <short pause> Kali ini Sekar mematikan alat itu, dan membuka kamus. <short pause> "Sorun itu masalah. Soru itu... pertanyaan." <short pause> "'Itu sebuah pertanyaan.' Dia bilang itu sebuah pertanyaan."
```
**Inggris.** Moments before the missile hit her plane, Doctor Leyla had spoken over the radio. // About the ring. Sekar played the recording. // "Bu bir soru. Bu bir soru!" // That day, the translator had turned it into "It's a problem." // This time Sekar switched it off, and opened a dictionary. // "Sorun means problem. Soru means... question." // "'It's a question.' She was telling us it's a question."

### 4. Pengakuan Marsekal kehilangan tiga hal yang dipakai sesudahnya
- **Tempat.** `6.3.md` baris 105 / 108, cutscene tengah bagian 1.
- **Masalah.** Penutup 6.3 berakhir dengan seluruh lembah berkedip tiga kali dan "Mereka ingat namanya." Pendengar akan bertanya dari mana orang-orang itu tahu kedipan tiga kali, karena Marsekal tidak pernah menceritakannya (naskahnya pun tidak menyebutnya). Permintaannya, "Tolong ingat namanya", hilang. Dunia juga tidak diberi tahu bahwa matahari akan meledak dan cahaya amber itu pelindung, jadi pertanyaan "Siap?" terdengar tanpa alasan. Rasa bersalah Marsekal sendiri ikut hilang.
- **Ganti dengan dua bagian.**

Bagian "Pengakuan":
```text
Direktorat mengirim semua jetnya ke menara itu. Marsekal terus bicara. <short pause> Matahari akan meledak, katanya. Cahaya amber yang mereka takuti itu datang untuk melindungi mereka. <short pause> Orang-orang yang mereka tangisi cuma tidur. Direktorat tahu, dan membunuh Dokter Leyla supaya ia diam.
```
**Inggris.** The Directorate sent every jet it had against the tower. The Marshal kept talking. // The sun was about to erupt, he said. The amber light they feared had come to protect them. // The people they mourned were only asleep. // The Directorate had known, and had killed Doctor Leyla to keep her quiet.

Bagian "Namanya Raka":
```text
Lalu kertas di tangannya jatuh. Ia bercerita tentang anaknya. <short pause> Anak itu sudah mencoba memberi tahu mereka semua. Marsekal mendengar suaranya, dan menyembunyikannya. <short pause> Ia bercerita tentang lampu teras di rumah mereka, yang dulu berkedip tiga kali, memanggil anak itu pulang. <short pause> Ia cuma minta satu hal. Ingat namanya. Raka. <long pause> Satu per satu, jet Direktorat berhenti menembak.
```
**Inggris.** Then the paper slipped from his hand. He told them about his son. // The boy had tried to warn them all. The Marshal had heard his voice, and hidden it. // He told them about the porch light at home, // how it used to blink three times, calling the boy in. // He asked for only one thing. Remember his name. Raka. // One by one, the Directorate's jets stopped firing.

---

## Sedang: Fase 6

### 5. 6.0: Sekar muncul tiba-tiba, dan cap Direktorat ada di bangkai Cermin
- **Tempat.** `6.0.md` baris 126 / 129, bagian 5.
- **Masalah.** Sejak bagian 1 cuma ada Bayu dan Raka; Sekar tidak diceritakan datang. Lalu rekaman yang diambil dari bangkai Cermin sudah dicap merah "Rahasia". Cap itu milik Direktorat, jadi tidak mungkin ada di kapal Raka.
- **Ganti.**
```text
Di ambang pintu, dua gelas jatuh dan pecah. Sekar. <short pause> Ia menarik kabel dari bangkai itu, dan mencocokkan sinyalnya dengan arsip radio Meridian. <short pause> Semua panggilan itu ada di sana. Ratusan. Dicap merah. Rahasia. <short pause> Ia memutar satu. Derau itu tersibak, dan terdengar suara Raka. <short pause> …
```
**Inggris.** In the doorway, two glasses fell and broke. Sekar. // She ran a cable from the wreck, and matched its signal against the Meridian's radio archive. // Every call was there. Hundreds of them. Stamped in red. Classified. // She played one. The static parted, and there was Raka's voice. // …

### 6. 6.0: tidak pernah dijelaskan bagaimana Raka ada di kapal itu
- **Tempat.** `6.0.md` baris 184 / 187, bagian 9, ditambahkan sesudah dialog.
- **Masalah.** Terakhir kali terlihat (2.4) Raka tertelan damar di akademi. Pendengar pasti bertanya siapa yang memberinya kapal. Nama **Penjaga** juga belum pernah terdengar, padahal dipakai di 6.1 dan menjadi nama salah satu akhir.
- **Tambah di akhir.**
```text
… "Mereka menjagamu dari jauh, lho. Dari kamu masih kecil." <short pause> Dunia menyebut mereka Kolektor. Raka menyebut mereka Penjaga. <short pause> Merekalah yang membangunkannya, sesudah malam di akademi itu, dan memberinya kapal untuk memanggil Bayu.
```
**Inggris.** … // The world called them the Collectors. Raka called them the Keepers. // They were the ones who woke him, after that night at the academy, // and gave him a ship, so he could call out to Bayu.

### 7. 6.0: "Empat puluh satu ribu orang" terdengar seperti ucapan Sekar
- **Tempat.** `6.0.md` baris 242 / 245, bagian 13.
- **Masalah.** Kalimat tepat sebelum kutipan itu tentang Sekar. Yang menjawab Raka.
- **Ganti urutannya.**
```text
Cole mundur, sampai punggungnya menabrak dinding. <short pause> "Lumbung itu. Yang di ngarai. Di dalamnya ada apa?" <short pause> Sekar mengeluarkan sebuah sepatu anak dari tasnya, dan menaruhnya di lantai. Cuma sebelah. <short pause> Raka menutup mata. Ia tidak sanggup berbohong. <long pause> "Empat puluh satu ribu orang."
```
**Inggris.** Cole backed away until he hit the wall. // "The Granary. The one at the canyon. What was in it?" // Sekar took a child's shoe from her bag, and set it on the floor. Just one. // Raka closed his eyes. He couldn't bring himself to lie. // "Forty-one thousand people."

### 8. 6.1 pembuka: tidak jelas kenapa mereka jadi pengkhianat
- **Tempat.** `6.1.md` baris 50 / 53, bagian 1.
- **Masalah.** Semalam sebelumnya seluruh dunia meneriakkan nama Bayu.
- **Ganti kalimat terakhir.**
```text
… supaya payung itu tumbuh kembali. <short pause> Malam itu juga mereka meninggalkan Meridian, membawa semua rekaman itu. <short pause> Sejak saat itu, Direktorat memburu mereka sebagai pengkhianat.
```
**Inggris.** … // That same night they left the Meridian, taking all the recordings with them. // From then on, the Directorate hunted them as traitors.

### 9. 6.1: Bayu menolong pengejarnya, dan pendengar tidak pernah tahu
- **Tempat.** `6.1.md`, cutscene tengah, bagian baru sebelum "Teratai".
- **Masalah.** Ini pembalikan terbesar Fase 6: Bayu memakai cahaya amber untuk menyelamatkan, dan untuk pertama kalinya ia bertanya dulu. Semuanya cuma di radio (`6.1-02` sampai `6.1-06`). Tanpa ini, pendengar tidak tahu dari mana cahaya yang datang di 6.5.
- **Tambah satu bagian, narator saja, "Bertanya dulu".**
```text
Jet-jet Direktorat datang mengejar. Lalu matahari berkedip, dan mesin mereka mati. <short pause> Bayu menukik mengejar jet yang jatuh. Kali ini, ia bertanya dulu. <short pause> Pilot itu menjawab ya. Cahaya amber mekar, dan menangkapnya sejengkal di atas ombak. <short pause> Hana memandanginya dari kokpit. Ternyata cahaya itu lembut.
```
**Inggris.** The Directorate's jets came after them. Then the sun flickered, and their engines died. // Bayu dove after a falling jet. This time, he asked first. // The pilot said yes. // Amber light bloomed, and caught the jet a hand's breadth above the waves. // Hana watched from her cockpit. It was a gentle light, after all.

### 10. 6.1: tidak ada yang heran kapal itu tidak tercatat tahun 2047
- **Tempat.** `6.1.md` baris 132 / 135, tengah bagian 3, sesudah "Umurku enam tahun."
- **Masalah.** Kalau Bayu ditemukan tahun 2047 dari sebuah kapal, orang akan bertanya kenapa tidak ada yang tahu kapal mana.
- **Tambah.**
```text
… "Nggak mungkin. Aku ditemukan tahun 2047. Umurku enam tahun." <short pause> Tapi memang tidak pernah ada catatan kapal yang tenggelam tahun itu. Dan tidak ada yang pernah bertanya kenapa. <short pause> Sekar menangis. …
```
**Inggris.** … // But there had never been any record of a ship lost that year. And no one had ever asked why. // Sekar was crying. …

### 11. 6.1: hubungan "Baju" dan "Bayu" terlalu cepat untuk telinga
- **Tempat.** `6.1.md` baris 146 / 149, tengah bagian 4.
- **Masalah.** Dibaca dengan J, "Baju, enam tahun" tetap terdengar seperti ukuran pakaian. Penjelasan Y dan J ada dua bagian sebelumnya, soal Surabaya. Lompatan ke "Itu namaku" perlu satu langkah, dan langkah itu juga membuat ucapan ibunya di akhir "Siap" jelas.
- **Ganti.**
```text
Bayu mengeluarkan foto itu dari sakunya, lalu membaliknya. <short pause> Baju, enam tahun. <short pause> Huruf J. Yang dibaca Y. <long pause> "Bukan label pakaian." <short pause> "Itu... itu namaku. Ibu menulis namaku."
```
**Inggris.** Bayu took the photo from his pocket, and turned it over. // Baju, six years. // Written with a J. Read as a Y. // "It's not a laundry label." // "That's... that's my name. She wrote my name."

### 12. 6.1 penutup: "Lagu itu berputar lagi", padahal lagunya belum disebut
- **Tempat.** `6.1.md` baris 213 / 216, bagian 2.
- **Masalah.** Bagian 2 cuma menyebut radio, lalu bagian 3 berkata "Lagu itu berputar lagi". Pertanyaan narator di 4.1, "Dari mana sebuah mesin tahu lagu itu?", juga tidak pernah dijawab.
- **Ganti.**
```text
Senja itu, Bayu dan Sekar duduk di sayap jet, kaki mereka di air. Sekar memeluk radio dari kapal itu. <short pause> Radionya masih menyala. Lagu keroncong itu. Jadi dari sinilah para Penjaga mengenalnya. <short pause> "Mereka mengembalikan satu orang. Dari dua ratus lima belas, cuma kamu." <short pause> "Mungkin supaya ada yang bisa bilang ke kita kalau bangunnya nggak sakit."
```
**Inggris.** At sunset, Bayu and Sekar sat on the jet's wing, their feet in the water. // Sekar was hugging the radio from the ship. // It was still playing. That old keroncong song. So this was where the Keepers had learned it. // "They gave one back. Out of two hundred and fifteen, just you." // …

### 13. 6.2 pembuka: Zainab menggali di mana, dan kenapa tidak menemukan apa-apa
- **Tempat.** `6.2.md` baris 50 / 53, bagian 1.
- **Masalah.** Di penutup, rumahnya ternyata utuh di balik bukit. Tanpa alasan, pendengar heran kenapa ia tidak pernah melihatnya. Alasannya ada di catatan `fase-3.md` baris 837: badai pasir, dan ia mengira rumahnya di sektor utara yang ia bom sendiri.
- **Ganti.**
```text
Kano. Kota yang dulu mereka bakar. <short pause> Tidak ada warna di sana. Tembok hitam. Tanah abu-abu. <short pause> Zainab menggali di sektor utara, entah sudah berapa lama. Tangannya berdarah. <short pause> Dulu sektor itu bagiannya sendiri. Badai pasir menutup segalanya. Dan ia yakin, di sinilah rumahnya.
```
**Inggris.** Kano. The city they had burned. // There was no color left. Black walls. Gray earth. // Zainab was digging in the north sector, no one knew how long. Her hands were bleeding. // That sector had been her own. The sandstorm had hidden everything. // And she was sure this was where her home had been.

### 14. 6.2 penutup: pohon mangga itu milik siapa
- **Tempat.** `6.2.md` baris 122 / 125, bagian 1.
- **Masalah.** Pendengar harus ingat satu kalimat Zainab dari 3.4. Radio menyebut "Di belakang pasar", narator tidak. Jari Zainab yang lepas dari pelatuk juga cuma ada di gambar.
- **Ganti.**
```text
Zainab sudah mengunci jet Bayu. Jarinya di pelatuk. <short pause> Lalu Hana masuk ke radio, dan mengaku. Di sektor empat, bomnya tidak mengenai apa-apa. <short pause> Ia melihat sebuah pohon mangga di bawah sana, di belakang pasar. Dan ia tidak sanggup. <long pause> Jari Zainab terlepas dari pelatuk. Ia kenal pohon itu.
```
**Inggris.** Zainab had locked onto Bayu's jet. Her finger was on the trigger. // Then Hana came on the radio, and confessed. In sector four, her bombs had hit nothing. // She had seen a mango tree down there, behind the market. And she couldn't do it. // Zainab's finger slipped from the trigger. She knew that tree.

### 15. 6.3: "Enam puluh persen yakin" tentang apa
- **Tempat.** `6.3.md` baris 121 / 124, tengah bagian 2.
- **Masalah.** Angka itu tidak pernah disebut di fase mana pun.
- **Tambah sebelum kutipannya.**
```text
… Ia bicara, dan mikrofon itu masih menyala. <short pause> Direktorat sudah lama menduga orang-orang itu masih hidup. Cuma menduga. <short pause> "Enam puluh persen yakin. Cuma itu yang kami punya." …
```
**Inggris.** … // The Directorate had long suspected those people were still alive. Only suspected. // "Sixty percent certain. That was all we had." // …

### 16. 6.3: saluran apa yang dibuka Solheim
- **Tempat.** `6.3.md` baris 151 / 154, tengah bagian 4.
- **Masalah.** Di pembuka, seluruh dunia sudah bisa mendengar Marsekal. Jadi saluran yang baru dibuka itu untuk apa? Untuk menjawab.
- **Ganti.**
```text
… Ia memasukkan sebuah kode. Semua saluran yang dulu ia tutup terbuka. Sekarang, siapa pun bisa menjawab. <short pause> "Kalau begitu, tanyakan."
```
**Inggris.** … // She entered a code. Every channel she had once shut down came back. Now anyone could answer. // "Then ask them."

### 17. 6.4 penutup: Bayu "mencabut mesin jetnya", janji siulan hilang, dan kalimat terakhir Cole tidak terdengar
- **Tempat.** `6.4.md` baris 149 / 152, bagian 1.
- **Masalah.** (a) Mencabut mesin jet sambil terbang terdengar mustahil; yang dilepas adalah mesin damarnya. (b) Siulan di 6.5 adalah tanda payung sudah siap, tetapi janjinya (`6.4-08`) cuma di radio. (c) "Siap, Bos" (`6.4-10`) adalah perpisahan Cole, dalam bahasa Indonesia, dan cuma teks. Dengan alasan yang sama dengan keputusan 2, kalimat itu pantas pindah ke cutscene.
- **Ganti dengan dua bagian.**

Bagian "Janji Cole":
```text
Di atas aurora, Cole berjanji. Kalau payungnya sudah siap, ia akan bersiul. Kali ini sungguhan. <short pause> Di batas udara, Bayu melepas mesin damar dari jetnya. Benih keempat. Ia melontarkannya, dan Cole menangkapnya. <short pause> Lalu Bayu melayang turun. Dan Cole terus naik.
```
**Inggris.** Above the aurora, Cole made a promise. // When the umbrella was ready, he would whistle. For real, this time. // At the edge of the air, Bayu released the damar engine from his jet. The fourth seed. // He launched it, and Cole caught it. // Then Bayu drifted down. And Cole kept climbing.

Bagian "Satu titik cahaya":
```text
Dari jauh sekali, suaranya masih sampai. Dalam bahasa Indonesia, dengan logat yang tetap kacau. <short pause> "Siap, Bos." <long pause> Di puncak langit, menyala satu titik cahaya. <short pause> Tiga benang emas menemukannya, dan menyatu. Seperti rangka payung.
```
**Inggris.** From very far away, his voice still reached them. In Indonesian, his accent as terrible as ever. // "Ready, boss." // At the very top of the sky, one point of light came on. // Three golden threads found it, and joined. Like the ribs of an umbrella.
- Kalau `6.4-10` dipindah, hapus dari radio supaya tidak terdengar dua kali.

### 18. 6.5 pembuka: dunia sudah tidur, dan kenapa harus Pipit
- **Tempat.** `6.5.md` baris 50 / 53, bagian 1.
- **Masalah.** Sesudah 6.3 semua orang menjawab, tetapi tidak pernah diceritakan bahwa mereka benar-benar tidur (cuma terlihat saat terbang di 6.4). "Satu pesawat yang bisa mengantarnya" juga tanpa alasan. "Lapisannya meleleh, lalu pergi" kaku.
- **Ganti.**
```text
Malam terakhir. Hampir seluruh dunia sudah tidur, di dalam cahaya. <short pause> Di kepulauan akademi, damar berpendar lembut. Tinggal satu benih. Amber Wing sudah tidak punya mesin. Cuma ada satu pesawat lagi yang bisa mengantarnya. <short pause> Sekar meletakkan tangannya di lapisan emas itu. Lapisan itu meleleh, seperti mengenalinya. Di baliknya, debu yang sama. Tambalan yang sama. Pipit. <short pause> "Halo, Nek. Nyenyak tidurnya?"
```
**Inggris.** The last night. Almost the whole world was already asleep, inside the light. // Across the academy's islands, the damar glowed softly. One seed was left. // The Amber Wing had no engine anymore. Only one other plane could carry it. // Sekar laid her hand on the layer of gold. It melted, as if it knew her. // Beneath it was the same dust. The same patches. The Pipit. // "Hello, old girl. Did you sleep well?"

---

## Sedang: Fase 5

### 19. 5.1 pembuka: pembunuh Leyla dilupakan
- **Tempat.** `5.1.md` pembuka bagian 2, sesudah "Yang tua disimpan Sekar."
- **Masalah.** 4.5 berakhir dengan Bayu tahu misil itu milik manusia. Di Fase 5 tidak ada yang bertanya lagi, sampai jawabannya datang di 6.3.
- **Tambah.** `<short pause> Namanya sudah dibersihkan. Tapi siapa yang menembak Dokter Leyla, tidak ada yang mau menjawab.`
- **Inggris.** // His name had been cleared. But who had shot down Doctor Leyla, no one would say.

### 20. 5.1 penutup: penyangkalan Zainab hilang
- **Tempat.** `5.1.md` baris 132 / 135, penutup bagian 1, sesudah "Hewan itu berkedip."
- **Masalah.** Zainab yang tidak mau percaya adalah bibit 6.2.
- **Tambah.** `<short pause> Hana melihatnya. Zainab bilang, itu cuma pantulan cahaya.`
- **Inggris.** // Hana saw it. Zainab said it was only the light.

### 21. Nasib orang di dalam kapal utama tidak pernah diceritakan
- **Tempat.** `6.0.md` baris 340 / 343, bagian 20.
- **Masalah.** Di 5.4 Bayu memecahkan Jantung, dan dari dinding kapal terdengar satu tarikan napas. Sesudah 6.0, pendengar mengerti bahwa dinding itu berisi orang, dan akan mengira Bayu membunuh jutaan orang. Naskahnya diam.
- **Usulan bawaan, boleh langsung direkam:** mereka masih tidur. Ini cocok dengan "Semua orang di dalamnya cuma tidur" dan tidak mengubah kedua akhir. Pemilik game boleh memutuskan lain.
```text
Sekar menghapus wajahnya, lalu menatap layar. Karena harus ada yang melakukannya. <short pause> Kapal utama itu masih melayang di atas sana. Gelap, tapi utuh. Di dalam dindingnya, jutaan orang masih tidur. <long pause> "Sembilan belas hari. …
```
**Inggris.** Sekar wiped her face, and turned to the screen. Because someone had to. // The main ship was still drifting up there. Dark, but whole. // Inside its walls, millions of people were still asleep. // "Nineteen days. …
- Di 6.4 yang jatuh dari orbit adalah pecahan **armada**, bukan kapal utama. Jangan disamakan di gambar.

### 22. 5.1 penutup: buku gambar Hana belum dikenalkan
- **Tempat.** `5.1.md` baris 162 / 165, bagian 3.
- **Ganti dua kalimat pertama.** `Hana sudah menggambar hewan itu. Solheim mengulurkan tangan, meminta bukunya. <short pause> Hana menyerahkannya. Itu perintah. <short pause> …`
- **Inggris.** Hana had drawn the little animal. Solheim held out her hand for the sketchbook. // Hana gave it to her. It was an order. // …

### 23. 5.4 pembuka: "Para penjaga" membocorkan nama, dan lagu kapal hilang
- **Tempat.** `5.4.md` baris 78 / 81, bagian 3.
- **Masalah.** Nama Penjaga baru boleh terdengar di 6.0 (temuan 6). "Guardians" juga bukan istilah yang dikunci ("Keepers"). Kapal yang menyanyikan lagu Bayu (`fase-5.md` baris 402), petunjuk penting, tidak disebut.
- **Ganti.**
```text
Lalu mereka masuk ke kapal utama. Sebuah lorong, setinggi gunung. Di ujungnya, Jantung yang menghidupi perisai itu. <short pause> Dindingnya bersenandung, pelan sekali. Lagu keroncong yang cuma dikenal Bayu. <short pause> Di sepanjang lorong berdiri sosok-sosok tinggi, bening seperti kaca, dengan telapak tangan terbuka. <long pause> Tidak satu pun yang menembak.
```
**Inggris.** Then they entered the main ship. // A corridor, as high as a mountain. At its end, the Heart that kept the shield alive. // The walls were humming, very softly. The old keroncong song that only Bayu knew. // All along the corridor stood tall figures, clear as glass, their palms open. // Not one of them fired.

### 24. 5.4 pembuka: abu gunung dari 1.4 tidak dijawab
- **Tempat.** `5.4.md` baris 50 / 53, bagian 1.
- **Ganti dua kalimat terakhir.** `… Perisai itu. Bukan abu gunung, seperti yang selama ini mereka dengar. <short pause> Itulah warna langit mereka.`
- **Inggris.** … // The shield. Not volcanic ash, as they had always been told. // This was the color of their sky.
- Sekalian: "terribly thin" lebih baik "impossibly thin".

### 25. 5.3: absen skuadron membingungkan kalau cuma didengar
- **Tempat.** `5.3.md` baris 128 / 131, bagian 6.
- **Masalah.** `"Harmattan!" Zainab. "Siap!"` terdengar seperti tiga orang bicara.
- **Ganti.**
```text
Peluit. Mayor Wulan naik ke atas peti, dengan papan catatannya. Seluruh geladak diam. <short pause> "Harmattan!" <short pause> Zainab berdiri tegak. "Siap!" <short pause> "Shiro!" <short pause> Hana mengangkat dagunya. "Siap!" <short pause> "Longhorn!" <short pause> Cole menjawab dalam bahasa Indonesia. Logatnya kacau. "Siap, Mayor!"
```
**Inggris.** A whistle. Major Wulan climbed onto a crate, with her clipboard. The whole deck fell silent. // "Harmattan!" // Zainab stood straight. "Ready!" // "Shiro!" // Hana lifted her chin. "Ready!" // "Longhorn!" // Cole answered in Indonesian. His accent was terrible. // "Ready, Major!"

### 26. 5.2 penutup 1a dan 1b: tidak jelas bahwa mereka terbungkus damar
- **Tempat.** `5.2.md` baris 136 / 139 dan 152 / 155.
- **Masalah.** "Lalu radionya mendesis" bisa terdengar seperti mereka mati. Cahayanya cuma ada di gambar.
- **Ganti 1a, sesudah "Lengkap."** `<long pause> Kabut di sekelilingnya berubah keemasan. Lalu radionya mendesis.`
- **Inggris.** … All there. // The mist around her turned golden. Then her radio turned to static.
- **Ganti 1b, kalimat kedua dan seterusnya.** `Di Tembok Besar, cahaya keemasan naik dari pos ke pos. Togar masih sempat bercanda di radio. Katanya, ia tidak takut. <long pause> Lalu radionya mendesis.`
- **Inggris.** On the Great Wall, golden light rose from post to post. Togar was still joking over the radio. // He said he wasn't scared. // Then his radio turned to static.

### 27. 5.2 pembuka: Togar dan Laras sudah lama tidak muncul
- **Tempat.** `5.2.md` baris 51 / 54, 65 / 68, 79 / 82.
- **Masalah.** Laras terakhir muncul di 2.2, Togar di surat 3.0. Pilihan ini cuma terasa kalau pendengar ingat mereka.
- **Ganti kalimat pertamanya.**
  - Bagian 1: `Malam, dua hari sebelum penyerangan, di ruang peta Meridian.` / Night, two days before the attack, in the Meridian's map room.
  - Bagian 2: `Yang pertama dari Tembok Besar. Togar, kawan lama dari akademi. Masih memakai topi Gilang.` / The first came from the Great Wall. Togar, an old friend from the academy. // Still wearing Gilang's cap.
  - Bagian 3: `Yang kedua dari Air Terjun Victoria. Kapten Laras, yang dulu mereka kawal di Bromo. Pesawatnya penuh pengungsi lagi.` / The second came from Victoria Falls. Captain Laras, the one they had once escorted over Bromo. // Her plane was full of refugees again.

### 28. 5.4 kredit: "Geladak itu sudah sepi" bertentangan dengan 6.0
- **Tempat.** `5.4.md` baris 229 / 232.
- **Masalah.** 6.0 menyambung langsung, dan di sana pesta masih berjalan sampai kembang api terakhir.
- **Ganti kalimat pertama.** `Di ujung geladak yang sepi, Bayu duduk sendirian, memakai lagi topi dan kacamatanya yang tua. <short pause> …`
- **Inggris.** At the quiet end of the deck, Bayu sat alone, wearing his old hat and goggles again. // …
- **Gambar (1):** tanpa pita dan gelas sisa pesta; lampu pesta terlihat jauh di belakangnya.

### 29. 6.3 dan 6.2: benih tidak pernah disebut apa
- **Tempat.** `6.2.md` baris 180 / 183, dan `6.3.md` baris 232 / 235.
- **Masalah.** Bayu melepas kekuatannya satu per satu, dan itu inti Fase 6. Di 6.1 jelas (radar), di 6.4 jelas (mesin), di dua ini tidak.
- **6.2.** `Bayu menanam benih kedua, pengunci misilnya, di antara akar pohon itu.` / Bayu planted the second seed, his missile lock, among the roots of that tree.
- **6.3.** `Bayu menanam benih ketiga, perisai jetnya, di salju.` / Bayu planted the third seed, his jet's shield, in the snow.

---

## Ringan

### 30. 6.0 bagian 2: "sesosok tubuh"
- `6.0.md` baris 84 / 87. "Sesosok tubuh" biasa dipakai berita untuk mayat. Ganti `Di dalamnya ada seseorang, dengan visor yang retak.` / Inside was someone, their visor cracked. // Around their neck, half of a red scarf.

### 31. 6.1 tengah bagian 2: "Its little robot arm"
- `6.1.md` baris 118 / 121. "Its" tidak punya rujukan. ID: `Lengan robot kapal selam itu membalik sebuah buku besar.` / The submarine's little robot arm turned the pages of a big, heavy book.

### 32. 6.2 pembuka bagian 2
- `6.2.md` baris 66 / 69. "Bayu bicara, hati-hati sekali" agak kaku. Ganti `Bayu menjawab, sangat hati-hati.` / Bayu answered, very carefully.

### 33. 6.2 penutup bagian 5: "angkanya"
- `6.2.md` baris 180 / 183. Pendengar tidak tahu angka apa. Ganti `Tidak ada yang menyebut berapa orang yang dulu di sana.` / No one said how many people had been there.

### 34. 6.3 pembuka: bagaimana mereka bisa ada di menara Direktorat
- `6.3.md` baris 50 / 53. Ganti `Pagi itu, mereka menyelinap ke menara siaran Direktorat, di puncak Alpen. <short pause> Marsekal Adiwangsa berdiri di depan mikrofon. Tanpa tongkat. Tanpa topi. Tanpa tanda pangkat.` / That morning, they slipped into the Directorate's broadcast tower, high in the Alps. // Marshal Adiwangsa stood before a microphone. // No cane. No cap. No insignia of rank.

### 35. Akhir "Siap" bagian 4: kapal dari dasar laut sekarang di pantai
- `6.5-akhir-siap.md` baris 99 / 102. Ganti `Sebuah kapal tua tergeletak miring di pasir, seperti ada yang menaruhnya di sana. KM Teratai.` / An old ship lay tilted on the sand, as if someone had set it there. The Teratai.

### 36. Akhir "Siap" bagian 6: radio di pohon, mereka di pantai
- `6.5-akhir-siap.md` baris 129 / 132. Ganti `Dari arah hutan, radio tua di kursi Pipit berderak, dan melanjutkan lagunya.` / From the forest, the old radio in the Pipit's seat crackled, and went on with its song.

### 37. Akhir "Siap" bagian 10: kalimat tanpa kata kerja
- `6.5-akhir-siap.md` baris 187 / 190. Ganti `Di kaki gunung, asap dapur mengepul. Di sana tinggal anak cucu mereka yang dulu menjawab tidak.` / At the foot of a mountain, kitchen smoke was rising. // The children's children of those who had answered no lived there now.

### 38. 5.3 bagian 1: ratusan jet di satu geladak
- `5.3.md` baris 56 / 59. Ganti `Hari penyerangan. Ratusan jet dari semua negara berjajar di geladak Meridian, sampai ke kapal-kapal di cakrawala. Sayap bertemu sayap.` / The day of the attack. // Hundreds of jets, from every nation, stood wingtip to wingtip. // Across the Meridian's deck, and on ships all the way to the horizon.

### 39. 5.2 penutup bagian 2: topi tua disimpan Sekar
- `5.2.md` baris 166 / 169. Ganti `Ia melepas topi barunya, dan memakai yang tua, yang selama ini disimpan Sekar. Sebentar saja.` / He took off his new hat, and put on the old one, the one Sekar had been keeping. // Just for a while.

### 40. 5.2 penutup 1a, Inggris: "his men"
- `5.2.md` baris 139. Pakai "Togar and his crew".

---

## Catatan gambar
- **6.1 pembuka bagian 1, gambar (1)** memperlihatkan peta dengan **lima** titik di bumi. Di 6.4 Sekar baru tahu satu titik harus di atas langit. Gambar beberapa titik saja, tanpa bisa dihitung.
- **6.0 bagian 13.** `4.6.md` baris 10 berkata ribuan orang di lembah Andes yang ikut hilang "baru dimengerti di Fase 6", tetapi tidak pernah muncul lagi. Cukup satu kilasan putih lembah itu di wajah Cole, tanpa kalimat narator.

## Enam keputusan sesi cerita
1. **Adegan narator saja (5.4, 6.1, 6.3, 6.4): setuju.** Dengan temuan 8, 17, 23, 24, dan 29.
2. **`6.1-07` sampai `6.1-13` dan `6.3-06` sampai `6.3-10` pindah ke cutscene: setuju.** Hapus dari radio dalam game, supaya tidak terdengar dua kali. Beri tahu sesi game.
3. **Narator diam di delapan gerbang sampai pilihan terakhir: setuju**, dengan syarat babak B dan C tidak bisa dilewati. Siulan, benih kelima, dan matinya mesin Pipit cuma ada di sana.
4. **Bahasa Turki diucapkan narator: setuju**, asal arti lamanya disebut dulu (temuan 3).
5. **"Baju" dengan J di 6.1, "Bayu" di akhir: setuju.** Sejalan dengan "Sajap" yang tetap dibaca J. Dengan temuan 11, kedua bacaan itu jelas untuk pendengar.
6. **Kalimat terakhir lagu dinyanyikan: setuju.**

## Dibaca sekali sebagai satu cerita utuh
Dari Prolog sampai kedua akhir, ceritanya bersambung. Yang paling kuat: 6.0 bagian 16 sampai 19, "Ruang kosong" di 6.1, "Mama di sini" di 6.2, dan "Penuh" di akhir "Siap". Jangan ditambah kata. Pengulangan "tiga kali", "kiri, kanan, kiri", dan "pelan, sopan" disengaja dan berfungsi. Penutup 6.0 dan bagian 5 akhir "Penjaga" tidak perlu diubah.

Bersih: 5.1 pembuka 1 dan 4, penutup 2; 5.2 pembuka 4, penutup 3; 5.3 bagian 2 sampai 5 dan 7 sampai 9; 5.4 penutup 2 sampai 5 dan kredit 2 dan 3; 6.0 bagian 1, 3, 4, 6 sampai 8, 11, 12, 14 sampai 19, dan 21; 6.1 pembuka 2, tengah 1 dan 5, penutup 1, 3, dan 4; 6.2 pembuka 3, penutup 2 sampai 4; 6.3 pembuka 2, tengah 3, 5, dan 6, penutup 1; 6.4 seluruh pembuka dan penutup 2; 6.5 pembuka 2 dan semua "Berpamitan"; akhir "Siap" 1 sampai 3, 5, 7 sampai 9, dan 11; seluruh akhir "Penjaga".

---

## Keputusan sesi cerita, 2026-12-29

Semua 40 temuan dan kedua catatan gambar dipakai. Yang kalimatnya berbeda dari usulan:

| Temuan | Yang diubah | Alasan |
|---|---|---|
| 2, 19, 18 | Dipecah menjadi bagian sendiri ("Jantung", "Seragam baru", "Satu benih lagi") | Bagiannya terlalu panjang |
| 8 | "Di malam pesta itu juga", bukan "Malam itu juga" | Kalimat sebelumnya bicara tentang sembilan belas hari ke depan |
| 9 | Satu mesin yang mati, dan pertanyaannya ikut disebut | Menurut naskah mesin mati satu demi satu. Pendengar harus tahu apa yang ditanyakan |
| 12 | Ditambah "Sekar bicara pelan" | Pembicaranya tidak disebut |
| 15 | "Tidak pernah yakin membacanya dengan benar", bukan "cuma menduga" | Marsekal baru saja mengaku "Kami tahu". Di `STORY.md`, 60% itu keyakinan saat membaca pesannya |
| 19 | "Tuduhan terhadapnya sudah dicabut" | Kata yang dipakai Solheim di 4.6 |
| 23 | "Lagu yang selalu disenandungkan Bayu", bukan "yang cuma dikenal Bayu" | Sekar dan kawan-kawannya sudah sering mendengarnya |

Ditambahkan saat baca ulang: 6.1 menyebut Sekar yang berhenti membaca, 6.3 menyebut Marsekal sekarang di pihak mereka, dan 6.5 menyebut "mereka yang masih terjaga", bukan "semua orang".
