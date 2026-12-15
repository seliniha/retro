/* 기억 담기 맨 아래: 작은 「처음부터 다시 쓰기」 링크.
   지우는 일은 기존 #clear 버튼(확인창 포함)에 맡긴다 — 확인을 눌러야만 지워진다. */
(function () {
  const write = document.getElementById('write');
  const clear = document.getElementById('clear');
  if (!write || !clear) return;
  const wrap = document.createElement('div');
  wrap.className = 'restart-row';
  wrap.innerHTML = '<button type="button" class="restart-link">처음부터 다시 쓰기</button>' +
    '<span class="restart-note">이 브라우저에 적은 이름과 답이 모두 지워져요</span>';
  wrap.querySelector('button').addEventListener('click', () => clear.click());
  write.append(wrap);
})();
