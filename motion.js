// 표지 카드를 누르면: (1) 꾹 눌렸다 통 튀어 오름  (2) 누른 자리 위로 짧은 응원 한마디
// scale 만 써서 기울기·팔랑 모션과 안 겹침. 스크롤하다 닿은 건 무시하려고 click 사용.
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = document.querySelectorAll('.cluster>.idcard,.cluster>.sticky,.cluster>.planner,.cluster>.tearoff');
  const lines = [
    '회고 끝나면 맛있는 거',
    '올해도 수고 많았어요',
    '잘 버틴 것도 잘한 거예요',
    '한 해 동안 고마웠어요',
    '같이 해서 좋았어요',
    '쉬어 가도 괜찮아요',
    '내년엔 조금 더 가볍게',
    '한 뼘 자란 거 맞아요',
    '오늘은 천천히 돌아봐요',
    '슬랙 알림은 잠시 꺼둬요',
    '우리 팀 최고 ♡',
    '수고했어요 ♡',
    '고마워요 ♡',
    '내년에도 같이 해요 ♡',
    '다들 반짝였어요 ♡',
    '덕분에 든든했어요 ♡'
  ];
  let bag = [], last = '', bubble = null, bubbleAnim = null;

  function nextLine() {
    if (!bag.length) bag = lines.filter(l => l !== last).sort(() => Math.random() - .5);
    last = bag.pop();
    return last;
  }

  function say(x, y) {
    if (bubble) { bubbleAnim && bubbleAnim.cancel(); bubble.remove(); }
    const b = document.createElement('div');
    b.className = 'cheer-bubble';
    b.setAttribute('role', 'status');
    b.textContent = nextLine();
    document.body.append(b);
    const w = b.offsetWidth, pad = 12;
    const left = Math.min(Math.max(x, pad + w / 2), innerWidth - pad - w / 2);
    b.style.left = left + 'px';
    b.style.top = (y - 14) + 'px';
    const tilt = (Math.random() * 6 - 3).toFixed(1) + 'deg';
    const frames = calm
      ? [{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .8 }, { opacity: 0 }]
      : [
          { opacity: 0, transform: `translate(-50%,-80%) scale(.7) rotate(${tilt})` },
          { opacity: 1, transform: `translate(-50%,-112%) scale(1.06) rotate(${tilt})`, offset: .14 },
          { opacity: 1, transform: `translate(-50%,-108%) scale(1) rotate(${tilt})`, offset: .24 },
          { opacity: 1, transform: `translate(-50%,-118%) scale(1) rotate(${tilt})`, offset: .8 },
          { opacity: 0, transform: `translate(-50%,-150%) scale(.96) rotate(${tilt})` }
        ];
    if (calm) b.style.transform = 'translate(-50%,-110%)';
    bubble = b;
    bubbleAnim = b.animate(frames, { duration: 1900, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    bubbleAnim.onfinish = () => { b.remove(); if (bubble === b) bubble = null; };
  }

  cards.forEach(card => {
    let pop = null;
    card.addEventListener('click', e => {
      say(e.clientX, e.clientY);
      if (calm) return;
      if (pop) pop.cancel();
      pop = card.animate(
        [
          { scale: '1 1' },
          { scale: '1.07 .92', offset: .22 },
          { scale: '.95 1.06', offset: .48 },
          { scale: '1.02 .985', offset: .72 },
          { scale: '1 1' }
        ],
        { duration: 520, easing: 'cubic-bezier(.3,.7,.4,1)' }
      );
      pop.onfinish = () => { pop = null; };
    });
  });
})();
