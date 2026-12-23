/* ==========================================================================
   Toko Pizza Pecahan — app.js
   Media pembelajaran pecahan kelas 3 SD. Berjalan offline di browser.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. UTILITAS DASAR
     ------------------------------------------------------------------------ */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const LETTERS = ['A', 'B', 'C', 'D'];
  const WORDS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh'];
  const prefersReducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function numberWord(n) { return WORDS[n] || String(n); }
  function fracText(n, d, extra) {
    const label = numberWord(n) + ' per ' + numberWord(d);
    return '<span class="frac ' + (extra || '') + '" role="img" aria-label="' + label + '">' +
      '<span class="frac-n" aria-hidden="true">' + n + '</span>' +
      '<span class="frac-bar" aria-hidden="true"></span>' +
      '<span class="frac-d" aria-hidden="true">' + d + '</span></span>';
  }
  // Teks biasa dengan pecahan "1/2" otomatis dirapikan menjadi pecahan bertumpuk.
  function richText(text) {
    return escapeHtml(text).replace(/(\d+)\/(\d+)/g, (m, a, b) => fracText(a, b, 'frac-inline'));
  }
  function shuffleIndexes(n) {
    const arr = Array.from({ length: n }, (_, i) => i);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ------------------------------------------------------------------------
     2. IKON SVG (inline, tanpa file eksternal)
     ------------------------------------------------------------------------ */
  const ICONS = {
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
    book: '<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v15H7.5A2.5 2.5 0 0 0 5 19.5z"/><path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19v5H7.5A2.5 2.5 0 0 1 5 19.5z"/><path d="M9 6.5h6M9 10h4"/>',
    chef: '<path d="M7 12.5a4 4 0 0 1-.7-7.9 5 5 0 0 1 9.7-1A4 4 0 0 1 17.2 12.5z"/><path d="M7 12.5V20h10v-7.5"/><path d="M7 16.5h10"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.4" r="1.2" fill="currentColor" stroke="none"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.4-4 4.3-5.5 7.5-5.5s6.1 1.5 7.5 5.5"/>',
    speaker: '<path d="M4 9.5v5h4l5 4V5.5l-5 4z" fill="currentColor" stroke="none"/><path d="M16 8.8a4.6 4.6 0 0 1 0 6.4"/><path d="M18.6 6.2a8.2 8.2 0 0 1 0 11.6"/>',
    speakerOff: '<path d="M4 9.5v5h4l5 4V5.5l-5 4z" fill="currentColor" stroke="none"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
    swap: '<path d="M4 8h15l-3.5-3.5"/><path d="M20 16H5l3.5 3.5"/>',
    arrowRight: '<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    lightbulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z"/>',
    rotate: '<path d="M20 11a8 8 0 1 0-2.3 6"/><path d="M20 4v7h-7"/>',
    trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4"/><path d="M17 6h3a3 3 0 0 1-3 4"/><path d="M12 14v4"/><path d="M8 21h8"/><path d="M9 18h6"/>',
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2.2 2.2L15.2 10"/>',
    sparkles: '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    pizza: '<path d="M12 3L4 19c5 2.6 11 2.6 16 0z"/><path d="M8 15c2.6 1.2 5.4 1.2 8 0"/><circle cx="11" cy="9" r="1.1" fill="currentColor" stroke="none"/><circle cx="13.5" cy="13" r="1.1" fill="currentColor" stroke="none"/>',
    scale: '<path d="M12 4v16"/><path d="M6 20h12"/><path d="M5 7h14"/><path d="M5 7l-3 6a3.2 3.2 0 0 0 6 0z"/><path d="M19 7l-3 6a3.2 3.2 0 0 0 6 0z"/>',
    equals: '<path d="M5 9.5h14M5 14.5h14"/>',
    hand: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 11V4.5a1.5 1.5 0 0 1 3 0V11"/><path d="M14 11V6a1.5 1.5 0 0 1 3 0v7"/><path d="M17 10.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1.2a6 6 0 0 1-4.6-2.2L4 14.5a1.6 1.6 0 0 1 2.4-2.1L8 14"/>',
    volume: '<path d="M4 9.5v5h4l5 4V5.5l-5 4z" fill="currentColor" stroke="none"/><path d="M16 8.8a4.6 4.6 0 0 1 0 6.4"/>',
    music: '<path d="M9 18V5.5l11-2.2v12.2"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="15.5" r="3"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    minus: '<path d="M5.5 12h13"/>',
    star: '<path class="star-shape" d="M12 2.4l2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 17.49l-5.9 3.1 1.13-6.58L2.45 9.34l6.6-.96z"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'
  };
  function icon(name, extraClass) {
    return '<svg class="' + (extraClass || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }
  function starIcon(on) { return '<svg class="star ' + (on ? 'on' : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICONS.star + '</svg>'; }
  function starsHTML(n, sizeClass) {
    let html = '<span class="stars ' + (sizeClass || '') + '" role="img" aria-label="' + n + ' dari 3 bintang">';
    for (let i = 0; i < 3; i++) html += starIcon(i < n);
    return html + '</span>';
  }
  function miniPizza() {
    return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<circle cx="24" cy="24" r="22" fill="#ffdf4d"/>' +
      '<circle cx="24" cy="24" r="17" fill="#e39a4b"/>' +
      '<path d="M24 24 L24 7 A17 17 0 0 1 41 24 Z" fill="#ffd23f"/>' +
      '<path d="M24 24 L41 24 A17 17 0 0 1 32.5 38.7 Z" fill="#ffd23f"/>' +
      '<path d="M24 24 L24 41 A17 17 0 0 1 7 24 Z" fill="#ffd23f"/>' +
      '<circle cx="31" cy="18" r="2.7" fill="#ff5a5f"/>' +
      '<circle cx="31" cy="31" r="2.7" fill="#ff5a5f"/>' +
      '<circle cx="16" cy="25" r="2.7" fill="#ff5a5f"/>' +
      '</svg>';
  }

  /* ------------------------------------------------------------------------
     3. GAMBAR PIZZA SVG — potongan selalu sama besar
     ------------------------------------------------------------------------ */
  const PZ_R = 82;
  function polar(r, deg) { const rad = (deg - 90) * Math.PI / 180; return [r * Math.cos(rad), r * Math.sin(rad)]; }
  function f2(n) { return Math.round(n * 100) / 100; }
  function wedgePath(a0, a1, r) {
    const p1 = polar(r, a0), p2 = polar(r, a1);
    const large = (a1 - a0) > 180 ? 1 : 0;
    return 'M0 0 L' + f2(p1[0]) + ' ' + f2(p1[1]) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + f2(p2[0]) + ' ' + f2(p2[1]) + ' Z';
  }
  function wholePizzaInner() {
    let s = '<circle r="89" fill="#e39a4b"/><circle r="80" fill="#ffd23f"/>';
    for (let i = 0; i < 6; i++) {
      const p = polar(46, i * 60 + 15);
      s += '<circle cx="' + f2(p[0]) + '" cy="' + f2(p[1]) + '" r="9" fill="#ff5a5f" stroke="#d93843" stroke-width="1.5"/>';
    }
    return s;
  }
  // opts: { denom, filled (angka atau array indeks), size, interactive, disabled, justFilled, ariaLabel }
  function pizzaMarkup(opts) {
    const denom = opts.denom;
    const size = opts.size || 260;
    const filledSet = new Set(Array.isArray(opts.filled) ? opts.filled : Array.from({ length: opts.filled || 0 }, (_, i) => i));
    const filledCount = filledSet.size;
    const interactive = !!opts.interactive && !opts.disabled;
    const aria = opts.ariaLabel || ((filledCount ? filledCount + ' dari ' + denom + ' bagian pizza terisi' : 'Pizza kosong dengan ' + denom + ' bagian sama besar') + (filledCount ? ', menunjukkan pecahan ' + numberWord(filledCount) + ' per ' + numberWord(denom) : ''));
    let inner = '';
    if (denom === 1) {
      inner = wholePizzaInner();
    } else {
      inner += '<circle r="86" fill="#e39a4b"/><circle r="86" fill="none" stroke="#c97d33" stroke-width="2" opacity="0.5"/>';
      for (let i = 0; i < denom; i++) {
        const a0 = i * 360 / denom, a1 = (i + 1) * 360 / denom;
        const isFilled = filledSet.has(i);
        const p = polar(56, (a0 + a1) / 2);
        const sliceHtml = '<path class="pz-slice ' + (isFilled ? 'filled' : 'empty') + (opts.justFilled === i ? ' just-filled' : '') + '" d="' + wedgePath(a0, a1, PZ_R) + '" fill="' + (isFilled ? '#ffd23f' : '#fff5e0') + '"/>' +
          (isFilled ? '<circle class="pz-pepperoni" cx="' + f2(p[0]) + '" cy="' + f2(p[1]) + '" r="9.2" fill="#ff5a5f" stroke="#d93843" stroke-width="1.5"/>' : '');
        if (interactive) {
          inner += '<g class="pz-slice-group pz-hit" role="button" tabindex="0" data-slice="' + i + '" aria-pressed="' + (isFilled ? 'true' : 'false') + '" aria-label="Potongan ke-' + (i + 1) + ': ' + (isFilled ? 'terisi. Tekan untuk menghapus.' : 'kosong. Tekan untuk mengisi.') + '">' + sliceHtml + '</g>';
        } else {
          inner += '<g class="pz-slice-group">' + sliceHtml + '</g>';
        }
      }
    }
    const svg = '<svg class="pizza-svg" viewBox="-110 -110 220 220" ' + (interactive ? 'aria-hidden="true"' : 'role="img" aria-label="' + escapeHtml(aria) + '"') + ' focusable="false">' +
      '<circle cx="0" cy="7" r="101" fill="#002b50" opacity="0.12"/>' +
      '<circle r="100" fill="#ffffff"/>' +
      '<circle r="94" fill="none" stroke="#e3edf4" stroke-width="2.5"/>' +
      inner + '</svg>';
    const cls = 'pizza-zone' + (interactive ? ' pz-interactive' : '');
    return '<div class="' + cls + '" style="--pz:' + size + 'px" data-pizza-zone="' + (interactive ? '1' : '0') + '">' + svg + '</div>';
  }
  // Potongan pizza tunggal untuk baki (Level 1).
  function pieceSVG(denom) {
    const r = 74, apexX = 50, apexY = 94, half = Math.PI / denom;
    const leftX = apexX - r * Math.sin(half), leftY = apexY - r * Math.cos(half);
    const rightX = apexX + r * Math.sin(half), rightY = leftY;
    const width = Math.max(2 * r * Math.sin(half) + 20, 54);
    const x0 = apexX - width / 2;
    const arc = 'M' + f2(leftX) + ' ' + f2(leftY) + ' A' + r + ' ' + r + ' 0 0 1 ' + f2(rightX) + ' ' + f2(rightY);
    const shape = 'M' + apexX + ' ' + apexY + ' L' + f2(leftX) + ' ' + f2(leftY) + ' A' + r + ' ' + r + ' 0 0 1 ' + f2(rightX) + ' ' + f2(rightY) + ' Z';
    const pr = Math.max(5.5, Math.min(9, 4.2 + 22 / denom));
    return '<svg class="piece-svg" viewBox="' + f2(x0) + ' 0 ' + f2(width) + ' 104" aria-hidden="true" focusable="false">' +
      '<path d="' + shape + '" fill="#ffd23f" stroke="#ffffff" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="' + arc + '" fill="none" stroke="#e39a4b" stroke-width="9" stroke-linecap="round"/>' +
      '<circle cx="' + apexX + '" cy="' + f2(apexY - r * 0.55) + '" r="' + f2(pr) + '" fill="#ff5a5f" stroke="#d93843" stroke-width="1.5"/>' +
      '</svg>';
  }

  /* ------------------------------------------------------------------------
     4. DATA SOAL (semua kunci sudah diperiksa)
     ------------------------------------------------------------------------ */
  const LEVELS = {
    1: {
      title: 'Susun Pizza', chip: 'Tebak Pecahan', short: 'Susun Pizza', lesson: 1,
      desc: 'Baca pecahan pada pesanan, lalu susun potongan pizza yang sesuai.',
      questions: [
        { num: 1, den: 2, hint: 'Pecahan 1/2 artinya 1 bagian dari 2 bagian yang sama besar. Isi 1 potongan saja, ya!', explain: 'Pizza 1/2 berarti 1 potongan terisi dari 2 bagian yang sama besar. Jadi cukup 1 potongan yang terisi.' },
        { num: 2, den: 3, hint: 'Pecahan 2/3 artinya 2 bagian dari 3 bagian yang sama besar. Isi 2 potongan dari 3 potongan yang tersedia.', explain: 'Pizza 2/3 berarti 2 potongan terisi dari 3 bagian yang sama besar.' },
        { num: 1, den: 4, hint: 'Pecahan 1/4 artinya 1 bagian dari 4 bagian yang sama besar. Isi 1 potongan saja.', explain: 'Pizza 1/4 berarti 1 potongan terisi dari 4 bagian yang sama besar.' },
        { num: 3, den: 6, hint: 'Pecahan 3/6 artinya 3 bagian dari 6 bagian yang sama besar. Isi 3 potongan.', explain: 'Pizza 3/6 berarti 3 potongan terisi dari 6 bagian yang sama besar. 3/6 juga senilai dengan 1/2, lho!' },
        { num: 2, den: 5, hint: 'Pecahan 2/5 artinya 2 bagian dari 5 bagian yang sama besar. Isi 2 potongan.', explain: 'Pizza 2/5 berarti 2 potongan terisi dari 5 bagian yang sama besar.' }
      ]
    },
    2: {
      title: 'Tebak Pecahan', chip: 'Tebak Pecahan', short: 'Tebak Pecahan', lesson: 2,
      desc: 'Lihat gambar pizza, lalu pilih pecahan yang tepat.',
      questions: [
        { denom: 3, filled: 1, options: ['1/3', '3/1', '2/3'], answer: 0, hint: 'Hitung semua potongan pizza dulu (penyebut), lalu hitung potongan yang terisi (pembilang).', explain: 'Ada 3 potongan sama besar dan 1 potongan terisi. Jadi pecahannya 1/3.' },
        { denom: 4, filled: 3, options: ['1/4', '3/4', '4/3'], answer: 1, hint: 'Jangan terbalik, ya! Angka di atas (pembilang) adalah bagian yang terisi, angka di bawah (penyebut) adalah jumlah semua potongan.', explain: 'Ada 4 potongan sama besar dan 3 di antaranya terisi. Jadi pecahannya 3/4.' },
        { denom: 5, filled: 2, options: ['5/2', '3/5', '2/5'], answer: 2, hint: 'Hitung potongan yang terisi, lalu hitung seluruh potongan pizza. Bagian yang terisi ditulis di atas.', explain: 'Ada 5 potongan sama besar dan 2 di antaranya terisi. Jadi pecahannya 2/5.' },
        { denom: 6, filled: 4, options: ['4/6', '2/6', '6/4'], answer: 0, hint: 'Hitung potongan yang terisi, lalu hitung seluruh potongan pizza.', explain: 'Ada 6 potongan sama besar dan 4 di antaranya terisi. Jadi pecahannya 4/6.' },
        { denom: 8, filled: 5, options: ['3/8', '5/8', '8/5'], answer: 1, hint: 'Hitung potongan yang terisi, lalu hitung seluruh potongan pizza. Jangan menghitung potongan yang kosong, ya!', explain: 'Ada 8 potongan sama besar dan 5 di antaranya terisi. Jadi pecahannya 5/8.' }
      ]
    },
    3: {
      title: 'Rintangan Koki', chip: 'Rintangan Koki', short: 'Rintangan Koki', lesson: 3,
      desc: 'Bandingkan dua pizza dan susun pecahan yang senilai.',
      questions: [
        {
          type: 'compare', a: { num: 1, den: 3 }, b: { num: 1, den: 2 },
          options: ['Pizza A lebih besar', 'Pizza B lebih besar', 'Keduanya sama besar'], answer: 1,
          hint: 'Lihat luas potongan yang terisi. Pizza B dibagi 2, sedangkan Pizza A dibagi 3. Potongan mana yang lebih besar?',
          explain: '1/2 lebih besar daripada 1/3. Pizza yang dibagi 2 memiliki potongan lebih besar daripada pizza yang dibagi 3.'
        },
        {
          type: 'compare', a: { num: 1, den: 4 }, b: { num: 1, den: 6 },
          options: ['Pizza A lebih besar', 'Pizza B lebih besar', 'Keduanya sama besar'], answer: 0,
          hint: 'Pizza A dibagi 4, Pizza B dibagi 6. Semakin banyak potongan sama besar, semakin kecil tiap potongannya.',
          explain: '1/4 lebih besar daripada 1/6. Walaupun 6 lebih besar dari 4, pizza yang dibagi 6 menghasilkan potongan yang lebih kecil.'
        },
        {
          type: 'compare', a: { num: 1, den: 5 }, b: { num: 1, den: 5 },
          options: ['Pizza A lebih besar', 'Pizza B lebih besar', 'Keduanya sama besar'], answer: 2,
          hint: 'Bandingkan jumlah potongan dan bagian yang terisi pada kedua pizza. Apakah keduanya sama?',
          explain: '1/5 dan 1/5 sama besar karena kedua pizza memiliki 5 potongan sama besar dan masing-masing 1 potongan terisi.'
        },
        {
          type: 'equiv', target: { num: 1, den: 2 }, denom: 4, answer: 2,
          hint: '1/2 senilai dengan berapa per empat? Kalikan pembilang dan penyebut dengan 2. Pembilang: 1 × 2 = 2. Penyebut: 2 × 2 = 4. Jadi 2/4. Isi 2 potongan dari 4.',
          explain: '1/2 = 2/4. Dua potongan dari 4 bagian sama besar luasnya sama dengan 1 potongan dari 2 bagian.'
        },
        {
          type: 'equiv', target: { num: 1, den: 3 }, denom: 6, answer: 2,
          hint: '1/3 senilai dengan berapa per enam? Kalikan pembilang dan penyebut dengan 2. Pembilang: 1 × 2 = 2. Penyebut: 3 × 2 = 6. Jadi 2/6. Isi 2 potongan dari 6.',
          explain: '1/3 = 2/6. Dua potongan dari 6 bagian sama besar luasnya sama dengan 1 potongan dari 3 bagian.'
        }
      ]
    }
  };

  const EXAM = [
    { id: 'E1', topic: 'mengenali', pizza: { denom: 4, filled: 1 }, prompt: 'Pecahan yang ditunjukkan oleh pizza berikut adalah ...', options: ['4/1', '3/4', '1/4'], answer: 2, explain: 'Ada 4 bagian sama besar dan 1 bagian terisi, jadi pecahannya 1/4.' },
    { id: 'E2', topic: 'mengenali', pizza: { denom: 5, filled: 2 }, prompt: 'Pecahan yang ditunjukkan oleh pizza berikut adalah ...', options: ['3/5', '2/5', '5/2'], answer: 1, explain: 'Ada 5 bagian sama besar dan 2 bagian terisi, jadi pecahannya 2/5.' },
    { id: 'E3', topic: 'mengenali', prompt: 'Pecahan yang menyatakan 3 bagian dari 8 bagian sama besar adalah ...', options: ['3/8', '8/3', '5/8'], answer: 0, explain: '3 adalah pembilang (bagian yang diambil) dan 8 adalah penyebut (jumlah bagian sama besar). Jadi pecahannya 3/8.' },
    { id: 'E4', topic: 'membandingkan', prompt: 'Manakah pecahan yang paling besar?', options: ['1/2', '1/5', '1/8'], answer: 0, explain: 'Untuk pecahan dengan pembilang 1, semakin kecil penyebutnya, semakin besar potongannya. Jadi 1/2 adalah yang terbesar.' },
    { id: 'E5', topic: 'membandingkan', prompt: 'Manakah pecahan yang paling kecil?', options: ['1/3', '1/2', '1/6'], answer: 2, explain: 'Semakin besar penyebutnya, semakin kecil potongannya. Jadi 1/6 adalah yang terkecil.' },
    { id: 'E6', topic: 'membandingkan', pair: { a: { num: 1, den: 6 }, b: { num: 1, den: 4 } }, prompt: 'Perhatikan dua pizza berikut. Pizza mana yang lebih besar?', options: ['Pizza A lebih besar', 'Pizza B lebih besar', 'Keduanya sama besar'], answer: 1, explain: '1/4 lebih besar daripada 1/6. Pizza yang dibagi 4 memiliki potongan lebih besar daripada pizza yang dibagi 6.' },
    { id: 'E7', topic: 'senilai', prompt: 'Pecahan 1/2 senilai dengan pecahan ...', options: ['2/3', '1/4', '2/4'], answer: 2, explain: 'Kalikan pembilang dan penyebut dengan 2: 1 × 2 = 2 dan 2 × 2 = 4. Jadi 1/2 = 2/4. Keduanya menunjukkan bagian yang sama besar.' },
    { id: 'E8', topic: 'senilai', prompt: 'Pecahan 1/3 senilai dengan pecahan ...', options: ['2/6', '3/6', '1/6'], answer: 0, explain: 'Kalikan pembilang dan penyebut dengan 2: 1 × 2 = 2 dan 3 × 2 = 6. Jadi 1/3 = 2/6.' },
    { id: 'E9', topic: 'mengenali', pizza: { denom: 4, filled: 3 }, prompt: 'Perhatikan gambar pizza berikut. Pecahan yang sesuai adalah ...', options: ['1/4', '3/4', '4/3'], answer: 1, explain: 'Ada 4 bagian sama besar dan 3 bagian terisi, jadi pecahannya 3/4.' },
    { id: 'E10', topic: 'mengenali', prompt: 'Ibu membagi satu pizza menjadi 6 bagian sama besar. Adik makan 1 potong. Berapa bagian pizza yang dimakan Adik?', options: ['6/1', '5/6', '1/6'], answer: 2, explain: 'Adik makan 1 potong dari 6 potongan yang sama besar, jadi bagian yang dimakan Adik adalah 1/6.' }
  ];
  const TOPICS = [
    { id: 'mengenali', label: 'Mengenali & menulis pecahan', short: 'Mengenali pecahan', lesson: 'pelatihan-1', lessonLabel: 'Pelatihan Koki 1 & 2' },
    { id: 'membandingkan', label: 'Membandingkan pecahan', short: 'Membandingkan pecahan', lesson: 'pelatihan-3', lessonLabel: 'Pelatihan Koki 3' },
    { id: 'senilai', label: 'Pecahan senilai', short: 'Pecahan senilai', lesson: 'pelatihan-3', lessonLabel: 'Pelatihan Koki 3' }
  ];

  /* ------------------------------------------------------------------------
     5. PENYIMPANAN LOKAL
     ------------------------------------------------------------------------ */
  const STORE_KEY = 'toko-pizza-pecahan-v1';
  function clamp01(v) { v = Number(v); return isFinite(v) ? Math.max(0, Math.min(1, v)) : 0; }
  function defaultAudio() { return { sfxOn: true, sfx: 0.85, musicOn: true, music: 0.35 }; }
  function defaultStore() { return { version: 1, active: null, sound: true, audio: defaultAudio(), students: {} }; }
  function normalizeStudent(v, key) {
    const levels = {};
    if (v.levels && typeof v.levels === 'object') {
      [1, 2, 3].forEach((n) => {
        const r = v.levels[n] || v.levels[String(n)];
        if (r && typeof r.bestScore === 'number') {
          levels[n] = {
            bestScore: Math.max(0, Math.min(50, Math.round(r.bestScore))),
            bestStars: Math.max(1, Math.min(3, Math.round(r.bestStars || 1))),
            attempts: Math.max(1, Math.round(r.attempts || 1)),
            lastScore: typeof r.lastScore === 'number' ? r.lastScore : r.bestScore,
            lastStars: typeof r.lastStars === 'number' ? r.lastStars : r.bestStars
          };
        }
      });
    }
    const exam = (v.exam && typeof v.exam.score === 'number') ? { score: Math.max(0, Math.min(100, Math.round(v.exam.score))), answers: (v.exam.answers && typeof v.exam.answers === 'object') ? v.exam.answers : {}, attempts: Math.max(1, Math.round(v.exam.attempts || 1)), completedAt: v.exam.completedAt || Date.now() } : null;
    return { name: String(v.name).slice(0, 20), key: key, createdAt: v.createdAt || Date.now(), updatedAt: v.updatedAt || Date.now(), levels: levels, exam: exam };
  }
  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultStore();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.students || typeof parsed.students !== 'object') return defaultStore();
      const base = defaultStore();
      base.sound = parsed.sound !== false;
      const pa = (parsed.audio && typeof parsed.audio === 'object') ? parsed.audio : {};
      base.audio = {
        sfxOn: pa.sfxOn !== false,
        sfx: typeof pa.sfx === 'number' ? clamp01(pa.sfx) : base.audio.sfx,
        musicOn: pa.musicOn !== false,
        music: typeof pa.music === 'number' ? clamp01(pa.music) : base.audio.music
      };
      Object.keys(parsed.students).forEach((k) => {
        const v = parsed.students[k];
        if (v && typeof v === 'object' && typeof v.name === 'string') base.students[k] = normalizeStudent(v, k);
      });
      base.active = (typeof parsed.active === 'string' && base.students[parsed.active]) ? parsed.active : null;
      return base;
    } catch (e) {
      return defaultStore();
    }
  }
  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.data)); }
    catch (e) {
      if (!state.storageWarned) {
        state.storageWarned = true;
        toast('Progres tidak bisa disimpan di browser ini. Coba buka dengan Chrome atau Edge.');
      }
    }
  }

  /* ------------------------------------------------------------------------
     6. STATE APLIKASI
     ------------------------------------------------------------------------ */
  const state = {
    data: loadStore(),
    route: '',
    audioOpen: false,
    session: null,   // sesi level aktif
    exam: null,      // sesi ujian aktif
    modalOpen: false,
    prevFocus: null,
    storageWarned: false,
    suppressClickUntil: 0
  };
  function activeStudent() { return state.data.active ? state.data.students[state.data.active] || null : null; }
  function starsFor(score) { return score >= 45 ? 3 : score >= 35 ? 2 : 1; }
  function totalGameScore(s) { return [1, 2, 3].reduce((t, n) => t + (s.levels[n] ? s.levels[n].bestScore : 0), 0); }
  function totalStars(s) { return [1, 2, 3].reduce((t, n) => t + (s.levels[n] ? s.levels[n].bestStars : 0), 0); }
  function nextMissionTarget(s) {
    if (!s.levels[1]) return 'pelatihan-1';
    if (!s.levels[2]) return 'pelatihan-2';
    if (!s.levels[3]) return 'pelatihan-3';
    if (!s.exam) return 'ujian';
    return 'hasil';
  }

  /* ------------------------------------------------------------------------
     7. AUDIO: EFEK SUARA (Web Audio API) + MUSIK LATAR (file MP3 lokal)
     ------------------------------------------------------------------------ */
  const Sound = {
    ctx: null,
    master: null,
    noiseBuf: null,
    volume() {
      const a = state.data.audio;
      return (state.data.sound && a.sfxOn) ? a.sfx : 0;
    },
    applyVolume() {
      if (!this.ctx || !this.master) return;
      const v = this.volume();
      try { this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.015); }
      catch (e) { try { this.master.gain.value = v; } catch (e2) { /* abaikan */ } }
    },
    ensure() {
      if (this.volume() <= 0) return null;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        if (!this.ctx) {
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = this.volume();
          this.master.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended' && this.ctx.resume) {
          const p = this.ctx.resume();
          if (p && p.catch) p.catch(() => { /* abaikan */ });
        }
        return this.ctx;
      } catch (e) { return null; }
    },
    unlock() { this.ensure(); },
    // Nada tunggal dengan sedikit glide (slideTo) agar terdengar hidup.
    tone(freq, delay, dur, type, vol, slideTo) {
      const ctx = this.ensure();
      if (!ctx) return;
      try {
        const t0 = ctx.currentTime + (delay || 0);
        const d = Math.max(0.03, dur || 0.12);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, t0);
        if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + d);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.06), t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        osc.connect(gain); gain.connect(this.master);
        osc.start(t0); osc.stop(t0 + d + 0.05);
      } catch (e) { /* abaikan */ }
    },
    // Desis pendek (noise terfilter) untuk aksen "tik", "plop", dan kilau.
    noise(delay, dur, vol, freq, type, q) {
      const ctx = this.ensure();
      if (!ctx) return;
      try {
        if (!this.noiseBuf) {
          const len = Math.floor(ctx.sampleRate * 0.5);
          const buf = ctx.createBuffer(1, len, ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
          this.noiseBuf = buf;
        }
        const t0 = ctx.currentTime + (delay || 0);
        const d = Math.max(0.02, dur || 0.08);
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const filter = ctx.createBiquadFilter();
        filter.type = type || 'highpass';
        filter.frequency.setValueAtTime(freq || 4000, t0);
        if (q) filter.Q.value = q;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.03), t0 + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
        src.connect(filter); filter.connect(gain); gain.connect(this.master);
        src.start(t0); src.stop(t0 + d + 0.04);
      } catch (e) { /* abaikan */ }
    },
    arp(freqs, gap, dur, type, vol, delay) {
      freqs.forEach((f, i) => this.tone(f, (delay || 0) + i * gap, dur, type, vol));
    },
    chime(freq, delay, dur, vol) {
      this.tone(freq, delay, dur || 0.3, 'sine', vol || 0.07);
      this.tone(freq * 2, delay, (dur || 0.3) * 0.75, 'sine', (vol || 0.07) * 0.32);
      this.noise(delay, 0.12, 0.018, 6500, 'highpass');
    },
    // Lonceng bintang: satu "ting" per bintang yang didapat.
    starDings(count, startDelay) {
      const base = startDelay || 0;
      for (let i = 0; i < count; i++) this.chime(1318.5 * (i === 2 ? 1.5 : 1), base + i * 0.19, 0.34, 0.07);
    },
    play(name) {
      if (this.volume() <= 0) return;
      switch (name) {
        case 'tick':
          this.tone(700, 0, 0.045, 'triangle', 0.035, 760);
          break;
        case 'click':
          this.tone(640, 0, 0.055, 'triangle', 0.05, 800);
          this.noise(0, 0.025, 0.018, 3200, 'bandpass', 1.2);
          break;
        case 'select':
          this.tone(560, 0, 0.06, 'sine', 0.06, 620);
          this.tone(840, 0.05, 0.09, 'triangle', 0.055);
          break;
        case 'place':
          this.tone(392, 0, 0.1, 'sine', 0.095, 540);
          this.tone(784, 0.035, 0.11, 'triangle', 0.045);
          this.noise(0, 0.03, 0.022, 1700, 'bandpass', 1);
          break;
        case 'remove':
          this.tone(460, 0, 0.08, 'sine', 0.075, 280);
          this.noise(0, 0.03, 0.016, 1200, 'bandpass', 1);
          break;
        case 'hint':
          // Salah pertama: nada lembut "ayo coba lagi", tidak menakutkan.
          this.tone(587.33, 0, 0.14, 'triangle', 0.06);
          this.tone(493.88, 0.13, 0.22, 'triangle', 0.06);
          this.tone(493.88, 0.13, 0.22, 'sine', 0.03);
          break;
        case 'wrong':
          // Salah kedua: bunyi "bonk" rendah yang lembut.
          this.tone(233.08, 0, 0.17, 'sine', 0.09, 196);
          this.tone(174.61, 0.16, 0.24, 'sine', 0.08);
          this.tone(116.54, 0.16, 0.24, 'triangle', 0.04);
          break;
        case 'correct':
          // Hadiah poin +10: arpeggio ceria naik + lonceng kilau.
          this.arp([783.99, 987.77, 1174.66, 1567.98], 0.06, 0.2, 'triangle', 0.085);
          this.tone(523.25, 0, 0.22, 'sine', 0.05);
          this.chime(1567.98, 0.2, 0.32, 0.07);
          this.tone(2093, 0.27, 0.28, 'sine', 0.045);
          this.noise(0.2, 0.32, 0.028, 5200, 'highpass');
          break;
        case 'soft':
          // Benar setelah petunjuk: tetap gembira, tapi lebih kalem (+5).
          this.arp([659.25, 880], 0.09, 0.2, 'triangle', 0.07);
          this.chime(1318.5, 0.14, 0.28, 0.055);
          this.noise(0.14, 0.2, 0.018, 5200, 'highpass');
          break;
        case 'welcome':
          this.arp([523.25, 783.99, 1046.5], 0.09, 0.22, 'triangle', 0.075);
          this.chime(1567.98, 0.22, 0.3, 0.06);
          break;
        case 'complete':
          this.arp([523.25, 659.25, 783.99, 659.25], 0.1, 0.2, 'triangle', 0.07);
          this.tone(261.63, 0.3, 0.45, 'sine', 0.07);
          this.tone(392, 0.3, 0.45, 'triangle', 0.05);
          this.noise(0.3, 0.3, 0.02, 5200, 'highpass');
          break;
        case 'win':
          // Fanfare gembira: nada pembuka, akor C mayor, lalu kilau.
          this.arp([783.99, 1046.5, 1318.5, 1567.98], 0.095, 0.17, 'triangle', 0.08);
          [523.25, 659.25, 783.99, 1046.5].forEach((f) => this.tone(f, 0.42, 0.7, 'triangle', 0.06));
          this.tone(130.81, 0.42, 0.6, 'sine', 0.11);
          this.tone(261.63, 0.42, 0.6, 'triangle', 0.055);
          this.arp([1318.5, 1567.98, 2093], 0.09, 0.24, 'sine', 0.05, 0.95);
          this.noise(0.42, 0.55, 0.032, 5400, 'highpass');
          break;
      }
    }
  };

  // Musik latar memakai elemen <audio> biasa (loop) agar hemat memori dan
  // tetap berjalan di file:// tanpa server. Volume diatur lewat fade halus.
  const Music = {
    src: 'assets/musik-latar.mp3',
    el: null,
    unlocked: false,
    failed: false,
    fadeTimer: null,
    curVol: 0,
    pendingDone: null,
    ensure() {
      if (this.el || this.failed) return this.el;
      try {
        const a = new Audio(this.src);
        a.loop = true;
        a.preload = 'auto';
        a.volume = 0;
        a.setAttribute('playsinline', '');
        a.addEventListener('error', () => { this.failed = true; }, { once: true });
        this.el = a;
        return a;
      } catch (e) { this.failed = true; return null; }
    },
    target() {
      const a = state.data.audio;
      return (state.data.sound && a.musicOn) ? a.music : 0;
    },
    shouldPlay() { return this.unlocked && !this.failed && this.target() > 0.001; },
    fadeTo(to, ms, done) {
      if (this.fadeTimer) { clearInterval(this.fadeTimer); this.fadeTimer = null; }
      this.pendingDone = null;
      const a = this.el;
      if (!a) { if (done) done(); return; }
      const from = this.curVol, t0 = Date.now(), dur = Math.max(1, ms);
      const tick = () => {
        const p = Math.min(1, (Date.now() - t0) / dur);
        this.curVol = from + (to - from) * p;
        try { a.volume = clamp01(this.curVol); } catch (e) { /* abaikan */ }
        if (p >= 1) {
          clearInterval(this.fadeTimer); this.fadeTimer = null;
          const cb = this.pendingDone; this.pendingDone = null;
          if (cb) cb();
        }
      };
      this.pendingDone = done || null;
      this.fadeTimer = setInterval(tick, 30);
      tick();
    },
    // Browser hanya mengizinkan bunyi setelah gestur pengguna (klik/ketuk/tombol).
    unlock() {
      const was = this.unlocked;
      this.unlocked = true;
      if (!was || (this.el && this.el.paused && this.shouldPlay())) this.sync();
    },
    sync() {
      const a = this.ensure();
      if (!a) return;
      const t = this.shouldPlay() ? this.target() : 0;
      if (t > 0) {
        if (a.paused) {
          try {
            const p = a.play();
            if (p && p.catch) p.catch(() => { /* tunggu gestur berikutnya */ });
          } catch (e) { /* abaikan */ }
        }
        this.fadeTo(t, this.curVol > 0 ? 200 : 900);
      } else {
        const self = this;
        const stop = function () {
          if (self.shouldPlay() || !self.el) return;
          try { self.el.pause(); } catch (e) { /* abaikan */ }
          self.curVol = 0;
          try { self.el.volume = 0; } catch (e) { /* abaikan */ }
        };
        if (a.paused) stop(); else this.fadeTo(0, 260, stop);
      }
    }
  };
  function unlockAudio() {
    Sound.unlock();
    Music.unlock();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => {
    window.addEventListener(ev, unlockAudio, { passive: true, capture: true });
  });
  let lastSfxPreview = 0;
  function previewSfx() {
    const now = Date.now();
    if (now - lastSfxPreview < 130) return;
    lastSfxPreview = now;
    Sound.play('tick');
  }

  /* ------------------------------------------------------------------------
     8. TOAST, CONFETTI, MODAL
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3400);
  }
  function confetti(count) {
    if (prefersReducedMotion()) return;
    const layer = $('#confetti');
    if (!layer) return;
    const colors = ['#ffdf4d', '#ff8ad8', '#009cff', '#67d44a', '#ffffff', '#ff5a5f'];
    const total = count || 28;
    for (let i = 0; i < total; i++) {
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      p.style.left = (Math.random() * 100) + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.width = (8 + Math.random() * 9) + 'px';
      p.style.height = (8 + Math.random() * 9) + 'px';
      p.style.borderRadius = Math.random() > 0.5 ? '50%' : '3px';
      p.style.animationDelay = (Math.random() * 0.25) + 's';
      p.style.animationDuration = (1.1 + Math.random() * 0.8) + 's';
      p.style.setProperty('--x', (Math.random() * 180 - 90) + 'px');
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      layer.appendChild(p);
      setTimeout(() => p.remove(), 2400);
    }
  }
  function closeModal() {
    const root = $('#modal-root');
    if (!root || !root.innerHTML) return;
    root.innerHTML = '';
    state.modalOpen = false;
    document.body.classList.remove('modal-open');
    if (state.prevFocus && document.contains(state.prevFocus) && typeof state.prevFocus.focus === 'function') {
      try { state.prevFocus.focus({ preventScroll: true }); } catch (e) { /* abaikan */ }
    }
    state.prevFocus = null;
  }
  function confirmDialog(opts) {
    const title = opts.title || 'Yakin?';
    const message = opts.message || '';
    const confirmLabel = opts.confirmLabel || 'Ya';
    const cancelLabel = opts.cancelLabel || 'Batal';
    const danger = !!opts.danger;
    state.prevFocus = document.activeElement;
    const root = $('#modal-root');
    root.innerHTML = '<div class="modal-backdrop" data-modal-backdrop="1">' +
      '<div class="modal card" role="alertdialog" aria-modal="true" aria-labelledby="modalTitle" aria-describedby="modalDesc">' +
      '<div class="modal-icon ' + (danger ? 'danger' : '') + '">' + icon(danger ? 'rotate' : 'info') + '</div>' +
      '<h2 id="modalTitle">' + escapeHtml(title) + '</h2>' +
      '<p id="modalDesc">' + escapeHtml(message) + '</p>' +
      '<div class="modal-actions">' +
      '<button class="btn btn-ghost" id="modalCancel" type="button">' + escapeHtml(cancelLabel) + '</button>' +
      '<button class="btn ' + (danger ? 'btn-danger' : 'btn-primary') + '" id="modalConfirm" type="button">' + escapeHtml(confirmLabel) + '</button>' +
      '</div></div></div>';
    state.modalOpen = true;
    document.body.classList.add('modal-open');
    const cancelBtn = $('#modalCancel'), confirmBtn = $('#modalConfirm'), backdrop = $('[data-modal-backdrop]');
    cancelBtn.addEventListener('click', closeModal);
    confirmBtn.addEventListener('click', () => {
      const fn = opts.onConfirm;
      closeModal();
      if (typeof fn === 'function') fn();
    });
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
    backdrop.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === cancelBtn) { e.preventDefault(); confirmBtn.focus(); }
        else if (!e.shiftKey && document.activeElement === confirmBtn) { e.preventDefault(); cancelBtn.focus(); }
      }
    });
    cancelBtn.focus();
  }

  /* ------------------------------------------------------------------------
     9. ROUTER & NAVIGASI
     ------------------------------------------------------------------------ */
  const ROUTES = ['masuk', 'beranda', 'petunjuk', 'tujuan', 'profil', 'pelatihan-1', 'pelatihan-2', 'pelatihan-3', 'level-1', 'level-2', 'level-3', 'ujian', 'hasil'];
  const PAGE_TITLES = {
    masuk: 'Masuk', beranda: 'Beranda', petunjuk: 'Petunjuk', tujuan: 'Tujuan Pembelajaran', profil: 'Profil Pengembang',
    'pelatihan-1': 'Pelatihan Koki — Mengenal Pecahan', 'pelatihan-2': 'Pelatihan Koki — Membaca Pecahan', 'pelatihan-3': 'Pelatihan Koki — Membandingkan & Pecahan Senilai',
    'level-1': 'Level 1 — Susun Pizza', 'level-2': 'Level 2 — Tebak Pecahan', 'level-3': 'Level 3 — Rintangan Koki', ujian: 'Ujian Koki', hasil: 'Hasil Akhir'
  };
  function parseHash() {
    const raw = (location.hash || '').replace(/^#\/?/, '').trim();
    if (!raw) return activeStudent() ? 'beranda' : 'masuk';
    if (raw === 'pelatihan') return 'pelatihan-1';
    return ROUTES.indexOf(raw) !== -1 ? raw : (activeStudent() ? 'beranda' : 'masuk');
  }
  function setHash(target) {
    if (location.hash === target) router();
    else location.hash = target;
  }
  function navigate(target) {
    const hash = target.charAt(0) === '#' ? target : '#' + target;
    if (state.modalOpen) return;
    if (state.session && !state.session.finished) {
      if (hash === location.hash) return;
      confirmDialog({
        title: 'Keluar dari level?', message: 'Skor level ini belum tersimpan. Kalau keluar sekarang, kamu harus mengulang dari soal pertama.',
        confirmLabel: 'Ya, keluar', cancelLabel: 'Lanjut bermain',
        onConfirm: function () { state.session = null; cleanupTransient(); setHash(hash); }
      });
      return;
    }
    if (state.exam && !state.exam.finished) {
      if (hash === location.hash) return;
      confirmDialog({
        title: 'Keluar dari Ujian Koki?', message: 'Jawaban ujian yang sedang dikerjakan tidak disimpan. Nilai ujian sebelumnya tetap aman.',
        confirmLabel: 'Ya, keluar', cancelLabel: 'Lanjut ujian',
        onConfirm: function () { state.exam = null; cleanupTransient(); setHash(hash); }
      });
      return;
    }
    Sound.play('click');
    setHash(hash);
  }
  function cleanupTransient() {
    $$('.drag-ghost').forEach((g) => g.remove());
    document.body.classList.remove('is-dragging');
    const layer = $('#confetti');
    if (layer) layer.innerHTML = '';
  }
  function router() {
    cleanupTransient();
    closeModal();
    state.audioOpen = false;
    state.session = null;
    state.exam = null;
    const s = activeStudent();
    let route = parseHash();
    if (!s && route !== 'masuk') { location.hash = '#masuk'; return; }
    state.route = route;
    const topbar = $('#topbar');
    const main = $('#main');
    main.className = route === 'masuk' ? 'login-main' : '';
    topbar.hidden = route === 'masuk';
    renderTopbar();
    if (route === 'masuk') renderLogin(!!s);
    else if (route === 'beranda') renderHome();
    else if (route === 'petunjuk') renderPetunjuk();
    else if (route === 'tujuan') renderTujuan();
    else if (route === 'profil') renderProfil();
    else if (route.indexOf('pelatihan-') === 0) renderPelatihan(parseInt(route.split('-')[1], 10));
    else if (route.indexOf('level-') === 0) { startLevel(parseInt(route.split('-')[1], 10)); }
    else if (route === 'ujian') { state.exam = null; renderExamIntro(); }
    else if (route === 'hasil') renderHasil();
    window.scrollTo(0, 0);
    document.title = (PAGE_TITLES[route] || 'Toko Pizza Pecahan') + ' — Toko Pizza Pecahan';
  }

  /* ------------------------------------------------------------------------
     10. HEADER MENGAMBANG
     ------------------------------------------------------------------------ */
  function audioAnyOn() {
    const a = state.data.audio;
    return !!state.data.sound && (a.sfxOn || a.musicOn);
  }
  function audioSwitchHTML(key, label) {
    return '<button type="button" class="switch-btn" data-action="audio-toggle" data-audio-key="' + key + '" role="switch" aria-checked="true" aria-label="' + label + '">' +
      '<span class="switch-state" data-audio-state aria-hidden="true">Nyala</span>' +
      '<span class="switch-track" aria-hidden="true"><span class="switch-thumb"></span></span></button>';
  }
  function audioVolumeHTML(key, label) {
    const pct = Math.round(clamp01(state.data.audio[key]) * 100);
    return '<div class="audio-volume">' +
      '<button type="button" class="step-btn" data-action="audio-step" data-audio-target="' + key + '" data-step="-10" aria-label="Kecilkan volume ' + label + '">' + icon('minus') + '</button>' +
      '<input type="range" class="audio-range" data-audio-range="' + key + '" min="0" max="100" step="5" value="' + pct + '" style="--fill:' + pct + '%" aria-label="Volume ' + label + '">' +
      '<button type="button" class="step-btn" data-action="audio-step" data-audio-target="' + key + '" data-step="10" aria-label="Besarkan volume ' + label + '">' + icon('plus') + '</button>' +
      '<output class="audio-val" data-audio-val="' + key + '" aria-label="Nilai volume ' + label + '">' + pct + '%</output>' +
      '</div>';
  }
  function audioPanelHTML() {
    return '<div class="audio-panel" id="audioPanel" role="dialog" aria-label="Pengaturan Audio" hidden>' +
      '<div class="audio-head"><span class="audio-title">' + icon('speaker') + ' Pengaturan Audio</span>' +
      '<button type="button" class="icon-btn audio-close" data-action="audio-close" aria-label="Tutup pengaturan audio" title="Tutup">' + icon('x') + '</button></div>' +
      '<div class="audio-master"><span class="audio-master-label">Semua Suara</span>' + audioSwitchHTML('sound', 'Semua suara') + '</div>' +
      '<div class="audio-group">' +
      '<div class="audio-group-head"><span class="audio-group-label">' + icon('speaker') + ' Efek Suara</span>' + audioSwitchHTML('sfxOn', 'Efek suara') + '</div>' +
      audioVolumeHTML('sfx', 'efek suara') +
      '</div>' +
      '<div class="audio-group">' +
      '<div class="audio-group-head"><span class="audio-group-label">' + icon('music') + ' Musik Latar</span>' + audioSwitchHTML('musicOn', 'Musik latar') + '</div>' +
      audioVolumeHTML('music', 'musik latar') +
      '</div>' +
      '<p class="audio-hint">Geser penggeser atau ketuk − / + untuk mengatur besar-kecil suara. Pengaturan tersimpan otomatis di perangkat ini.</p>' +
      '</div>';
  }
  function audioWrapHTML() {
    return '<div class="audio-wrap">' +
      '<button type="button" class="icon-btn" data-action="sound" aria-haspopup="dialog" aria-expanded="false" aria-controls="audioPanel" aria-label="Pengaturan audio" title="Pengaturan audio"></button>' +
      audioPanelHTML() + '</div>';
  }
  function syncAudioPanel() {
    const panel = $('#audioPanel');
    if (!panel) return;
    const a = state.data.audio;
    const master = !!state.data.sound;
    const states = { sound: master, sfxOn: !!a.sfxOn, musicOn: !!a.musicOn };
    $$('[role="switch"][data-audio-key]', panel).forEach((btn) => {
      const on = !!states[btn.getAttribute('data-audio-key')];
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
      const st = $('[data-audio-state]', btn);
      if (st) st.textContent = on ? 'Nyala' : 'Mati';
    });
    panel.classList.toggle('is-master-off', !master);
    ['sfx', 'music'].forEach((key) => {
      const pct = Math.round(clamp01(a[key]) * 100);
      const input = $('[data-audio-range="' + key + '"]', panel);
      if (input) {
        const active = document.activeElement === input;
        if (!active) input.value = String(pct);
        const shown = active ? Math.round(Number(input.value) || 0) : pct;
        input.style.setProperty('--fill', Math.max(0, Math.min(100, shown)) + '%');
        input.disabled = !master;
      }
      const out = $('[data-audio-val="' + key + '"]', panel);
      if (out) out.textContent = pct + '%';
      $$('[data-action="audio-step"][data-audio-target="' + key + '"]', panel).forEach((btn) => {
        const step = parseInt(btn.getAttribute('data-step'), 10) || 0;
        btn.disabled = !master || (step < 0 ? pct <= 0 : pct >= 100);
      });
    });
  }
  function updateSoundButtons() {
    const anyOn = audioAnyOn();
    $$('[data-action="sound"]').forEach((btn) => {
      btn.setAttribute('aria-expanded', state.audioOpen ? 'true' : 'false');
      btn.setAttribute('aria-label', 'Pengaturan audio. ' + (anyOn ? 'Suara nyala.' : 'Suara mati.'));
      btn.title = 'Pengaturan audio';
      btn.classList.toggle('is-muted', !anyOn);
      btn.innerHTML = icon(anyOn ? 'speaker' : 'speakerOff');
    });
    syncAudioPanel();
  }
  function positionAudioPanel() {
    const panel = $('#audioPanel');
    const btn = $('[data-action="sound"]');
    if (!panel || panel.hidden || !btn) return;
    const r = btn.getBoundingClientRect();
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const margin = 12, gap = 10;
    const width = Math.min(384, vw - margin * 2);
    panel.style.width = width + 'px';
    const ph = panel.offsetHeight;
    let left = r.right - width;
    left = Math.max(margin, Math.min(left, vw - width - margin));
    let top = r.bottom + gap;
    if (top + ph > vh - margin) {
      const above = r.top - gap - ph;
      top = above >= margin ? above : Math.max(margin, vh - ph - margin);
    }
    panel.style.left = Math.round(left) + 'px';
    panel.style.top = Math.round(top) + 'px';
  }
  function openAudioPanel() {
    const panel = $('#audioPanel');
    if (!panel) return;
    state.audioOpen = true;
    state.audioOpenedAt = Date.now();
    panel.hidden = false;
    updateSoundButtons();
    positionAudioPanel();
    const first = $('.switch-btn', panel);
    if (first) { try { first.focus({ preventScroll: true }); } catch (e) { /* abaikan */ } }
    Sound.play('tick');
  }
  function closeAudioPanel(refocus) {
    const panel = $('#audioPanel');
    state.audioOpen = false;
    if (panel && !panel.hidden) panel.hidden = true;
    updateSoundButtons();
    if (refocus) {
      const btn = $('[data-action="sound"]');
      if (btn) { try { btn.focus({ preventScroll: true }); } catch (e) { /* abaikan */ } }
    }
  }
  function toggleAudioSetting(key) {
    const a = state.data.audio;
    if (key === 'sound') state.data.sound = !state.data.sound;
    else if (key === 'sfxOn' || key === 'musicOn') a[key] = !a[key];
    else return;
    saveStore();
    Sound.applyVolume();
    updateSoundButtons();
    Music.sync();
    if (key === 'sound') {
      toast(state.data.sound ? 'Semua suara dinyalakan.' : 'Semua suara dimatikan.');
      if (state.data.sound) Sound.play('click');
    } else if (key === 'sfxOn' && a.sfxOn) {
      Sound.play('click');
    }
  }
  function setAudioVolume(key, pct) {
    if (key !== 'sfx' && key !== 'music') return;
    pct = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    const a = state.data.audio;
    a[key] = pct / 100;
    if (pct > 0) { a[key + 'On'] = true; state.data.sound = true; }
    saveStore();
    Sound.applyVolume();
    updateSoundButtons();
    if (key === 'music') Music.sync();
  }
  function stepAudioVolume(key, delta) {
    if (key !== 'sfx' && key !== 'music') return;
    const cur = Math.round(clamp01(state.data.audio[key]) * 100);
    const next = Math.max(0, Math.min(100, cur + delta));
    if (next === cur) return;
    setAudioVolume(key, next);
    if (key === 'sfx' && next > 0) Sound.play('tick');
  }
  function renderTopbar() {
    const el = $('#topbar');
    const s = activeStudent();
    if (!s || state.route === 'masuk') { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    const examMode = !!(state.exam && !state.exam.finished);
    const brand = '<button type="button" class="brand" data-nav="beranda" aria-label="Toko Pizza Pecahan — kembali ke beranda">' +
      '<span class="brand-mark">' + miniPizza() + '</span><span class="brand-name">Toko Pizza Pecahan</span></button>';
    if (examMode) {
      el.innerHTML = '<div class="topbar-wrap"><header class="topbar">' + brand +
        '<span class="top-exam-label"><span class="chip chip-yellow">' + icon('trophy') + ' Ujian Koki</span></span>' +
        '<div class="top-actions" style="margin-left:auto">' +
        audioWrapHTML() +
        '<button type="button" class="btn btn-ghost btn-sm" data-nav="beranda">Keluar</button></div>' +
        '</header></div>';
      updateSoundButtons();
      return;
    }
    const activeKey = state.route.indexOf('pelatihan') === 0 ? 'pelatihan' : state.route;
    const navItems = [
      ['beranda', 'Beranda', 'home'], ['pelatihan-1', 'Pelatihan', 'book'], ['petunjuk', 'Petunjuk', 'info'],
      ['tujuan', 'Tujuan', 'target'], ['profil', 'Profil', 'user']
    ];
    let nav = '<nav class="topnav" aria-label="Navigasi utama">';
    navItems.forEach((it) => {
      const isActive = activeKey === it[0];
      nav += '<button type="button" class="nav-btn" data-nav="' + it[0] + '"' + (isActive ? ' aria-current="page"' : '') + '>' + icon(it[2]) + '<span>' + it[1] + '</span></button>';
    });
    nav += '</nav>';
    const initial = s.name.trim().charAt(0).toUpperCase() || 'K';
    el.innerHTML = '<div class="topbar-wrap"><header class="topbar">' + brand + nav +
      '<div class="top-actions">' + audioWrapHTML() +
      '<button type="button" class="player-chip" data-nav="masuk" title="Ganti pemain" aria-label="Pemain aktif: ' + escapeHtml(s.name) + '. Ketuk untuk ganti pemain.">' +
      '<span class="player-avatar" aria-hidden="true">' + escapeHtml(initial) + '</span>' +
      '<span class="player-name">' + escapeHtml(s.name) + '</span>' + icon('swap') + '</button>' +
      '</div></header></div>';
    updateSoundButtons();
  }

  /* ------------------------------------------------------------------------
     11. HALAMAN MASUK (LOGIN NAMA PANGGILAN)
     ------------------------------------------------------------------------ */
  function progressSummary(st) {
    const done = [1, 2, 3].filter((n) => st.levels[n]).length;
    const parts = [];
    if (done) parts.push('Level ' + done + '/3');
    if (done) parts.push('Bintang ' + totalStars(st) + '/9');
    if (st.exam) parts.push('Ujian ' + st.exam.score + '/100');
    return parts.length ? parts.join(' · ') : 'Belum ada progres';
  }
  function renderLogin(switchMode) {
    const s = activeStudent();
    const saved = Object.keys(state.data.students).map((k) => state.data.students[k]);
    saved.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    let savedHtml = '';
    if (saved.length) {
      savedHtml = '<div class="saved-players"><h2>' + (switchMode ? 'Pilih pemain atau tambah nama baru' : 'Pemain di perangkat ini') + '</h2><div class="saved-list">';
      saved.forEach((st) => {
        const initial = st.name.trim().charAt(0).toUpperCase() || 'K';
        const isActive = s && st.key === s.key;
        savedHtml += '<button type="button" class="saved-player" data-login-key="' + escapeHtml(st.key) + '">' +
          '<span class="player-avatar" aria-hidden="true">' + escapeHtml(initial) + '</span>' +
          '<span class="saved-player-info"><span class="saved-player-name">' + escapeHtml(st.name) + (isActive ? ' · aktif' : '') + '</span>' +
          '<span class="saved-player-meta">' + escapeHtml(progressSummary(st)) + '</span></span>' + icon('arrowRight') + '</button>';
      });
      savedHtml += '</div></div>';
    }
    const main = $('#main');
    main.className = 'login-main';
    main.innerHTML = '<div class="login-shell"><div class="login-grid">' +
      '<div class="login-art">' +
      '<div class="login-brand"><span class="brand-mark">' + miniPizza() + '</span><span>Toko Pizza Pecahan</span></div>' +
      '<h1 class="login-title">Belajar pecahan sambil jadi <span class="hl">koki pizza</span>!</h1>' +
      '<p class="login-sub">Susun, tebak, dan bandingkan potongan pizza. Seru untuk siswa kelas 3 SD!</p>' +
      '<div class="art-stage" aria-hidden="true">' +
      '<div class="art-badge b1">' + icon('sparkles') + ' 10 poin!</div>' +
      '<div class="art-badge b2">3 bintang</div>' +
      '<div class="art-badge b3">' + fracText(1, 2, '') + '</div>' +
      '<div class="stage-pizza">' + pizzaMarkup({ denom: 2, filled: 1, size: 270, ariaLabel: 'Pizza setengah bagian' }) + '</div>' +
      '</div></div>' +
      '<div class="card login-card">' +
      (switchMode ? '<button type="button" class="btn btn-ghost btn-sm back-link" data-nav="beranda">' + icon('arrowLeft') + ' Kembali ke Beranda</button>' : '') +
      '<span class="chip chip-yellow">Masuk Koki</span>' +
      '<h1>Siapa nama panggilanmu?</h1>' +
      '<p>Masuk tanpa password. Ketik nama panggilanmu, lalu mulai bermain!</p>' +
      '<form id="loginForm" novalidate>' +
      '<label class="field-label" for="nickname">Nama panggilan</label>' +
      '<input id="nickname" name="nickname" class="input" type="text" maxlength="16" placeholder="Contoh: Dika" autocomplete="off" autocapitalize="words" spellcheck="false" required aria-describedby="loginHelp loginError">' +
      '<p id="loginHelp" class="field-help">Cukup nama panggilan. Datamu tersimpan di perangkat ini saja.</p>' +
      '<p id="loginError" class="field-error" role="alert" hidden></p>' +
      '<button type="submit" class="btn btn-primary btn-lg btn-block">' + icon('play') + ' Mulai Memasak</button>' +
      '</form>' +
      savedHtml +
      '<p class="privacy-note">' + icon('shield') + '<span>Hanya nama panggilan yang disimpan di browser ini dan tidak dikirim ke mana pun.</span></p>' +
      '</div></div></div>';
    document.title = 'Masuk — Toko Pizza Pecahan';
    bindLogin();
  }
  function bindLogin() {
    const form = $('#loginForm');
    const input = $('#nickname');
    const err = $('#loginError');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const raw = input.value.replace(/\s+/g, ' ').trim();
        if (!raw) {
          err.textContent = 'Tulis nama panggilanmu dulu, ya!';
          err.hidden = false;
          input.setAttribute('aria-invalid', 'true');
          input.focus();
          Sound.play('wrong');
          return;
        }
        const key = raw.toLowerCase();
        let st = state.data.students[key];
        const isNew = !st;
        if (!st) {
          st = { name: raw, key: key, createdAt: Date.now(), updatedAt: Date.now(), levels: {}, exam: null };
          state.data.students[key] = st;
        } else {
          st.name = raw;
        }
        st.updatedAt = Date.now();
        state.data.active = key;
        saveStore();
        Sound.play('welcome');
        Music.sync();
        toast(isNew ? 'Halo, ' + st.name + '! Selamat datang, calon koki hebat!' : 'Selamat datang kembali, ' + st.name + '!');
        setHash('#beranda');
      });
      input.addEventListener('input', () => {
        if (!err.hidden) { err.hidden = true; input.removeAttribute('aria-invalid'); }
      });
    }
    $$('[data-login-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-login-key');
        const st = state.data.students[key];
        if (!st) return;
        state.data.active = key;
        st.updatedAt = Date.now();
        saveStore();
        Sound.play('welcome');
        Music.sync();
        toast('Halo, ' + st.name + '! Lanjutkan petualanganmu, yuk!');
        setHash('#beranda');
      });
    });
  }

  /* ------------------------------------------------------------------------
     12. BERANDA
     ------------------------------------------------------------------------ */
  function missionCard(o) {
    return '<article class="mission-card">' +
      '<div class="mission-art ' + o.artClass + '" aria-hidden="true">' +
      '<span class="mission-step">' + o.step + '</span>' + o.art + '</div>' +
      '<div class="mission-body"><h3>' + o.title + '</h3><p>' + o.desc + '</p>' +
      '<div class="mission-status">' + o.status + '</div>' +
      '<button type="button" class="btn ' + o.btnClass + ' btn-block" data-nav="' + o.nav + '">' + o.btnLabel + ' ' + icon('arrowRight') + '</button>' +
      '</div></article>';
  }
  function renderHome() {
    const s = activeStudent();
    const nextTarget = nextMissionTarget(s);
    const totalScore = totalGameScore(s);
    const stars = totalStars(s);
    const exam = s.exam;
    const initial = s.name.trim().charAt(0).toUpperCase() || 'K';
    const lv = s.levels;

    function levelStatus(n) {
      const r = lv[n];
      if (!r) return '<span class="status-empty">Belum dimainkan · 5 soal</span>';
      return starsHTML(r.bestStars, '') + '<span>Skor ' + r.bestScore + '/50</span>';
    }
    const btnLabelFor = (n, def) => lv[n] ? 'Main Lagi' : def;

    const cardTraining = missionCard({
      step: 'Pemanasan', title: 'Pelatihan Koki', artClass: 'art-yellow',
      art: '<div class="art-icon-badge">' + icon('chef') + '</div><div class="art-pizza-mini m-left">' + pizzaMarkup({ denom: 2, filled: 1, size: 62 }) + '</div><div class="art-pizza-mini m-right">' + pizzaMarkup({ denom: 4, filled: 2, size: 62 }) + '</div>',
      desc: 'Materi singkat bergambar sebelum tiap level. Bisa dibuka ulang kapan saja.',
      status: '<span class="status-empty">3 materi singkat</span>', btnLabel: 'Belajar', btnClass: 'btn-accent', nav: 'pelatihan-1'
    });
    const cardL1 = missionCard({
      step: 'Level 1', title: 'Susun Pizza', artClass: 'art-blue',
      art: '<div class="art-pizza">' + pizzaMarkup({ denom: 3, filled: 2, size: 150 }) + '</div>',
      desc: 'Baca pecahan pada pesanan, lalu susun potongan pizza sesuai pesanan.',
      status: levelStatus(1), btnLabel: btnLabelFor(1, 'Mulai'), btnClass: 'btn-primary', nav: 'pelatihan-1'
    });
    const cardL2 = missionCard({
      step: 'Level 2', title: 'Tebak Pecahan', artClass: 'art-pink',
      art: '<div class="art-pizza">' + pizzaMarkup({ denom: 4, filled: 3, size: 142 }) + '</div><span class="art-quiz-mark" style="position:absolute;right:14px;bottom:10px;width:52px;height:52px;font-size:1.9rem">?</span>',
      desc: 'Lihat gambar pizza, lalu pilih pecahan yang tepat di antara A, B, atau C.',
      status: levelStatus(2), btnLabel: btnLabelFor(2, 'Mulai'), btnClass: 'btn-primary', nav: 'pelatihan-2'
    });
    const cardL3 = missionCard({
      step: 'Level 3', title: 'Rintangan Koki', artClass: 'art-green',
      art: '<div class="art-pair">' + pizzaMarkup({ denom: 2, filled: 1, size: 104 }) + '<span class="art-pair-sign">&gt;</span>' + pizzaMarkup({ denom: 3, filled: 1, size: 104 }) + '</div>',
      desc: 'Bandingkan dua pizza dan susun pecahan yang senilai.',
      status: levelStatus(3), btnLabel: btnLabelFor(3, 'Mulai'), btnClass: 'btn-primary', nav: 'pelatihan-3'
    });
    const cardExam = missionCard({
      step: 'Ujian', title: 'Ujian Koki', artClass: 'art-gray',
      art: '<div class="art-quiz"><div class="art-sheet"><i></i><i></i><i></i><i></i><i></i></div><span class="art-quiz-mark">?</span></div>',
      desc: '10 soal pilihan ganda tanpa petunjuk. Setiap jawaban benar bernilai 10 poin.',
      status: exam ? '<span>Nilai ' + exam.score + '/100</span>' : '<span class="status-empty">Belum dikerjakan</span>',
      btnLabel: exam ? 'Ulangi Ujian' : 'Mulai Ujian', btnClass: 'btn-primary', nav: 'ujian'
    });
    const cardResult = missionCard({
      step: 'Rapor', title: 'Hasil Akhir', artClass: 'art-navy',
      art: '<div class="art-stars"><div class="art-icon-badge" style="width:84px;height:84px;background:var(--yellow)">' + icon('trophy') + '</div><span class="stars" aria-hidden="true">' + starIcon(true) + starIcon(true) + starIcon(true) + '</span></div>',
      desc: 'Lihat skor permainan, nilai ujian, pembahasan soal salah, dan refleksi singkat.',
      status: exam ? '<span>Ujian ' + exam.score + '/100 · Bintang ' + stars + '/9</span>' : '<span class="status-empty">Selesaikan Ujian Koki dulu</span>',
      btnLabel: 'Lihat Hasil', btnClass: 'btn-secondary', nav: 'hasil'
    });

    $('#main').innerHTML =
      '<section class="hero card">' +
      '<div class="hero-copy">' +
      '<p class="hero-greet"><span class="greeting-avatar" aria-hidden="true">' + escapeHtml(initial) + '</span><span>Halo, <strong>' + escapeHtml(s.name) + '</strong>! Siap jadi koki hari ini?</span></p>' +
      '<h1 class="hero-title">Jadi Koki Pizza <span class="hl">Pecahan</span>!</h1>' +
      '<p class="hero-sub">Susun, tebak, dan bandingkan potongan pizza untuk belajar pecahan dengan cara yang seru!</p>' +
      '<div class="hero-actions">' +
      '<button type="button" class="btn btn-primary btn-lg" data-nav="' + nextTarget + '">' + icon('play') + ' Mulai</button>' +
      '<button type="button" class="btn btn-secondary btn-lg" data-nav="pelatihan-1">' + icon('chef') + ' Pelatihan Koki</button>' +
      '</div>' +
      '<div class="hero-links">' +
      '<button type="button" class="btn btn-ghost btn-sm" data-nav="petunjuk">' + icon('info') + ' Petunjuk</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-nav="tujuan">' + icon('target') + ' Tujuan</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-nav="profil">' + icon('user') + ' Profil Pengembang</button>' +
      '</div></div>' +
      '<div class="hero-art" aria-hidden="true">' +
      '<div class="hero-blob"></div>' +
      '<div class="hero-pizza">' + pizzaMarkup({ denom: 3, filled: 2, size: 300 }) + '</div>' +
      '<span class="hero-tag t1">3 bintang!</span>' +
      '<span class="hero-tag t2">' + icon('sparkles') + ' 10 poin</span>' +
      '<span class="hero-tag t3">' + fracText(2, 3) + '</span>' +
      '</div></section>' +

      '<div class="stats-strip" aria-label="Ringkasan progres ' + escapeHtml(s.name) + '">' +
      '<div class="stat-card"><span class="stat-icon yellow">' + starIcon(true) + '</span><span class="stat-info"><span class="stat-label">Skor Level</span><span class="stat-value">' + totalScore + ' <small>/ 150</small></span></span></div>' +
      '<div class="stat-card"><span class="stat-icon pink">' + icon('trophy') + '</span><span class="stat-info"><span class="stat-label">Nilai Ujian Koki</span><span class="stat-value">' + (exam ? exam.score + ' <small>/ 100</small>' : '— <small>belum</small>') + '</span></span></div>' +
      '<div class="stat-card"><span class="stat-icon green">' + icon('sparkles') + '</span><span class="stat-info"><span class="stat-label">Bintang Terkumpul</span><span class="stat-value">' + stars + ' <small>/ 9</small></span></span></div>' +
      '</div>' +

      '<div class="section-head"><div><h2>Pilih Misi Masakmu</h2><p>Ikuti dari pemanasan sampai rapor, atau ulangi misi yang kamu suka.</p></div></div>' +
      '<div class="mission-grid">' + cardTraining + cardL1 + cardL2 + cardL3 + cardExam + cardResult + '</div>';
    document.title = 'Beranda — Toko Pizza Pecahan';
  }

  /* ------------------------------------------------------------------------
     13. HALAMAN PETUNJUK, TUJUAN, PROFIL
     ------------------------------------------------------------------------ */
  function renderPetunjuk() {
    const s = activeStudent();
    const nextTarget = nextMissionTarget(s);
    $('#main').innerHTML = '<section class="page">' +
      '<div class="page-head"><span class="chip chip-yellow">' + icon('info') + ' Petunjuk</span>' +
      '<h1>Cara Bermain Toko Pizza Pecahan</h1>' +
      '<p>Ikuti langkah-langkah ini supaya kamu siap menjadi koki pizza pecahan yang hebat!</p></div>' +
      '<div class="info-stack">' +
      '<div class="card info-block"><h2>Langkah Bermain</h2><ol class="steps-list">' +
      '<li><span class="step-num">1</span><div><b>Masuk dengan nama panggilan</b><p>Tanpa password. Beberapa siswa bisa bergantian memakai perangkat yang sama, dan progres tiap pemain tersimpan terpisah.</p></div></li>' +
      '<li><span class="step-num blue">2</span><div><b>Baca Pelatihan Koki</b><p>Materi singkat bergambar muncul sebelum tiap level. Kamu juga bisa membukanya lagi lewat tombol Pelatihan.</p></div></li>' +
      '<li><span class="step-num pink">3</span><div><b>Selesaikan 3 level</b><p><b>Level 1 — Susun Pizza:</b> baca pecahan lalu tarik atau ketuk potongan pizza. <b>Level 2 — Tebak Pecahan:</b> lihat gambar pizza lalu pilih jawaban A, B, atau C. <b>Level 3 — Rintangan Koki:</b> bandingkan dua pizza dan susun pecahan senilai.</p></div></li>' +
      '<li><span class="step-num green">4</span><div><b>Kerjakan Ujian Koki</b><p>10 soal pilihan ganda tanpa petunjuk. Setiap jawaban benar bernilai 10 poin, jadi nilai tertingginya 100.</p></div></li>' +
      '<li><span class="step-num">5</span><div><b>Lihat Hasil Akhir</b><p>Di halaman Hasil Akhir, kamu bisa melihat skor permainan, nilai ujian, pembahasan soal yang salah, dan refleksi singkat.</p></div></li>' +
      '</ol></div>' +

      '<div class="card info-block"><h2>Aturan Skor Tiap Soal Level</h2>' +
      '<div class="score-grid">' +
      '<div class="score-tile green"><span class="pts">+10</span><b>Benar pertama kali</b><p>Langsung tepat tanpa petunjuk.</p></div>' +
      '<div class="score-tile yellow"><span class="pts">+5</span><b>Benar setelah petunjuk</b><p>Mencoba lagi setelah membaca petunjuk.</p></div>' +
      '<div class="score-tile pink"><span class="pts">0</span><b>Salah dua kali</b><p>Jawaban dan penjelasannya ditampilkan.</p></div>' +
      '</div>' +
      '<div class="star-rules">' +
      '<div class="star-rule">' + starsHTML(3) + '<span>Skor 45–50</span></div>' +
      '<div class="star-rule">' + starsHTML(2) + '<span>Skor 35–40</span></div>' +
      '<div class="star-rule">' + starsHTML(1) + '<span>Skor di bawah 35</span></div>' +
      '</div></div>' +

      '<div class="two-col">' +
      '<div class="card info-block"><h2>Cara Menggerakkan Pizza</h2><ul class="tips-list">' +
      '<li><b>Di komputer:</b> klik atau tarik potongan pizza dengan mouse.</li>' +
      '<li><b>Di HP atau tablet:</b> ketuk atau geser potongan pizza dengan jari.</li>' +
      '<li>Setiap tarikan selalu punya alternatif ketuk, jadi kamu bisa memilih yang paling nyaman.</li>' +
      '<li>Ketuk potongan yang sudah terisi untuk mengembalikannya ke baki.</li>' +
      '<li>Ketuk tombol speaker di pojok kanan atas untuk membuka pengaturan audio: nyalakan atau matikan suara, atur besar-kecil efek suara, dan atur musik latar.</li>' +
      '</ul></div>' +
      '<div class="card info-block"><h2>Progres & Privasi</h2><ul class="tips-list">' +
      '<li>Level, skor, bintang, dan nilai ujian tersimpan otomatis di browser perangkat ini.</li>' +
      '<li>Kamu bisa menutup browser lalu membukanya lagi; progresmu tetap ada di perangkat yang sama.</li>' +
      '<li>Tidak perlu internet dan tidak ada data yang dikirim ke mana pun.</li>' +
      '<li>Ingin mengulang dari awal? Buka Hasil Akhir lalu pilih <b>Main Ulang dari 0</b>. Hanya skor pemain yang sedang masuk yang dihapus.</li>' +
      '</ul></div>' +
      '</div></div>' +
      '<div class="back-row">' +
      '<button type="button" class="btn btn-primary btn-lg" data-nav="' + nextTarget + '">' + icon('play') + ' Mulai Sekarang</button>' +
      '<button type="button" class="btn btn-ghost" data-nav="beranda">' + icon('home') + ' Kembali ke Beranda</button>' +
      '</div></section>';
  }

  function renderTujuan() {
    const s = activeStudent();
    const nextTarget = nextMissionTarget(s);
    $('#main').innerHTML = '<section class="page">' +
      '<div class="page-head"><span class="chip chip-pink">' + icon('target') + ' Tujuan</span>' +
      '<h1>Tujuan Pembelajaran</h1>' +
      '<p>Setelah bermain Toko Pizza Pecahan, siswa kelas 3 SD diharapkan mampu mencapai tiga tujuan berikut.</p></div>' +
      '<div class="goal-grid">' +
      '<div class="goal-card"><span class="goal-num">1</span><h3>Mengenali & menuliskan pecahan sederhana</h3><p>Aku bisa membaca pecahan dari gambar pizza dan menyusun potongan pizza sesuai pecahan yang diminta.</p></div>' +
      '<div class="goal-card"><span class="goal-num">2</span><h3>Membandingkan dua pecahan berpembilang satu</h3><p>Aku bisa menentukan mana yang lebih besar antara 1/2 dan 1/3, walaupun angka penyebutnya berbeda.</p></div>' +
      '<div class="goal-card"><span class="goal-num">3</span><h3>Menentukan pecahan senilai sederhana</h3><p>Aku bisa menemukan pecahan lain yang nilainya sama besar, misalnya 1/2 = 2/4 dan 1/3 = 2/6.</p></div>' +
      '</div>' +
      '<div class="teacher-note"><span class="chip chip-yellow">' + icon('book') + ' Catatan untuk Guru</span>' +
      '<h2>Pendampingan di Kelas</h2>' +
      '<ul class="tips-list">' +
      '<li><b>Apersepsi 5 menit:</b> gunakan model pizza dari kardus. Biarkan siswa memegang dan menggabungkan potongannya sebelum bermain di layar.</li>' +
      '<li><b>Gambar pizza di layar</b> adalah representasi semi-konkret (ikonik) setelah siswa mengenal benda konkretnya.</li>' +
      '<li><b>Dampingi di awal:</b> bantu siswa membaca petunjuk saat pertama kali membuka aplikasi, lalu beri kesempatan bermain mandiri.</li>' +
      '<li><b>Tindak lanjut:</b> buka halaman Hasil Akhir untuk melihat nilai ujian, soal yang salah, dan refleksi. Gunakan sebagai bahan pengulangan konsep.</li>' +
      '<li><b>Indikator keberhasilan:</b> minimal 75% siswa uji coba memperoleh nilai 70 atau lebih, siswa dapat bermain setelah membaca petunjuk dengan bantuan minimal, dan validator menilai media layak digunakan.</li>' +
      '</ul></div>' +
      '<div class="back-row">' +
      '<button type="button" class="btn btn-primary btn-lg" data-nav="' + nextTarget + '">' + icon('play') + ' Mulai Bermain</button>' +
      '<button type="button" class="btn btn-ghost" data-nav="beranda">' + icon('home') + ' Kembali ke Beranda</button>' +
      '</div></section>';
  }

  function renderProfil() {
    $('#main').innerHTML = '<section class="page">' +
      '<div class="page-head"><span class="chip chip-green">' + icon('user') + ' Profil Pengembang</span>' +
      '<h1>Tentang Pembuat Media</h1></div>' +
      '<div class="card profile-card">' +
      '<div class="profile-avatar" aria-hidden="true"><svg viewBox="0 0 132 132" fill="none">' +
      '<circle cx="66" cy="66" r="64" fill="#fff" opacity="0.55"/>' +
      '<path d="M36 60a30 30 0 0 1 60 0c0 4-4 8-4 8H40s-4-4-4-8z" fill="#ffffff" stroke="#002b50" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M42 68v14a24 24 0 0 0 48 0V68" fill="#ffd9b8" stroke="#002b50" stroke-width="5" stroke-linejoin="round"/>' +
      '<circle cx="55" cy="78" r="3.6" fill="#002b50"/><circle cx="77" cy="78" r="3.6" fill="#002b50"/>' +
      '<path d="M56 92c6 5 14 5 20 0" stroke="#002b50" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M38 126c2-16 12-24 28-24s26 8 28 24" fill="#0070c0" stroke="#002b50" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M52 103l14 14 14-14" fill="none" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>' +
      '</svg></div>' +
      '<div>' +
      '<span class="chip chip-yellow profile-role">' + icon('chef') + ' Pengembang Media</span>' +
      '<h1>Dzammar Ainur Ridho</h1>' +
      '<span class="profile-npm">NPM 24120015</span>' +
      '<ul class="profile-meta">' +
      '<li>' + icon('book') + '<span><b>Mata Kuliah:</b> Media Grafis</span></li>' +
      '<li>' + icon('info') + '<span><b>Waktu:</b> Desember 2026</span></li>' +
      '<li>' + miniPizza() + '<span><b>Karya:</b> Toko Pizza Pecahan — media pembelajaran matematika materi pecahan untuk siswa kelas 3 SD.</span></li>' +
      '</ul>' +
      '<div class="about-grid">' +
      '<div class="about-item"><span>Nama Media</span><b>Toko Pizza Pecahan</b></div>' +
      '<div class="about-item"><span>Sasaran</span><b>Siswa Kelas 3 SD</b></div>' +
      '<div class="about-item"><span>Materi</span><b>Pecahan Sederhana</b></div>' +
      '<div class="about-item"><span>Mode</span><b>Offline di Browser</b></div>' +
      '</div></div></div>' +
      '<div class="card info-block mt-24"><h2>Tentang Media Ini</h2>' +
      '<p>Toko Pizza Pecahan dibuat untuk membantu siswa memahami pecahan secara visual dan menyenangkan. Siswa belajar dari dua arah: menyusun pizza dari pecahan, dan membaca pecahan dari gambar pizza. Permainan dilengkapi Pelatihan Koki, tiga level bertahap, Ujian Koki, pembahasan soal, dan refleksi singkat.</p>' +
      '<p>Media ini berjalan langsung di browser Chrome atau Edge tanpa internet, tanpa server, dan tanpa database. Data hanya berupa nama panggilan serta progres belajar yang tersimpan lokal di perangkat.</p></div>' +
      '<div class="back-row"><button type="button" class="btn btn-ghost" data-nav="beranda">' + icon('home') + ' Kembali ke Beranda</button></div>' +
      '</section>';
  }

  /* ------------------------------------------------------------------------
     14. PELATIHAN KOKI
     ------------------------------------------------------------------------ */
  function lessonOneHTML() {
    return '<div class="lesson-intro"><div><span class="chip chip-yellow">Materi 1</span><h2>Mengenal Pecahan</h2>' +
      '<p class="lesson-lead">Pecahan menunjukkan <strong>bagian yang sama besar</strong> dari satu keseluruhan.</p></div></div>' +
      '<div class="lesson-figures">' +
      '<div class="figure-card yellow">' + pizzaMarkup({ denom: 1, size: 160, ariaLabel: 'Satu pizza utuh' }) + '<span class="fig-label">1 utuh</span><span class="fig-note">Satu pizza belum dipotong.</span></div>' +
      '<div class="figure-card blue">' + pizzaMarkup({ denom: 2, filled: 1, size: 160 }) + '<span class="fig-label">' + fracText(1, 2, 'frac-inline') + ' (satu per dua)</span><span class="fig-note">1 bagian terisi dari 2 bagian sama besar.</span></div>' +
      '<div class="figure-card pink">' + pizzaMarkup({ denom: 4, filled: 1, size: 160 }) + '<span class="fig-label">' + fracText(1, 4, 'frac-inline') + ' (satu per empat)</span><span class="fig-note">1 bagian terisi dari 4 bagian sama besar.</span></div>' +
      '</div>' +
      '<div class="lesson-split">' +
      '<div class="lesson-demo">' + pizzaMarkup({ denom: 3, filled: 2, size: 220 }) + '<div class="fig-frac">' + fracText(2, 3, 'frac-lg') + '</div></div>' +
      '<div><h3>Kenali dua bagian penting</h3><ul class="legend-list">' +
      '<li><span class="legend-mark">2</span><p><b>Pembilang (angka atas):</b> banyak bagian yang terisi atau diambil. Di sini ada <b>2 potongan terisi</b>.</p></li>' +
      '<li><span class="legend-mark blue">3</span><p><b>Penyebut (angka bawah):</b> banyak bagian sama besar seluruhnya. Di sini pizza dibagi menjadi <b>3 bagian</b>.</p></li>' +
      '</ul><p style="margin-top:14px">Pecahan di samping dibaca <b>dua per tiga</b>.</p></div>' +
      '</div>' +
      '<div class="lesson-tip">' + icon('lightbulb') + '<p>Ingat: setiap potongan pizza harus <b>sama besar</b>, ya! Kalau tidak sama besar, itu bukan pecahan yang benar.</p></div>' +
      '<div class="lesson-cta"><button type="button" class="btn btn-primary btn-lg" id="startLevelBtn" data-level="1">' + icon('play') + ' Mulai Level 1 · Susun Pizza</button>' +
      '<button type="button" class="btn btn-ghost" data-nav="beranda">' + icon('home') + ' Beranda</button></div>';
  }
  function lessonTwoHTML() {
    return '<div class="lesson-intro"><div><span class="chip chip-yellow">Materi 2</span><h2>Membaca Pecahan</h2>' +
      '<p class="lesson-lead">Membaca pecahan dari gambar pizza itu mudah! Ikuti <strong>tiga langkah</strong> berikut.</p></div></div>' +
      '<div class="how-steps">' +
      '<div class="how-step"><span class="step-num">1</span><h3>Hitung semua potongan</h3><p>Hitung seluruh potongan pizza yang sama besar. Hasilnya menjadi <b>penyebut</b> (angka bawah).</p></div>' +
      '<div class="how-step"><span class="step-num blue">2</span><h3>Hitung yang terisi</h3><p>Hitung potongan pizza yang berwarna kuning dan berisi pepperoni. Hasilnya menjadi <b>pembilang</b> (angka atas).</p></div>' +
      '<div class="how-step"><span class="step-num pink">3</span><h3>Tulis pecahannya</h3><p>Tulis pembilang di atas dan penyebut di bawah. Selesai!</p></div>' +
      '</div>' +
      '<div class="lesson-split">' +
      '<div class="lesson-demo blue">' + pizzaMarkup({ denom: 4, filled: 3, size: 220 }) + '<div class="fig-frac">' + fracText(3, 4, 'frac-lg') + '</div></div>' +
      '<div><h3>Contoh: pizza di samping</h3><ul class="legend-list">' +
      '<li><span class="legend-mark">3</span><p><b>Pembilang = 3</b><br>Ada 3 potongan yang terisi.</p></li>' +
      '<li><span class="legend-mark blue">4</span><p><b>Penyebut = 4</b><br>Seluruh pizza dibagi menjadi 4 potongan sama besar.</p></li>' +
      '</ul><p style="margin-top:14px">Jadi, pecahan untuk pizza di samping adalah <b>' + fracText(3, 4, 'frac-inline') + ' (tiga per empat)</b>.</p></div>' +
      '</div>' +
      '<div class="lesson-tip">' + icon('lightbulb') + '<p>Hati-hati jangan terbalik, ya! Bagian yang <b>terisi</b> selalu ditulis di <b>atas</b>, jumlah <b>semua potongan</b> di <b>bawah</b>.</p></div>' +
      '<div class="lesson-cta"><button type="button" class="btn btn-primary btn-lg" id="startLevelBtn" data-level="2">' + icon('play') + ' Mulai Level 2 · Tebak Pecahan</button>' +
      '<button type="button" class="btn btn-ghost" data-nav="beranda">' + icon('home') + ' Beranda</button></div>';
  }
  function lessonThreeHTML() {
    const cmp = (n, d, label) => '<div class="compare-item">' + pizzaMarkup({ denom: d, filled: n, size: 118 }) + '<span class="fig-frac">' + fracText(n, d, 'frac-inline') + '</span><span class="fig-note">' + label + '</span></div>';
    return '<div class="lesson-intro"><div><span class="chip chip-yellow">Materi 3</span><h2>Membandingkan & Pecahan Senilai</h2>' +
      '<p class="lesson-lead">Dua pizza bisa dibandingkan luasnya, dan pecahan yang berbeda bisa punya <strong>nilai yang sama</strong>!</p></div></div>' +
      '<section class="lesson-sub"><span class="chip chip-blue">Bagian A</span><h3>Membandingkan Pecahan</h3>' +
      '<p>Kalau pembilangnya sama (misalnya 1), <b>semakin banyak potongannya, semakin kecil satu potongannya</b>.</p>' +
      '<div class="compare-demo">' + cmp(1, 2, '1 potong dari 2') + '<span class="compare-sign" aria-hidden="true">&gt;</span>' + cmp(1, 3, '1 potong dari 3') + '<span class="compare-sign" aria-hidden="true">&gt;</span>' + cmp(1, 6, '1 potong dari 6') + '</div>' +
      '<p>Jadi, ' + richText('1/2 > 1/3 > 1/6') + '. Walaupun angka 6 lebih besar daripada 2, potongan ' + richText('1/6') + ' justru paling kecil!</p>' +
      '<div class="lesson-tip">' + icon('lightbulb') + '<p>Semakin banyak potongan sama besar, semakin kecil tiap potongannya. Jadi ' + richText('1/2') + ' lebih besar daripada ' + richText('1/3') + '.</p></div></section>' +
      '<section class="lesson-sub"><span class="chip chip-pink">Bagian B</span><h3>Pecahan Senilai</h3>' +
      '<p>Pecahan senilai punya nilai sama besar walaupun pembilang dan penyebutnya berbeda.</p>' +
      '<div class="equiv-demo">' +
      '<div class="equiv-item">' + pizzaMarkup({ denom: 2, filled: 1, size: 136 }) + '<span class="fig-frac">' + fracText(1, 2, 'frac-inline') + '</span></div>' +
      '<span class="compare-sign equals" aria-hidden="true">=</span>' +
      '<div class="equiv-item">' + pizzaMarkup({ denom: 4, filled: 2, size: 136 }) + '<span class="fig-frac">' + fracText(2, 4, 'frac-inline') + '</span></div>' +
      '</div>' +
      '<p>Cara menemukannya: kalikan pembilang dan penyebut dengan angka yang sama. Contohnya, ' + richText('1/2 = 2/4') + ' karena 1 × 2 = 2 dan 2 × 2 = 4. Begitu juga ' + richText('1/3 = 2/6') + ' karena 1 × 2 = 2 dan 3 × 2 = 6.</p>' +
      '<div class="lesson-tip">' + icon('lightbulb') + '<p>Ingat: ' + richText('1/2 = 2/4 = 3/6') + '. Ketiganya menunjukkan bagian yang sama besar dari satu pizza!</p></div></section>' +
      '<div class="lesson-cta"><button type="button" class="btn btn-primary btn-lg" id="startLevelBtn" data-level="3">' + icon('play') + ' Mulai Level 3 · Rintangan Koki</button>' +
      '<button type="button" class="btn btn-ghost" data-nav="beranda">' + icon('home') + ' Beranda</button></div>';
  }
  function renderPelatihan(lessonNo) {
    const n = [1, 2, 3].indexOf(lessonNo) !== -1 ? lessonNo : 1;
    const tabs = [[1, 'Mengenal Pecahan'], [2, 'Membaca Pecahan'], [3, 'Membandingkan & Senilai']];
    let tabsHtml = '<nav class="lesson-tabs" aria-label="Pilih materi pelatihan">';
    tabs.forEach((t) => {
      tabsHtml += '<button type="button" class="lesson-tab" data-nav="pelatihan-' + t[0] + '"' + (t[0] === n ? ' aria-current="page"' : '') + '>' +
        '<span class="tab-num" aria-hidden="true">' + t[0] + '</span><span>' + t[1] + '</span></button>';
    });
    tabsHtml += '</nav>';
    const body = n === 1 ? lessonOneHTML() : n === 2 ? lessonTwoHTML() : lessonThreeHTML();
    $('#main').innerHTML = '<section class="page">' +
      '<div class="page-head"><span class="chip chip-yellow">' + icon('chef') + ' Pelatihan Koki</span>' +
      '<h1>Pelatihan Koki</h1><p>Baca sebentar sebelum tiap level, lalu buktikan kehebatanmu! Pilih materi di bawah ini.</p></div>' +
      tabsHtml + '<article class="card lesson-card">' + body + '</article></section>';
    const startBtn = $('#startLevelBtn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        const lvl = parseInt(startBtn.getAttribute('data-level'), 10);
        navigate('level-' + lvl);
      });
    }
    document.title = (PAGE_TITLES['pelatihan-' + n] || 'Pelatihan Koki') + ' — Toko Pizza Pecahan';
  }

  /* ------------------------------------------------------------------------
     15. PERMAINAN LEVEL 1–3
     ------------------------------------------------------------------------ */
  function startLevel(levelNo) {
    state.session = {
      level: levelNo, qIndex: 0, score: 0, attempts: 0, results: [],
      finished: false, locked: false, selection: null, wrongSelection: null,
      filled: new Set(), feedback: null, justFilled: null, result: null
    };
    $('#main').innerHTML = '<section class="game-page" id="gamePage">' +
      '<div class="game-top" id="gameTop"></div>' +
      '<div class="pips-row" id="pipsRow" aria-hidden="true"></div>' +
      '<div class="card game-card" id="questionCard"></div>' +
      '<div id="feedback" class="feedback-slot" aria-live="polite"></div>' +
      '<div class="game-actions" id="gameActions"></div>' +
      '</section>';
    renderQuestion();
    window.scrollTo(0, 0);
  }

  function renderGameTop() {
    const sess = state.session;
    const lv = LEVELS[sess.level];
    const top = $('#gameTop');
    if (!top) return;
    top.innerHTML = '<div class="game-id"><span class="chip chip-blue">Level ' + sess.level + '</span><h1>' + lv.title + '</h1></div>' +
      '<div class="game-stats">' +
      '<div class="pill-stat">Soal <b>' + (sess.qIndex + 1) + '</b>/' + lv.questions.length + '</div>' +
      '<div class="pill-stat score" aria-label="Skor sementara ' + sess.score + ' poin">' + starIcon(true) + ' Skor <b>' + sess.score + '</b></div>' +
      '<button type="button" class="icon-btn" id="openLessonBtn" aria-label="Buka pelatihan untuk level ini" title="Buka Pelatihan">' + icon('book') + '</button>' +
      '</div>';
    const btn = $('#openLessonBtn');
    if (btn) btn.addEventListener('click', () => navigate('pelatihan-' + lv.lesson));
    const pips = $('#pipsRow');
    if (pips) {
      pips.innerHTML = lv.questions.map((_, i) => {
        const r = sess.results[i];
        let cls = 'pip';
        if (r) cls += r.points === 10 ? ' correct' : r.points === 5 ? ' hint' : ' wrong';
        else if (i === sess.qIndex) cls += ' current';
        return '<span class="' + cls + '"></span>';
      }).join('');
    }
  }

  function isInputReady(sess, q) {
    if (sess.level === 1) return sess.filled.size > 0;
    if (sess.level === 2) return sess.selection !== null;
    if (q.type === 'compare') return sess.selection !== null;
    return sess.filled.size > 0;
  }
  function isCorrectAnswer(sess, q) {
    if (sess.level === 1) return sess.filled.size === q.num;
    if (sess.level === 2) return sess.selection === q.answer;
    if (q.type === 'compare') return sess.selection === q.answer;
    return sess.filled.size === q.answer;
  }

  function optionBtnHTML(sess, q, i, opt) {
    const isWrong = sess.wrongSelection === i;
    const isCorrect = sess.locked && i === q.answer;
    let cls = 'option-btn';
    if (sess.selection === i) cls += ' selected';
    if (isWrong) cls += ' is-wrong';
    if (isCorrect) cls += ' is-correct';
    const mark = isCorrect ? icon('check') : isWrong ? icon('x') : '';
    let sr = 'Pilihan ' + LETTERS[i];
    if (isCorrect) sr += ', jawaban benar';
    else if (isWrong) sr += ', jawaban belum tepat';
    return '<button type="button" class="' + cls + '" data-option="' + i + '"' + (sess.locked ? ' disabled' : '') + ' aria-pressed="' + (sess.selection === i) + '">' +
      '<span class="option-letter" aria-hidden="true">' + LETTERS[i] + '</span>' +
      '<span class="option-content">' + richText(opt) + '</span>' +
      '<span class="option-mark" aria-hidden="true">' + mark + '</span>' +
      '<span class="sr-only">' + sr + '</span></button>';
  }

  function compareCardHTML(letter, frac, tone) {
    const filledArr = Array.from({ length: frac.num }, (_, i) => i);
    return '<div class="compare-card ' + tone + '"><span class="chip chip-navy">Pizza ' + letter + '</span>' +
      pizzaMarkup({ denom: frac.den, filled: filledArr, size: 204 }) +
      '<div class="compare-frac">' + fracText(frac.num, frac.den) + '</div></div>';
  }

  function bodyL1(q, sess) {
    const remaining = q.den - sess.filled.size;
    let tray = '';
    if (sess.locked) {
      tray = '<p class="tray-empty">Jawaban yang benar sudah ditampilkan pada pizza di atas.</p>';
    } else if (remaining > 0) {
      for (let i = 0; i < remaining; i++) {
        tray += '<button type="button" class="tray-piece" aria-label="Potongan pizza. Ketuk untuk menaruh di pizza, atau tarik ke pizza.">' + pieceSVG(q.den) + '</button>';
      }
    } else {
      tray = '<p class="tray-empty">Semua potongan sudah ada di pizza. Tekan Periksa Jawaban, ya!</p>';
    }
    return '<div class="q-l1">' +
      '<div class="order-ticket" id="qFocus" tabindex="-1">' +
      '<div class="ticket-top"><span class="chip chip-navy">Pesanan</span><span class="ticket-no">#' + (sess.qIndex + 1) + '</span></div>' +
      '<p class="ticket-label">Tolong buat pizza</p>' +
      '<div class="ticket-frac">' + fracText(q.num, q.den, 'frac-xl') + '</div>' +
      '<p class="ticket-desc">Susun potongan pizza sesuai pesanan!</p>' +
      '<div class="ticket-note">' + icon('hand') + '<span>Tarik potongan ke pizza, atau ketuk potongan untuk menaruhnya.</span></div>' +
      '</div>' +
      '<div class="pizza-workspace">' +
      '<div class="pizza-wrap">' + pizzaMarkup({ denom: q.den, filled: Array.from(sess.filled), size: 300, interactive: true, disabled: sess.locked, justFilled: sess.justFilled }) +
      '<div class="count-chip">Terisi: <b>' + sess.filled.size + '</b> dari ' + q.den + ' potongan</div></div>' +
      '<div class="tray"><div class="tray-head"><span>Potongan tersisa</span><span class="chip chip-navy">' + remaining + '</span></div><div class="tray-pieces">' + tray + '</div></div>' +
      '</div></div>';
  }
  function bodyL2(q, sess) {
    return '<div class="q-l2">' +
      '<div class="q-head center"><span class="chip chip-pink">Tebak Pecahan</span>' +
      '<h2 class="q-title" id="qFocus" tabindex="-1">Pecahan apa yang ditunjukkan pizza ini?</h2>' +
      '<p class="q-sub">Perhatikan potongan yang terisi, lalu pilih jawaban yang benar.</p></div>' +
      '<div class="pizza-stage">' + pizzaMarkup({ denom: q.denom, filled: Array.from({ length: q.filled }, (_, i) => i), size: 270 }) + '</div>' +
      '<div class="options options-3 options-frac" role="group" aria-label="Pilihan jawaban">' +
      q.options.map((opt, i) => optionBtnHTML(sess, q, i, opt)).join('') + '</div></div>';
  }
  function bodyL3(q, sess) {
    if (q.type === 'compare') {
      return '<div class="q-l3">' +
        '<div class="q-head center"><span class="chip chip-green">Rintangan Koki</span>' +
        '<h2 class="q-title" id="qFocus" tabindex="-1">Pizza mana yang lebih besar?</h2>' +
        '<p class="q-sub">Bandingkan kedua pizza, lalu pilih jawabanmu!</p></div>' +
        '<div class="compare-row">' + compareCardHTML('A', q.a, 'card-a') + '<div class="vs-badge" aria-hidden="true">vs</div>' + compareCardHTML('B', q.b, 'card-b') + '</div>' +
        '<div class="options options-3" role="group" aria-label="Pilihan jawaban">' +
        q.options.map((opt, i) => optionBtnHTML(sess, q, i, opt)).join('') + '</div></div>';
    }
    return '<div class="q-l3">' +
      '<div class="q-head center"><span class="chip chip-green">Rintangan Koki</span>' +
      '<h2 class="q-title" id="qFocus" tabindex="-1">Buat Pizza B senilai dengan Pizza A!</h2>' +
      '<p class="q-sub">Ketuk potongan Pizza B agar luas bagian yang terisi sama dengan Pizza A.</p></div>' +
      '<div class="equiv-row">' +
      '<div class="compare-card card-a"><span class="chip chip-navy">Pizza A</span>' +
      pizzaMarkup({ denom: q.target.den, filled: Array.from({ length: q.target.num }, (_, i) => i), size: 204 }) +
      '<div class="compare-frac">' + fracText(q.target.num, q.target.den) + '</div></div>' +
      '<div class="vs-badge equals" aria-hidden="true">=</div>' +
      '<div class="compare-card card-b"><span class="chip chip-blue">Pizza B</span>' +
      pizzaMarkup({ denom: q.denom, filled: Array.from(sess.filled), size: 204, interactive: true, disabled: sess.locked, justFilled: sess.justFilled, ariaLabel: 'Pizza B' }) +
      '<div class="compare-frac">' + fracText(sess.filled.size, q.denom) + '</div></div>' +
      '</div>' +
      '<p class="equiv-help">Pizza B terisi <b>' + sess.filled.size + '</b> dari ' + q.denom + ' potongan. ' + (sess.filled.size > 0 ? 'Ketuk potongan yang terisi untuk menghapusnya.' : 'Ketuk potongan pizza untuk mengisinya.') + '</p>' +
      '</div>';
  }
  function questionBodyHTML(q, sess) {
    if (sess.level === 1) return bodyL1(q, sess);
    if (sess.level === 2) return bodyL2(q, sess);
    return bodyL3(q, sess);
  }
  function feedbackHTML(q, sess) {
    if (!sess.feedback) return '';
    if (sess.feedback === 'correct' || sess.feedback === 'correct-hint') {
      const pts = sess.feedback === 'correct' ? 10 : 5;
      const title = pts === 10 ? 'Benar pertama kali! Hebat!' : 'Benar setelah petunjuk!';
      return '<div class="feedback good"><div class="feedback-icon">' + icon('check') + '</div>' +
        '<div class="feedback-body"><p class="feedback-title">' + title + ' <span class="points-badge">+' + pts + ' poin</span></p>' +
        '<p class="feedback-text"><b>Penjelasan:</b> ' + richText(q.explain) + '</p></div></div>';
    }
    if (sess.feedback === 'hint') {
      return '<div class="feedback"><div class="feedback-icon">' + icon('lightbulb') + '</div>' +
        '<div class="feedback-body"><p class="feedback-title">Belum tepat. Ini petunjuk untukmu:</p>' +
        '<p class="feedback-text">' + richText(q.hint) + ' <b>Coba lagi, ya!</b></p></div></div>';
    }
    return '<div class="feedback bad"><div class="feedback-icon">' + icon('info') + '</div>' +
      '<div class="feedback-body"><p class="feedback-title">Belum tepat dua kali. <span class="points-badge zero">0 poin</span></p>' +
      '<p class="feedback-text"><b>Jawaban dan penjelasan:</b> ' + richText(q.explain) + '</p></div></div>';
  }
  function actionsHTML(sess, q, lv) {
    if (sess.locked) {
      const last = sess.qIndex === lv.questions.length - 1;
      return '<button type="button" class="btn btn-primary btn-lg" id="nextBtn">' +
        (last ? icon('trophy') + ' Lihat Hasil Level' : 'Lanjut ' + icon('arrowRight')) + '</button>';
    }
    let html = '';
    const canClear = sess.level === 1 || (sess.level === 3 && q.type === 'equiv');
    if (canClear) html += '<button type="button" class="btn btn-ghost" id="clearBtn">' + icon('rotate') + ' Bersihkan</button>';
    html += '<button type="button" class="btn btn-primary btn-lg" id="checkBtn"' + (isInputReady(sess, q) ? '' : ' disabled') + '>' +
      icon('check') + ' ' + (sess.attempts > 0 ? 'Periksa Lagi' : 'Periksa Jawaban') + '</button>';
    return html;
  }

  function renderQuestion(opts) {
    opts = opts || {};
    const sess = state.session;
    if (!sess) return;
    const lv = LEVELS[sess.level];
    const q = lv.questions[sess.qIndex];
    const card = $('#questionCard');
    if (!card) return;
    renderGameTop();
    card.innerHTML = questionBodyHTML(q, sess);
    const fb = $('#feedback');
    if (fb) fb.innerHTML = feedbackHTML(q, sess);
    const actions = $('#gameActions');
    if (actions) actions.innerHTML = actionsHTML(sess, q, lv);
    bindQuestionCard(card);
    bindActions(actions);
    if (opts.focusSel) {
      const target = $(opts.focusSel);
      if (target) { try { target.focus({ preventScroll: true }); } catch (e) { try { target.focus(); } catch (e2) { /* abaikan */ } } }
    }
    if (opts.scrollTop) window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    if (opts.scrollFeedback && fb && fb.firstChild) {
      try { fb.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' }); } catch (e) { /* abaikan */ }
    }
  }
  function bindActions(actions) {
    if (!actions) return;
    const checkBtn = $('#checkBtn', actions);
    if (checkBtn) checkBtn.addEventListener('click', checkAnswer);
    const clearBtn = $('#clearBtn', actions);
    if (clearBtn) clearBtn.addEventListener('click', clearInput);
    const nextBtn = $('#nextBtn', actions);
    if (nextBtn) nextBtn.addEventListener('click', nextQuestion);
  }
  function bindQuestionCard(card) {
    if (card.dataset.bound !== '1') {
      card.dataset.bound = '1';
      card.addEventListener('click', (e) => {
        const opt = e.target.closest ? e.target.closest('[data-option]') : null;
        if (opt && !opt.disabled) { onOptionClick(parseInt(opt.getAttribute('data-option'), 10)); return; }
        const slice = e.target.closest ? e.target.closest('[data-slice]') : null;
        if (slice) { onSliceTap(parseInt(slice.getAttribute('data-slice'), 10)); return; }
        const tray = e.target.closest ? e.target.closest('.tray-piece') : null;
        if (tray) { if (Date.now() < state.suppressClickUntil) return; onTrayTap(); }
      });
      card.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const slice = e.target.closest ? e.target.closest('.pz-hit') : null;
        if (slice) { e.preventDefault(); onSliceTap(parseInt(slice.getAttribute('data-slice'), 10)); }
      });
    }
    $$('.tray-piece', card).forEach(bindTrayDrag);
  }
  function onOptionClick(i) {
    const sess = state.session;
    if (!sess || sess.locked) return;
    sess.selection = i;
    if (sess.wrongSelection !== null && sess.wrongSelection !== i) sess.wrongSelection = null;
    Sound.play('select');
    renderQuestion({ focusSel: '[data-option="' + i + '"]' });
  }
  function onSliceTap(i) {
    const sess = state.session;
    if (!sess || sess.locked) return;
    sess.justFilled = null;
    if (sess.filled.has(i)) { sess.filled.delete(i); Sound.play('remove'); }
    else { sess.filled.add(i); sess.justFilled = i; Sound.play('place'); }
    sess.wrongSelection = null;
    renderQuestion({ focusSel: '[data-slice="' + i + '"]' });
  }
  function onTrayTap() {
    const sess = state.session;
    if (!sess || sess.locked) return;
    const q = LEVELS[sess.level].questions[sess.qIndex];
    let idx = -1;
    for (let i = 0; i < q.den; i++) { if (!sess.filled.has(i)) { idx = i; break; } }
    if (idx === -1) return;
    sess.filled.add(idx); sess.justFilled = idx;
    Sound.play('place');
    const remaining = q.den - sess.filled.size;
    renderQuestion({ focusSel: remaining > 0 ? '.tray-piece' : '#checkBtn' });
  }
  function bindTrayDrag(btn) {
    btn.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const sess = state.session;
      if (!sess || sess.locked) return;
      const startX = e.clientX, startY = e.clientY;
      let dragging = false, ghost = null;
      const removeGhost = () => {
        if (ghost) { ghost.remove(); ghost = null; }
        document.body.classList.remove('is-dragging');
        btn.classList.remove('is-drag-source');
        $$('.pizza-zone.is-drop').forEach((z) => z.classList.remove('is-drop'));
      };
      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        removeGhost();
      };
      const onMove = (ev) => {
        const dx = ev.clientX - startX, dy = ev.clientY - startY;
        if (!dragging && Math.hypot(dx, dy) < 9) return;
        if (!dragging) {
          dragging = true;
          ghost = document.createElement('div');
          ghost.className = 'tray-piece drag-ghost';
          ghost.setAttribute('aria-hidden', 'true');
          ghost.innerHTML = btn.innerHTML;
          document.body.appendChild(ghost);
          document.body.classList.add('is-dragging');
          btn.classList.add('is-drag-source');
        }
        if (ev.cancelable) ev.preventDefault();
        const rect = ghost.getBoundingClientRect();
        ghost.style.left = (ev.clientX - rect.width / 2) + 'px';
        ghost.style.top = (ev.clientY - rect.height / 2) + 'px';
        $$('.pizza-zone.is-drop').forEach((z) => z.classList.remove('is-drop'));
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        const zone = under && under.closest ? under.closest('.pizza-zone') : null;
        if (zone) zone.classList.add('is-drop');
      };
      const onUp = (ev) => {
        if (!dragging) { cleanup(); return; }
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        const zone = under && under.closest ? under.closest('.pizza-zone') : null;
        cleanup();
        state.suppressClickUntil = Date.now() + 380;
        if (zone && state.session === sess && !sess.locked) {
          const q = LEVELS[sess.level].questions[sess.qIndex];
          const sliceEl = under.closest ? under.closest('[data-slice]') : null;
          let idx = -1;
          if (sliceEl) {
            const si = parseInt(sliceEl.getAttribute('data-slice'), 10);
            if (!isNaN(si) && !sess.filled.has(si)) idx = si;
          }
          if (idx === -1) {
            for (let i = 0; i < q.den; i++) { if (!sess.filled.has(i)) { idx = i; break; } }
          }
          if (idx !== -1) {
            sess.filled.add(idx); sess.justFilled = idx;
            Sound.play('place');
            const remaining = q.den - sess.filled.size;
            renderQuestion({ focusSel: remaining > 0 ? '.tray-piece' : '#checkBtn' });
          }
        }
      };
      const onCancel = () => { cleanup(); };
      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    });
  }
  function clearInput() {
    const sess = state.session;
    if (!sess || sess.locked) return;
    sess.filled = new Set(); sess.justFilled = null; sess.wrongSelection = null;
    Sound.play('remove');
    renderQuestion({ focusSel: sess.level === 1 ? '.tray-piece' : '.pz-hit' });
  }
  function checkAnswer() {
    const sess = state.session;
    if (!sess || sess.locked) return;
    const lv = LEVELS[sess.level];
    const q = lv.questions[sess.qIndex];
    if (!isInputReady(sess, q)) return;
    if (isCorrectAnswer(sess, q)) {
      const pts = sess.attempts === 0 ? 10 : 5;
      sess.score += pts;
      sess.results[sess.qIndex] = { points: pts, attempts: sess.attempts + 1 };
      sess.locked = true;
      sess.wrongSelection = null;
      sess.feedback = pts === 10 ? 'correct' : 'correct-hint';
      Sound.play(pts === 10 ? 'correct' : 'soft');
      if (pts === 10) confetti(18);
      renderQuestion({ focusSel: '#nextBtn', scrollFeedback: true });
      return;
    }
    sess.attempts += 1;
    sess.wrongSelection = sess.selection;
    sess.feedback = 'hint';
    if (sess.attempts >= 2) {
      sess.results[sess.qIndex] = { points: 0, attempts: 2 };
      sess.locked = true;
      sess.feedback = 'reveal';
      if (sess.level === 1) {
        sess.filled = new Set(Array.from({ length: q.num }, (_, i) => i));
        sess.justFilled = null;
      } else if (sess.level === 3 && q.type === 'equiv') {
        sess.filled = new Set(Array.from({ length: q.answer }, (_, i) => i));
        sess.justFilled = null;
      }
      Sound.play('wrong');
      renderQuestion({ focusSel: '#nextBtn', scrollFeedback: true });
    } else {
      Sound.play('hint');
      renderQuestion({ focusSel: '#checkBtn', scrollFeedback: true });
    }
  }
  function nextQuestion() {
    const sess = state.session;
    if (!sess) return;
    const lv = LEVELS[sess.level];
    if (sess.qIndex < lv.questions.length - 1) {
      sess.qIndex += 1;
      sess.attempts = 0; sess.locked = false; sess.selection = null; sess.wrongSelection = null;
      sess.filled = new Set(); sess.feedback = null; sess.justFilled = null;
      Sound.play('click');
      renderQuestion({ focusSel: '#qFocus', scrollTop: true });
    } else {
      finishLevel();
    }
  }
  function finishLevel() {
    const sess = state.session;
    const s = activeStudent();
    if (!sess || !s) return;
    const stars = starsFor(sess.score);
    const prev = s.levels[sess.level];
    const attempts = (prev ? prev.attempts : 0) + 1;
    const isNewBest = !prev || sess.score > prev.bestScore;
    const bestScore = isNewBest ? sess.score : prev.bestScore;
    const bestStars = isNewBest ? stars : prev.bestStars;
    s.levels[sess.level] = { bestScore: bestScore, bestStars: bestStars, attempts: attempts, lastScore: sess.score, lastStars: stars };
    s.updatedAt = Date.now();
    saveStore();
    sess.finished = true;
    sess.result = { stars: stars, isNewBest: isNewBest, bestScore: bestScore, bestStars: bestStars };
    if (stars >= 2) { Sound.play('win'); Sound.starDings(stars, 0.55); confetti(stars === 3 ? 46 : 24); }
    else { Sound.play('complete'); Sound.starDings(1, 0.62); }
    renderLevelResult();
  }
  function renderLevelResult() {
    const sess = state.session;
    const lv = LEVELS[sess.level];
    const r = sess.result;
    let heading, msg;
    if (r.stars === 3) { heading = 'Luar biasa, Koki Hebat!'; msg = 'Kamu menjawab hampir semua soal dengan tepat. Pertahankan, ya!'; }
    else if (r.stars === 2) { heading = 'Bagus sekali! Hampir sempurna!'; msg = 'Kamu sudah paham! Ulangi level ini kalau ingin meraih 3 bintang.'; }
    else { heading = 'Tetap semangat, terus berlatih ya!'; msg = 'Baca lagi Pelatihan Koki, lalu coba lagi. Kamu pasti bisa!'; }
    const bd = sess.results.map((res, i) => {
      const cls = res.points === 10 ? 'pts-10' : res.points === 5 ? 'pts-5' : 'pts-0';
      const label = res.points === 10 ? 'Benar pertama kali' : res.points === 5 ? 'Benar setelah petunjuk' : 'Belum tepat';
      const ic = res.points === 10 ? 'check' : res.points === 5 ? 'lightbulb' : 'info';
      return '<div class="bd-row"><span>Soal ' + (i + 1) + '</span><span class="bd-badge ' + cls + '">' + icon(ic) + ' +' + res.points + ' · ' + label + '</span></div>';
    }).join('');
    const nextLabel = sess.level < 3 ? 'Lanjut ke Level ' + (sess.level + 1) : 'Lanjut ke Ujian Koki';
    const bestNote = r.isNewBest
      ? '<span class="best-note">' + icon('check') + ' Skor terbaikmu tersimpan otomatis.</span>'
      : '<span class="best-note">Skor terbaikmu tetap <b>' + r.bestScore + '/50</b> (' + r.bestStars + ' bintang).</span>';
    $('#main').innerHTML = '<section class="game-page result-page"><div class="card result-card">' +
      '<span class="chip chip-yellow">' + icon('sparkles') + ' Level ' + sess.level + ' · ' + lv.short + ' Selesai!</span>' +
      '<h1 tabindex="-1" id="resultTitle">' + heading + '</h1>' +
      '<div class="result-stars">' + starsHTML(r.stars, 'stars-xl') + '</div>' +
      '<div class="result-score"><span class="score-big">' + sess.score + '</span><span class="score-of">/ 50 poin</span></div>' +
      '<p class="result-msg">' + msg + '</p>' +
      '<div class="result-breakdown">' + bd + '</div>' + bestNote +
      '<div class="result-actions">' +
      '<button type="button" class="btn btn-secondary btn-lg" id="retryLevelBtn">' + icon('rotate') + ' Ulangi Level</button>' +
      '<button type="button" class="btn btn-primary btn-lg" id="nextAfterLevelBtn">' + nextLabel + ' ' + icon('arrowRight') + '</button>' +
      '</div>' +
      '<button type="button" class="btn btn-ghost" data-nav="beranda">' + icon('home') + ' Kembali ke Beranda</button>' +
      '</div></section>';
    const title = $('#resultTitle');
    if (title) { try { title.focus({ preventScroll: true }); } catch (e) { /* abaikan */ } }
    $('#retryLevelBtn').addEventListener('click', () => { Sound.play('click'); startLevel(sess.level); });
    $('#nextAfterLevelBtn').addEventListener('click', () => { navigate(sess.level < 3 ? 'pelatihan-' + (sess.level + 1) : 'ujian'); });
    window.scrollTo(0, 0);
    document.title = 'Hasil Level ' + sess.level + ' — Toko Pizza Pecahan';
  }

  /* ------------------------------------------------------------------------
     16. UJIAN KOKI
     ------------------------------------------------------------------------ */
  function renderExamIntro() {
    const s = activeStudent();
    if (!s) return;
    const exam = s.exam;
    $('#main').innerHTML = '<section class="game-page exam-page"><div class="card exam-intro-card">' +
      '<span class="chip chip-yellow">' + icon('trophy') + ' Ujian Koki</span>' +
      '<h1>Ujian Koki</h1>' +
      '<p class="lead">Saatnya tunjukkan kehebatanmu! Kerjakan 10 soal pilihan ganda dengan teliti.</p>' +
      '<ul class="rule-list">' +
      '<li>' + icon('info') + '<span>Ada 10 soal pilihan ganda dengan pilihan A, B, atau C.</span></li>' +
      '<li>' + icon('sparkles') + '<span>Setiap jawaban benar bernilai 10 poin. Nilai tertingginya 100.</span></li>' +
      '<li>' + icon('lock') + '<span>Tidak ada petunjuk selama ujian. Jawaban tidak bisa diubah setelah menekan Lanjut.</span></li>' +
      '<li>' + icon('book') + '<span>Pembahasan soal yang salah akan muncul di halaman Hasil Akhir.</span></li>' +
      '</ul>' +
      (exam ? '<p class="prev-score">Nilai ujian terakhirmu: <b>' + exam.score + '/100</b>. Kalau mengulang, nilai dan jawaban ujian akan diperbarui.</p>' : '') +
      '<div class="exam-actions">' +
      '<button type="button" class="btn btn-primary btn-lg" id="startExamBtn">' + icon('play') + ' ' + (exam ? 'Ulangi Ujian' : 'Mulai Ujian') + '</button>' +
      '<button type="button" class="btn btn-ghost" data-nav="beranda">' + icon('home') + ' Kembali ke Beranda</button>' +
      '</div></div></section>';
    $('#startExamBtn').addEventListener('click', startExam);
    document.title = 'Ujian Koki — Toko Pizza Pecahan';
  }
  function startExam() {
    state.exam = { index: 0, answers: {}, selected: null, finished: false };
    renderTopbar();
    Sound.play('click');
    renderExamPlay();
    window.scrollTo(0, 0);
  }
  function renderExamPlay() {
    const ex = state.exam;
    if (!ex) return;
    const total = EXAM.length;
    $('#main').innerHTML = '<section class="game-page exam-page" id="examPage">' +
      '<div class="game-top"><div class="game-id"><span class="chip chip-yellow">' + icon('trophy') + ' Ujian Koki</span>' +
      '<h1>Soal ' + (ex.index + 1) + ' dari ' + total + '</h1></div>' +
      '<div class="game-stats"><div class="pill-stat">10 poin / soal</div></div></div>' +
      '<div class="pips-row" aria-hidden="true">' + EXAM.map((_, i) => '<span class="pip ' + (i < ex.index ? 'done' : i === ex.index ? 'current' : '') + '"></span>').join('') + '</div>' +
      '<div class="card game-card exam-card" id="examCard"></div>' +
      '<p class="exam-note">Tidak ada petunjuk di Ujian Koki. Pilih jawaban yang paling tepat, lalu tekan Lanjut.</p>' +
      '</section>';
    renderExamQuestion();
  }
  function renderExamQuestion(opts) {
    opts = opts || {};
    const ex = state.exam;
    if (!ex) return;
    const q = EXAM[ex.index];
    const card = $('#examCard');
    if (!card) return;
    const fracOnly = q.options.every((o) => /^\d+\/\d+$/.test(o));
    let body = '';
    if (q.pizza) {
      const filledArr = Array.from({ length: q.pizza.filled }, (_, i) => i);
      body += '<div class="exam-pizza">' + pizzaMarkup({ denom: q.pizza.denom, filled: filledArr, size: 230 }) + '</div>' +
        '<div class="q-head center"><h2 class="q-title" id="qFocus" tabindex="-1">' + richText(q.prompt) + '</h2></div>';
    } else if (q.pair) {
      body += '<div class="q-head center"><h2 class="q-title" id="qFocus" tabindex="-1">' + richText(q.prompt) + '</h2></div>' +
        '<div class="exam-pair">' +
        '<div class="compare-card card-a"><span class="chip chip-navy">Pizza A</span>' + pizzaMarkup({ denom: q.pair.a.den, filled: Array.from({ length: q.pair.a.num }, (_, i) => i), size: 170 }) + '<div class="compare-frac">' + fracText(q.pair.a.num, q.pair.a.den) + '</div></div>' +
        '<div class="compare-card card-b"><span class="chip chip-navy">Pizza B</span>' + pizzaMarkup({ denom: q.pair.b.den, filled: Array.from({ length: q.pair.b.num }, (_, i) => i), size: 170 }) + '<div class="compare-frac">' + fracText(q.pair.b.num, q.pair.b.den) + '</div></div>' +
        '</div>';
    } else {
      body += '<div class="q-head"><span class="chip chip-soft">Soal ' + (ex.index + 1) + '</span>' +
        '<h2 class="q-title" id="qFocus" tabindex="-1">' + richText(q.prompt) + '</h2></div>';
    }
    let optsHtml = '<div class="options options-3' + (fracOnly ? ' options-frac' : '') + '" role="group" aria-label="Pilihan jawaban">';
    q.options.forEach((opt, i) => {
      optsHtml += '<button type="button" class="option-btn' + (ex.selected === i ? ' selected' : '') + '" data-exam-option="' + i + '" aria-pressed="' + (ex.selected === i) + '">' +
        '<span class="option-letter" aria-hidden="true">' + LETTERS[i] + '</span>' +
        '<span class="option-content">' + richText(opt) + '</span>' +
        '<span class="sr-only">Pilihan ' + LETTERS[i] + '</span></button>';
    });
    optsHtml += '</div>';
    const last = ex.index === EXAM.length - 1;
    card.innerHTML = body + optsHtml +
      '<div class="exam-next-row"><button type="button" class="btn btn-primary btn-lg" id="examNextBtn"' + (ex.selected === null ? ' disabled' : '') + '>' +
      (last ? 'Selesai &amp; Lihat Hasil' : 'Lanjut') + ' ' + icon('arrowRight') + '</button></div>';
    if (card.dataset.bound !== '1') {
      card.dataset.bound = '1';
      card.addEventListener('click', (e) => {
        const opt = e.target.closest ? e.target.closest('[data-exam-option]') : null;
        if (!opt || !state.exam || state.exam.finished) return;
        const idx = parseInt(opt.getAttribute('data-exam-option'), 10);
        if (idx === state.exam.selected) return;
        state.exam.selected = idx;
        Sound.play('select');
        renderExamQuestion({ focusSel: '[data-exam-option="' + idx + '"]' });
      });
    }
    const nextBtn = $('#examNextBtn', card);
    if (nextBtn) nextBtn.addEventListener('click', examNext);
    if (opts.focusSel) {
      const target = $(opts.focusSel);
      if (target) { try { target.focus({ preventScroll: true }); } catch (e) { /* abaikan */ } }
    }
  }
  function examNext() {
    const ex = state.exam;
    if (!ex) return;
    if (ex.selected === null) return;
    const q = EXAM[ex.index];
    ex.answers[q.id] = ex.selected;
    if (ex.index === EXAM.length - 1) { finishExam(); return; }
    ex.index += 1;
    ex.selected = null;
    Sound.play('click');
    renderExamPlay();
    window.scrollTo(0, 0);
  }
  function finishExam() {
    const ex = state.exam;
    const s = activeStudent();
    if (!ex || !s) return;
    let score = 0;
    EXAM.forEach((q) => { if (ex.answers[q.id] === q.answer) score += 10; });
    const attempts = (s.exam ? s.exam.attempts : 0) + 1;
    s.exam = { score: score, answers: Object.assign({}, ex.answers), attempts: attempts, completedAt: Date.now() };
    s.updatedAt = Date.now();
    saveStore();
    ex.finished = true;
    Sound.play(score >= 70 ? 'win' : 'complete');
    if (score >= 70) Sound.starDings(score >= 90 ? 3 : 2, 0.6);
    toast('Ujian selesai! Nilaimu ' + score + '/100.');
    if (score >= 70) setTimeout(() => { if (state.route === 'hasil') confetti(44); }, 350);
    navigate('hasil');
  }

  /* ------------------------------------------------------------------------
     17. HASIL AKHIR
     ------------------------------------------------------------------------ */
  function resetCurrentStudent() {
    const s = activeStudent();
    if (!s) return;
    confirmDialog({
      title: 'Ulangi dari 0 untuk ' + s.name + '?',
      message: 'Semua skor level, bintang, dan nilai ujian milik ' + s.name + ' akan dihapus. Pemain lain di perangkat ini tidak terpengaruh. Tindakan ini tidak bisa dibatalkan.',
      confirmLabel: 'Ya, Hapus & Ulangi', cancelLabel: 'Batal', danger: true,
      onConfirm: function () {
        const cur = activeStudent();
        if (!cur) return;
        cur.levels = {}; cur.exam = null; cur.updatedAt = Date.now();
        saveStore();
        toast('Progres ' + cur.name + ' sudah direset. Ayo mulai lagi dari awal!');
        navigate('beranda');
      }
    });
  }
  function levelSummaryLite(s) {
    return '<div class="summary-lite">' + [1, 2, 3].map((n) => {
      const r = s.levels[n];
      return '<div class="mini-level"><b>Level ' + n + '</b>' +
        (r ? starsHTML(r.bestStars) + '<span>' + r.bestScore + '/50 poin</span>' : '<span>Belum dimainkan</span>') + '</div>';
    }).join('') + '</div>';
  }
  function renderHasil() {
    const s = activeStudent();
    if (!s) return;
    const exam = s.exam;
    const name = escapeHtml(s.name);
    if (!exam) {
      $('#main').innerHTML = '<section class="page">' +
        '<div class="page-head"><span class="chip chip-yellow">' + icon('trophy') + ' Hasil Akhir</span>' +
        '<h1>Rapor Koki</h1><p>Halo, <strong>' + name + '</strong>! Kerjakan Ujian Koki dulu untuk melihat nilai, pembahasan soal, dan refleksi.</p></div>' +
        '<div class="card exam-intro-card">' +
        '<div style="width:88px;height:88px;margin:0 auto 12px;display:grid;place-items:center;border-radius:50%;background:var(--yellow)">' + icon('trophy') + '</div>' +
        '<h2>Ujian Koki belum dikerjakan</h2>' +
        '<p class="lead">Selesaikan 10 soal pilihan ganda untuk mendapatkan nilai dan pembahasan soal.</p>' +
        levelSummaryLite(s) +
        '<div class="exam-actions">' +
        '<button type="button" class="btn btn-primary btn-lg" data-nav="ujian">' + icon('play') + ' Mulai Ujian Koki</button>' +
        '<button type="button" class="btn btn-ghost" data-nav="beranda">' + icon('home') + ' Kembali ke Beranda</button>' +
        '</div></div></section>';
      document.title = 'Hasil Akhir — Toko Pizza Pecahan';
      return;
    }
    const totalScore = totalGameScore(s);
    const stars = totalStars(s);
    const correctCount = EXAM.filter((q) => exam.answers[q.id] === q.answer).length;
    const gradeText = exam.score >= 90 ? 'Luar biasa!' : exam.score >= 70 ? 'Bagus sekali!' : exam.score >= 50 ? 'Terus berlatih, ya!' : 'Ayo coba lagi, kamu pasti bisa!';
    const gradeLine = exam.score >= 90 ? 'Kamu sudah sangat menguasai pecahan sederhana. Pertahankan, ya!'
      : exam.score >= 70 ? 'Kamu sudah memahami sebagian besar materi. Pelajari lagi topik yang belum dikuasai.'
      : 'Jangan menyerah! Baca lagi Pelatihan Koki, lalu coba Ujian Koki sekali lagi.';

    let levelRows = '';
    [1, 2, 3].forEach((n) => {
      const r = s.levels[n];
      levelRows += '<div class="report-level-row"><span class="rl-name">Level ' + n + ' · ' + LEVELS[n].title + '</span>' +
        (r ? '<span class="rl-right">' + starsHTML(r.bestStars) + '<span>' + r.bestScore + '/50</span></span>'
          : '<span class="rl-empty">Belum dimainkan</span>') + '</div>';
    });

    const wrong = EXAM.filter((q) => exam.answers[q.id] !== q.answer);
    let reviewHtml = '';
    if (!wrong.length) {
      reviewHtml = '<div class="card all-correct"><div class="big-icon">' + icon('check') + '</div>' +
        '<h3>Semua jawabanmu benar!</h3><p>Tidak ada soal yang perlu dibahas. Pertahankan, ya!</p></div>';
    } else {
      reviewHtml = '<div class="review-list">' + wrong.map((q) => {
        const no = EXAM.indexOf(q) + 1;
        const chosen = exam.answers[q.id];
        let visual = '';
        if (q.pizza) {
          visual = '<div class="review-visual">' + pizzaMarkup({ denom: q.pizza.denom, filled: Array.from({ length: q.pizza.filled }, (_, i) => i), size: 150 }) + '</div>';
        } else if (q.pair) {
          visual = '<div class="review-visual review-pair">' +
            '<div class="mini-pair"><span>Pizza A</span>' + pizzaMarkup({ denom: q.pair.a.den, filled: Array.from({ length: q.pair.a.num }, (_, i) => i), size: 112 }) + fracText(q.pair.a.num, q.pair.a.den) + '</div>' +
            '<div class="mini-pair"><span>Pizza B</span>' + pizzaMarkup({ denom: q.pair.b.den, filled: Array.from({ length: q.pair.b.num }, (_, i) => i), size: 112 }) + fracText(q.pair.b.num, q.pair.b.den) + '</div>' +
            '</div>';
        }
        const chosenText = (chosen === undefined || chosen === null) ? 'Tidak dijawab' : richText(q.options[chosen]);
        return '<article class="card review-card">' +
          '<div class="review-head"><span class="chip chip-red">Soal ' + no + ' · Salah</span><span class="review-topic">Topik: ' + escapeHtml((TOPICS.find((t) => t.id === q.topic) || {}).label || '') + '</span></div>' +
          '<div class="review-body">' + visual + '<div class="review-main">' +
          '<p class="review-prompt">' + richText(q.prompt) + '</p>' +
          '<div class="answer-row wrong"><span class="ans-label">Jawabanmu</span><span class="ans-val">' + chosenText + '</span>' + icon('x') + '</div>' +
          '<div class="answer-row right"><span class="ans-label">Jawaban benar</span><span class="ans-val">' + richText(q.options[q.answer]) + '</span>' + icon('check') + '</div>' +
          '<p class="review-explain"><b>Penjelasan:</b> ' + richText(q.explain) + '</p>' +
          '</div></div></article>';
      }).join('') + '</div>';
    }

    const topicStats = TOPICS.map((t) => {
      const qs = EXAM.filter((q) => q.topic === t.id);
      const correct = qs.filter((q) => exam.answers[q.id] === q.answer).length;
      return { id: t.id, label: t.label, lesson: t.lesson, lessonLabel: t.lessonLabel, total: qs.length, correct: correct, ok: correct === qs.length };
    });
    const refTitle = exam.score >= 90 ? 'Kamu sudah sangat paham!' : exam.score >= 70 ? 'Kerja bagus, hampir sempurna!' : 'Terus berlatih, kamu pasti bisa!';
    const refText = exam.score >= 90
      ? 'Kamu sudah mahir mengenali, membandingkan, dan menyusun pecahan senilai. Pertahankan semangat belajarmu, ya!'
      : exam.score >= 70
        ? 'Kamu sudah memahami sebagian besar materi pecahan. Pelajari lagi topik yang belum dikuasai, lalu coba Ujian Koki sekali lagi.'
        : 'Jangan menyerah! Buka Pelatihan Koki, baca lagi materi yang belum dikuasai, lalu coba Ujian Koki lagi.';
    const topicHtml = topicStats.map((t) =>
      '<div class="topic-item ' + (t.ok ? 'ok' : 'review') + '"><span class="ti-icon">' + icon(t.ok ? 'check' : 'rotate') + '</span>' +
      '<div><b>' + t.label + '</b><span>' + (t.ok ? 'Sudah dikuasai' : 'Perlu diulang') + ' · ' + t.correct + '/' + t.total + ' soal benar</span></div></div>'
    ).join('');
    const needLessons = [];
    topicStats.forEach((t) => { if (!t.ok && needLessons.indexOf(t.lesson) === -1) needLessons.push(t.lesson); });
    let tipsHtml = '';
    if (needLessons.length) {
      tipsHtml = '<p class="reflection-tip"><b>Saran belajar:</b> buka ' +
        needLessons.map((ls) => '<button type="button" class="link-btn" data-nav="' + ls + '">' + (ls === 'pelatihan-1' ? 'Pelatihan Koki 1 & 2' : 'Pelatihan Koki 3') + '</button>').join(' atau ') +
        ' untuk mengulang materi yang belum dikuasai.</p>';
    } else {
      tipsHtml = '<p class="reflection-tip"><b>Keren!</b> Semua topik sudah kamu kuasai. Kamu bisa membantu teman yang belum paham, atau mengulang level untuk mengumpulkan 9 bintang.</p>';
    }

    $('#main').innerHTML = '<section class="page">' +
      '<div class="page-head"><span class="chip chip-yellow">' + icon('trophy') + ' Hasil Akhir</span>' +
      '<h1>Rapor Koki</h1><p>Hebat, <strong>' + name + '</strong>! Ini hasil petualanganmu di Toko Pizza Pecahan.</p></div>' +

      '<div class="report-top">' +
      '<div class="report-score"><span class="chip chip-yellow">' + miniPizza() + ' Skor Permainan</span>' +
      '<div class="report-big"><span class="num">' + totalScore + '</span><span class="of">/ 150</span></div>' +
      '<p class="report-note">' + starIcon(true) + ' ' + stars + ' dari 9 bintang terkumpul</p>' +
      '<div class="report-levels">' + levelRows + '</div></div>' +
      '<div class="report-score exam on-dark"><span class="chip chip-yellow">' + icon('trophy') + ' Nilai Ujian Koki</span>' +
      '<div class="report-big"><span class="num">' + exam.score + '</span><span class="of">/ 100</span></div>' +
      '<p class="report-note">' + correctCount + ' dari 10 soal benar · ' + gradeText + '</p>' +
      '<p style="margin:0;color:#d6e9f8">' + gradeLine + '</p></div>' +
      '</div>' +

      '<div class="report-actions">' +
      '<button type="button" class="btn btn-primary btn-lg" data-nav="ujian">' + icon('rotate') + ' Ulangi Ujian</button>' +
      '<button type="button" class="btn btn-secondary btn-lg" data-nav="pelatihan-1">' + icon('book') + ' Buka Pelatihan Koki</button>' +
      '<button type="button" class="btn btn-ghost-danger btn-lg" id="resetBtn">' + icon('rotate') + ' Ulangi dari 0</button>' +
      '<button type="button" class="btn btn-ghost btn-lg" data-nav="beranda">' + icon('home') + ' Kembali ke Beranda</button>' +
      '</div>' +

      '<h2>Pembahasan Soal yang Salah</h2>' + reviewHtml +

      '<div class="card reflection-card"><span class="chip chip-pink">Refleksi Singkat</span>' +
      '<h2>' + refTitle + '</h2>' +
      '<p><strong>' + name + '</strong>, ' + refText + '</p>' +
      '<div class="topic-grid">' + topicHtml + '</div>' + tipsHtml +
      '</div>' +
      '</section>';
    const resetBtn = $('#resetBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetCurrentStudent);
    document.title = 'Hasil Akhir — Toko Pizza Pecahan';
  }

  /* ------------------------------------------------------------------------
     18. EVENT GLOBAL & INISIALISASI
     ------------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!target || !target.closest) return;
    const audioEl = target.closest('[data-action="sound"], [data-action="audio-close"], [data-action="audio-toggle"], [data-action="audio-step"]');
    if (audioEl) {
      const act = audioEl.getAttribute('data-action');
      if (act === 'sound') {
        if (state.audioOpen) closeAudioPanel(true); else openAudioPanel();
      } else if (act === 'audio-close') {
        closeAudioPanel(true);
      } else if (act === 'audio-toggle') {
        toggleAudioSetting(audioEl.getAttribute('data-audio-key'));
      } else if (act === 'audio-step') {
        stepAudioVolume(audioEl.getAttribute('data-audio-target'), parseInt(audioEl.getAttribute('data-step'), 10) || 0);
      }
      return;
    }
    if (state.audioOpen && !target.closest('#audioPanel')) closeAudioPanel(false);
    const nav = target.closest('[data-nav]');
    if (nav) {
      e.preventDefault();
      navigate(nav.getAttribute('data-nav'));
      return;
    }
  });
  document.addEventListener('input', (e) => {
    const range = e.target && e.target.closest ? e.target.closest('[data-audio-range]') : null;
    if (!range) return;
    const key = range.getAttribute('data-audio-range');
    const raw = Math.max(0, Math.min(100, Math.round((Number(range.value) || 0) / 5) * 5));
    range.style.setProperty('--fill', raw + '%');
    setAudioVolume(key, raw);
    if (key === 'sfx') previewSfx();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.audioOpen && !state.modalOpen) {
      e.preventDefault();
      closeAudioPanel(true);
    }
  });
  window.addEventListener('resize', positionAudioPanel);
  window.addEventListener('scroll', (e) => {
    // Abaikan sisa event gulir sesaat setelah panel dibuka (mis. gulir halus dari fokus sebelumnya).
    if (!state.audioOpen || Date.now() - (state.audioOpenedAt || 0) < 250) return;
    const t = e.target;
    if (t && t.nodeType === 1 && t.closest && t.closest('#audioPanel')) return;
    closeAudioPanel(false);
  }, true);
  window.addEventListener('hashchange', router);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', router);
  else router();

  // Kait bantu untuk memeriksa status audio saat pengujian (tidak dipakai di UI).
  window.__tppAudio = { Sound: Sound, Music: Music };

})();
