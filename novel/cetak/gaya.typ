#let TEKS = 10.2pt
#let BARIS = 13.7pt
#let sempit(s, b, ..a) = text(font: "Barlow", stretch: 75%, size: s, ..a, b)
#let polos = [#metadata("polos")<polos>]
#let sepi = [#metadata("sepi")<sepi>]
#let ada(l) = { let h = here().page(); query(l).any(x => x.location().page() == h) }
#let kepala() = context {
  if ada(<polos>) or ada(<sepi>) { return }
  let h = here().page()
  let k = query(<judul-bab>).filter(x => x.location().page() <= h)
  if k.len() == 0 { return }
  let t = if calc.odd(h) { k.last().value } else { "Amber Wing" }
  align(center, sempit(8pt, tracking: 1.4pt, upper(t)))
}
#let kaki() = context {
  if ada(<polos>) { return }
  let h = here().page()
  if query(<judul-bab>).filter(x => x.location().page() <= h).len() == 0 { return }
  align(center, sempit(9.5pt, str(h)))
}
#set document(title: "Amber Wing")
#set page(width: 146mm, height: 206mm, binding: left,
  margin: (inside: 22mm, outside: 18mm, top: 21mm, bottom: 206mm - 21mm - 34 * BARIS + (BARIS - TEKS) - 0.05pt),
  header: kepala(), footer: kaki(), header-ascent: 5.5mm, footer-descent: 6mm)
#set text(font: "Libertinus Serif", size: TEKS, lang: "id", hyphenate: false, top-edge: 0.76em, bottom-edge: -0.24em, number-type: "old-style")
#set smartquote(enabled: false)
#set par(justify: true, leading: BARIS - TEKS, spacing: BARIS - TEKS, linebreaks: "optimized",
  justification-limits: (spacing: (min: 78%, max: 140%), tracking: (min: -0.006em, max: 0.012em)))

#let p(b) = par(first-line-indent: (amount: 4.6mm, all: true), b)
#let awal(b) = par(first-line-indent: 0pt, b)
#let titik = box(baseline: -0.5pt, stack(dir: ltr, spacing: 9pt, ..range(3).map(_ => circle(radius: 1.15pt, fill: black))))
#let jeda() = block(sticky: true, height: TEKS + BARIS, above: BARIS - TEKS, below: BARIS - TEKS, width: 100%, align(center + horizon, titik))
#let hening() = block(height: TEKS + 7 * BARIS, above: BARIS - TEKS, below: BARIS - TEKS)[]
#let isi(setel: 0, b) = { set text(spacing: 100% + setel * 2.2%, tracking: setel * 0.0016em); b } // setel -3..3: merapatkan atau melonggarkan satu bab supaya lembar teknis jatuh di halaman kiri

#let kosongkan(ke) = { set page(header: none, footer: none); pagebreak(weak: true, to: ke) }
#let bab(nomor, judul, n, kanan: false) = {
  if kanan { kosongkan("odd") } else { pagebreak(weak: true) }
  sepi
  [#metadata(judul)<judul-bab>]
  [#metadata((nomor: nomor, judul: judul, n: n))<daftar>]
  block(height: 9 * BARIS - (BARIS - TEKS), width: 100%, below: BARIS - TEKS, {
    v(1.4 * BARIS)
    if n == 0 { sempit(13pt, tracking: 3pt, upper(nomor)) } else { text(font: "Saira Stencil One", size: 34pt, top-edge: "cap-height", bottom-edge: "baseline", nomor) }
    v(if n == 0 { 9pt } else { 13pt }, weak: true)
    text(size: 21pt, style: "italic", top-edge: "cap-height", bottom-edge: "baseline", judul)
  })
}
#let bagian(a, b) = {
  kosongkan("odd"); polos
  [#metadata((bagian: a, judul: b))<daftar>]
  v(44mm)
  align(center, { sempit(12pt, tracking: 3pt, upper(a)); v(4mm); text(size: 30pt, style: "italic", b); v(9mm); titik })
}
#let halaman(n) = context { let k = query(<daftar>).filter(x => x.value.at("n", default: -1) == n); if k.len() > 0 { str(k.first().location().page()) } }
#let dua-akhir() = {
  kosongkan("odd"); polos
  [#metadata((bagian: "Dua Akhir", judul: ""))<daftar>]
  v(40mm)
  align(center, {
    text(size: 30pt, style: "italic", [Dua Akhir]); v(9mm); titik; v(10mm)
    set text(size: 11.5pt); set par(leading: 6pt)
    [Kalau Bayu diam: #emph[Pagi], halaman #halaman(37).]; v(5mm)
    [Kalau Bayu mengelak: #emph[Jaga Malam], halaman #halaman(38).]; v(10mm)
    [Keduanya sama-sama akhir yang sebenarnya.]
  })
}
// gambar halaman penuh: 110 x 165 mm di tengah kertas, halaman sendiri, teks mengalir melewatinya
#let plat(n, f) = place(top, float: true, clearance: 0pt, block(width: 100%, height: 100%, context {
  polos; [#metadata(n)<plat>]
  let dx = if calc.odd(here().page()) { 22mm } else { 18mm }
  place(top + left, dx: 18mm - dx, dy: 20.5mm - 21mm,
    if f != none { image(f, width: 110mm, height: 165mm) } else {
      rect(width: 110mm, height: 165mm, stroke: 0.6pt + luma(60%), align(center + horizon, sempit(12pt, fill: luma(45%), [Gambar #n sedang digambar])))
    })
}))
// lembar teknis di akhir bab: selalu kiri lalu kanan. sela = halaman kanan berlambang, kalau teksnya berakhir di halaman kiri
#let teknis(f, sela: false) = {
  context [#metadata((f, here().page(), here().position().y.mm()))<akhir-teks>]
  if sela { page(header: none, footer: none, { polos; align(center + horizon, image("lambang-hitam.svg", width: 20mm)) }) } else { kosongkan("even") }
  for s in ("kiri", "kanan") {
    page(margin: 0mm, header: none, footer: none, { polos; image(f + "-" + s + ".pdf", width: 146mm, height: 206mm) })
  }
}
// lembar teknis di tengah bab: teks mengalir melewatinya
#let teknis-alir(f) = for s in ("kiri", "kanan") {
  place(top, float: true, clearance: 0pt, block(width: 100%, height: 100%, {
    polos; if s == "kiri" { context [#metadata(here().page())<alir>] }
    place(top + left, dx: if s == "kiri" { -18mm } else { -22mm }, dy: -21mm, image(f + "-" + s + ".pdf", width: 146mm, height: 206mm))
  }))
}
#let depan() = {
  polos; v(52mm); align(center, image("lambang-hitam.svg", width: 34mm)); v(7mm); align(center, sempit(12pt, tracking: 3pt, [AMBER WING]))
  pagebreak(); polos; pagebreak(); polos
  v(38mm); align(center, { image("logo-hitam.svg", width: 82mm); v(9mm); text(size: 15pt, style: "italic", [Sebuah novel]); v(58mm); sempit(11.5pt, tracking: 2.2pt, [KHUSNUL KHOTIMAH]) })
  pagebreak(); polos
  set text(size: 8.6pt); set par(justify: false, leading: 4.6pt, spacing: 8pt)
  align(bottom, [
    #emph[Amber Wing]

    © 2027 Khusnul Khotimah

    Contoh tata letak, Januari 2027 \
    ISBN menyusul

    Huruf isi Libertinus Serif. Huruf judul Saira Stencil One dan Barlow Condensed.
  ])
  pagebreak(); polos
  set text(size: 10pt); set par(justify: false, leading: 4.1pt, spacing: 4.1pt)
  v(2mm); text(size: 21pt, style: "italic", [Daftar isi]); v(5mm)
  context for x in query(<daftar>) {
    let d = x.value; let h = str(x.location().page())
    if "bagian" in d { block(above: 8.6pt, below: 4.2pt, sticky: true, sempit(9.5pt, tracking: 1.4pt, upper(d.bagian + if d.judul != "" { ": " + d.judul } else { "" }))) } else {
      block(above: 3.7pt, below: 3.7pt, grid(columns: (7mm, 1fr, 9mm), [#if d.n > 0 { d.nomor }], [#if d.n == 0 [Prolog: ]#d.judul], align(right, h)))
    }
  }
}
#let belakang() = { pagebreak(weak: true) }
