/* 저장 이미지(포스터·영수증)를 페이지와 같은 Y2K 픽셀 스타일로 그린다.
   기존 posterFromReceipt / drawSticker 를 덮어쓴다. */
(() => {
  if (typeof posterFromReceipt !== 'function') return;
  window.PX_ART = window.PX_ART || {};
  const INK = '#2b2250';

  // 픽셀 스티커 이미지를 미리 불러 둔다(SVG라 어떤 크기에서도 또렷함).
  const IMG = {};
  for (const [k, src] of Object.entries(window.PX_ART)) { const im = new Image(); im.src = src; IMG[k] = im; }
  const ready = im => im && im.complete && im.naturalWidth > 0;
  function px(ctx, key, x, y, w, angle = 0) {
    const im = IMG[key]; if (!ready(im)) return;
    const h = w * im.naturalHeight / im.naturalWidth;
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
  }

  // 영수증 종이 위 스티커도 픽셀로
  const STICKER_MAP = { hearts: 'heart', buddy: 'smile', clover: 'heartLime', star: 'star', flower: 'star', ribbon: 'smilePink' };
  // 레퍼런스처럼 깔끔하게: 영수증 종이 위 스티커는 그리지 않는다.
  window.drawSticker = drawSticker = function () {};

  // 테마: 페이지 배경과 같은 계열
  Object.assign(themes.lavender, { name: '블루', bg: '#6f8ff5', top: '#a48ef6', bottom: '#52cbec', bar: '#ff8fd0', tag: '#ffe066' });
  Object.assign(themes.cherry, { name: '핑크', bg: '#ff7ac8', top: '#ffa3da', bottom: '#ff6fb8', bar: '#c9f25a', tag: '#9ff0d8' });
  Object.assign(themes.lime, { name: '라임', bg: '#b9e84c', top: '#dcf77e', bottom: '#8fd84a', bar: '#ff8fd0', tag: '#d9ccff' });
  document.querySelectorAll('.theme-switch button').forEach(b => { const t = themes[b.dataset.theme]; if (t) { b.textContent = t.name; b.style.setProperty('--swatch', t.bg); } });

  // 흰 글자 + 진한 그림자
  function shadowText(ctx, text, x, y, size, align = 'center', color = '#fff', off = 4) {
    textAt(ctx, text, x + off, y + off, size, INK, align);
    textAt(ctx, text, x, y, size, color, align);
  }
  function box(ctx, x, y, w, h, fill, shadow = 10, line = 4) {
    ctx.fillStyle = INK; ctx.fillRect(x + shadow, y + shadow, w, h);
    ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    ctx.lineWidth = line; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h);
  }
  function tag(ctx, text, x, y, angle, fill) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    receiptFont(ctx, 22); const w = ctx.measureText(text).width + 40;
    box(ctx, -w / 2, -26, w, 52, fill, 5, 3);
    textAt(ctx, text, 0, -11, 22, INK, 'center');
    ctx.restore();
  }

  // 배경 사진: 파도를 넘어온 한 해 (Unsplash, @llxvisuals) — 색을 진하게 보정한 사본
  // 파도 사진 6종(모두 Unsplash 무료 라이선스, 같은 핑크·블루 톤으로 보정). 만들 때마다 하나를 무작위로 고른다.
  const BGS = ['wave.jpg', 'wave-2.jpg', 'wave-3.jpg', 'wave-4.jpg', 'wave-5.jpg', 'wave-6.jpg'].map(f => { const im = new Image(); im.src = './bg/' + f; return im; });
  let lastBg = -1;
  const pickBg = () => {
    const ok = BGS.map((im, i) => i).filter(i => ready(BGS[i]) && i !== lastBg);
    if (!ok.length) return ready(BGS[lastBg]) ? BGS[lastBg] : null;
    lastBg = ok[Math.floor(Math.random() * ok.length)];
    return BGS[lastBg];
  };

  // 필름 그레인: 저장 이미지 기준 2px 입자(폰에서 줄여 봐도 남게) 사진 위에만 얹는다. 영수증 종이는 그 뒤에 그려서 깨끗하다.
  let grainTile = null;
  const grain = (ctx) => {
    if (!grainTile) {
      grainTile = document.createElement('canvas'); grainTile.width = grainTile.height = 256;
      const g = grainTile.getContext('2d'), d = g.createImageData(256, 256);
      for (let i = 0; i < d.data.length; i += 4) {
        const v = Math.random() * 255;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
      }
      g.putImageData(d, 0, 0);
    }
    ctx.save(); ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .2;
    ctx.fillStyle = ctx.createPattern(grainTile, 'repeat');
    ctx.translate(Math.random() * 256 | 0, Math.random() * 256 | 0);
    ctx.fillRect(-256, -256, ctx.canvas.width + 256, ctx.canvas.height + 256);
    ctx.restore();
  };

  posterFromReceipt = function (paper, page, total) {
    const W = 1080;
    // 인스타 스토리 크기(1080×1920, 9:16)에 맞춘다. 영수증이 길면 위아래 여백 안에 들어가도록 줄인다.
    const H = 1920;
    const receiptW = Math.min(860, (H - 240) * paper.width / paper.height), receiptH = paper.height * receiptW / paper.width;
    // 저장 이미지는 2배 해상도(2160×3840). 좌표는 1080×1920 기준 그대로 쓴다.
    const S = 2;
    const c = document.createElement('canvas'); c.width = W * S; c.height = H * S;
    const ctx = c.getContext('2d'); ctx.scale(S, S);

    // 1) 사진을 화면 가득(cover)
    const BG = pickBg();
    if (BG) {
      const s = Math.max(W / BG.naturalWidth, H / BG.naturalHeight);
      const dw = BG.naturalWidth * s, dh = BG.naturalHeight * s;
      ctx.drawImage(BG, (W - dw) / 2, (H - dh) / 2, dw, dh);
      grain(ctx);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6a13a'); g.addColorStop(.4, '#c9733f'); g.addColorStop(1, '#13324f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }

    // 2) 종이: 구김 없이, 양옆 가장자리만 아주 옅게 그늘
    const pw = Math.round(receiptW), ph = Math.round(receiptH);
    const sheet = document.createElement('canvas'); sheet.width = pw * S; sheet.height = ph * S;
    const sc = sheet.getContext('2d'); sc.scale(S, S);
    sc.drawImage(paper, 0, 0, pw, ph);
    sc.globalCompositeOperation = 'source-atop';
    const side = sc.createLinearGradient(0, 0, pw, 0);
    side.addColorStop(0, 'rgba(40,30,10,.06)'); side.addColorStop(.12, 'rgba(0,0,0,0)'); side.addColorStop(.88, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(40,30,10,.07)');
    sc.fillStyle = side; sc.fillRect(0, 0, pw, ph);

    // 3) 크게, 살짝 기울여 얹기
    ctx.save();
    ctx.translate(W / 2, H / 2 + 6); ctx.rotate(-.022);
    // 그림자 없이 플랫하게
    ctx.drawImage(sheet, -pw / 2, -ph / 2, pw, ph);
    ctx.restore();
    return c;
  };

  // 고른 답이 없으면 쓴 답 전체로 발급 (선택 메뉴는 숨김)
  const scope = document.getElementById('receipt-scope');
  const orig = renderReceipt;
  renderReceipt = function (...args) {
    if (scope) scope.value = data.shared.some(i => (data.answers[i] || '').trim()) ? 'selected' : 'all';
    return orig.apply(this, args);
  };
})();
