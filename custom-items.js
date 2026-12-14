/* 나만의 항목: 질문 목록 끝에서 각자 '올해의 ___'를 직접 만들고, 지울 수 있다.
   - 항목 이름은 data.custom 에 저장되고, 페이지를 열 때 qs 끝에 붙어 일반 질문처럼 그려진다.
   - 그래서 답 저장·영수증에 담기·영수증 발급이 기존 질문과 똑같이 동작한다. */
(function () {
  if (typeof data === 'undefined' || typeof qs === 'undefined') return;
  const list = document.getElementById('questions');
  if (!list) return;
  const base = qs.length - data.custom.length; // 기본 질문 수
  const FLAG = 'team-retro-new-item';

  // 1) 내가 만든 항목 카드에 '삭제' 버튼
  nodes.forEach((n, i) => {
    if (i < base) return;
    const del = document.createElement('button');
    del.type = 'button'; del.className = 'custom-del'; del.textContent = '삭제';
    del.setAttribute('aria-label', `${qs[i][1]} 항목 삭제`);
    del.onclick = () => {
      if (!confirm(`‘${qs[i][1]}’ 항목과 적은 답을 지울까요?`)) return;
      // 뒤 항목들의 답·체크를 한 칸씩 당긴다
      const answers = {};
      Object.keys(data.answers).forEach(k => {
        const j = Number(k);
        if (j < i) answers[j] = data.answers[k];
        else if (j > i) answers[j - 1] = data.answers[k];
      });
      data.answers = answers;
      data.shared = data.shared.filter(j => j !== i).map(j => (j > i ? j - 1 : j));
      data.custom.splice(i - base, 1);
      save();
      location.reload();
    };
    n.card.append(del);
  });

  // 2) 목록 맨 끝: 새 항목 만들기
  const card = document.createElement('article');
  card.className = 'card short add-card';
  card.innerHTML = `
    <div class="category">나만의 항목</div>
    <h3>＋ 내가 담고 싶은 항목 추가</h3>
    <div class="small">위에 없는 ‘올해의 ___’가 있다면 직접 만들어요. 몇 개든 괜찮아요.</div>
    <form class="add-form">
      <input type="text" maxlength="30" placeholder="예: 올해의 실수" aria-label="새 항목 이름">
      <button type="submit">추가</button>
    </form>
    <p class="add-msg small" role="status"></p>`;
  list.append(card);
  const form = card.querySelector('form'), input = form.querySelector('input'), msg = card.querySelector('.add-msg');
  form.onsubmit = (e) => {
    e.preventDefault();
    let title = input.value.trim().replace(/\s+/g, ' ');
    if (!title) { msg.textContent = '항목 이름을 적어 주세요.'; input.focus(); return; }
    if (qs.some(q => q[1] === title)) { msg.textContent = '이미 있는 항목이에요. 다른 이름으로 적어 주세요.'; return; }
    data.custom.push({ title });
    data.shared.push(qs.length); // 새 항목은 영수증에 담기를 미리 체크
    save();
    try { sessionStorage.setItem(FLAG, '1'); } catch (err) {}
    location.reload();
  };

  // 3) 방금 만든 항목으로 이동해서 바로 쓸 수 있게
  let justAdded = false;
  try { justAdded = sessionStorage.getItem(FLAG) === '1'; sessionStorage.removeItem(FLAG); } catch (err) {}
  if (justAdded && nodes.length) {
    const last = nodes[nodes.length - 1];
    requestAnimationFrame(() => {
      last.card.scrollIntoView({ block: 'center', behavior: 'instant' });
      last.a.focus({ preventScroll: true });
    });
  }
})();
