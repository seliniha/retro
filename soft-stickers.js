/* 파스텔 별·스마일 스티커.
   모서리 끝에 걸치지 않고, 제목·글자 바로 옆처럼 '여기 붙였다'가 보이는 자리에만 둔다.
   영수증 화면(receipt-mode)에서는 CSS로 모두 숨긴다. */
(function () {
  const make = (k, size, rot, cls) => {
    const i = document.createElement('img');
    i.src = './stickers/soft/' + k + '.svg'; i.alt = ''; i.setAttribute('aria-hidden', 'true');
    i.className = 'soft-stk ' + (cls || '');
    i.style.width = size + 'px'; i.style.setProperty('--r', rot + 'deg');
    return i;
  };
  const $ = s => document.querySelector(s);

  // 1) 창 제목 줄: 빈칸 가운데에 별 2~3개
  //    [모양, 크기, 가로 위치 %, 회전, 세로 어긋남 px] — 높낮이·각도·간격을 일부러 들쭉날쭉하게, 일부는 줄 밖으로 튀어나오게
  const bars = {
    '.hero': [['star-yellow', 34, 40, -18, -9], ['star-cream', 18, 51, 24, 7], ['star-sky', 28, 63, 8, -14]],
    '#write': [['star-pink', 30, 47, 21, 10], ['star-yellow', 20, 58, -27, -11]],
    '#guide': [['star-mint', 22, 42, 30, -12], ['star-yellow', 32, 53, -12, 9], ['star-pink', 19, 66, 17, -6]],
  };
  Object.entries(bars).forEach(([sel, list]) => {
    const bar = $(sel) && $(sel).querySelector(':scope>.window-title');
    if (!bar) return;
    list.forEach(([k, size, left, rot, dy]) => {
      const i = make(k, size, rot, 'in-bar');
      i.style.left = left + '%'; i.style.top = 'calc(50% + ' + dy + 'px)';
      bar.append(i);
    });
  });

  // 2) 첫 화면 제목: 첫 줄 끝의 빈자리에 큰 스마일
  //    hero-body가 넘침을 잘라서, 창(section.hero)에 붙이고 제목 첫 줄 높이에 맞춘다. 오른쪽 화면 끝에 살짝 걸친다.
  const hero = $('.hero'), h1 = $('.hero h1');
  if (hero && h1) {
    const sm = make('smile', 64, 10, 'by-title'); hero.append(sm);
    const place = () => { sm.style.top = (h1.getBoundingClientRect().top - hero.getBoundingClientRect().top - 14) + 'px'; };
    place(); addEventListener('resize', place); document.fonts && document.fonts.ready.then(place);
  }

  // 3) 질문 구역 제목 바로 뒤
  const heads = { '올해의 시상식': [['star-yellow', 34, -10]], '올해의 일': [['smile', 32, 8]], '내년엔': [['star-pink', 30, 12], ['star-mint', 22, -14]] };
  (function headStickers(n) {
    const hs = document.querySelectorAll('#questions>.group-head');
    if (!hs.length && n < 20) return setTimeout(() => headStickers(n + 1), 150);
    hs.forEach(h => (heads[h.dataset.cat || h.textContent.trim()] || []).forEach(([k, s, r]) => h.append(make(k, s, r, 'inline'))));
  })(0);

  // 4) 함께 나누기: 약속 상자 제목 뒤, 타이머 숫자 옆
  const promise = $('#guide .prompt > strong');
  if (promise) promise.append(make('smile', 30, -8, 'inline'));
  // 5) 푸터: 점선 위에 별 세 개를 모아 앉히고, 끝줄 옆에 하나
  const foot = $('footer');
  if (foot) [['star-yellow', 36, -10, 'f1'], ['star-pink', 24, 16, 'f2'], ['star-sky', 30, 6, 'f3'], ['star-mint', 22, -12, 'f4']]
    .forEach(([k, s, r, c]) => foot.append(make(k, s, r, 'in-foot ' + c)));
  const clock = $('#clock');
  if (clock) clock.parentElement.append(make('star-yellow', 46, 14, 'by-clock'));
})();
