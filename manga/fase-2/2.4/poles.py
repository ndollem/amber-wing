"""Perbaikan gambar misi 2.4 di atas lapisannya. Dijalankan manga/gerak/poles.py. Pita Bayu amber di lengan KIRI, pita Raka merah di lengan KANAN."""
def m4(a):
    """punggung tangan Mayor Wulan membulat: bayangannya mengikuti lengkung tepinya, dan urat tangannya digambar"""
    m = poli(a, [(182, 72), (196, 68), (215, 80), (230, 104), (238, 130), (236, 156), (228, 182), (216, 210), (166, 210), (150, 196), (160, 160), (172, 118)]) & (a[..., 3] > 0); d = nd.distance_transform_edt((a[..., 3] > 0) & (np.mgrid[0:a.shape[0], 0:a.shape[1]][0] < 212)); d = d[::2, ::2].repeat(2, 0).repeat(2, 1)[:a.shape[0], :a.shape[1]]; ck = np.add(*np.mgrid[0:a.shape[0], 0:a.shape[1]] // 2) % 2; d = d + ck * 5; l = a[..., :3].astype(int).sum(2); z = m & (l > 260); b = a.copy()
    for lo, hi, w in ((0, 13, (178, 90, 58)), (13, 30, (218, 120, 74)), (30, 999, np.median(a[150:190, 120:150, :3].reshape(-1, 3), 0))): b[z & (d >= lo) & (d < hi), :3] = w
    for P in ([(178, 108), (192, 140), (196, 176)], [(196, 98), (210, 128), (212, 158)]): b = garis(b, P, (206, 110, 70), 2.)
    for P in ([(170, 236), (196, 268), (206, 318)], [(206, 226), (224, 262), (232, 312)]): b = garis(b, P, (62, 38, 84), 3.)
    return b
def p1(a):
    b = pulas(a, [(268, 116), (284, 112), (312, 115), (334, 124), (350, 142), (360, 162), (358, 174), (348, 170), (340, 150), (322, 132), (300, 126), (270, 130)], [(230, 120), (262, 120), (262, 180), (230, 180)]); return garis(garis(b, [(274, 126), (292, 122.5), (314, 124), (334, 130), (350, 139)], NV, 2.8), [(274, 126), (270, 129)], NV, 2.4)
def p2(a):
    """lencananya sama dengan di telapak Sekar: sepasang sayap dengan perisai kecil"""
    T = lapisan('fase-2/2.4', 'T7-L-tangan'); c = potong(T, [(242, 169), (262, 170), (296, 180), (303, 173), (318, 173), (321, 164), (344, 151), (364, 144), (367, 153), (358, 174), (334, 192), (325, 204), (306, 204), (290, 202), (262, 196), (248, 186)]); f = c[..., :3].astype(int); c[~((f[..., 1] - f[..., 2] > 66) | (f.sum(2) < 230)), 3] = 0; c[..., 3] = np.where(nd.binary_fill_holes(nd.binary_closing(np.pad(c[..., 3] > 0, 4), iterations=3))[4:-4, 4:-4], 255, 0); b = buang(a, [(8, 40), (90, 40), (112, 56), (122, 64), (112, 76), (108, 88), (112, 100), (108, 106), (60, 106), (30, 86)]); return tempel(b, c, 92, 80, 1.24, 16, cara='belakang', petak=1)
POLES = {'M4-L-tangan': m4, 'M1-L-latar': lambda a: jembatan(jembatan(a, [(10, 126), (62, 126), (62, 180), (10, 180)]), [(56, 6), (152, 6), (166, 60), (192, 112), (190, 214), (150, 226), (150, 262), (66, 262), (50, 200)]), 'P1-L-latar': p1, 'P2-L-tangan': p2, 
 'MX-L-latar': lambda a: pita(a, [(88, 166), (108, 164), (112, 178), (92, 182)], AMBER, t=1.6),
 'M7-L-latar': lambda a: pita(a, [(88, 66), (112, 62), (146, 90), (142, 108), (112, 84), (88, 88)], tepi=((0, 1, 2), (3, 4, 5))),
 'M6-L-raka': lambda a: pita(a, [(74, 178), (104, 166), (156, 176), (158, 198), (106, 188), (72, 202)], tepi=((0, 1, 2), (3, 4, 5)))}
