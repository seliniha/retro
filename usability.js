(() => {
 const selected=document.getElementById('selected'),stage=document.getElementById('receipt-stage');
 const state=document.createElement('section');state.className='receipt-state';state.setAttribute('role','status');state.hidden=true;
 const title=document.createElement('h2'),desc=document.createElement('p'),back=document.createElement('button');back.type='button';back.className='primary';back.textContent='기억 담기로 돌아가기';back.onclick=()=>document.querySelector('[data-view="write"]').click();state.append(title,desc,back);selected.prepend(state);
 const ready=document.createElement('p');ready.className='receipt-ready';ready.hidden=true;selected.prepend(ready);
 function updateReceiptState(){const has=stage.querySelector('canvas');const empty=stage.querySelector('.receipt-empty');const answered=Object.values(data.answers).some(x=>typeof x==='string'&&x.trim());state.hidden=!!has||!empty;ready.hidden=!has;if(has)ready.textContent='완성된 영수증이에요. 이미지로 저장해 주세요.';if(empty){title.textContent=answered?'아직 고른 기억이 없어요':'아직 담긴 기억이 없어요';desc.textContent=answered?'작성한 답변에서 ‘영수증에 담기’를 체크해 주세요.':'기억 담기에서 마음에 드는 질문에 답해 보세요. 한 줄만 적어도 괜찮아요.';empty.hidden=true;empty.style.display='none'} }
 new MutationObserver(updateReceiptState).observe(stage,{childList:true});
 // Use immediate section alignment after the original view/mode handlers finish.
 document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.view;document.body.classList.add('view-focused');requestAnimationFrame(()=>{const view=document.getElementById(id);view.scrollIntoView({block:'start',behavior:'instant'});if(id==='guide'){const h=view.querySelector('h2');h.tabIndex=-1;h.focus({preventScroll:true})}updateReceiptState()})}));
 const intro=document.querySelector('main>.hero');if(intro){const home=document.createElement('button');home.type='button';home.textContent='첫 화면';home.className='archive-home';home.style.cssText='font-size:12px;min-height:34px;padding:5px 10px;margin:0 0 12px';home.onclick=()=>{document.body.classList.remove('view-focused');document.querySelector('[data-view="write"]').click();document.body.classList.remove('view-focused');requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}))};document.querySelector('#write>.window-title').after(home)}
 updateReceiptState();
})();
