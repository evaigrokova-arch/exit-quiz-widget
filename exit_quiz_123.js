/* Exit‑Intent Yoga Quiz Widget v1.0.2 — T‑Business external build (underscore name) */
;(function(){
  var W = window;
  function onReady(fn){ if(document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn, {once:true}); }
  onReady(function(){
    // ===== Config (can be overridden via window.EXIT_QUIZ_CONFIG before <script src="...") =====
    var DEF = {
      brand: 'Йога‑зал',
      sessionKey: 'exit_quiz_shown',
      idleMs: 45000,            // inactivity timeout before showing
      oncePerSession: true,     // show once per session
      theme: { bg:'#0b1020', card:'#141a2f', muted:'#9aa3b2', accent:'#6ea8fe', accent2:'#8bffce' },
      onSubmit: function(payload){ console.log('[ExitQuiz] submit', payload); }
    };
    var CFG = Object.assign({}, DEF, W.EXIT_QUIZ_CONFIG || {});

    // ===== Host & Shadow DOM =====
    var host = document.createElement('div');
    host.id = 'exit-quiz-host';
    (document.body || document.documentElement).appendChild(host);
    var shadow = host.attachShadow({ mode: 'open' });

    var CSS = ":host{all:initial} .overlay{position:fixed;inset:0;background:rgba(2,6,23,.75);display:none;place-items:center;z-index:2147483647;backdrop-filter:blur(2px)}"+
      ".overlay.show{display:grid}"+
      ".modal{width:min(720px,calc(100% - 28px));background:linear-gradient(180deg, "+CFG.theme.card+", #0f1426);border:1px solid rgba(255,255,255,.1);border-radius:24px;box-shadow:0 10px 30px rgba(0,0,0,.35);overflow:hidden;color:#e7ecf3;font-family:system-ui,-apple-system,'Segoe UI',Roboto,Inter,Arial,'Noto Sans','Helvetica Neue',sans-serif}"+
      ".head{display:flex;align-items:center;gap:12px;padding:18px 20px;border-bottom:1px solid rgba(255,255,255,.07)}"+
      ".badge{font-size:12px;color:#0b1020;background:linear-gradient(90deg, "+CFG.theme.accent+", "+CFG.theme.accent2+");padding:6px 10px;border-radius:999px;font-weight:700;letter-spacing:.3px}"+
      ".title{margin-left:auto;margin-right:auto;font-weight:700;letter-spacing:.3px;text-transform:uppercase;font-size:13px;color:"+CFG.theme.muted+"}"+
      ".close{margin-left:auto;background:transparent;color:#aab3c0;border:1px solid rgba(255,255,255,.14);width:36px;height:36px;border-radius:10px;cursor:pointer}"+
      ".close:hover{color:white;border-color:rgba(255,255,255,.24)}"+
      ".body{padding:18px 20px 6px}"+
      ".q{display:none;animation:fade .25s ease}"+
      ".q.active{display:block}"+
      "@keyframes fade{from{transform:translateY(6px);opacity:.6}to{transform:translateY(0);opacity:1}}"+
      "h3{margin:0 0 12px;font-size:20px}"+
      ".options{display:grid;gap:10px;margin:10px 0 4px}"+
      ".opt{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);padding:12px 14px;border-radius:12px;cursor:pointer}"+
      "input[type=radio]{accent-color:"+CFG.theme.accent+"}"+
      ".opt:hover{border-color:rgba(255,255,255,.22)}"+
      ".foot{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 20px 18px}"+
      ".btn{appearance:none;border:0;border-radius:12px;padding:12px 16px;font-weight:700;cursor:pointer}"+
      ".btn.primary{background:linear-gradient(90deg, "+CFG.theme.accent+", "+CFG.theme.accent2+");color:#0b1020}"+
      ".btn.ghost{background:transparent;color:#d5dbe6;border:1px solid rgba(255,255,255,.15)}"+
      ".btn:disabled{opacity:.5;cursor:not-allowed}"+
      ".progress{height:6px;background:rgba(255,255,255,.08);border-radius:999px;overflow:hidden;margin:8px 0 0}"+
      ".bar{height:100%;width:0;background:linear-gradient(90deg, "+CFG.theme.accent+", "+CFG.theme.accent2+");transition:width .25s ease}"+
      ".result{text-align:center;padding:18px 10px 6px}"+
      ".pill{display:inline-block;padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.08);color:"+CFG.theme.muted+";font-size:13px}"+
      ".hidden{display:none !important}"+
      ".email{width:100%;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.04);color:#e7ecf3}";

    var HTML = ''+
      '<div class="overlay" part="overlay" aria-hidden="true" role="dialog" aria-modal="true">'+
      '  <div class="modal" role="document" aria-labelledby="quizTitle">'+
      '    <div class="head">'+
      '      <span class="badge">ПОДОЖДИТЕ ✋</span>'+
      '      <div class="title" id="quizTitle">'+(CFG.brand||'')+': короткий квиз — 20 сек</div>'+
      '      <button class="close" aria-label="Закрыть">✕</button>'+
      '    </div>'+
      '    <div class="body">'+
      '      <div class="progress" aria-hidden="true"><div class="bar"></div></div>'+
      '      <section class="q active" data-q="0">'+
      '        <h3>1) Какое направление вам наиболее интересно?</h3>'+
      '        <div class="options">'+
      '          <label class="opt"><input type="radio" name="q0" value="pilates"> Пилатес</label>'+
      '          <label class="opt"><input type="radio" name="q0" value="stretching"> Стретчинг</label>'+
      '          <label class="opt"><input type="radio" name="q0" value="aerial"> Аэройога</label>'+
      '          <label class="opt"><input type="radio" name="q0" value="yoga"> Йога</label>'+
      '          <label class="opt"><input type="radio" name="q0" value="spine"> Здоровая спина</label>'+
      '        </div>'+
      '      </section>'+
      '      <section class="q" data-q="1">'+
      '        <h3>2) Что мешает вам записаться прямо сейчас?</h3>'+
      '        <div class="options">'+
      '          <label class="opt"><input type="radio" name="q1" value="time"> Неудобное расписание</label>'+
      '          <label class="opt"><input type="radio" name="q1" value="price"> Стоимость занятий</label>'+
      '          <label class="opt"><input type="radio" name="q1" value="info"> Недостаточно информации</label>'+
      '          <label class="opt"><input type="radio" name="q1" value="other"> Другое</label>'+
      '        </div>'+
      '      </section>'+
      '      <section class="q" data-q="2">'+
      '        <h3>3) Хотите получить пробное занятие или скидку?</h3>'+
      '        <div class="options">'+
      '          <label class="opt"><input type="radio" name="q2" value="yes"> Да, хочу оставить e‑mail</label>'+
      '          <label class="opt"><input type="radio" name="q2" value="no"> Нет, спасибо</label>'+
      '        </div>'+
      '        <div class="emailWrap hidden" style="margin-top:10px;">'+
      '          <input class="email" type="email" placeholder="you@example.com" />'+
      '        </div>'+
      '      </section>'+
      '      <section class="q" data-q="3">'+
      '        <div class="result">'+
      '          <span class="pill">Спасибо! Ваши ответы сохранены ✅</span>'+
      '          <h2>До встречи в зале йоги!</h2>'+
      '          <p class="muted">Если вы оставили e‑mail, пришлём детали по пробному занятию и бонус.</p>'+
      '        </div>'+
      '      </section>'+
      '    </div>'+
      '    <div class="foot">'+
      '      <button class="btn ghost skip">Пропустить</button>'+
      '      <div style="display:flex;gap:8px;">'+
      '        <button class="btn ghost prev" disabled>Назад</button>'+
      '        <button class="btn primary next" disabled>Далее</button>'+
      '      </div>'+
      '    </div>'+
      '  </div>'+
      '</div>';

    var style = document.createElement('style');
    style.textContent = CSS; shadow.appendChild(style);
    var wrap = document.createElement('div'); wrap.innerHTML = HTML; shadow.appendChild(wrap);

    // ===== Refs =====
    var overlay = shadow.querySelector('.overlay');
    var btnClose = shadow.querySelector('.close');
    var btnNext = shadow.querySelector('.next');
    var btnPrev = shadow.querySelector('.prev');
    var btnSkip = shadow.querySelector('.skip');
    var bar = shadow.querySelector('.bar');
    var emailWrap = shadow.querySelector('.emailWrap');
    var emailInput = shadow.querySelector('.email');
    var sections = Array.prototype.slice.call(shadow.querySelectorAll('.q'));

    var TOTAL_STEPS = 3; var step = 0; var armed = true;
    var answers = { q0:null, q1:null, q2:null, email:null };

    // === Block closing/reload while quiz is open ===
    var blockUnload = false;
    window.addEventListener('beforeunload', function(e){
      if (!blockUnload) return;
      e.preventDefault();
      e.returnValue = '';
    });

    // ===== Show/Hide =====
    var canShow = function(){ return !CFG.oncePerSession || !sessionStorage.getItem(CFG.sessionKey); };
    var markShown = function(){ if(CFG.oncePerSession) sessionStorage.setItem(CFG.sessionKey,'1'); };
    function open(){ if(!canShow()) return; markShown(); overlay.classList.add('show'); overlay.setAttribute('aria-hidden','false'); trapFocus(); blockUnload = true; }
    function close(){ overlay.classList.remove('show'); overlay.setAttribute('aria-hidden','true'); releaseFocus(); blockUnload = false; }

    // ===== Exit‑intent detection =====
    document.addEventListener('mouseout', function(e){ if(!armed) return; if(e.clientY<=0){ open(); armed=false; }});
    document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='hidden' && armed){ open(); armed=false; }});
    var idleTimer = setTimeout(function(){ if(armed){ open(); armed=false; } }, CFG.idleMs);
    ['mousemove','keydown','scroll','touchstart'].forEach(function(evt){ document.addEventListener(evt, function(){ clearTimeout(idleTimer); idleTimer = setTimeout(function(){ if(armed){ open(); armed=false; } }, CFG.idleMs); }, {passive:true}); });
    window.addEventListener('popstate', function(){ if(armed){ open(); armed=false; history.pushState(null,'',location.href); }});
    try{ history.pushState(null,'',location.href); }catch(e){}

    // ===== Quiz engine =====
    function setStep(i){
      step = i; sections.forEach(function(s){ s.classList.remove('active'); }); var sec = sections[i]; if(sec) sec.classList.add('active');
      btnPrev.disabled = (step===0);
      if(step < TOTAL_STEPS){ btnNext.textContent = (step===TOTAL_STEPS-1 ? 'Завершить' : 'Далее'); btnNext.disabled = !isValid(step); }
      else { btnNext.classList.add('hidden'); btnPrev.classList.add('hidden'); btnSkip.textContent='Закрыть'; }
      bar.style.width = Math.min((step)/TOTAL_STEPS*100,100)+'%';
    }
    function isValid(s){ if(s===0) return !!answers.q0; if(s===1) return !!answers.q1; if(s===2){ if(answers.q2==='yes'){ return emailInput.value.trim().length>3 && emailInput.checkValidity(); } return (answers.q2==='no'||answers.q2==='yes'); } return true; }

    shadow.querySelectorAll('input[name="q0"]').forEach(function(el){ el.addEventListener('change', function(e){ answers.q0 = e.target.value; btnNext.disabled = !isValid(step); }); });
    shadow.querySelectorAll('input[name="q1"]').forEach(function(el){ el.addEventListener('change', function(e){ answers.q1 = e.target.value; btnNext.disabled = !isValid(step); }); });
    shadow.querySelectorAll('input[name="q2"]').forEach(function(el){ el.addEventListener('change', function(e){ answers.q2 = e.target.value; if(answers.q2==='yes'){ emailWrap.classList.remove('hidden'); emailInput.focus(); } else { emailWrap.classList.add('hidden'); } btnNext.disabled = !isValid(step); }); });
    emailInput.addEventListener('input', function(){ btnNext.disabled = !isValid(step); });

    btnNext.addEventListener('click', function(){ if(!isValid(step)) return; if(step < TOTAL_STEPS-1){ setStep(step+1); } else { if(answers.q2==='yes') answers.email = emailInput.value.trim(); CFG.onSubmit(answers); blockUnload = false; setStep(step+1); }});
    btnPrev.addEventListener('click', function(){ setStep(Math.max(0, step-1)); });
    btnSkip.addEventListener('click', close); btnClose.addEventListener('click', close);
    overlay.addEventListener('click', function(e){ if(e.target===overlay) close(); });
    document.addEventListener('keydown', function(e){ if(e.key==='Escape') close(); });

    setStep(0);

    // ===== Debug triggers =====
    try{ if(/[?&](exitquiz|debugExitQuiz)=(1|open|true)/i.test(location.search)) setTimeout(open,300); }catch(e){}

    // ===== A11y: focus trap =====
    var prevActiveEl = null; var trapHandler = null;
    function trapFocus(){
      prevActiveEl = document.activeElement; var focusables = overlay.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])');
      var first = focusables[0]; var last = focusables[focusables.length-1];
      trapHandler = function(e){ if(e.key!=='Tab') return; if(e.shiftKey && shadow.activeElement===first){ last.focus(); e.preventDefault(); } else if(!e.shiftKey && shadow.activeElement===last){ first.focus(); e.preventDefault(); } };
      shadow.addEventListener('keydown', trapHandler); if(first) first.focus();
    }
    function releaseFocus(){ if(trapHandler) shadow.removeEventListener('keydown', trapHandler); if(prevActiveEl && prevActiveEl.focus) prevActiveEl.focus(); }

    // ===== Public API =====
    W.ExitQuizWidget = {
      open: open,
      close: close,
      reset: function(){ step=0; setStep(0); Object.keys(answers).forEach(function(k){answers[k]=null;}); shadow.querySelectorAll('input[type=radio]').forEach(function(r){ r.checked=false; }); emailInput.value=''; emailWrap.classList.add('hidden'); blockUnload = false; },
      version: '1.0.2'
    };
  });
})();
