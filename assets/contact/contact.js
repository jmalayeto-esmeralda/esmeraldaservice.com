(() => {
  'use strict';
  if (document.querySelector('.esm-contact')) return;
  const contactLinks = Array.from(document.querySelectorAll('a[href]:not(.team-wa)'))
    .filter(link => link.hostname === 'wa.me' && link.pathname === '/584220303713');
  const floatingLink = contactLinks.find(link => link.matches('.wa-float, .whatsapp-float'));
  const corporate = floatingLink ?? contactLinks[0];
  if (!corporate) return;
  const en = document.documentElement.lang.toLowerCase().startsWith('en');
  const t = en
    ? {open:'Contact us',messaging:'Messaging',title:'Contact Esmeralda',intro:'Choose a channel for your initial inquiry.',close:'Close contact menu',qr:'Scan to add us',scan:'Scan this QR code in the app. On your phone, you can also save the image and scan it from your photos.',id:'WeChat ID',copy:'Copy ID',copied:'ID copied.',manual:'Select the ID to copy it.',note:'Please don’t send confidential documents via messaging apps.'}
    : {open:'Contactar',messaging:'Mensajería',title:'Contacta con Esmeralda',intro:'Elige un canal para tu primera consulta.',close:'Cerrar menú de contacto',qr:'Escanea para agregarnos',scan:'Escanea este QR desde la app. En tu teléfono, también puedes guardar la imagen y escanearla desde tus fotos.',id:'ID de WeChat',copy:'Copiar ID',copied:'ID copiado.',manual:'Selecciona el ID para copiarlo.',note:'No envíes documentos confidenciales por mensajería.'};
  const el = (tag, className, value) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  };
  const contactIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="M4 5.5h16v11H9l-5 3v-14Z M8 11h8"/></svg>';
  const wrap = el('div','esm-contact');
  const trigger = el('button','esm-trigger');
  trigger.innerHTML = contactIcon;
  trigger.append(el('span','',t.open));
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
  const wa = makeEntry('a','WhatsApp','WA','+58 422-030-3713');
  wa.href = corporate.href;
  wa.target = '_blank';
  wa.rel = 'noopener noreferrer';
  panel.append(wa);
  const details = [];
  const hideDetails = () => {
    details.forEach(([button, area]) => {
      area.hidden = true;
      button.setAttribute('aria-expanded','false');
    });
  };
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
      hideDetails();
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
  let activeLauncher;
  let whatsappEvent;
  const shut = (restoreFocus) => {
    const launcher = activeLauncher;
    activeLauncher = null;
    whatsappEvent = null;
    panel.hidden = true;
    launcher?.setAttribute('aria-expanded','false');
    hideDetails();
    if (restoreFocus) launcher?.focus({preventScroll:true});
  };
  const connectLauncher = (button, source) => {
    const whatsappUrl = source.href;
    button.type = 'button';
    button.setAttribute('aria-controls',panel.id);
    button.setAttribute('aria-expanded','false');
    button.addEventListener('click', () => {
      if (activeLauncher === button) {
        shut(true);
        return;
      }
      if (activeLauncher) shut(false);
      activeLauncher = button;
      whatsappEvent = source.dataset.event;
      wa.href = whatsappUrl;
      panel.hidden = false;
      button.setAttribute('aria-expanded','true');
      wa.focus({preventScroll:true});
    });
  };
  wa.addEventListener('click', () => {
    if (whatsappEvent) (window.esmeraldaEvents ??= []).push({event:whatsappEvent,path:location.pathname,ts:Date.now()});
  });
  close.addEventListener('click',() => shut(true));
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && !panel.hidden) {e.preventDefault();shut(true);}
  });
  document.addEventListener('click',e => {
    if (activeLauncher && !activeLauncher.contains(e.target) && !wrap.contains(e.target)) shut(false);
  });
  const showMenu = () => {
    if (floatingLink) {
      connectLauncher(trigger, floatingLink);
      floatingLink.replaceWith(wrap);
    } else {
      trigger.hidden = true;
      document.body.append(wrap);
    }
    for (const link of contactLinks) {
      if (link === floatingLink) continue;
      const button = el('button', link.className);
      button.classList.add('esm-contact-launcher');
      if (link.matches('.contact-icon-button, .footer-social')) {
        button.classList.remove('whatsapp', 'whatsapp-contact');
        button.classList.add('esm-contact-icon');
        button.innerHTML = contactIcon;
        button.setAttribute('aria-label',t.open);
        button.title = t.open;
      } else if (/\bWhatsApp\b/i.test(link.textContent)) {
        button.textContent = t.open;
      } else {
        button.append(...link.childNodes);
      }
      connectLauncher(button, link);
      link.replaceWith(button);
    }
    const messagingLabel = Array.from(document.querySelectorAll('.c-detail .c-lbl'))
      .find(label => label.textContent.trim() === 'WhatsApp');
    const messagingValue = messagingLabel?.nextElementSibling;
    if (messagingValue?.matches('.c-val')) {
      const button = el('button','esm-contact-launcher esm-contact-inline',t.open);
      connectLauncher(button, corporate);
      messagingLabel.textContent = t.messaging;
      const icon = messagingLabel.closest('.c-detail').querySelector('.c-icon');
      if (icon) icon.innerHTML = contactIcon;
      messagingValue.replaceChildren(button);
    }
  };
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
