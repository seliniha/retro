/* PD2 — Year-End File: 서류 라벨, 질문 번호, 사원증 사진, 반짝이 */
(function(){
  // 1) 세 화면 머리줄: SHEET 번호 + 이름
  const sheets = { write:['Sheet 01','기억 담기','Form PD2-2026'], selected:['Sheet 02','영수증 발급','Print'], guide:['Sheet 03','함께 나누기','12.17 · 15:00—17:00'] };
  Object.entries(sheets).forEach(([id,[no,name,right]]) => {
    const bar = document.querySelector('#' + id + ' > .window-title');
    if (!bar) return;
    bar.innerHTML = '<span class="wt-l"><span class="meta">' + no + '</span><span class="wt-name">' + name + '</span></span><span class="meta wt-r">' + right + '</span>';
  });
  const guardBar = document.querySelector('dialog.receipt-guard > .window-title');
  if (guardBar) guardBar.textContent = 'Notice — Receipt';

  // 2) 질문 번호 Q.01 (실제 질문 순서)
  const pad = n => String(n).padStart(2, '0');
  const number = () => {
    document.querySelectorAll('#questions > .card').forEach(card => {
      if (card.classList.contains('add-card')) return;
      const h = card.querySelector('h3[id]');
      const m = h && h.id.match(/^q(\d+)$/);
      card.dataset.q = m ? 'Q.' + pad(+m[1] + 1) : 'MY';
    });
  };
  const qBox = document.getElementById('questions');
  if (qBox) { number(); new MutationObserver(number).observe(qBox, { childList: true }); }

  // 3) 사원증 사진 칸 = 다섯 친구 낙서
  const photo = document.querySelector('.id-photo');
  let tries = 0;
  const takePhoto = () => {
    const src = document.querySelector('#guide .crew img');
    if (src && src.src) { const img = new Image(); img.src = src.src; img.alt = ''; photo.replaceChildren(img); return; }
    if (++tries < 40) setTimeout(takePhoto, 150);
  };
  if (photo) takePhoto();

  // 3-1) 표지로 돌아가는 링크 문구
  const home = document.querySelector('.archive-home');
  if (home) home.textContent = '← 표지로';

  // 4) 물 위 반짝이 (고정 자리, 과하지 않게)
  const spots = [[6,14,16,0],[93,10,12,1.2],[88,38,18,2.1],[4,46,11,.6],[52,4,10,3],[96,66,14,1.7],[8,78,15,2.6],[60,92,12,.9],[34,62,9,3.4]];
  const layer = document.createElement('div');
  layer.className = 'sparkles'; layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = spots.map(([x,y,s,d]) => '<svg viewBox="-10 -10 20 20" style="left:' + x + '%;top:' + y + '%;--s:' + s + 'px;--d:' + d + 's"><path d="M0-10C.9-3 3-.9 10 0 3 .9.9 3 0 10-.9 3-3 .9-10 0-3-.9-.9-3 0-10Z"/></svg>').join('');
  document.body.prepend(layer);
})();
