// Semua teks yang tampil di layar, dua bahasa. Aturannya di docs/LOKALISASI.md.
// Di HTML: data-t="kode" (isi) atau data-t-label="kode" (aria-label). Di kode: t('kode', { angka: 3 }).
const TEXT = {
  // bersama
  'load.islands': ['Menyusun kepulauan…', 'Raising the islands…'],
  'load.canyon': ['Mengukir ngarai…', 'Carving the canyon…'],
  'load.webgl': ['Perangkat ini tidak mendukung WebGL 2.', 'This device does not support WebGL 2.'],
  'title.new': ['Mulai cerita', 'Start the story'], 'title.new.d': ['Dari Prolog, lalu misi pertama', 'From the prologue to your first mission'], 'title.next': ['Lanjutkan cerita', 'Continue the story'], 'title.all': ['Cerita', 'Story'], 'title.all.d': ['Semua misi sudah tamat', 'Every mission complete'],
  'title.list': ['Daftar misi', 'Missions'], 'title.list.d': ['Pilih misi, Hanggar', 'Pick a mission, Hangar'], 'title.free': ['Terbang bebas', 'Free flight'], 'title.free.d': ['Tanpa misi, tanpa akhir', 'No mission, no ending'], 'title.canyon.d': ['Adu cepat di antara tebing', 'Race between the cliffs'],
  'free.hint': ['Geser jari untuk mengarahkan', 'Drag to steer'], 'free.hintMouse': ['Gerakkan mouse untuk mengarahkan', 'Move the mouse to steer'],
  'title.canyon': ['Tantangan ngarai', 'Canyon challenges'],
  'btn.roll': ['Roll', 'Roll'], 'btn.fire': ['Roll, tahan untuk burner', 'Roll, hold for burner'], 'btn.burner': ['tahan: burner', 'hold: burner'],
  'btn.missile': ['Misil', 'Missile'], 'btn.flare': ['Flare', 'Flare'], 'btn.view': ['Kamera', 'Camera'], 'btn.sound': ['Suara', 'Sound'],
  'btn.brake': ['Rem', 'Brake'], 'btn.bank': ['Miring', 'Bank'], 'btn.menu': ['Menu', 'Menu'],
  'hud.hp': ['Kondisi jet', 'Jet condition'], 'hud.downs': ['Musuh jatuh {n}', 'Downed {n}'], 'hud.lite': ['ringan {n}', 'light {n}'],
  'panel.title': ['Pengaturan suara dan bahasa', 'Sound and language settings'],
  'panel.music': ['Musik: {v}', 'Music: {v}'], 'panel.sfx': ['Efek: {v}', 'Effects: {v}'], 'panel.on': ['nyala', 'on'], 'panel.off': ['mati', 'off'],
  'panel.musicVol': ['Volume musik', 'Music volume'], 'panel.sfxVol': ['Volume efek', 'Effects volume'],
  'panel.prev': ['Lagu sebelumnya', 'Previous track'], 'panel.next': ['Lagu berikutnya', 'Next track'],
  'panel.lang': ['Bahasa: Indonesia', 'Language: English'], 'panel.close': ['Tutup', 'Close'],
  // mode bebas
  'say.missile': ['Misil!', 'Missile!'], 'say.crash': ['Jatuh!', 'Crashed!'], 'say.dodged': ['Lolos!', 'Dodged!'], 'say.early': ['Terlalu cepat!', 'Too early!'],
  'say.late': ['Terlambat!', 'Too late!'], 'say.decoyed': ['Misil terkecoh', 'Missile decoyed'], 'say.roll': ['ROLL!', 'ROLL!'],
  'say.terrain': ['Misil menabrak medan', 'Missile hit the terrain'], 'say.again': ['Terbang lagi', 'Flying again'],
  // tingkat kesulitan (seluruh game)
  'level': ['Tingkat kesulitan', 'Difficulty'],
  'level.kadet': ['Kadet', 'Cadet'], 'level.pilot': ['Pilot', 'Pilot'], 'level.ace': ['Ace', 'Ace'],
  'level.kadet.d': ['Dibantu menjauhi dinding. Tanda bahaya panjang.', 'Steers you off the walls. Long warnings.'],
  'level.pilot.d': ['Sedikit bantuan. Bahaya lebih rapat.', 'Light assist. Hazards come closer together.'],
  'level.ace.d': ['Tanpa bantuan dinding. Celah sempit, tanda pendek.', 'No wall assist. Tight gaps, short warnings.'],
  // menu tantangan
  'menu.title': ['Tantangan ngarai', 'Canyon challenges'], 'menu.exit': ['Menu awal', 'Main menu'], 'menu.best': ['Rekor {t}', 'Best {t}'], 'menu.none': ['Belum ada rekor', 'No record yet'],
  'ch.latihan': ['Latihan', 'Practice'], 'ch.latihan.d': ['Tanpa bahaya. Kenali jalur dan celahnya.', 'No hazards. Learn the route and the gaps.'],
  'ch.longsor': ['Longsor', 'Landslide'], 'ch.longsor.d': ['Lihat debu di tebing, lalu pindah ke sisi lain.', 'Watch for dust on the cliff, then switch sides.'],
  'ch.dikejar': ['Dikejar', 'Pursuit'], 'ch.dikejar.d': ['Keluar dari garis merah, atau Roll saat ditembak.', 'Leave the red line, or roll as the guns open up.'],
  'ch.waktu': ['Lawan Waktu', 'Time Attack'], 'ch.waktu.d': ['Tiap gerbang menambah waktu.', 'Every gate adds time.'],
  // mode cerita: alur bersama. Dialog tidak di sini, tetapi di story/naskah.gen.ts
  'load.story': ['Menyiapkan akademi…', 'Preparing the academy…'],
  'story.phase1': ['Fase 1: Amber', 'Phase One: Amber'], 'story.phase2': ['Fase 2: Langit Jatuh', 'Phase Two: The Falling Sky'], 'story.tab': ['Fase {n}', 'Phase {n}'], 'story.soon': ['Sedang dibuat', 'In the making'], 'story.locked': ['Terkunci', 'Locked'], 'story.new': ['Belum dimainkan', 'Not played yet'],
  'story.hangar': ['Hanggar', 'Hangar'], 'hangar.count': ['Pernah diterbangkan {n}/{of}', 'Flown {n}/{of}'], 'hangar.flown': ['Terbang {n} kali', 'Flown {n} times'], 'hangar.once': ['Terbang 1 kali', 'Flown once'], 'hangar.met': ['Pernah ditemui', 'Encountered'],
  'hangar.locked': ['Terkunci', 'Locked'], 'hangar.fly': ['Terbangkan di misi {id} untuk membukanya', 'Fly mission {id} to unlock it'], 'hangar.meet': ['Muncul di misi {id}', 'Appears in mission {id}'], 'hangar.sheet': ['Blueprint {n}', '{n} blueprint'],
  'hangar.top': ['Atas', 'Top'], 'hangar.side': ['Samping', 'Side'], 'hangar.front': ['Depan', 'Front'], 'hangar.comma': [',', '.'],
  // spesifikasi di hanggar: teks contoh. Urutannya sama dengan spec.*, dipisah |
  'spec.rows': ['Awak|Mesin|Jelajah|Burner|Muatan', 'Crew|Engines|Cruise|Burner|Payload'], 'spec.good': ['Keunggulan', 'Strengths'], 'spec.note': ['Catatan', 'Notes'],
  'plane.pipit.s': ['2 kursi|1 turbojet tua|400 km/jam|600 km/jam|4 misil pinjaman', '2 seats|1 old turbojet|400 km/h|600 km/h|4 borrowed missiles'], 'plane.pipit.u': ['Menikung paling tajam|Muat di celah sempit|Mudah diperbaiki', 'Tightest turns|Fits through narrow gaps|Easy to repair'],
  'plane.alap.s': ['1 kursi|2 turbofan|470 km/jam|740 km/jam|4 misil, flare', '1 seat|2 turbofans|470 km/h|740 km/h|4 missiles, flares'], 'plane.alap.u': ['Seimbang di segala misi|Tarikan dua mesin|Flare penipu misil', 'Balanced for any mission|Twin-engine thrust|Flares fool missiles'],
  'plane.walet.s': ['1 kursi|1 turbofan|520 km/jam|880 km/jam|Tanpa misil', '1 seat|1 turbofan|520 km/h|880 km/h|No missiles'], 'plane.walet.u': ['Paling cepat di akademi|Sulit terbaca radar|Lepas landas dari air', 'Fastest in the academy|Hard to see on radar|Takes off from water'],
  'plane.angkut.s': ['4 orang|4 baling-baling|380 km/jam|Tidak ada|140 penumpang', '4 people|4 propellers|380 km/h|None|140 passengers'], 'plane.angkut.u': ['Pintu muat di ekor|Cukup landasan pendek|Aman dengan 2 mesin', 'Loading ramp in the tail|Needs only a short runway|Flies on 2 engines'],
  'plane.penjaga.s': ['Tidak diketahui|Tidak terdengar|Tidak terukur|Tidak terlihat|Tidak diketahui', 'Unknown|Not heard|Not measured|Not seen|Unknown'], 'plane.penjaga.u': ['Tanpa jendela|Tanpa sambungan pelat|Asalnya belum diketahui', 'No windows|No plate seams|Origin unknown'],
  'plane.pipit': ['Pipit', 'Pipit'], 'plane.pipit.d': ['Jet latih tua. Lambat, jujur, gampang rontok.', 'Old trainer. Slow, honest, falling apart.'],
  'plane.alap': ['Alap', 'Alap'], 'plane.alap.d': ['Tempur ringan akademi. Seimbang.', 'The academy light fighter. Balanced.'],
  'plane.walet': ['Walet', 'Walet'], 'plane.walet.d': ['Pengintai berpelampung. Cepat, tanpa misil.', 'Scout on floats. Fast, no missiles.'],
  'plane.angkut': ['Pesawat angkut', 'Transport'], 'plane.angkut.d': ['Membawa pengungsi. Tidak bisa menghindar.', 'Carries evacuees. It cannot dodge.'],
  'plane.penjaga': ['Kapal mereka', 'Their ship'], 'plane.penjaga.d': ['Tanpa jendela, tanpa suara.', 'No windows, no sound.'],
  'story.best': ['Terbaik {t}', 'Best {t}'], 'net.lost': ['Jaringan terputus. Adegan ini belum selesai diunduh.', 'Connection lost. This scene has not finished downloading.'], 'net.slow': ['Jaringan lambat. Tunggu sebentar, atau lanjut tanpa gambarnya.', 'The connection is slow. Wait a moment, or go on without the pictures.'], 'net.retry': ['Coba lagi', 'Try again'], 'net.text': ['Baca teksnya', 'Read the text'], 'story.replay': ['Ulangi cerita', 'Replay story'], 'story.over': ['{n} selesai', '{n} complete'], 'lang.pick': ['Bahasa', 'Language'], 'story.prolog': ['Tonton prolog', 'Watch the prologue'], 'story.back': ['Kembali', 'Back'], 'story.fly': ['Terbang', 'Fly'], 'story.watchEnd': ['Tonton penutup', 'Watch ending'], 'story.watch': ['Tonton pembuka', 'Watch the opening'],
  'story.from': ['Mulai dari babak', 'Start from part'], 'story.part': ['Babak {n}', 'Part {n}'], 'story.partNote': ['Langsung ke babak ini. Bintang kedua hanya bisa didapat kalau mulai dari babak 1.', 'Straight to this part. The second star can only be earned from part 1.'], 'story.loading': ['Memuat adegan', 'Loading scene'], 'story.skip': ['Lewati', 'Skip'], 'story.tap': ['Sentuh untuk lanjut', 'Tap to continue'], 'story.pause': ['Jeda', 'Pause'], 'story.resume': ['Lanjut terbang', 'Keep flying'],
  'story.gate': ['Ulang dari gerbang {n}', 'Restart from gate {n}'], 'story.restart': ['Ulang dari awal', 'Start over'], 'story.quit': ['Ke daftar misi', 'Mission list'], 'story.list': ['Daftar misi', 'Missions'], 'story.home': ['Menu awal', 'Main menu'], 'story.goal': ['Tujuan', 'Goal'],
  'story.fail': ['Waktu habis', 'Time is up'], 'story.done': ['Misi selesai', 'Mission complete'], 'story.record': ['Rekor baru', 'New record'], 'story.time': ['Waktu {t}', 'Time {t}'], 'story.rank': ['urutan {n} dari 4', 'placed {n} of 4'],
  'story.phaseEnd': ['Akhir Fase 1', 'End of Phase One'], 'story.phaseEnd2': ['Akhir Fase 2', 'End of Phase Two'], 'story.finished': ['Tamat', 'Completed'], 'story.again': ['Main lagi', 'Play again'], 'story.next': ['Lanjut', 'Continue'], 'story.radio': ['Radio', 'Radio'],
  'm1.1': ['Sayap Pinjaman', 'Borrowed Wings'], 'm1.2': ['Nilai Amber', 'Amber Grade'], 'm1.3': ['Tiga Lawan Satu', 'Three on One'], 'm1.4': ['Malam Tanpa Lampu', 'A Night Without Lights'], 'm1.5': ['Ujian Akhir', 'Final Exam'],
  'm2.1': ['Upacara', 'Ceremony'], 'm2.2': ['Jembatan Udara', 'Airlift'], 'm2.3': ['Labirin Batu', 'Stone Labyrinth'], 'm2.4': ['Elang', 'Elang'],
  'm2.1.where': ['Ibu kota di tepi laut, senja. Pesawat: Alap, tanpa senjata.', 'The capital by the sea, dusk. Plane: Alap, unarmed.'],
  'm2.1.goal': ['Lolos dari kota hidup-hidup.', 'Get out of the city alive.'],
  'm2.1.tip': ['Ikuti Raka. Jangan turun ke jalanan, dan jauhi titik-titik cahaya yang turun.', 'Follow Raka. Stay above the streets, and keep clear of the falling lights.'],
  'm2.1.star0': ['Lolos dari kota', 'Escape the city'], 'm2.1.star1': ['Semua roll berhasil', 'Every roll succeeds'], 'm2.1.star2': ['Terbang di bawah jembatan layang', 'Fly under an overpass'],
  'm2.2.where': ['Kaldera Bromo, fajar. Pesawat: Alap bersenjata.', 'The Bromo caldera, dawn. Plane: Alap, armed.'],
  'm2.2.goal': ['Kawal tiga pesawat pengungsi. Dua harus sampai.', 'Escort three refugee planes. Two must make it.'],
  'm2.2.tip': ['Arahkan jet ke musuh sampai terkunci, lalu Misil. Perhatikan ke mana mereka berbelok.', 'Point at an enemy until it locks, then press Missile. Watch which way they turn.'],
  'm2.2.star0': ['Pengungsi sampai', 'The refugees make it across'], 'm2.2.star1': ['Ketiga pesawat selamat', 'All three planes survive'], 'm2.2.star2': ['Memancing 5 musuh sekaligus ke kawah', 'Lure 5 enemies into the crater at once'],
  'm22.wave': ['{n} musuh datang!', '{n} enemies incoming!'], 'm22.come': ['Musuh', 'Enemies'], 'm22.down': ['Jatuh!', 'Down!'], 'm22.lure': ['Terkecoh uap!', 'Lost in the steam!'], 'm22.lureN': ['{n} terkecoh uap!', '{n} lost in the steam!'],
  'm22.hit': ['Kena! Jet melambat', 'Hit! The jet slows down'], 'm22.stray': ['Tembakan nyasar kena pesawat pengungsi!', 'A stray shot hit a refugee plane!'], 'm22.lost': ['Satu pesawat terbungkus', 'One plane is sealed'], 'm22.goal': ['Pancing mereka ke uap kawah', 'Lure them into the crater steam'],
  'm22.crater': ['Kawah', 'Crater'], 'm22.steamSoon': ['Uap akan menyembur', 'Steam is coming'], 'm22.steamOn': ['Uap menyembur!', 'Steam!'], 'm22.fail': ['Dua pesawat pengungsi terbungkus', 'Two refugee planes were sealed'], 'm22.again': ['Ulang gelombang ini', 'Restart this wave'],
  'm2.3.where': ['Pulau batu Raja Ampat, siang berawan. Pesawat: Walet, pengintai tanpa misil.', 'The stone islands of Raja Ampat, a cloudy day. Plane: Walet, an unarmed scout.'],
  'm2.3.goal': ['Ikuti Raka lewat labirin batu, cari musuh, lalu pulang.', 'Follow Raka through the stone labyrinth, find the enemy, then get home.'],
  'm2.3.tip': ['Tetap di bawah puncak pulau. Tahan Rem di bagian sempit. Kalau Raka menggoyang sayap, balas: kiri, kanan, kiri.', 'Stay below the island tops. Hold Brake in tight spots. When Raka rocks his wings, answer: left, right, left.'],
  'm2.3.star0': ['Pulang membawa kabar', 'Bring the news home'], 'm2.3.star1': ['Meter Terlihat tidak pernah lewat separuh', 'Never let the Seen meter pass halfway'], 'm2.3.star2': ['Membalas ketiga salam sayap', 'Answer all three wing salutes'],
  'm23.first': ['Terbang rendah. Ikuti Raka', 'Fly low. Follow Raka'], 'm23.seen': ['Terlihat', 'Seen'], 'm23.high': ['Terlalu tinggi! Turun', 'Too high! Get down'], 'm23.lamp': ['Kena lampu sorot! Menyingkir', 'In the searchlight! Get out'], 'm23.rope': ['Kena sulur! Mereka merasakannya', 'You hit a strand! They felt it'],
  'm2.4.where': ['Akademi, senja, hujan abu. Pesawat: Alap bersenjata.', 'The academy at dusk, ash falling. Plane: Alap, armed.'],
  'm2.4.goal': ['Tahan mereka sampai kapal terakhir pergi.', 'Hold them off until the last ship is away.'],
  'm2.4.tip': ['Satu tugas setiap kali, tertulis di kiri atas. Pertama lindungi kapal, lalu lindungi Raka.', 'One task at a time, shown at the top left. First protect the ship, then protect Raka.'],
  'm2.4.star0': ['Kapal terakhir pergi', 'The last ship gets away'], 'm2.4.star1': ['Meter kapal dan Raka tidak lewat separuh', 'Keep the ship and Raka meters below half'], 'm2.4.star2': ['Membalas salam sayap', 'Answer the wing salute'],
  'm24.briefA': ['Tembak kapal besar sebelum sampai ke feri. Dua misil tiap kapal', 'Shoot the big ships before they reach the ferry. Two missiles each'], 'm24.briefB': ['Sekarang lindungi Raka. Tembak yang mengejarnya', 'Now protect Raka. Shoot whoever is chasing him'],
  'm24.taskShip': ['Lindungi kapal', 'Protect the ship'], 'm24.taskRaka': ['Lindungi Raka', 'Protect Raka'], 'm24.taskMe': ['Kamu dikejar', 'You are being chased'], 'm24.wait': ['Kapal terakhir hampir siap', 'The last ship is almost ready'],
  'm24.sealed': ['Terbungkus {n}%', 'Sealed {n}%'], 'm24.pressed': ['Terdesak {n}%', 'Cornered {n}%'], 'm24.count': ['Serangan {n} dari {m}', 'Attack {n} of {m}'],
  'm24.wave': ['Serangan {n} dari {way}!', 'Attack {n}, {way}!'], 'm24.front': ['depan', 'ahead'], 'm24.behind': ['belakang', 'behind you'], 'm24.fromLeft': ['kiri', 'on your left'], 'm24.fromRight': ['kanan', 'on your right'], 'm24.clear': ['Serangan {n} dipukul mundur!', 'Attack {n} driven back!'],
  'm24.big': ['Kapal besar, {m} m lagi', 'Big ship, {m} m to go'], 'm24.harm': ['Membungkus feri! Tembak', 'Sealing the ferry! Shoot'], 'm24.chaser': ['Pengejar Raka', "Raka's chaser"], 'm24.again': ['Kena! Sekali lagi', 'Hit! One more'],
  'm24.stalk': ['Raka dikejar! Tembak pengejarnya', 'Raka is being chased! Shoot his chasers'], 'm24.hunted': ['Kamu dikejar! Belok kiri saat Raka memanggil', 'You are being chased! Break left when Raka calls'], 'm24.left': ['Kiri!', 'Left!'], 'm24.cover': ['Raka menutupimu!', "Raka's got you covered!"],
  'm24.ship': ['Kapal terakhir', 'Last ship'], 'm24.dock': ['Feri', 'Ferry'], 'm24.go': ['Pergi. Ikuti kapal terakhir', 'Go. Follow the last ship'], 'm24.fail': ['Feri terbungkus', 'The ferry was sealed'], 'm24.caught': ['Raka tertangkap', 'Raka was caught'], 'm24.retry': ['Ulang dari babak ini', 'Retry this part'],
  'm23.crack': ['Celah sempit: Rem dulu, lalu tahan Miring', 'Narrow gap: Brake first, then hold Bank'], 'm23.brake': ['Bagian sempit: tahan Rem', 'Tight spot: hold Brake'], 'm23.run': ['Pulang! Tetap rendah', 'Go home! Stay low'], 'm23.caught': ['Mereka menemukanmu', 'They found you'], 'm23.rock': ['Menabrak batu', 'You hit the rock'], 'm23.again': ['Ulang dari titik terakhir', 'Retry from the last point'],
  'm21.rise': ['Cahayanya naik! Tetap di atasnya', 'The light is rising! Stay above it'], 'm21.up': ['Naik!', 'Climb!'], 'm21.under': ['Lewat bawah jembatan!', 'Under the overpass!'], 'm21.bridge': ['Menabrak titian!', 'Hit a skybridge!'], 'm21.wall': ['Menggores gedung!', 'Scraped a building!'],
  'm21.crane': ['Menabrak derek!', 'Hit a crane!'], 'm21.frozen': ['Menabrak benda beku!', 'Hit something frozen!'], 'm21.vine': ['Kena sulur!', 'Hit a strand!'], 'm21.strand': ['Sulur! Atas atau bawah', 'Strands! Over or under'], 'm21.surge': ['Semburan! Pindah sisi', 'Surge! Switch sides'], 'm21.surgeUp': ['Semburan! Naik', 'Surge! Climb'],
  'm21.fromG': ['Ulang dari sesudah gedung biru', 'Restart past the blue building'], 'm21.wrapped': ['Terbungkus cahaya', 'Caught in the light'], 'm21.fromB': ['Ulang dari kota yang diam', 'Restart from the silent city'], 'm21.fromC': ['Ulang dari pengejaran', 'Restart from the chase'], 'm21.fromD': ['Ulang dari celah gedung', 'Restart from the narrow streets'],
  'm1.1.where': ['Kepulauan akademi, siang. Pesawat: Pipit, jet latih tua.', 'Academy islands, midday. Plane: Pipit, an old trainer.'],
  'm1.1.goal': ['Lewati 8 gerbang dan capai finis sebelum waktu habis.', 'Fly through 8 gates and reach the finish before time runs out.'],
  'm1.1.tip': ['Geser jari untuk mengarahkan. Tahan Roll untuk afterburner, tetapi lepas sebelum mesin kepanasan.', 'Drag to steer. Hold Roll for the afterburner, but let go before the engine overheats.'],
  'm1.1.star0': ['Sampai finis', 'Reach the finish'], 'm1.1.star1': ['Finis di depan Gilang', 'Finish ahead of Gilang'], 'm1.1.star2': ['Lewat jalan pintas', 'Take the shortcut'],
  'm1.2.where': ['Lapangan tembak pesisir, pagi. Pesawat: Pipit bersenjata.', 'Coastal firing range, morning. Plane: armed Pipit.'],
  'm1.2.goal': ['Lewati lintasan rendah, lalu hancurkan 5 sasaran dengan misil yang kamu bawa.', 'Fly the low-level run, then destroy 5 targets with the missiles you carry.'],
  'm1.2.tip': ['Tembak dari kamera atas. Untuk sasaran bergerak, bidik di depannya. Tunggu kabut lewat. Tidak ada isi ulang.', 'Shoot from the view above. For moving targets, aim ahead of them. Let the fog pass. There are no reloads.'],
  'm1.2.star0': ['Semua sasaran hancur', 'Destroy every target'], 'm1.2.star1': ['Tanpa meleset', 'Never miss'], 'm1.2.star2': ['Lapangan tembak di bawah 90 detik', 'Clear the range in under 90 seconds'],
  'm1.3.where': ['Di atas selat, senja. Pesawat: Alap, jet tempur ringan.', 'Above the strait, dusk. Plane: Alap, a light fighter.'],
  'm1.3.goal': ['Bertahan 2 menit dari misil latihan tiga senior. Kena 3 kali berarti gagal.', 'Survive 2 minutes of training missiles from three seniors. Three hits and you are out.'],
  'm1.3.tip': ['Dengar nadanya: makin rapat, makin dekat. Tekan Roll saat nadanya paling tinggi. Kalau misilnya dua, pakai Flare.', 'Listen to the tone: the faster it beeps, the closer it is. Press Roll when it is at its highest. If there are two, use a Flare.'],
  'm1.3.star0': ['Bertahan 2 menit', 'Survive 2 minutes'], 'm1.3.star1': ['Tidak kena sama sekali', 'Never get hit'], 'm1.3.star2': ['Mengunci Raka', 'Lock on to Raka'],
  'm1.4.where': ['Laut di sekitar akademi, malam tanpa bulan. Pesawat: Alap.', 'The sea around the academy, a moonless night. Plane: Alap.'],
  'm1.4.goal': ['Terbang ke mercusuar pertama, lalu pulang mengikuti mercusuar sampai landasan.', 'Fly to the first lighthouse, then follow the lighthouses home to the runway.'],
  'm1.4.tip': ['Hitung kedipnya: satu, dua, tiga, empat, lima. Terbang rendah di bawah abu, dan awas karang.', 'Count the flashes: one, two, three, four, five. Stay low under the ash, and watch for rocks.'],
  'm1.4.star0': ['Pulang ke landasan', 'Make it home to the runway'], 'm1.4.star1': ['Tanpa salah arah', 'Never take a wrong turn'], 'm1.4.star2': ['Tanpa mengulang', 'Without a restart'],
  'm1.5.where': ['Gunung api di laut selatan, badai. Pesawat: Alap.', 'The volcano in the southern sea, a storm. Plane: Alap.'],
  'm1.5.goal': ['Ujian terakhir: terbang dalam formasi melewati 4 gerbang mengelilingi gunung.', 'The last exam: fly in formation through 4 gates around the mountain.'],
  'm1.5.tip': ['Yang keluar jalur dinyatakan gugur.', 'Anyone who leaves the course fails.'],
  'm1.5.star0': ['Raka pulang', 'Raka makes it home'], 'm1.5.star1': ['Raka mendarat tanpa goresan', 'Raka lands without a scratch'], 'm1.5.star2': ['Tidak pernah kehilangan Raka', 'Never lose sight of Raka'],
  'm15.grade': ['NILAI', 'GRADE'], 'm15.keep': ['Jaga jarak. Tahan Rem kalau terlalu jauh', 'Keep your distance. Hold Brake if you are too far'], 'm15.slow': ['Rem!', 'Brake!'], 'm15.fast': ['Lebih cepat!', 'Faster!'],
  'm15.gap': ['Celah abu', 'Gap in the ash'], 'm15.hot': ['Udara panas', 'Hot air'], 'm15.on': ['Lurus', 'Onward'], 'm15.runway': ['Landasan', 'Runway'],
  'm15.hitRock': ['Raka kena!', 'Raka was hit!'], 'm15.hitAsh': ['Raka masuk kolom abu!', 'Raka went through an ash column!'], 'm15.steep': ['Terlalu curam untuk Raka!', 'Too steep for Raka!'],
  'm15.passed': ['LULUS. Raka Adiwangsa tidak kembali.', 'PASSED. Raka Adiwangsa did not return.'], 'm15.gone': ['Raka kehilangan lampumu', 'Raka lost your light'], 'm15.lowRaka': ['Raka terlalu rendah', 'Raka was too low'],
  'm15.broken': ['Jetmu rusak parah', 'Your jet is too badly damaged'],
  'm15.z.batu': ['Batu pijar! Jauhi garis tandanya', 'Falling rocks! Stay off the marked lines'], 'm15.z.abu': ['Kolom abu bergeser, cari jalan di antaranya', 'The ash columns drift, find a way between'], 'm15.z.tiang': ['Tiang batu: lewat celah yang menyala', 'Rock pillars: take the glowing gap'],
  'm15.z.lava': ['Lautnya mendidih! Lewat di sampingnya', 'The sea is boiling! Go around'], 'm15.z.petir': ['Petir! Jauhi garis yang berkedip', 'Lightning! Avoid the blinking lines'],
  'm15.h.batu': ['Kena batu!', 'Hit by a rock!'], 'm15.h.gedung': ['Menabrak bangunan!', 'Hit a building!'], 'm15.h.tiang': ['Menyenggol tiang batu!', 'Clipped a pillar!'], 'm15.h.lava': ['Kena semburan lava!', 'Caught in the lava!'], 'm15.h.petir': ['Tersambar petir!', 'Struck by lightning!'],
  'm15.fromB': ['Ulang dari gerbang kedua', 'Restart from the second gate'], 'm15.fromC': ['Ulang dari tempat Raka ditemukan', 'Restart from where you found Raka'], 'm15.fromD': ['Ulang dari atas awan', 'Restart above the clouds'],
  'm14.first': ['Menuju mercusuar pertama', 'Head for the first lighthouse'], 'm14.right': ['Benar, {n} kedip', 'That is it, {n} flashes'], 'm14.wrong': ['Bukan yang itu', 'Not that one'], 'm14.land': ['Landasan menyala: turun ke sana', 'The runway is lit: bring it down'],
  'm14.ash': ['Masuk abu, turun!', 'You are in the ash, get lower!'], 'm14.speed': ['LAJU', 'SPD'], 'm14.alt': ['TINGGI', 'ALT'], 'm14.fuel1': ['BBM', 'FUEL'], 'm14.low': ['BBM TIPIS', 'LOW FUEL'],
  'm14.seek': ['Cari: {n} kedip', 'Find: {n} flashes'], 'm14.home': ['Cari landasan', 'Find the runway'], 'm14.rock': ['Menabrak karang', 'Hit a rock'], 'm14.fuel': ['Bahan bakar habis', 'Out of fuel'], 'm14.again': ['Ulang dari mercusuar terakhir', 'Restart from the last lighthouse'],
  'm13.start': ['Bertahan 2 menit!', 'Survive 2 minutes!'], 'm13.hold': ['Bertahan', 'Survive'], 'm13.lockGoal': ['Kunci Raka saat ia di depan', 'Lock Raka when he is in front'], 'm13.lamp': ['MISIL', 'MISSILE'], 'm13.lamp2': ['MISIL x{n}', 'MISSILE x{n}'],
  'm13.hit': ['Kena cat! {n} dari 3', 'Paint hit! {n} of 3'], 'm13.locked': ['Raka terkunci!', 'Raka locked!'], 'm13.done': ['Dua menit!', 'Two minutes!'], 'm13.out': ['Kena tiga kali', 'Hit three times'], 'm13.again': ['Ulang dari menit kedua', 'Restart from the second minute'],
  'm12.run': ['Lintasan rendah', 'Low-level run'], 'm12.dive': ['Terbang rendah: tekan turun', 'Fly low: push down'], 'm12.low': ['Bagus! Tinggal {n}', 'Good! {n} to go'], 'm12.lowMiss': ['Terlalu tinggi atau melenceng, +{t} detik', 'Too high or off line, +{t} sec'],
  'm12.open': ['Lapangan tembak dibuka!', 'The range is open!'], 'm12.closed': ['Lapangan tembak belum dibuka', 'The range is not open yet'], 'm12.fog': ['Tertutup kabut, tunggu lewat', 'Hidden by fog, let it pass'], 'm12.again': ['Ulang dari lapangan tembak', 'Restart from the range'],
  'm12.targets': ['Sasaran', 'Targets'], 'm12.shed': ['Gudang tua', 'Old shed'], 'm12.camera': ['Pakai kamera atas dulu', 'Use the view from above first'], 'm12.aim': ['Geser bidikan, lalu tekan Misil', 'Slide the aim, then press Missile'],
  'm12.tepat': ['Kena telak!', 'Direct hit!'], 'm12.pinggir': ['Kena pinggirnya', 'Just caught it'], 'm12.meleset': ['Meleset', 'Missed'], 'm12.blast': ['Gudangnya meledak!', 'The shed went up!'], 'm12.empty': ['Misil habis', 'Out of missiles'],
  'm11.rank': ['{n}/4', '{n}/4'], 'm11.gate': ['Gerbang {a}/8', 'Gate {a}/8'], 'm11.toFinish': ['Menuju finis', 'To the finish'], 'm11.line': ['Finis', 'Finish'], 'm11.normal': ['Jalan biasa', 'Normal way'], 'm11.cut': ['Selat', 'Strait'],
  'm11.plus': ['+{t} detik', '+{t} sec'], 'm11.miss': ['Gerbang terlewat, -{t} detik', 'Missed the gate, -{t} sec'], 'm11.strait': ['Lolos lewat selat!', 'Through the strait!'], 'm11.cough': ['Mesin kepanasan!', 'Engine overheated!'],
  'm11.steer': ['Geser jari untuk mengarahkan', 'Drag to steer'], 'm11.steerMouse': ['Gerakkan mouse untuk mengarahkan', 'Move the mouse to steer'], 'm11.toMark': ['Terbang ke penanda kuning', 'Fly to the yellow marker'], 'm11.boost': ['Tahan Roll untuk melaju', 'Hold Roll to speed up'], 'm11.boostMouse': ['Tahan klik untuk melaju', 'Hold the button to speed up'], 'm11.finish': ['Finis! Urutan {n}', 'Finished! Place: {n}'],
  // hud ngarai
  'hud.count': ['Gerbang {a}/{b}\nSenggolan {c}  Jatuh {d}', 'Gate {a}/{b}\nScrapes {c}  Crashes {d}'],
  'hud.rear': ['BELAKANG', 'REAR'],
  'say.low': ['Terlalu rendah!', 'Too low!'], 'say.wrong': ['Berbalik arah!', 'Wrong way!'],
  'say.slot': ['Celah! Tahan Miring', 'Gap! Hold Bank'], 'say.wing': ['Sayap tersangkut!', 'Wing caught!'],
  'say.left': ['Tajam ke kiri: Rem', 'Sharp left: Brake'], 'say.right': ['Tajam ke kanan: Rem', 'Sharp right: Brake'],
  'say.rocks.l': ['<< Batu! Ke kiri', '<< Rocks! Go left'], 'say.rocks.r': ['Batu! Ke kanan >>', 'Rocks! Go right >>'],
  'say.slide.l': ['<< Longsor! Ke kiri', '<< Landslide! Go left'], 'say.slide.r': ['Longsor! Ke kanan >>', 'Landslide! Go right >>'],
  'say.rock': ['Kena batu!', 'Hit by a rock!'], 'say.shot': ['Tertembak!', 'Hit!'], 'say.chase': ['Ada yang mengejar!', 'Someone is on your tail!'],
  'say.plus': ['+{t} detik', '+{t} sec'],
  'end.done': ['Selesai {t}', 'Finished {t}'], 'end.record': ['Rekor baru! {t}', 'New record! {t}'], 'end.time': ['Waktu habis', 'Time is up'],
  'end.stats': ['Senggolan {c}, jatuh {d}', 'Scrapes {c}, crashes {d}'], 'end.gates': ['Sampai gerbang {a} dari {b}', 'Reached gate {a} of {b}'],
  'end.again': ['Ulangi', 'Retry'], 'end.menu': ['Pilih tantangan', 'Challenges'],
} satisfies Record<string, [id: string, en: string]>
export type Key = keyof typeof TEXT
export type Lang = 'id' | 'en'

const KEY = 'amber-wing.bahasa'
let lang: Lang = 'id' // bahasa awal selalu Indonesia; pilihan pemain diingat
try { const v = localStorage.getItem(KEY); if (v === 'id' || v === 'en') lang = v } catch { /* bahasa awal */ }
if (typeof location !== 'undefined') { const v = new URLSearchParams(location.search).get('bahasa'); if (v === 'id' || v === 'en') lang = v }

export const t = (key: Key, vars: Record<string, string | number> = {}) => TEXT[key][lang === 'id' ? 0 : 1].replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''))
export const currentLang = () => lang

const listeners = new Set<() => void>()
/** dipanggil setiap bahasa diganti (dan sekali sekarang) */
export function onLang(f: () => void, signal?: AbortSignal) { listeners.add(f); f(); signal?.addEventListener('abort', () => listeners.delete(f)) }
export function setLang(v: Lang) { lang = v; try { localStorage.setItem(KEY, v) } catch { /* tidak apa-apa */ } translate(); for (const f of [...listeners]) f() }
/** isi semua elemen bertanda data-t */
export function translate() {
  document.documentElement.lang = lang
  for (const n of document.querySelectorAll<HTMLElement>('[data-t]')) if (n.dataset.t! in TEXT) /* cutscene juga memakai data-t, untuk jamnya */ n.textContent = t(n.dataset.t as Key)
  for (const n of document.querySelectorAll<HTMLElement>('[data-t-label]')) n.setAttribute('aria-label', t(n.dataset.tLabel as Key))
  for (const n of document.querySelectorAll<HTMLElement>('[data-lang]')) n.setAttribute('aria-pressed', String(n.dataset.lang === lang))
}
