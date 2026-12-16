// 안내 문단은 문장·쉼표가 끝나는 자리에서만 줄이 바뀌게: 구절을 덩어리(span.ph)로 묶는다.
// 한 줄에 다 안 들어가면 덩어리째 다음 줄로 넘어가고, 덩어리가 한 줄보다 길 때만 그 안에서 줄바꿈.
(function () {
  const sel = '#guide p, .pl-body, .card .small, footer p, .receipt-intro p, dialog p, .restart-note, .planner p';
  const split = /(?<=[.!?,…])\s+/;
  function wrap(el) {
    if (el.dataset.ph) return;
    el.dataset.ph = '1';
    [...el.childNodes].forEach(n => {
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      const parts = n.textContent.split(split);
      if (parts.length < 2) return;
      const frag = document.createDocumentFragment();
      parts.forEach((p, i) => {
        if (!p) return;
        const s = document.createElement('span');
        s.className = 'ph';
        s.textContent = p;
        frag.append(s);
        if (i < parts.length - 1) frag.append(' ');
      });
      n.replaceWith(frag);
    });
  }
  function run() { document.querySelectorAll(sel).forEach(wrap); }
  run();
  // 나중에 생기는 카드·팝업 문구도 처리
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
})();
