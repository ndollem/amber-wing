#!/usr/bin/env python3
"""Pemeriksa antrean CX. Hanya membaca, tidak pernah menulis apa pun.

Claude, sebelum push : python3 antrean-cx/cek.py
CX, tiap kali jalan  : git show origin/BRANCH:antrean-cx/cek.py | python3 - --dari origin/BRANCH

Baris terakhir selalu KEPUTUSAN: BERHENTI, TANDAI_GAGAL <id>, atau KERJAKAN <id>.
Kode keluar 1 kalau antrean atau status salah.
"""
import argparse
import json
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone

WIB = timezone(timedelta(hours=7))  # Asia/Jakarta, tanpa musim panas
CX = "origin/codex/manga"
STATUS = "antrean-cx/status.json"
MAKS_ULANG, JAM_MACET = 1, 2  # antrean hanya boleh memperkecil
MAKS_KERJA = 6  # gambar per pekerjaan, supaya selesai jauh sebelum JAM_MACET
KOLOM_ATAS = {"jeda", "berlaku_sampai", "batas", "pekerjaan"}
KOLOM_BATAS = {"pekerjaan_per_jalan", "gambar_per_hari", "ulang_per_gambar"}
KOLOM_KERJA = {"id", "status", "branch", "commit", "baca", "hasil", "jumlah_gambar"}
KOLOM_STATUS = {"id", "jalan", "status", "mulai", "selesai", "gambar_dibuat", "catatan"}

salah, ingat = [], []
tunggu = {}  # id -> gambar acuan yang masih harus dibuat pekerjaan sebelumnya


def git(*arg):
    h = subprocess.run(["git", *arg], capture_output=True, text=True)
    return h.stdout if h.returncode == 0 else None


isi_ref = {}  # ref -> semua jalur berkasnya, supaya tidak memanggil git untuk tiap berkas


def ada(ref, path):
    if ref not in isi_ref:
        isi_ref[ref] = set((git("ls-tree", "-r", "--name-only", "-z", ref) or "").split("\0"))
    return path in isi_ref[ref]


def bulat(x):
    return isinstance(x, int) and not isinstance(x, bool) and x >= 0


def jalur_aman(p):
    return isinstance(p, str) and re.fullmatch(r"manga/[\w./-]+", p) and ".." not in p


def waktu(t):
    try:
        w = datetime.fromisoformat(t)
        return w.astimezone(WIB) if w.tzinfo else None
    except (TypeError, ValueError):
        return None


def selesai(keputusan, alasan=""):
    for s in salah:
        print("SALAH:", s)
    for s in ingat:
        print("PERINGATAN:", s)
    print("KEPUTUSAN:", keputusan + (f" ({alasan})" if alasan else ""))
    sys.exit(1 if salah else 0)


def periksa_antrean(a):
    if not isinstance(a, dict) or set(a) != KOLOM_ATAS:
        return salah.append("kolom teratas antrean harus persis " + ", ".join(sorted(KOLOM_ATAS)))
    if not isinstance(a["jeda"], bool):
        salah.append("jeda harus true atau false")
    try:
        datetime.strptime(a["berlaku_sampai"], "%Y-%m-%d")
    except (TypeError, ValueError):
        salah.append("berlaku_sampai harus TTTT-BB-HH")
    b = a["batas"]
    if not isinstance(b, dict) or set(b) != KOLOM_BATAS or not all(
            bulat(v) or (n == "gambar_per_hari" and v is None) for n, v in b.items()):
        salah.append("batas harus berisi angka, atau null untuk gambar_per_hari tanpa batas: " + ", ".join(sorted(KOLOM_BATAS)))
    elif b["pekerjaan_per_jalan"] != 1 or b["ulang_per_gambar"] > MAKS_ULANG:
        salah.append(f"batas lebih longgar dari 1 pekerjaan dan {MAKS_ULANG} ulangan")
    if not isinstance(a["pekerjaan"], list):
        return salah.append("pekerjaan harus daftar")
    id_ada, hasil_ada = set(), set()
    for k in a["pekerjaan"]:
        if not isinstance(k, dict) or set(k) - {"ganti"} != KOLOM_KERJA:
            salah.append("kolom pekerjaan harus persis " + ", ".join(sorted(KOLOM_KERJA)))
            continue
        i = k["id"]
        if not isinstance(i, str) or not re.fullmatch(r"[a-z0-9][a-z0-9.-]*", i):
            salah.append(f"id tidak sah: {i!r}")
            continue
        if i in id_ada:
            salah.append(f"id dobel: {i}")
        id_ada.add(i)
        if k["status"] not in ("siap", "menunggu", "ditutup"):
            salah.append(f"{i}: status harus siap, menunggu, atau ditutup")
        baca, hasil = k["baca"], k["hasil"]
        if not (isinstance(baca, list) and baca and all(map(jalur_aman, baca))):
            salah.append(f"{i}: baca harus daftar berkas di manga/")
            continue
        if not (isinstance(hasil, list) and hasil and all(jalur_aman(p) and p.endswith(".png") for p in hasil)):
            salah.append(f"{i}: hasil harus daftar .png di manga/")
            continue
        ganti = k.get("ganti", {})
        if not periksa_ganti(i, ganti, hasil):
            continue
        for p in hasil if k["status"] != "ditutup" else ():  # hasil pekerjaan ditutup boleh dipakai penggantinya
            if p in hasil_ada and p not in ganti:
                salah.append(f"{i}: hasil dipakai dua kali, {p}")
            hasil_ada.add(p)
        if k["jumlah_gambar"] != len(hasil) or not bulat(k["jumlah_gambar"]):
            salah.append(f"{i}: jumlah_gambar tidak sama dengan banyaknya hasil")
        elif len(hasil) > MAKS_KERJA:
            salah.append(f"{i}: terlalu besar, paling banyak {MAKS_KERJA} gambar, pecah dulu")
        if k["status"] != "ditutup":
            periksa_berkas(k, hasil_ada - set(hasil))


def periksa_ganti(i, ganti, hasil):
    """Gambar lama yang ditolak: nama lama -> nama simpanannya. Hanya untuk hasil pekerjaan ini dan versi-1-nya."""
    boleh = {p for h in hasil for p in (h, h[:-4] + "-versi-1.png")}
    if not isinstance(ganti, dict) or not all(
            jalur_aman(b) and b.endswith(".png") and b not in boleh and b.rpartition("/")[0] == a.rpartition("/")[0]
            for a, b in ganti.items()) or set(ganti) - boleh or len(set(ganti.values())) != len(ganti):
        salah.append(f"{i}: ganti hanya boleh memindahkan hasil pekerjaan ini ke nama baru di folder yang sama")
        return False
    for a, b in ganti.items():
        if not ada(CX, a) and not ada(CX, b):
            salah.append(f"{i}: gambar lama tidak ada di codex/manga, {a}")
    return True


def periksa_berkas(k, sebelumnya):
    i, br, c = k["id"], k["branch"], k["commit"]
    if not isinstance(br, str) or not re.fullmatch(r"claude/[\w.-]+", br):
        return salah.append(f"{i}: branch harus claude/...")
    if not isinstance(c, str) or not re.fullmatch(r"[0-9a-f]{40}", c):
        return salah.append(f"{i}: commit harus 40 huruf dan angka")
    if git("merge-base", "--is-ancestor", c, f"origin/{br}") is None:
        return salah.append(f"{i}: commit tidak ada di origin/{br}")
    # baca, lalu berkas prompt yang disebut di dalamnya, lalu gambar acuannya
    antre, lihat = list(k["baca"]), set()
    while antre:
        p = antre.pop()
        if p in lihat:
            continue
        lihat.add(p)
        if not ada(c, p):
            if {p.replace("-versi-1.png", ".png"), re.sub(r"(-v\d+)?-versi-1\.png$", ".png", p)} & set(k["hasil"]) or p in k.get("ganti", {}).values() or (p not in k["baca"] and ada(CX, p)):
                continue
            if p in sebelumnya:
                tunggu.setdefault(i, []).append(p)
            else:
                salah.append(f"{i}: berkas tidak ada, {p}")
        elif p.endswith(".txt"):
            antre += re.findall(r"manga/[\w./-]+?\.(?:png|jpg|txt)\b", git("show", f"{c}:{p}") or "")


def baca_status():
    if not ada(CX, STATUS):
        if git("log", "-1", "--format=%h", CX, "--", STATUS):
            salah.append("status.json pernah ada tetapi sekarang hilang")
        return []
    try:
        s = json.loads(git("show", f"{CX}:{STATUS}"))
        daftar = s["pekerjaan"]
        assert isinstance(daftar, list)
    except (ValueError, KeyError, TypeError, AssertionError):
        salah.append("status.json tidak bisa dibaca")
        return []
    id_ada = set()
    for k in daftar:
        if not isinstance(k, dict) or not isinstance(k.get("id"), str) or set(k) - KOLOM_STATUS:
            salah.append("catatan status tidak dikenal")
            return []
        if k["id"] in id_ada:
            salah.append(f"id dobel di status: {k['id']}")
        id_ada.add(k["id"])
        if k.get("status") not in ("dikerjakan", "selesai", "gagal", "tertunda"):
            salah.append(f"{k['id']}: nilai status tidak dikenal")
        if not waktu(k.get("mulai")):
            salah.append(f"{k['id']}: waktu mulai tidak sah (perlu zona, contoh +07:00)")
    return daftar


def dipakai_hari_ini(daftar, kerja, kini):
    """Gambar hari ini. Yang tidak pasti dihitung penuh beserta ulangannya."""
    n = 0
    for s in daftar:
        m, t = waktu(s.get("mulai")), waktu(s.get("selesai"))
        if s.get("status") != "dikerjakan" and m and t and kini.date() not in (m.date(), t.date()):
            continue
        k = kerja.get(s["id"])
        cadangan = k["jumlah_gambar"] * (1 + MAKS_ULANG) if k else MAKS_KERJA * (1 + MAKS_ULANG)
        if s.get("status") == "dikerjakan" or not bulat(s.get("gambar_dibuat")):
            n += cadangan
        else:
            jejak = [p for h in (k["hasil"] if k else []) for p in (h, h[:-4] + "-versi-1.png") if ada(CX, p)]
            n += max(s["gambar_dibuat"], len(jejak))
    return n


def manual_hari_ini(a, kini):
    """Gambar yang diminta langsung di chat CX: PNG baru di codex/manga di luar antrean."""
    antre = {p for k in a["pekerjaan"] for h in k["hasil"] for p in (h, h[:-4] + "-versi-1.png")}
    log = git("log", f"--since={kini:%Y-%m-%d}T00:00:00+07:00", "--no-merges", "--diff-filter=A", "--no-renames",
              "--name-only", "--format=penulis:%an", CX, "--", "manga")
    penulis, baru = "", set()
    for b in (log or "").splitlines():
        if b.startswith("penulis:"):
            penulis = b[8:]
        elif b.endswith(".png") and penulis != "Claude":
            baru.add(b)
    return len(baru - antre)


def periksa_klon(kini):
    """Di klon dangkal, semua PNG lama terlihat baru di commit batasnya. Bahaya kalau batas itu dari hari ini."""
    try:
        with open((git("rev-parse", "--git-path", "shallow") or "").strip(), encoding="utf-8") as f:
            batas = f.read().split()
    except OSError:
        return
    for c in batas:
        t = (git("log", "-1", "--no-walk", "--format=%cI", c) or "").strip()
        if not waktu(t) or waktu(t).date() >= kini.date():
            return salah.append("klon tidak lengkap, jalankan dulu: git fetch --unshallow origin")


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--dari", help="baca antrean dari ref git, contoh origin/claude/...; tanpa ini dari folder kerja")
    p.add_argument("--tanpa-fetch", action="store_true")
    o = p.parse_args()
    if not o.tanpa_fetch and git("fetch", "-q", "origin", "+refs/heads/*:refs/remotes/origin/*") is None:
        salah.append("git fetch gagal, data mungkin sudah lama")
    try:
        if o.dari:
            teks = git("show", f"{o.dari}:antrean-cx/antrean.json")
        else:
            with open("antrean-cx/antrean.json", encoding="utf-8") as f:
                teks = f.read()
        a = json.loads(teks)
    except (OSError, ValueError, TypeError) as e:
        salah.append(f"antrean tidak bisa dibaca: {e}")
        selesai("BERHENTI", "antrean rusak")
    periksa_antrean(a)
    if not salah and a["batas"]["gambar_per_hari"] is not None:
        periksa_klon(datetime.now(WIB))  # hanya perlu kalau gambarnya dihitung
    daftar = baca_status()
    if salah:
        selesai("BERHENTI", "ada yang salah")

    kini = datetime.now(WIB)
    kerja = {k["id"]: k for k in a["pekerjaan"]}
    catat = {s["id"]: s for s in daftar}
    batas = a["batas"]["gambar_per_hari"]
    manual = manual_hari_ini(a, kini)
    pakai = dipakai_hari_ini(daftar, kerja, kini) + manual
    print(f"Waktu {kini:%Y-%m-%d %H:%M} WIB. Gambar hari ini: {pakai}{"" if batas is None else f" dari {batas}"}, termasuk {manual} di luar antrean.")
    for i, k in kerja.items():
        print(f"- {i}: antrean {k['status']}, CX {catat[i]['status'] if i in catat else 'belum'}{', menunggu acuan' if i in tunggu else ''}")
        if k["status"] == "siap" and i not in catat:
            for h in k["hasil"]:
                if ada(CX, h) and h not in k.get("ganti", {}):
                    ingat.append(f"{i}: hasil sudah ada di codex/manga, {h}")
    for i in catat:
        if i not in kerja:
            ingat.append(f"{i} ada di status tetapi tidak ada di antrean")

    if a["jeda"]:
        selesai("BERHENTI", "dijeda")
    if f"{kini:%Y-%m-%d}" > a["berlaku_sampai"]:
        selesai("BERHENTI", "masa berlaku habis")
    macet = None
    for s in daftar:
        if s["status"] == "dikerjakan":
            if kini - waktu(s["mulai"]) < timedelta(hours=JAM_MACET):
                selesai("BERHENTI", f"{s['id']} masih dikerjakan")
            macet = macet or s["id"]
    if macet:
        selesai(f"TANDAI_GAGAL {macet}", "terputus lebih dari 2 jam")
    for s in daftar:
        if s["status"] == "gagal" and s["id"] in kerja and kerja[s["id"]]["status"] == "siap":
            selesai("BERHENTI", f"{s['id']} gagal, menunggu Claude")
    for s in daftar:
        if s["status"] == "tertunda" and s["id"] in kerja and kerja[s["id"]]["status"] == "siap":
            selesai(f"KERJAKAN {s['id']}", "melanjutkan yang tertunda")
    for i, k in kerja.items():
        if k["status"] == "menunggu" and i not in catat:
            selesai("BERHENTI", f"{i} menunggu persetujuan pemilik game")
        if k["status"] == "siap" and i not in catat:
            for a_, b_ in k.get("ganti", {}).items():
                if ada(CX, b_):
                    selesai("BERHENTI", f"{i}: {b_} sudah ada, menunggu Claude")
            if i in tunggu:
                selesai("BERHENTI", f"{i} menunggu gambar acuan: {', '.join(tunggu[i])}")
            perlu = k["jumlah_gambar"] * (1 + MAKS_ULANG)
            if batas is not None and pakai + perlu > batas:
                selesai("BERHENTI", f"batas harian: {pakai} + {perlu} melewati {batas}")
            selesai(f"KERJAKAN {i}")
    selesai("BERHENTI", "tidak ada pekerjaan baru")


main()
