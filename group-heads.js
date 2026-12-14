/* 구역 제목: 분류 이름을 구역 맨 위에 한 번만 보여 준다. 카드 띠는 색만 남는다.
   필터로 카드를 숨기면, 보이는 카드가 없는 구역의 제목도 함께 숨긴다. */
(function () {
  const list = document.getElementById('questions');
  if (!list) return;
  const heads = [];
  let last = null;
  [...list.querySelectorAll('.card[data-cat]')].forEach(card => {
    const cat = card.dataset.cat;
    if (cat === last) return;
    last = cat;
    const h = document.createElement('h3');
    h.className = 'group-head';
    h.dataset.cat = cat;
    h.textContent = cat;
    card.before(h);
    heads.push(h);
  });
  const add = list.querySelector('.add-card');
  if (add && !heads.some(h => h.dataset.cat === '나만의 항목')) {
    const h = document.createElement('h3');
    h.className = 'group-head'; h.dataset.cat = '나만의 항목'; h.textContent = '나만의 항목';
    add.before(h); heads.push(h);
  }
  const sync = () => heads.forEach(h => {
    const cards = [...list.querySelectorAll('.card')].filter(c =>
      c.dataset.cat === h.dataset.cat || (h.dataset.cat === '나만의 항목' && c.classList.contains('add-card')));
    h.classList.toggle('hidden', cards.length > 0 && cards.every(c => c.classList.contains('hidden')));
  });
  new MutationObserver(sync).observe(list, { subtree: true, attributes: true, attributeFilter: ['class'] });
  sync();
})();

