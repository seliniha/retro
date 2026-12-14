/* 영수증에 담을 답이 없을 때 「영수증 발급」을 누르면 화면을 옮기지 않고 팝업으로만 알려준다.
   영수증 화면의 빈 상태 판단(renderReceipt)과 같은 기준을 쓴다. */
(function () {
  const btn = document.querySelector('[data-view="selected"]');
  if (!btn) return;
  const dlg = document.createElement('dialog');
  dlg.className = 'receipt-guard window';
  dlg.innerHTML = '<div class="window-title">✦ receipt.exe</div><div class="rg-body"><strong></strong><p></p><button type="button" class="primary">확인</button></div>';
  document.body.append(dlg);
  const [head, msg] = [dlg.querySelector('strong'), dlg.querySelector('p')];
  dlg.querySelector('button').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  const hasAnswer = i => typeof data.answers[i] === 'string' && data.answers[i].trim();
  // 체크한 답이 없으면 쓴 답 전체로 발급된다(receipt-pixel.js). 그래서 답이 하나도 없을 때만 막는다.
  const isEmpty = () => !qs.some((_, i) => hasAnswer(i));
  document.addEventListener('click', e => {
    if (!e.target.closest || e.target.closest('[data-view="selected"]') !== btn) return;
    if (!isEmpty()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    head.textContent = '아직 담긴 기억이 없어요';
    msg.textContent = '마음에 드는 질문에 한 줄만 적어도 영수증을 만들 수 있어요.';
    dlg.showModal();
  }, true);
})();
