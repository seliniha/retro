// 영수증 모아보기: 이미지를 끌어다 놓거나 고르거나 붙여넣으면 나란히 → 누르면 한 장 크게(← → 로 넘김)
// 이미지는 이 브라우저 안에서만 열린다(어디에도 올리지 않음). 새로고침하면 비워진다.
(function () {
  const items = []; // {url, name}
  let idx = -1;


  // 빈 칸 = 카드 뒷면: 손으로 대충 끼적인 그림(펜 선이 살짝 떨리게)
  const DOODLE = {
    1: 'M45 56l5 16 17 1-13 10 5 17-14-10-14 10 5-17-13-10 17-1z M44 54l6 18 M66 74l-12 9',
    2: 'M45 100C21 85 22 63 35 63c6 0 10 6 10 10 0-5 5-11 12-10 13 2 12 23-12 37z M30 70c2-3 5-4 8-3',
    3: 'M45 58c13-1 22 9 21 22-1 13-10 22-22 21-12 0-21-10-20-22 1-12 9-21 21-21z M37 74v3 M53 73v3 M35 86c5 7 15 7 20 0',
    4: 'M46 80c3-3 8 0 6 5-2 6-12 4-12-4 0-9 13-13 19-5 7 9-1 22-13 21-14-1-19-18-10-28 8-9 25-8 31 3',
    5: 'M45 60v40 M25 80h40 M32 67l26 26 M58 67L32 93 M22 58v8 M18 62h8 M68 98v8 M64 102h8'
  };
  const doodle = n => `<svg viewBox="0 0 90 160" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" filter="url(#g-wobble)">
    <path d="${DOODLE[n]}" class="g-mis" transform="translate(1.8 1.4)"/>
    <path d="${DOODLE[n]}"/>
  </g></svg>`;

  // 카드 둘레의 손그림 반짝이: [x%, y%, 크기px, 지연s, 모양]
  const TW_SHAPE = {
    a: 'M12 2c.6 5 2 8.6 10 10-8 1.4-9.4 5-10 10-.6-5-2-8.6-10-10 8-1.4 9.4-5 10-10z',
    b: 'M12 4v16 M4 12h16',
    c: 'M12 5v14 M5 12h14 M7 7l10 10 M17 7L7 17'
  };
  const TWINKLES = [[-38,12,22,0,'a'],[128,4,15,.7,'b'],[136,62,20,1.4,'a'],[-30,74,13,2.1,'c'],[54,-16,12,1.05,'b'],[112,104,11,.35,'c']]
    .map(([x,y,sz,d,k]) => `<span class="g-tw" style="left:${x}%;top:${y}%;width:${sz}px;height:${sz}px;--d:${d}s"><svg viewBox="0 0 24 24"><path d="${TW_SHAPE[k]}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" filter="url(#g-wobble)"/></svg></span>`).join('');

  const g = document.createElement('section');
  g.className = 'gallery';
  g.setAttribute('role', 'dialog');
  g.setAttribute('aria-modal', 'true');
  g.setAttribute('aria-label', '영수증 모아보기');
  g.innerHTML = `
    <div class="g-bar">
      <div class="g-left"><button class="g-btn" data-act="close">← 돌아가기</button></div>
      <div class="g-title">Our Receipts · 2026</div>
      <div class="g-right">
        <span class="g-count" aria-live="polite"></span>
        <button class="g-btn" data-act="add">+ 추가</button>
        <button class="g-btn solid" data-act="full">전체 화면</button>
      </div>
    </div>
    <div class="g-drop" tabindex="0" aria-label="영수증 이미지 고르기">
      <div class="g-slots" aria-hidden="true">${[1,2,3,4,5].map(n => `<div class="g-slot" style="--n:${n}"><b>${doodle(n)}</b><i>0${n}</i></div>`).join('')}${TWINKLES}</div>
      <p class="g-empty-sub"><span class="g-desk-only">영수증 이미지를 이 화면에 끌어다 놓아 주세요. 여러 장도 한 번에 돼요.</span><span class="g-mobile-only">사진첩이나 파일에서 영수증을 골라 주세요.</span></p>
      <button class="g-btn solid" data-act="add">이미지 고르기</button>
    </div>
    <div class="g-grid" hidden></div>
    <div class="g-focus">
      <button class="g-nav g-prev" data-act="prev" aria-label="이전"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <img alt="">
      <button class="g-nav g-next" data-act="next" aria-label="다음"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="g-hint">← → 로 넘기기 · Esc 로 모아보기</div>
    </div>
    <input type="file" accept="image/*" multiple hidden>
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="g-wobble"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter></svg>`;
  document.body.append(g);

  const $ = s => g.querySelector(s);
  const drop = $('.g-drop'), grid = $('.g-grid'), focus = $('.g-focus'), fimg = focus.querySelector('img'),
        input = $('input[type=file]'), count = $('.g-count');

  function addFiles(files) {
    [...files].filter(f => f.type.startsWith('image/')).forEach(f => items.push({ url: URL.createObjectURL(f), name: f.name || '붙여넣은 이미지' }));
    render();
  }

  function render() {
    const n = items.length;
    drop.hidden = n > 0;
    drop.style.display = n ? 'none' : '';
    grid.hidden = !n;
    grid.style.display = n ? '' : 'none';
    grid.replaceChildren();
    const gap = n > 5 ? 18 : 28;
    grid.style.setProperty('--gap', gap + 'px');
    grid.style.setProperty('--maxw', `calc((100vw - 56px - ${(n - 1) * gap}px) / ${Math.max(n, 1)})`);
    items.forEach((it, i) => {
      const b = document.createElement('button');
      b.className = 'g-item';
      b.type = 'button';
      b.style.setProperty('--i', i);
      b.style.setProperty('--t', (i % 2 ? 2 : -2) + 'deg');
      b.setAttribute('aria-label', `${i + 1}번째 영수증 크게 보기`);
      const img = document.createElement('img');
      img.src = it.url; img.alt = `${i + 1}번째 영수증`;
      const no = document.createElement('span');
      no.className = 'g-no'; no.textContent = String(i + 1).padStart(2, '0');
      const x = document.createElement('span');
      x.className = 'g-x'; x.textContent = '×'; x.setAttribute('role', 'button'); x.setAttribute('aria-label', '이 이미지 빼기'); x.tabIndex = 0;
      x.onclick = e => { e.stopPropagation(); URL.revokeObjectURL(it.url); items.splice(i, 1); render(); };
      b.onclick = () => show(i);
      b.append(img, no, x);
      grid.append(b);
    });
    count.textContent = n ? `${n}장` : '';
  }

  function show(i) {
    if (!items.length) return;
    idx = (i + items.length) % items.length;
    fimg.src = items[idx].url;
    fimg.alt = `${idx + 1}번째 영수증`;
    fimg.style.animation = 'none'; void fimg.offsetWidth; fimg.style.animation = '';
    g.classList.add('focused');
    count.textContent = `${idx + 1} / ${items.length}`;
  }
  function back() { g.classList.remove('focused'); idx = -1; render(); }

  function open() {
    g.classList.add('open');
    document.documentElement.classList.add('gallery-on');
    (items.length ? grid.querySelector('.g-item') : drop)?.focus();
    if (location.hash !== '#gallery') history.replaceState(null, '', '#gallery');
  }
  function close() {
    g.classList.remove('open', 'focused');
    document.documentElement.classList.remove('gallery-on');
    if (document.fullscreenElement) document.exitFullscreen();
    if (location.hash === '#gallery') history.replaceState(null, '', location.pathname + location.search);
  }

  g.addEventListener('click', e => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'close') close();
    else if (a === 'add') input.click();
    else if (a === 'full') document.fullscreenElement ? document.exitFullscreen() : g.requestFullscreen?.();
    else if (a === 'prev') show(idx - 1);
    else if (a === 'next') show(idx + 1);
    else if (e.target === focus) back();
  });
  drop.addEventListener('click', e => { if (!e.target.closest('[data-act]')) input.click(); });
  drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => { addFiles(input.files); input.value = ''; });

  ['dragenter', 'dragover'].forEach(t => g.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => g.addEventListener(t, e => { e.preventDefault(); if (t === 'drop' || e.target === g) drop.classList.remove('over'); }));
  g.addEventListener('drop', e => addFiles(e.dataTransfer.files));
  document.addEventListener('paste', e => {
    if (!g.classList.contains('open')) return;
    const fs = [...(e.clipboardData?.items || [])].filter(i => i.type.startsWith('image/')).map(i => i.getAsFile()).filter(Boolean);
    if (fs.length) addFiles(fs);
  });

  // 크게 보기에서 옆으로 밀어서 넘기기
  let sx = null, sy = 0;
  focus.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  focus.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
  });

  document.addEventListener('keydown', e => {
    if (!g.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); g.classList.contains('focused') ? back() : close(); }
    else if (g.classList.contains('focused') && (e.key === 'ArrowRight' || e.key === ' ')) { e.preventDefault(); show(idx + 1); }
    else if (g.classList.contains('focused') && e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
    else if (!g.classList.contains('focused') && e.key === 'ArrowRight' && items.length && document.activeElement === g.querySelector('.g-x')) {}
  });

  // 함께 나누기 화면에 여는 버튼
  const guide = document.getElementById('guide');
  if (guide) {
    const row = document.createElement('div');
    row.className = 'g-open-row';
    row.innerHTML = '<p><b>영수증 모아보기</b>회고 때 모두의 영수증을 큰 화면에 나란히 띄워요.</p><button type="button" class="g-open">모아보기 열기</button>';
    row.querySelector('.g-open').onclick = open;
    const anchor = guide.querySelector('.prompt');
    anchor ? anchor.before(row) : guide.append(row);
  }

  // 빈 화면 맨 앞 카드: 손그림이 몇 초마다 바뀜(별→하트→스마일→소용돌이→반짝이)
  const front = g.querySelector('.g-slot:nth-child(3) b');
  let dn = 3;
  setInterval(() => {
    if (!g.classList.contains('open') || items.length || document.hidden || !front) return;
    dn = dn % 5 + 1;
    front.classList.add('swap');
    setTimeout(() => {
      front.querySelectorAll('path').forEach(p => p.setAttribute('d', DOODLE[dn]));
      front.classList.remove('swap');
    }, 260);
  }, 2600);

  window.openReceiptGallery = open;
  if (location.hash === '#gallery') open();
  addEventListener('hashchange', () => { if (location.hash === '#gallery') open(); });
})();
