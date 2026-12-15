/* Independent visual preview only. Existing application handlers remain intact. */
(function(){
  const nav=document.querySelector('nav.toolbar');
  if(nav){
    const target=new MutationObserver(()=>{
      const focused=document.body.classList.contains('view-focused')||document.body.classList.contains('receipt-mode');
      nav.setAttribute('aria-label',focused?'회고 화면 선택':'회고 시작하기');
    });
    target.observe(document.body,{attributes:true,attributeFilter:['class']});
  }
})();
