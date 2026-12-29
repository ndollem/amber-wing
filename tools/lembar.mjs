// Gabungkan beberapa bidikan menjadi satu lembar: node tools/lembar.mjs keluar.webp [kolom] a.png b.png ...
import sharp from 'sharp'
const [out, ...sisa] = process.argv.slice(2), kolom = /^\d+$/.test(sisa[0]) ? Number(sisa.shift()) : 2, { width: w, height: h } = await sharp(sisa[0]).metadata()
await sharp({ create: { width: w * kolom, height: h * Math.ceil(sisa.length / kolom), channels: 3, background: '#0d0c18' } }).composite(await Promise.all(sisa.map(async (f, i) => ({ input: await sharp(f).resize(w, h, { fit: 'fill' }).toBuffer(), left: (i % kolom) * w, top: Math.floor(i / kolom) * h })))).webp({ quality: 88 }).toFile(out)
