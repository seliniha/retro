/* 감열지 영수증: 검정 잉크 + 손글씨 + 위트 있는 일러스트(다섯 명이 한 보드로 파도 타기)
   - paperReceipt 를 덮어쓴다. renderReceipt 가 만든 rows 에서 어떤 답이 이 장에 들어가는지만 읽고,
     레이아웃은 여기서 새로 잡는다.
   - 영수증 발급 화면에서는 영수증 이미지만 보이게 body.receipt-mode 를 켠다. */
(function () {
  const INK = '#1d1d1f', SOFT = '#55555a', PAPER = '#fbfaf5';
  const W = 720, L = 56, R = 664;
  // 해상도 배율: 같은 그림을 2배 픽셀로 그린다(좌표는 그대로 720 기준).
  const SCALE = 2;
  const HAND = '"East Sea Dokdo", "Nanum Pen Script", cursive';

  // 손글씨 폰트 (East Sea Dokdo, OFL)
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=East+Sea+Dokdo&display=swap';
  document.head.append(link);
  // 구글 폰트는 글자 묶음별로 나눠 받으므로, 실제로 쓸 글자를 모두 넘겨 미리 받아 둔다.
  const HAND_TEXT = '올해도 파도 잘 넘었다-! 플설계2 에게, 큰 파도도 잔잔한 파도도 잘 넘어와 줘서 고마워요. 내년에도 같이 타요! 우리';
  const handReady = () => Promise.race([
    document.fonts.load(`48px ${HAND}`, HAND_TEXT + ((typeof data !== 'undefined' && data.name) || '')),
    new Promise(r => setTimeout(r, 2500)),
  ]).catch(() => {});

  // 같은 답이면 같은 그림이 나오도록 고정 난수
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const jit = (n) => (rnd() - .5) * 2 * n;

  const pix = (ctx, size) => { ctx.font = `${size}px MemoryPixel, monospace`; };
  const hand = (ctx, size) => { ctx.font = `${size}px ${HAND}`; };
  // 손글씨: 글자마다 살짝 흔들고, 잉크를 겹쳐 진하게 + 아주 옅은 마른 펜 질감
  function handInk(ctx, str, x, y, size, align = 'left') {
    size = Math.round(size * 1.22);
    const m = document.createElement('canvas').getContext('2d'); m.font = `${size}px ${HAND}`;
    const chars = Array.from(str), widths = chars.map(ch => m.measureText(ch).width);
    const tw = widths.reduce((a, b) => a + b, 0), pad = 12, h = Math.ceil(size * 1.6);
    // 손글씨도 영수증과 같은 배율로 그려 흐려지지 않게 한다(좌표는 그대로).
    const ow = Math.ceil(tw + pad * 2), K = SCALE;
    const o = document.createElement('canvas'); o.width = ow * K; o.height = h * K;
    const g = o.getContext('2d'); g.scale(K, K); g.font = m.font; g.fillStyle = INK;
    let cx = pad;
    chars.forEach((ch, k) => {
      const cw = widths[k];
      g.save(); g.translate(cx + cw / 2, size * 1.15 + (rnd() - .5) * size * .05); g.rotate((rnd() - .5) * .06);
      const sc = 1 + (rnd() - .5) * .05; g.scale(sc, sc);
      g.fillText(ch, -cw / 2, 0); g.globalAlpha = .6; g.fillText(ch, -cw / 2 + .6, .3);
      g.restore(); cx += cw;
    });
    const img = g.getImageData(0, 0, o.width, o.height), d = img.data, cell = 3, gw = Math.ceil(ow / cell) + 1;
    const nz = new Float32Array(gw * (Math.ceil(h / cell) + 1)); for (let k = 0; k < nz.length; k++) nz[k] = rnd();
    for (let yy = 0; yy < o.height; yy++) for (let xx = 0; xx < o.width; xx++) {
      const i = (yy * o.width + xx) * 4; if (!d[i + 3]) continue;
      const n = nz[((yy / K / cell) | 0) * gw + ((xx / K / cell) | 0)];
      d[i + 3] *= n < .04 ? .62 : .9 + .1 * n;
    }
    g.putImageData(img, 0, 0);
    const dx = align === 'center' ? -ow / 2 : align === 'right' ? -ow + pad : -pad;
    ctx.drawImage(o, x + dx, y - size * 1.15, ow, h);
  }
  function text(ctx, s, x, y, align = 'left', color = INK) { ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); }
  function dots(ctx, y, x1 = L, x2 = R, gap = 9, r = 1.7) { ctx.fillStyle = INK; for (let x = x1; x <= x2; x += gap) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); } }
  function rule(ctx, y, w = 2.4) { ctx.fillStyle = INK; ctx.fillRect(L - 8, y - w / 2, R - L + 16, w); }
  function halftone(ctx, x, y, w, h, gap = 6, r = 1.25) {
    ctx.fillStyle = INK;
    for (let j = 0, yy = y + gap / 2; yy < y + h; j++, yy += gap) for (let xx = x + (j % 2 ? gap / 2 : 0) + gap / 2; xx < x + w; xx += gap) { ctx.beginPath(); ctx.arc(xx, yy, r, 0, Math.PI * 2); ctx.fill(); }
  }
  function wrap(ctx, s, width) {
    const out = [];
    String(s).replace(/\r\n?/g, '\n').split('\n').forEach(para => {
      let row = '';
      for (const ch of Array.from(para)) {
        if (ctx.measureText(row + ch).width > width && row && !/[.,!?)\]}…~。、」』’”]/.test(ch)) { out.push(row.trimEnd()); row = ch === ' ' ? '' : ch; }
        else row += ch;
      }
      out.push(row);
    });
    return out;
  }
  // 손으로 그린 듯 살짝 흔들리는 선
  function sketch(ctx, pts, close = false, lw = 3.2) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => { const p = [x + jit(.9), y + jit(.9)]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); });
    if (close) ctx.closePath();
    ctx.lineWidth = lw; ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.stroke();
  }
  const blobPts = (cx, cy, rx, ry) => {
    const p = [];
    for (let t = 0; t <= Math.PI * 2 + .01; t += Math.PI / 22) {
      const s = Math.sin(t);
      p.push([cx + rx * Math.cos(t) * (s > 0 ? 1.04 : 1), cy + ry * s * (s > 0 ? .78 : 1)]);
    }
    return p;
  };

  // 다섯 친구가 보드 하나로 파도 넘기
  function illustration(ctx, cx, top) {
    seed = 11;
    const base = top + 196;
    // 해
    ctx.save(); ctx.beginPath(); ctx.arc(cx + 236, top + 40, 26, 0, Math.PI * 2); ctx.clip(); halftone(ctx, cx + 206, top + 10, 60, 60, 5, 1.2); ctx.restore();
    sketch(ctx, blobPts(cx + 236, top + 40, 26, 26).map(([x, y]) => [x, y]), true, 2.6);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; sketch(ctx, [[cx + 236 + Math.cos(a) * 36, top + 40 + Math.sin(a) * 36], [cx + 236 + Math.cos(a) * 46, top + 40 + Math.sin(a) * 46]], false, 2.4); }
    // 반짝이
    [[cx - 250, top + 30], [cx - 196, top + 70], [cx + 178, top + 92]].forEach(([x, y], i) => {
      const s = i === 1 ? 7 : 10; sketch(ctx, [[x - s, y], [x + s, y]], false, 2.2); sketch(ctx, [[x, y - s], [x, y + s]], false, 2.2);
    });

    // 말려 오르는 파도 (왼쪽)
    const curl = [];
    for (let t = 0; t <= 1; t += .05) curl.push([cx - 310 + t * 80, base + 34 - Math.sin(t * Math.PI / 2) * 130]);
    const rise = curl.slice();
    const ccx = cx - 212, ccy = base - 70, a0 = Math.atan2(-26, -18);
    for (let a = 0; a <= Math.PI * 1.7; a += .12) { const r = 32 - a * 4.2; curl.push([ccx + Math.cos(a0 + a) * r, ccy + Math.sin(a0 + a) * r]); }
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 310, base + 34); rise.forEach(p => ctx.lineTo(...p)); ctx.lineTo(cx - 180, base - 70); ctx.lineTo(cx - 178, base + 34); ctx.closePath(); ctx.clip();
    halftone(ctx, cx - 320, base - 110, 150, 150, 6, 1.4); ctx.restore();
    sketch(ctx, curl, false, 3.4);
    sketch(ctx, [[cx - 180, base - 44], [cx - 186, base - 10], [cx - 182, base + 30]], false, 3);
    // 물보라
    for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.arc(cx - 236 + jit(36), base - 124 + jit(16), 1.6 + rnd() * 2.2, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); }

    // 물결 두 줄
    for (let row = 0; row < 2; row++) {
      const p = [];
      for (let x = cx - 220; x <= cx + 290; x += 8) p.push([x, base + 30 + row * 22 + Math.sin((x + row * 30) / 22) * (row ? 3 : 5)]);
      sketch(ctx, p, false, row ? 2.4 : 3);
    }
    // 속도선
    [[base - 30, 46], [base - 4, 64], [base + 18, 38]].forEach(([y, len]) => sketch(ctx, [[cx - 196, y], [cx - 196 + len, y]], false, 2.6));

    // 서프보드
    ctx.save(); ctx.translate(cx + 34, base + 12); ctx.rotate(-.045);
    ctx.beginPath(); ctx.ellipse(0, 0, 214, 15, 0, 0, Math.PI * 2); ctx.fillStyle = PAPER; ctx.fill();
    ctx.restore();
    const board = []; for (let t = 0; t <= Math.PI * 2 + .01; t += Math.PI / 30) board.push([cx + 34 + Math.cos(t) * 214, base + 12 + Math.sin(t) * 15 - Math.cos(t) * 214 * .045]);
    sketch(ctx, board, true, 3.2);
    sketch(ctx, [[cx - 150, base + 20], [cx + 220, base + 4]], false, 1.8);

    // 다섯 친구 (표정이 다 다르다)
    const pals = [
      { x: -110, rx: 33, ry: 40, face: 'dizzy', arms: 'up' },
      { x: -36, rx: 30, ry: 46, face: 'dot', arms: 'none' },
      { x: 40, rx: 35, ry: 38, face: 'happy', arms: 'up' },
      { x: 114, rx: 31, ry: 44, face: 'squint', arms: 'side' },
      { x: 186, rx: 29, ry: 36, face: 'wink', arms: 'up' },
    ];
    pals.forEach((b, i) => {
      const bx = cx + b.x, by = base - b.ry * .78 + 6 + (b.x * .045) - 4;
      const pts = blobPts(bx, by, b.rx, b.ry);
      ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = PAPER; ctx.fill();
      // 아래쪽 반만 망점 그림자
      ctx.save(); ctx.clip(); halftone(ctx, bx - b.rx - 4, by + 6, b.rx * 2 + 8, b.ry, 5.5, 1.25); ctx.restore();
      sketch(ctx, pts, true, 3.2);
      // 머리 위 삐침 털 한 가닥
      sketch(ctx, [[bx - 2, by - b.ry + 2], [bx + 2, by - b.ry - 10], [bx + 8, by - b.ry - 6]], false, 2.4);
      // 팔
      if (b.arms === 'up') { sketch(ctx, [[bx - b.rx + 3, by - 2], [bx - b.rx - 12, by - 22], [bx - b.rx - 16, by - 34]], false, 3); sketch(ctx, [[bx + b.rx - 3, by - 2], [bx + b.rx + 12, by - 22], [bx + b.rx + 16, by - 34]], false, 3); }
      if (b.arms === 'side') { sketch(ctx, [[bx - b.rx + 2, by + 4], [bx - b.rx - 16, by + 10]], false, 3); sketch(ctx, [[bx + b.rx - 2, by + 4], [bx + b.rx + 16, by + 10]], false, 3); }
      // 얼굴
      const ey = by - 8, ex = 11;
      if (b.face === 'dizzy') {
        [-ex, ex].forEach(dx => { sketch(ctx, [[bx + dx - 5, ey - 5], [bx + dx + 5, ey + 5]], false, 2.4); sketch(ctx, [[bx + dx + 5, ey - 5], [bx + dx - 5, ey + 5]], false, 2.4); sketch(ctx, [[bx + dx, ey - 6], [bx + dx, ey + 6]], false, 2.4); });
        const m = []; for (let x = -11; x <= 11; x += 2) m.push([bx + x, ey + 14 + Math.sin(x * .9) * 2.4]); sketch(ctx, m, false, 2.4);
      } else if (b.face === 'dot') {
        [-ex + 2, ex - 2].forEach(dx => { ctx.beginPath(); ctx.arc(bx + dx, ey, 5, 0, Math.PI * 2); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(bx + dx + 1, ey + 1, 2, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); });
        sketch(ctx, [[bx - 4, ey + 14], [bx, ey + 17], [bx + 4, ey + 14]], false, 2.4);
      } else if (b.face === 'happy') {
        [-ex, ex].forEach(dx => sketch(ctx, [[bx + dx - 6, ey + 2], [bx + dx, ey - 5], [bx + dx + 6, ey + 2]], false, 2.6));
        ctx.beginPath(); ctx.moveTo(bx - 9, ey + 9); ctx.quadraticCurveTo(bx, ey + 24, bx + 9, ey + 9); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
      } else if (b.face === 'squint') {
        sketch(ctx, [[bx - ex - 5, ey - 5], [bx - ex + 4, ey], [bx - ex - 5, ey + 5]], false, 2.6);
        sketch(ctx, [[bx + ex + 5, ey - 5], [bx + ex - 4, ey], [bx + ex + 5, ey + 5]], false, 2.6);
        sketch(ctx, [[bx - 7, ey + 13], [bx, ey + 17], [bx + 7, ey + 13]], false, 2.4);
      } else {
        sketch(ctx, [[bx - ex - 5, ey], [bx - ex + 5, ey]], false, 2.6);
        ctx.beginPath(); ctx.arc(bx + ex, ey, 4.5, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
        sketch(ctx, [[bx - 8, ey + 12], [bx + 6, ey + 14]], false, 2.4);
        ctx.beginPath(); ctx.arc(bx + 1, ey + 17, 3.6, 0, Math.PI); ctx.fillStyle = INK; ctx.fill();
      }
    });
  }

  // 4장 꽃잎 낙서 (손글씨 메모 옆)
  // 꽃 낙서: 데이지 한 송이 + 작은 봉오리 + 잎맥 있는 잎 두 장 + 반짝이
  function doodle(ctx, x, y) {
    seed = 23;
    const petals = (fx, fy, n, len, wid, rot, lw) => {
      for (let k = 0; k < n; k++) {
        const a = rot + k * Math.PI * 2 / n, ca = Math.cos(a), sa = Math.sin(a), p = [];
        for (let t = 0; t <= 1.001; t += .1) { const r = 6 + t * len, wv = Math.sin(t * Math.PI) * wid; p.push([fx + ca * r - sa * wv, fy + sa * r + ca * wv]); }
        for (let t = 1; t >= -.001; t -= .1) { const r = 6 + t * len, wv = -Math.sin(t * Math.PI) * wid; p.push([fx + ca * r - sa * wv, fy + sa * r + ca * wv]); }
        sketch(ctx, p, true, lw);
        sketch(ctx, [[fx + ca * (8 + len * .2), fy + sa * (8 + len * .2)], [fx + ca * (6 + len * .55), fy + sa * (6 + len * .55)]], false, 1.4);
      }
    };
    const leaf = (bx, by, ang, len, wid) => {
      const ca = Math.cos(ang), sa = Math.sin(ang), p = [];
      for (let t = 0; t <= 1.001; t += .1) { const wv = Math.sin(t * Math.PI) * wid; p.push([bx + ca * t * len - sa * wv, by + sa * t * len + ca * wv]); }
      for (let t = 1; t >= -.001; t -= .1) { const wv = -Math.sin(t * Math.PI) * wid * .8; p.push([bx + ca * t * len - sa * wv, by + sa * t * len + ca * wv]); }
      sketch(ctx, p, true, 2.6);
      sketch(ctx, [[bx, by], [bx + ca * len * .85, by + sa * len * .85]], false, 1.6);
      [.35, .6].forEach(t => { const mx = bx + ca * t * len, my = by + sa * t * len; sketch(ctx, [[mx, my], [mx + ca * 7 - sa * wid * .6, my + sa * 7 + ca * wid * .6]], false, 1.3); });
    };
    // 줄기 (꽃 → 아래 왼쪽), 봉오리 줄기
    const stem = []; for (let t = 0; t <= 1.001; t += .08) stem.push([x - t * 30 + Math.sin(t * 3) * 6, y + 14 + t * 96]); sketch(ctx, stem, false, 2.8);
    const bud = []; for (let t = 0; t <= 1.001; t += .1) bud.push([x - 14 + t * 46, y + 70 - t * 40 + Math.sin(t * 3) * 3]); sketch(ctx, bud, false, 2.4);
    leaf(x - 12, y + 64, Math.PI * .95, 40, 12);
    leaf(x - 22, y + 88, -.35, 36, 11);
    // 봉오리 작은 꽃
    petals(x + 34, y + 28, 5, 11, 6, .3, 2.2);
    ctx.beginPath(); ctx.arc(x + 34, y + 28, 4, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
    // 큰 데이지
    ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fillStyle = PAPER; ctx.fill();
    petals(x, y, 9, 26, 8, .2, 2.6);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fillStyle = PAPER; ctx.fill(); ctx.clip(); halftone(ctx, x - 10, y - 10, 20, 20, 4, 1.2); ctx.restore();
    sketch(ctx, blobPts(x, y, 9, 9), true, 2.4);
    // 반짝이와 작은 하트
    [[x + 44, y - 30, 7], [x - 46, y - 18, 5]].forEach(([sx, sy, r]) => { sketch(ctx, [[sx - r, sy], [sx + r, sy]], false, 2); sketch(ctx, [[sx, sy - r], [sx, sy + r]], false, 2); });
    const hx = x + 40, hy = y + 82, hp = []; for (let t = 0; t <= Math.PI * 2 + .01; t += Math.PI / 14) hp.push([hx + 7 * Math.pow(Math.sin(t), 3) * .9, hy - (6.5 * Math.cos(t) - 2.5 * Math.cos(2 * t) - Math.cos(3 * t)) * .9]);
    sketch(ctx, hp, true, 2.2);
  }

  function barcode(ctx, x, y, w, h) {
    seed = 101; let xx = x;
    while (xx < x + w) { const bw = [2, 2, 3, 4, 6][Math.floor(rnd() * 5)]; if (rnd() > .38) { ctx.fillStyle = INK; ctx.fillRect(xx, y, bw, h); } xx += bw + 2; }
  }

  // rows → 이 장에 들어갈 답 목록
  function entriesFrom(rows) {
    const out = []; let cat = '';
    rows.forEach(r => {
      if (r.kind === 'section') cat = r.text;
      if (r.kind === 'item' || r.kind === 'label') {
        const idx = qs.findIndex(q => q[1] === r.label || q[1] === r.text);
        if (idx >= 0 && !out.some(e => e.idx === idx)) out.push({ idx, cat, label: qs[idx][1], type: qs[idx][3], answer: (data.answers[idx] || '').trim() });
      }
    });
    return out;
  }

  function drawBody(ctx, rows, page, total, count) {
    const name = (data.name || '').trim() || '우리';
    let y = 0;

    // 손글씨 제목
    ctx.save(); ctx.translate(W / 2 - 18, 104); ctx.rotate(-.05); seed = 41; handInk(ctx, '올해도 파도 잘 넘었다-!', 0, 0, 70, 'center'); ctx.restore();
    // 동그라미 도장
    ctx.save(); ctx.translate(R - 34, 50); ctx.rotate(.2);
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 24, 0, 0, Math.PI * 2); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    handInk(ctx, '플설계2', 0, 9, 28, 'center'); ctx.restore();

    illustration(ctx, W / 2, 130);
    y = 130 + 300;
    pix(ctx, 20); text(ctx, '2026 MEMORY CLUB', W / 2, y, 'center');
    pix(ctx, 16); text(ctx, 'PLACE DESIGN 2 · YEAR-END EDITION', W / 2, y + 28, 'center', SOFT);
    y += 58; dots(ctx, y);

    // 영수증 머리 정보
    const now = new Date(), hh = String(now.getHours()).padStart(2, '0'), mm = String(now.getMinutes()).padStart(2, '0'), ss = String(now.getSeconds()).padStart(2, '0');
    y += 40; pix(ctx, 24); text(ctx, `Copy no.${page}`, L, y); pix(ctx, 18); text(ctx, total > 1 ? `${page} / ${total}` : 'Take a memory', R, y, 'right');
    y += 34; pix(ctx, 20); text(ctx, `손님 : ${name}`, L, y);
    y += 30; text(ctx, `Time : 2026/12/17 ${hh}:${mm}:${ss}`, L, y);
    y += 30; text(ctx, `담은 기억`, L, y); text(ctx, `${count}`, L + 150, y);

    // 망점 머리줄
    y += 26; rule(ctx, y); halftone(ctx, L - 8, y + 2, R - L + 16, 40, 5, 1.05); rule(ctx, y + 42);
    pix(ctx, 20); ctx.save(); ctx.fillStyle = PAPER; ctx.fillRect(L - 2, y + 9, 40, 26); ctx.fillRect(L + 58, y + 9, 52, 26); ctx.fillRect(R - 30, y + 9, 34, 26); ctx.restore();
    text(ctx, 'No.', L, y + 30); text(ctx, '항목', L + 62, y + 30); text(ctx, '답', R, y + 30, 'right');
    y += 42;

    const entries = entriesFrom(rows);
    let lastCat = '', n = 0;
    entries.forEach(e => {
      if (e.cat !== lastCat) {
        if (lastCat) { y += 18; dots(ctx, y, L, R, 12, 1.4); }
        y += 40; pix(ctx, 16); text(ctx, `[ ${e.cat} ]`, L, y, 'left', SOFT); lastCat = e.cat; y -= 4;
      }
      n++;
      const no = String(e.idx + 1).padStart(2, '0');
      const ans = e.answer.replace(/\s*\n\s*/g, ' ');
      pix(ctx, 22); const lw = ctx.measureText(e.label).width;
      pix(ctx, 24); const aw = ctx.measureText(ans).width;
      y += 40;
      pix(ctx, 20); text(ctx, no, L, y);
      pix(ctx, 22); text(ctx, e.label, L + 62, y);
      if (e.type === 's' && L + 62 + lw + 30 + aw <= R) {
        dots(ctx, y - 6, L + 62 + lw + 14, R - aw - 14, 8, 1.2);
        pix(ctx, 24); text(ctx, ans, R, y, 'right');
      } else {
        pix(ctx, 23);
        wrap(ctx, e.answer, R - L - 62).forEach(line => { y += 34; text(ctx, line, L + 62, y); });
        y += 6;
      }
    });

    // 합계
    y += 30; rule(ctx, y); halftone(ctx, L - 8, y + 2, R - L + 16, 54, 5, 1.05); rule(ctx, y + 56);
    ctx.fillStyle = PAPER; ctx.fillRect(L - 2, y + 12, 118, 34); ctx.fillRect(R - 290, y + 12, 296, 34);
    pix(ctx, 30); text(ctx, 'Total :', L, y + 40); pix(ctx, 26); text(ctx, '값으로 매길 수 없음', R, y + 39, 'right');
    y += 56;

    // 손글씨 메모 (마지막 장에만)
    if (page === total) {
      y += 30; ctx.setLineDash([7, 7]); ctx.beginPath(); ctx.moveTo(L - 8, y); ctx.lineTo(R + 8, y); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); ctx.setLineDash([]);
      ctx.save(); ctx.translate(L, y + 64); ctx.rotate(-.03);
      seed = 77; handInk(ctx, `${name}에게,`, 0, 0, 44);
      ['큰 파도도 잔잔한 파도도', '잘 넘어와 줘서 고마워요.', '내년에도 같이 타요!'].forEach((s, i) => handInk(ctx, s, 6, 62 + i * 54, 46));
      handInk(ctx, '- 플설계2 -', 6, 62 + 3 * 54 + 8, 40);
      ctx.restore();
      doodle(ctx, R - 70, y + 120);
      y += 64 + 62 + 3 * 54 + 40;
    }

    // 바코드
    y += 22; dots(ctx, y);
    y += 34; barcode(ctx, W / 2 - 170, y, 340, 70);
    y += 100; pix(ctx, 16); text(ctx, `2026-1217-MEMORY-${String(page).padStart(2, '0')}`, W / 2, y, 'center', SOFT);
    y += 30; pix(ctx, 18); text(ctx, 'KEEP THIS MOMENT. SEE YOU IN 2027.', W / 2, y, 'center');
    return y + 70;
  }

  paperReceipt = function (rows, page, total, count) {
    // 길이를 먼저 잰다(작은 캔버스에 그려 높이만 얻음) → 큰 캔버스를 딱 맞는 크기로 만든다(휴대폰 캔버스 한도 대비).
    const probe = document.createElement('canvas'); probe.width = 1; probe.height = 1;
    const h = Math.ceil(drawBody(probe.getContext('2d'), rows, page, total, count));
    const tall = document.createElement('canvas'); tall.width = W * SCALE; tall.height = h * SCALE;
    const tctx = tall.getContext('2d'); tctx.scale(SCALE, SCALE);
    drawBody(tctx, rows, page, total, count);

    const c = document.createElement('canvas'); c.width = W * SCALE; c.height = h * SCALE;
    const ctx = c.getContext('2d'); ctx.scale(SCALE, SCALE);
    // 톱니 모양 위아래 가장자리
    const tooth = 18;
    ctx.beginPath(); ctx.moveTo(0, 10);
    for (let x = 0; x <= W; x += tooth) { ctx.lineTo(x + tooth / 2, 0); ctx.lineTo(x + tooth, 10); }
    ctx.lineTo(W, h - 10);
    for (let x = W; x >= 0; x -= tooth) { ctx.lineTo(x - tooth / 2, h); ctx.lineTo(x - tooth, h - 10); }
    ctx.closePath(); ctx.fillStyle = PAPER; ctx.fill(); ctx.save(); ctx.clip();
    ctx.drawImage(tall, 0, 0, W * SCALE, h * SCALE, 0, 0, W, h);
    // 감열지 느낌: 잉크가 살짝 바랜 줄 + 잔티
    seed = 303;
    ctx.globalCompositeOperation = 'source-atop';
    for (let k = 0; k < 6; k++) { const yy = rnd() * h; ctx.fillStyle = `rgba(251,250,245,${.18 + rnd() * .2})`; ctx.fillRect(0, yy, W, 2 + rnd() * 5); }
    for (let k = 0; k < 260; k++) { ctx.fillStyle = `rgba(30,30,30,${.04 + rnd() * .08})`; ctx.fillRect(rnd() * W, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); }
    ctx.restore();
    return c;
  };

  // 발급 전에 손글씨 폰트를 기다린다
  const prev = renderReceipt;
  renderReceipt = async function (...args) { await handReady(); return prev.apply(this, args); };

  // 영수증 발급 화면에서는 영수증만
  const setMode = (view) => {
    document.body.classList.toggle('receipt-mode', view === 'selected');
    if (view === 'selected') [0, 60, 400].forEach(t => setTimeout(() => window.scrollTo({ top: 0, behavior: 'instant' }), t));
  };
  document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => setMode(b.dataset.view)));
  const begin = document.getElementById('begin');
  if (begin) begin.addEventListener('click', () => setMode('write'));
})();
