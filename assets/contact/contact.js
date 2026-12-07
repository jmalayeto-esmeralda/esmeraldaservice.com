(() => {
  'use strict';
  const existing = Array.from(document.querySelectorAll('a.wa-float, a.whatsapp-float'));
  if (!existing.length || document.querySelector('.esm-contact')) return;
  const corporate = existing.find(a => a.hostname === 'wa.me' && a.pathname === '/584220303713');
  if (!corporate) return;
  const en = document.documentElement.lang.toLowerCase().startsWith('en');
  const t = en
    ? {open:'Contact us',title:'Contact Esmeralda',intro:'Choose a channel for your initial inquiry.',close:'Close contact menu',wa:'Company number',qr:'Scan to add us',scan:'Scan this QR code in the app. On your phone, you can also save the image and scan it from your photos.',id:'WeChat ID',copy:'Copy ID',copied:'ID copied.',manual:'Select the ID to copy it.',note:'Please don’t send confidential documents via messaging apps.'}
    : {open:'Contactar',title:'Contacta con Esmeralda',intro:'Elige un canal para tu primera consulta.',close:'Cerrar menú de contacto',wa:'Número corporativo',qr:'Escanea para agregarnos',scan:'Escanea este QR desde la app. En tu teléfono, también puedes guardar la imagen y escanearla desde tus fotos.',id:'ID de WeChat',copy:'Copiar ID',copied:'ID copiado.',manual:'Selecciona el ID para copiarlo.',note:'No envíes documentos confidenciales por mensajería.'};
  const el = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  };
  const wrap = el('div','esm-contact');
  const trigger = el('button','esm-trigger');
  trigger.type = 'button';
  trigger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v11H9l-5 3v-14Z M8 11h8"/></svg>';
  trigger.append(el('span','',t.open));
  trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-controls','esm-contact-panel');
  const panel = el('section','esm-panel');
  panel.id = 'esm-contact-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby','esm-contact-title');
  const title = el('h2','',t.title);
  title.id = 'esm-contact-title';
  const close = el('button','esm-close','×');
  close.type = 'button';
  close.setAttribute('aria-label',t.close);
  panel.append(close,title,el('p','',t.intro));
  const makeEntry = (tag, name, short, meta) => {
    const item = el(tag,'esm-entry');
    const marker = el('span','esm-mark',short);
    marker.setAttribute('aria-hidden','true');
    const label = el('span','',name);
    label.append(el('small','',meta));
    item.append(marker,label);
    return item;
  };
  const wa = makeEntry('a','WhatsApp','WA',t.wa);
  wa.href = corporate.href;
  wa.target = '_blank';
  wa.rel = 'noopener noreferrer';
  panel.append(wa);
  const details = [];
  const makeQR = (name, short, src, {id, url, linkLabel} = {}) => {
    const row = makeEntry('button',name,short,t.qr);
    row.type = 'button';
    const detail = el('div','esm-detail');
    detail.id = 'esm-contact-' + short.toLowerCase();
    detail.hidden = true;
    row.setAttribute('aria-controls',detail.id);
    row.setAttribute('aria-expanded','false');
    const img = el('img');
    img.alt = name + ' · Esmeralda Legal Services';
    const original = el('a');
    original.href = src;
    original.target = '_blank';
    original.rel = 'noopener noreferrer';
    original.append(img);
    detail.append(original,el('p','',t.scan));
    if (url) {
      const link = el('a','',linkLabel);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      detail.append(link);
    }
    if (id) {
      const status = el('p','esm-status');
      status.setAttribute('role','status');
      const label = el('p','',t.id + ': ');
      label.append(el('code','',id));
      const copy = el('button','esm-copy',t.copy);
      copy.type = 'button';
      copy.addEventListener('click',async () => {
        try { await navigator.clipboard.writeText(id); status.textContent = t.copied; }
        catch { status.textContent = t.manual; }
      });
      detail.append(label,copy,status);
    }
    row.addEventListener('click',() => {
      const opening = detail.hidden;
      details.forEach(([button, area]) => {area.hidden = true; button.setAttribute('aria-expanded','false');});
      if (opening) {
        if (!img.hasAttribute('src')) img.src = src;
        detail.hidden = false;
        row.setAttribute('aria-expanded','true');
        detail.scrollIntoView({block:'nearest'});
      }
    });
    details.push([row,detail]);
    panel.append(row,detail);
  };
  makeQR('WeChat','WC','/assets/contact/wechat-qr.png',{id:'wxid_ymucvc99r0ax12'});
  makeQR('LINE','LI','/assets/contact/line-qr.png',{url:'https://line.me/ti/p/kyZRyXF347',linkLabel:en?'Open LINE':'Abrir LINE'});
  makeQR('Telegram','TG','/assets/contact/telegram-qr.png',{url:'https://t.me/esmeraldalegal',linkLabel:en?'Open @esmeraldalegal':'Abrir @esmeraldalegal'});
  panel.append(el('p','',t.note));
  wrap.append(trigger,panel);
  const open = () => {panel.hidden = false; trigger.setAttribute('aria-expanded','true'); wa.focus();};
  const shut = (focus) => {
    panel.hidden = true;
    trigger.setAttribute('aria-expanded','false');
    details.forEach(([button, area]) => {area.hidden = true; button.setAttribute('aria-expanded','false');});
    if (focus) trigger.focus();
  };
  trigger.addEventListener('click',() => panel.hidden ? open() : shut(true));
  close.addEventListener('click',() => shut(true));
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && !panel.hidden) {e.preventDefault();shut(true);}
  });
  document.addEventListener('click',e => {if (!panel.hidden && !wrap.contains(e.target)) shut(false);});
  const showMenu = () => corporate.replaceWith(wrap);
  const stylesheetUrl = '/assets/contact/contact.css';
  const linkedStylesheet = document.querySelector('link[rel="stylesheet"][href="' + stylesheetUrl + '"]');
  if (linkedStylesheet?.sheet) {
    showMenu();
    return;
  }
  const stylesheet = linkedStylesheet ?? el('link');
  stylesheet.addEventListener('load', showMenu, {once: true});
  if (!linkedStylesheet) {
    stylesheet.rel = 'stylesheet';
    stylesheet.href = stylesheetUrl;
    document.head.append(stylesheet);
  }
})();
