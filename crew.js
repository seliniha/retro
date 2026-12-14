/* 함께 나누기: 영수증의 다섯 친구를 보드·파도 없이 따로 그려 제목 아래에 넣는다.
   선 그리는 방식은 receipt-thermal.js의 그림과 같다. */
(function () {
  const box = document.querySelector('#guide .crew');
  if (!box) return;
  const INK = '#4f3148';
  const win = box.closest('.window');
  const PAPER = (win && getComputedStyle(win).backgroundColor) || '#fbf3f7';
  const W = 470, H = 124, S = 2;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const jit = n => (rnd() - .5) * 2 * n;
  const c = document.createElement('canvas');
  c.width = W * S; c.height = H * S;
  const ctx = c.getContext('2d'); ctx.scale(S, S);
  function halftone(x, y, w, h, gap, r) {
    ctx.fillStyle = INK;
    for (let j = 0, yy = y + gap / 2; yy < y + h; j++, yy += gap) for (let xx = x + (j % 2 ? gap / 2 : 0) + gap / 2; xx < x + w; xx += gap) { ctx.beginPath(); ctx.arc(xx, yy, r, 0, Math.PI * 2); ctx.fill(); }
  }
  function sketch(pts, close = false, lw = 3.2) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => { const p = [x + jit(.9), y + jit(.9)]; i ? ctx.lineTo(...p) : ctx.moveTo(...p); });
    if (close) ctx.closePath();
    ctx.lineWidth = lw; ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.stroke();
  }
  const blobPts = (cx, cy, rx, ry) => {
    const p = [];
    for (let t = 0; t <= Math.PI * 2 + .01; t += Math.PI / 22) { const s = Math.sin(t); p.push([cx + rx * Math.cos(t) * (s > 0 ? 1.04 : 1), cy + ry * s * (s > 0 ? .78 : 1)]); }
    return p;
  };
  const cx = 202, base = 112, GAP = 1.24;
  [
    { x: -110, rx: 33, ry: 40, face: 'dizzy', arms: 'up' },
    { x: -36, rx: 30, ry: 46, face: 'dot', arms: 'none' },
    { x: 40, rx: 35, ry: 38, face: 'happy', arms: 'up' },
    { x: 114, rx: 31, ry: 44, face: 'squint', arms: 'side' },
    { x: 186, rx: 29, ry: 36, face: 'wink', arms: 'up' },
  ].forEach(b => {
    const bx = cx + b.x * GAP, by = base - b.ry * .78;
    const pts = blobPts(bx, by, b.rx, b.ry);
    ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = PAPER; ctx.fill();
    ctx.save(); ctx.clip(); halftone(bx - b.rx - 4, by + 6, b.rx * 2 + 8, b.ry, 5.5, 1.25); ctx.restore();
    sketch(pts, true, 3.2);
    sketch([[bx - 2, by - b.ry + 2], [bx + 2, by - b.ry - 10], [bx + 8, by - b.ry - 6]], false, 2.4);
    if (b.arms === 'up') { sketch([[bx - b.rx + 3, by - 2], [bx - b.rx - 12, by - 22], [bx - b.rx - 16, by - 34]], false, 3); sketch([[bx + b.rx - 3, by - 2], [bx + b.rx + 12, by - 22], [bx + b.rx + 16, by - 34]], false, 3); }
    if (b.arms === 'side') { sketch([[bx - b.rx + 2, by + 4], [bx - b.rx - 16, by + 10]], false, 3); sketch([[bx + b.rx - 2, by + 4], [bx + b.rx + 16, by + 10]], false, 3); }
    const ey = by - 8, ex = 11;
    if (b.face === 'dizzy') {
      [-ex, ex].forEach(dx => { sketch([[bx + dx - 5, ey - 5], [bx + dx + 5, ey + 5]], false, 2.4); sketch([[bx + dx + 5, ey - 5], [bx + dx - 5, ey + 5]], false, 2.4); sketch([[bx + dx, ey - 6], [bx + dx, ey + 6]], false, 2.4); });
      const m = []; for (let x = -11; x <= 11; x += 2) m.push([bx + x, ey + 14 + Math.sin(x * .9) * 2.4]); sketch(m, false, 2.4);
    } else if (b.face === 'dot') {
      [-ex + 2, ex - 2].forEach(dx => { ctx.beginPath(); ctx.arc(bx + dx, ey, 5, 0, Math.PI * 2); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(bx + dx + 1, ey + 1, 2, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); });
      sketch([[bx - 4, ey + 14], [bx, ey + 17], [bx + 4, ey + 14]], false, 2.4);
    } else if (b.face === 'happy') {
      [-ex, ex].forEach(dx => sketch([[bx + dx - 6, ey + 2], [bx + dx, ey - 5], [bx + dx + 6, ey + 2]], false, 2.6));
      ctx.beginPath(); ctx.moveTo(bx - 9, ey + 9); ctx.quadraticCurveTo(bx, ey + 24, bx + 9, ey + 9); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
    } else if (b.face === 'squint') {
      sketch([[bx - ex - 5, ey - 5], [bx - ex + 4, ey], [bx - ex - 5, ey + 5]], false, 2.6);
      sketch([[bx + ex + 5, ey - 5], [bx + ex - 4, ey], [bx + ex + 5, ey + 5]], false, 2.6);
      sketch([[bx - 7, ey + 13], [bx, ey + 17], [bx + 7, ey + 13]], false, 2.4);
    } else {
      sketch([[bx - ex - 5, ey], [bx - ex + 5, ey]], false, 2.6);
      ctx.beginPath(); ctx.arc(bx + ex, ey, 4.5, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill();
      sketch([[bx - 8, ey + 12], [bx + 6, ey + 14]], false, 2.4);
      ctx.beginPath(); ctx.arc(bx + 1, ey + 17, 3.6, 0, Math.PI); ctx.fillStyle = INK; ctx.fill();
    }
  });
  const img = new Image(); img.alt = ''; img.src = c.toDataURL('image/png');
  box.append(img);
})();
