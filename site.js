window.dataLayer = window.dataLayer || [];
(function(){
  const saved = localStorage.getItem('bc_lang');
  let lang = (saved === 'es' || saved === 'en') ? saved : 'en';
  const DICT = window.PAGE_DICT || { en: {}, es: {} };
  const COMMON = {
    en: {
      "nav.cap":"Capabilities","nav.how":"How It Works","nav.about":"About","nav.cta":"Audit",
      "cta.primary":"Request Audit","cta.secondary":"See How It Works",
      "foot.copy":"© 2026 BlackCaliper · Operational AI for US & Mexico Logistics.",
      "foot.cap":"Capabilities","foot.how":"How It Works","foot.about":"About","foot.audit":"Audit"
    },
    es: {
      "nav.cap":"Capacidades","nav.how":"Cómo trabajamos","nav.about":"Nosotros","nav.cta":"Diagnóstico",
      "cta.primary":"Solicitar diagnóstico","cta.secondary":"Ver cómo trabajamos",
      "foot.copy":"© 2026 BlackCaliper · IA operativa para logística en EE. UU. y México.",
      "foot.cap":"Capacidades","foot.how":"Cómo trabajamos","foot.about":"Nosotros","foot.audit":"Diagnóstico"
    }
  };
  function t(k){
    return (DICT[lang] && DICT[lang][k]) || (COMMON[lang] && COMMON[lang][k]) || k;
  }
  function applyLang(next){
    lang = next;
    localStorage.setItem('bc_lang', lang);
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      const v = t(k);
      if (v && v !== k) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const k = el.getAttribute('data-i18n-ph');
      const v = t(k);
      if (v && v !== k) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('.lang button').forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false');
    });
  }
  document.querySelectorAll('.lang button').forEach(b => {
    b.addEventListener('click', () => applyLang(b.dataset.lang));
  });
  applyLang(lang);

  // Filter buttons (Capabilities)
  document.querySelectorAll('.fbtn').forEach(btn => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      document.querySelectorAll('.fbtn').forEach(b => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
      document.querySelectorAll('.cap-deep').forEach(card => {
        const show = f === 'all' || card.dataset.cat === f;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  // FAQ Accordion (Audit)
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      const ans = btn.nextElementSibling;
      if (ans) ans.classList.toggle('open', !expanded);
    });
  });

  // Audit form
  const form = document.getElementById('audit-form');
  if (form) {
    const params = new URLSearchParams(location.search);
    ['utm_source','utm_medium','utm_campaign','gclid','fbclid'].forEach(k => {
      const el = form.querySelector('input[name="' + k + '"]');
      if (el && params.get(k)) el.value = params.get(k);
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      ['name','email','company','bottleneck'].forEach(id => {
        const inp = form.querySelector('[name="' + id + '"]');
        const err = document.getElementById('err-' + id);
        if (!inp) return;
        const val = inp.value.trim();
        let msg = '';
        if (!val) msg = lang === 'es' ? 'Campo requerido.' : 'Required field.';
        else if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) msg = lang === 'es' ? 'Ingresa un correo corporativo válido.' : 'Enter a valid work email.';
        if (err) err.textContent = msg;
        if (msg) ok = false;
      });
      if (!ok) return;
      window.dataLayer.push({ event: 'audit_form_submit', language: lang, page: 'audit' });
      form.style.display = 'none';
      const box = document.getElementById('form-ok');
      if (box) box.classList.add('show');
    });
  }
})();


/* Cross-page Ads Attribution (sessionStorage) & Clean dataLayer Events (No PII) */
(function initAttributionAndTracking(){
  var KEYS = ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','li_fat_id','fbclid'];
  var params = new URLSearchParams(window.location.search);
  try {
    if (!sessionStorage.getItem('bc_first_landing_page')) {
      sessionStorage.setItem('bc_first_landing_page', window.location.pathname || '/');
    }
    KEYS.forEach(function(k){
      var v = params.get(k);
      if (v) sessionStorage.setItem('bc_' + k, v);
    });
  } catch(e){}

  // Hydrate hidden form fields if present
  var map = {
    'bc-utm-source': 'utm_source',
    'bc-utm-medium': 'utm_medium',
    'bc-utm-campaign': 'utm_campaign',
    'bc-utm-term': 'utm_term',
    'bc-utm-content': 'utm_content',
    'bc-gclid': 'gclid',
    'bc-fbclid': 'fbclid',
    'bc-li-fat-id': 'li_fat_id',
    'bc-first-landing': 'first_landing_page'
  };
  Object.keys(map).forEach(function(id){
    var el = document.getElementById(id);
    if (!el) return;
    try {
      var val = sessionStorage.getItem('bc_' + map[id]) || params.get(map[id]) || '';
      if (val) el.value = val;
    } catch(e){}
  });

  window.dataLayer = window.dataLayer || [];
  var pagePath = window.location.pathname || '/';

  // cta_audit_click on any link pointing to audit.html
  document.querySelectorAll('a[href*="audit.html"]').forEach(function(a){
    a.addEventListener('click', function(){
      window.dataLayer.push({
        event: 'cta_audit_click',
        source_page: pagePath,
        cta_location: a.closest('header') ? 'header' : (a.closest('footer') ? 'footer' : 'body')
      });
    });
  });

  // form_start (once per page view, no PII)
  var form = document.getElementById('bc-audit-form');
  if (form) {
    var started = false;
    form.addEventListener('focusin', function(){
      if (started) return;
      started = true;
      window.dataLayer.push({ event: 'form_start', source_page: pagePath });
    });
    form.addEventListener('submit', function(){
      window.dataLayer.push({
        event: 'generate_lead',
        source_page: pagePath,
        first_landing_page: (function(){ try { return sessionStorage.getItem('bc_first_landing_page') || pagePath; } catch(e){ return pagePath; } })()
      });
    });
  }

  // faq_expand on FAQ accordion buttons
  document.querySelectorAll('.faq-q').forEach(function(btn, idx){
    btn.addEventListener('click', function(){
      var item = btn.closest('.faq-item');
      if (item && item.classList.contains('open')) {
        window.dataLayer.push({ event: 'faq_expand', faq_index: idx + 1, source_page: pagePath });
      }
    });
  });
})();
