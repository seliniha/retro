/* claude.ai 아티팩트에서 열렸을 때만 영수증 PNG 저장 방식을 바꾼다.
   - 우리 조직 계정으로 연 사람: 플랫폼 저장(downloads)으로 PNG 저장
   - 공개 링크로 연 사람(저장 기능 없음): 큰 이미지를 띄워 길게 눌러(PC는 우클릭) 저장
   Naver Pages 등 일반 주소에서는 원래 동작 그대로. */
(function () {
  const inArtifact = window.claude && typeof window.claude.use === 'function';
  if (!inArtifact || typeof downloadCanvas !== 'function') return;
  let dl;
  const getDl = () => (dl === undefined ? (dl = window.claude.use('downloads').catch(() => null)) : dl);
  getDl();

  const box = document.createElement('dialog');
  box.className = 'receipt-guard save-sheet window';
  box.innerHTML = '<div class="window-title">✦ save.exe</div><div class="rg-body"><strong>이미지를 길게 눌러 저장해 주세요</strong><p>PC에서는 이미지를 우클릭해서 ‘이미지를 다른 이름으로 저장’을 눌러 주세요.</p><img alt="회고 영수증 이미지"><button type="button" class="primary">닫기</button></div>';
  document.body.append(box);
  const img = box.querySelector('img');
  let url = '';
  box.querySelector('button').onclick = () => box.close();
  box.addEventListener('close', () => { if (url) URL.revokeObjectURL(url); url = ''; img.removeAttribute('src'); });
  const msg = t => { const m = document.getElementById('message'); if (m) m.textContent = t; };

  downloadCanvas = function (canvas, filename) {
    return new Promise((resolve, reject) => canvas.toBlob(async blob => {
      if (!blob) return reject(Error('이미지 생성 실패'));
      const d = await getDl();
      if (d) {
        try { await d.save({ filename, data: blob }); msg('이미지를 저장했어요.'); return resolve(); }
        catch (e) { if (e && e.code === 'declined') { msg(''); return resolve(); } }
      }
      url = URL.createObjectURL(blob); img.src = url; box.showModal(); msg(''); resolve();
    }, 'image/png'));
  };
})();
