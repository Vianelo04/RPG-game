(function () {
  const K = window.K, T = 64, base = () => K.set('vesp', 'town', { grass: ['#2c2a2a', '#3c3938', '#4e4a47', '#646059', '#827c74'], blade: ['#34302e', '#4a4541', '#6c655d', '#8a8278'], flowers: ['#5a544e', '#5a544e', '#5a544e', '#5a544e', '#5a544e'] });
  const madeira = () => K.set('tabua', 'interior', { wood: ['#1e1a1a', '#2e2827', '#403836', '#534a46', '#6a605a'] });
  MAPAS.sala_mapas = function () {
    base(); K.set('pisoveio', 'windtower', { floorP: ['#2c2a2e', '#403d42', '#56525a', '#6e6a72', '#8c8890'], glyph: null });
    const S = K.sala(24, 16, [5, 3, 19, 12, 11], { ts: 'pisoveio', par: ['#26252a', '#37363d', '#4b4a52', '#64626b', '#86848e'], seed: 3, mato: (x, y) => K.ell(x, y, 17.6, 10.6, 2.4, 1.6) < 0 });
    K.feixe(S, 15.4 * T, 3.2 * T, 120, 430, -90); K.feixe(S, 7 * T, 3.2 * T, 60, 360, -50);
    for (const q of [[5, 0], [6, 1], [7, 2], [17, 1], [18, 0]]) K.movel(S, 'bookshelf', q[0], 5, q[1]); K.mesaMapa(S, 11.9 * T, 8.6 * T); S.block(10, 7, 13, 8, 't');
    K.entulho(S, 16.1 * T, 11.9 * T, 150, 70, 5); S.block(16, 11, 18, 11, 'x'); K.entulho(S, 5.1 * T, 11.9 * T, 90, 46, 7); S.block(5, 11, 6, 11, 'x'); for (const q of [[15, 10, 1], [17, 9, 3], [18, 10, 5], [15, 11, 2]]) K.ossos(S, q[0] * T + 32, q[1] * T + 44, q[2]);
    K.velas(S, 8.3 * T, 7.6 * T, 1); K.velas(S, 14.8 * T, 7.4 * T, 1); S.obj('interior', 'crate', 9, 5, 0, 'x'); K.cortina(S, 14 * T, 2.8 * T, 190, 9, 11, 100); K.cortina(S, 5 * T, 2.8 * T, 130, 5, 13, 80, 6 * T); return S;
  };
  MAPAS.quartel_velho = function () {
    base(); madeira();
    const S = K.sala(26, 16, [5, 3, 21, 12, 12], { ts: 'tabua', par: ['#28242a', '#3a3538', '#504a4c', '#6a6364', '#8c8484'], seed: 7, mato: (x, y) => K.ell(x, y, 18.4, 7.4, 2.2, 1.7) < 0 || K.ell(x, y, 7, 11, 1.6, 1) < 0 });
    K.feixe(S, 17.6 * T, 3.2 * T, 150, 420, -60); K.feixe(S, 10 * T, 3.2 * T, 54, 380, -70);
    [[6, 0], [8, 0], [10, 0], [14, 0]].forEach((q) => q[0] === 10 ? K.entulho(S, 10 * T - 6, 7 * T, 84, 44, 31) || S.cell(10, 6, 'x') : K.movel(S, 'bed', q[0], 6, q[1])); K.cavalete(S, 15.4 * T, 5.9 * T); S.block(15, 5, 18, 5, 'x');
    K.estandarte(S, 12.1 * T, 5.3 * T, 'sol', 3, 130); K.estandarte(S, 13 * T, 5.3 * T, 'lua', 5, 130); S.block(12, 5, 13, 5, 'p');
    K.movel(S, 'table', 8, 9, 0, 't'); K.movel(S, 'table', 9, 9, 0, 't'); K.movel(S, 'table', 14, 9, 0, 't'); K.movel(S, 'table', 15, 9, 0, 't');
    K.entulho(S, 18.4 * T, 11.9 * T, 140, 80, 9); S.block(18, 11, 20, 11, 'x'); K.entulho(S, 19.3 * T, 7 * T, 90, 50, 11); S.block(19, 6, 20, 6, 'x'); for (const q of [[17, 7, 0], [18, 8, 2], [19, 8, 4], [6, 11, 1], [7, 10, 3]]) K.ossos(S, q[0] * T + 32, q[1] * T + 44, q[2]); K.capim(S, 18.2 * T, 7.4 * T, 2); K.capim(S, 6.6 * T, 11.4 * T, 4);
    S.obj('interior', 'crate', 5, 8, 0, 'x'); K.cortina(S, 18 * T, 2.8 * T, 190, 10, 17, 110); K.cortina(S, 5.1 * T, 2.8 * T, 120, 5, 19, 70, 7 * T); return S;
  };
  MAPAS.casa_porao = function () {
    base(); madeira();
    const S = K.sala(24, 16, [5, 3, 18, 12, 10], { ts: 'tabua', par: ['#2c2526', '#423838', '#5a4e4c', '#746664', '#968684'], seed: 11, mato: (x, y) => K.ell(x, y, 15.8, 9.6, 2.4, 2) < 0 });
    K.feixe(S, 14.2 * T, 3.2 * T, 130, 430, -40); K.lareira(S, 8.5 * T, 5.9 * T); S.block(7, 5, 9, 5, 'h'); K.desenho(S, 11.2 * T, 3.5 * T);
    K.movel(S, 'bed', 5, 6, 0); K.movel(S, 'table', 7, 9, 0, 't'); K.movel(S, 'table', 8, 9, 0, 't'); K.movel(S, 'bookshelf', 14, 5, 1);
    S.obj('interior', 'rug', 11, 8, 0, null); S.obj('interior', 'barrel', 17, 5, 0, 'x'); S.obj('interior', 'crate', 16, 5, 0, 'x'); K.deadTree(S, 15.6 * T, 10 * T, 1.1, 11, ['#151315', '#232022', '#343032', '#4a4546', '#686263']); S.cell(15, 9, '#');
    K.entulho(S, 15.2 * T, 11.9 * T, 130, 60, 13); S.block(15, 11, 17, 11, 'x'); for (const q of [[14, 10, 0], [16, 9, 2], [17, 10, 4], [14, 8, 6]]) K.ossos(S, q[0] * T + 32, q[1] * T + 44, q[2]); K.capim(S, 16.6 * T, 8.6 * T, 1); K.cortina(S, 14 * T, 2.8 * T, 230, 12, 23, 110); return S;
  };
})();
