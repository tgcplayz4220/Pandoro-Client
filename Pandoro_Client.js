(() => {
  // Remove an old copy (and its listeners/timers) if the script is run again
  const old = document.getElementById('pandoro-client');
  old?.cleanup?.();
  old?.remove();

  const VERSION = '1.0.0 Indev';
  const LINE = '1px solid rgba(255,255,255,.07)';

  // Builds an element using only DOM methods
  const make = (tag, styles = {}, text = '') => {
    const el = document.createElement(tag);
    Object.assign(el.style, styles);
    if (text) el.textContent = text;
    return el;
  };

  const host = make('div', {
    position: 'fixed',
    zIndex: '2147483647',
  });
  host.id = 'pandoro-client';

  // Shadow DOM keeps the game's CSS from breaking the menu
  const root = host.attachShadow({ mode: 'open' });

  // ---------- Menu body ----------
  const menu = make('div', {
    width: '580px',
    height: '540px',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    borderRadius: '18px',
    background: 'linear-gradient(160deg, rgba(34,28,24,.96), rgba(16,14,14,.97))',
    border: '1px solid rgba(255,205,120,.18)',
    boxShadow: '0 20px 50px rgba(0,0,0,.55), 0 0 30px rgba(255,180,70,.08)',
    backdropFilter: 'blur(14px)',
    fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
    color: '#fff4e0',
    userSelect: 'none',
  });

  // ---------- Header ----------
  const header = make('div', {
    padding: '14px 18px',
    borderBottom: LINE,
    fontSize: '15px',
    fontWeight: '700',
    letterSpacing: '.4px',
    textAlign: 'center',
    cursor: 'grab',
    touchAction: 'none',
  });
  header.append(
    make('span', { fontWeight: '800' }, 'Pandoro Client'),
    make('span', { fontWeight: '200' }, ' [Standard Edition]')
  );

  // ---------- Content ----------
  const content = make('div', {
    flex: '1',
    minHeight: '0',
    overflowY: 'auto',
    padding: '16px 18px',
  });

  // ---------- Injection Screen (always loads first) ----------
  const button = (text, background, onClick) => {
    const el = make('button', {
      width: '220px',
      padding: '10px',
      border: '1px solid rgba(255,205,120,.18)',
      borderRadius: '10px',
      background,
      color: '#fff4e0',
      font: 'inherit',
      fontSize: '13px',
      fontWeight: '600',
      cursor: 'pointer',
    }, text);
    el.type = 'button';

    // Hover effect: lift, glow and brighten
    el.style.transition = 'transform .18s ease, box-shadow .18s ease, filter .18s ease, border-color .18s ease';
    const hover = (on) => {
      el.style.transform = on ? 'translateY(-2px) scale(1.02)' : 'none';
      el.style.boxShadow = on ? '0 6px 16px rgba(0,0,0,.4), 0 0 14px rgba(255,190,80,.35)' : 'none';
      el.style.filter = on ? 'brightness(1.25)' : 'none';
      el.style.borderColor = on ? 'rgba(255,205,120,.7)' : 'rgba(255,205,120,.18)';
    };
    el.addEventListener('pointerenter', () => hover(true));
    el.addEventListener('pointerleave', () => hover(false));
    el.addEventListener('click', onClick);
    return el;
  };

  const showInjectionScreen = () => {
    const screen = make('div', {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '14px',
    });
    const inject = button('Inject this site', 'rgba(255,180,70,.22)', playInjection);
    const exit = button('Exit', 'rgba(255,255,255,.05)', quit);
    for (const el of [inject, exit]) {
      Object.assign(el.style, { width: '280px', padding: '14px', fontSize: '16px' });
    }
    screen.append(
      make('div', { fontSize: '24px', fontWeight: '700' }, 'Client not injected!'),
      make('div', { fontSize: '15px', opacity: '.5', marginBottom: '10px' },
        `Website: ${location.hostname || 'Local file'}`),
      inject,
      exit
    );
    content.replaceChildren(screen);
  };

  // Loading bar that fills up before the main content appears
  const playInjection = () => {
    const screen = make('div', {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '18px',
    });
    const label = make('div', { fontSize: '18px', fontWeight: '600' }, 'Injecting...');
    const track = make('div', {
      width: '300px',
      height: '8px',
      borderRadius: '4px',
      overflow: 'hidden',
      background: 'rgba(255,255,255,.08)',
    });
    const bar = make('div', {
      width: '100%',
      height: '100%',
      background: 'linear-gradient(90deg, #ffb446, #ffd98a)',
      transformOrigin: 'left',
    });
    track.append(bar);
    screen.append(label, track);
    content.replaceChildren(screen);
    helpButton.style.visibility = 'hidden';

    bar.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: 1500, easing: 'ease-in-out', fill: 'forwards' }
    );
    setTimeout(() => { label.textContent = 'Injected!'; }, 1500);
    setTimeout(() => {
      screen.animate(
        [
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translateY(-10px)' },
        ],
        { duration: 250, easing: 'ease-in', fill: 'forwards' }
      );
    }, 1850);
    setTimeout(showMainContent, 2100);
  };

  // Shrinks and fades the menu, then removes it
  const quit = () => {
    menu.style.pointerEvents = 'none';
    menu.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateY(14px) scale(.9)' },
      ],
      { duration: 300, easing: 'ease-in', fill: 'forwards' }
    );
    setTimeout(() => {
      host.cleanup();
      host.remove();
    }, 300);
  };

  // ---------- Status section ----------
  const status = make('div', {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px',
    padding: '6px 18px',
    borderBottom: LINE,
    background: 'rgba(255,255,255,.03)',
    fontSize: '11px',
    color: 'rgba(255,244,224,.7)',
  });
  const site = make('div', {
    flex: '1',
    minWidth: '0',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  }, location.hostname || 'Local file');
  const state = make('div', { display: 'flex', alignItems: 'center', gap: '6px' });
  const dot = make('span', { width: '8px', height: '8px', borderRadius: '50%' });
  const stateText = make('span');
  state.append(dot, stateText);
  const fps = make('div', { flex: '1', textAlign: 'right' }, 'FPS: --');
  status.append(site, state, fps);

  // Call setStatus('green' | 'yellow' | 'red') to report how the mods are doing
  const STATES = {
    green: ['#4ade80', 'Working'],
    yellow: ['#facc15', 'Partly working'],
    red: ['#f87171', 'Not working'],
  };
  const setStatus = (key) => {
    const [color, label] = STATES[key];
    dot.style.background = color;
    dot.style.boxShadow = `0 0 6px ${color}`;
    stateText.textContent = label;
  };

  // Counts frames and refreshes the number twice a second
  let fpsFrame = 0;
  const startFps = () => {
    let frames = 0;
    let last = performance.now();
    const tick = (now) => {
      frames++;
      if (now - last >= 500) {
        fps.textContent = `FPS: ${Math.round((frames * 1000) / (now - last))}`;
        frames = 0;
        last = now;
      }
      fpsFrame = requestAnimationFrame(tick);
    };
    fpsFrame = requestAnimationFrame(tick);
  };

  // ---------- Client Output ----------
  // Where the client shows its messages
  const output = make('div', {
    marginTop: '12px',
    padding: '8px 12px',
    border: LINE,
    borderRadius: '10px',
    background: 'rgba(0,0,0,.3)',
    fontSize: '12px',
    lineHeight: '1.6',
    textAlign: 'center',
  });
  const outputText = make('div', {}, '...');
  outputText.setAttribute('role', 'status');
  output.append(make('div', { fontWeight: '700', opacity: '.7' }, 'Client Output'), outputText);

  let clearTimer = 0;
  const say = (message) => {
    // Clear 5 seconds after the newest message
    clearTimeout(clearTimer);
    clearTimer = setTimeout(() => { outputText.textContent = '...'; }, 5000);
    outputText.textContent = message;
    // Scroll down so the message can be seen
    content.scrollTop = content.scrollHeight;
    // A quick flash shows that repeat clicks registered too
    outputText.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
  };

  // ---------- Enabled mods ----------
  // Every on/off mod is listed here so they can be counted and switched off
  const mods = [];

  // The label and the button share one size
  const MOD_BOX = {
    width: '160px',
    height: '30px',
    padding: '0',
    boxSizing: 'border-box',
    fontSize: '12px',
    fontWeight: '600',
  };
  const modCount = make('div', {
    ...MOD_BOX,
    lineHeight: '30px',
    textAlign: 'center',
    justifySelf: 'end',
  });
  const updateModCount = () => {
    modCount.textContent = `Enabled Mods: ${mods.filter((m) => m.isOn()).length}`;
  };

  const modRow = make('div', {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    alignItems: 'center',
    gap: '16px',
    marginTop: '10px',
  });

  // ---------- Block Ads ----------
  // Ads are hidden, not deleted, so switching off brings them back
  const adBlocker = (() => {
    const MARK = 'data-pandoro-ad';
    const AD_HOSTS = ['doubleclick.net', 'googlesyndication.com', 'googleadservices.com',
      'adservice.google.com', 'amazon-adsystem.com', 'adnxs.com', 'taboola.com', 'outbrain.com',
      'mgid.com', 'revcontent.com', 'criteo.com', 'criteo.net', 'popads.net', 'popcash.net',
      'propellerads.com', 'adsterra.com', 'exoclick.com', 'trafficjunky.net', 'adform.net',
      'rubiconproject.com', 'pubmatic.com', 'openx.net'];
    // Banners, ad slots, sponsored widgets and video ads
    const AD_BOXES = ['ins.adsbygoogle', '[data-ad-slot]', '[data-ad-client]', '[id^="div-gpt-ad"]',
      '[id^="google_ads_"]', '[id^="taboola-"]', '.OUTBRAIN', '[id^="rc-widget"]', '.ad', '.ads',
      '.adsbox', '.ad-banner', '.ad-container', '.ad-wrapper', '.ad-slot', '.ad-unit',
      '.advertisement', '.banner-ad', '.video-ads', '#ad-banner', '#ad-container'].join(',');
    const isAdUrl = (url) => {
      try {
        const name = new URL(url, location.href).hostname;
        return AD_HOSTS.some((d) => name === d || name.endsWith(`.${d}`));
      } catch {
        return false;
      }
    };

    // Outside content that real sites need: videos, captchas and payments
    const SAFE = /(^|\.)(youtube\.com|youtube-nocookie\.com|vimeo\.com|google\.com|recaptcha\.net|hcaptcha\.com|challenges\.cloudflare\.com|stripe\.com|paypal\.com)$/;
    const AD_SIZES = ['728x90', '300x250', '336x280', '160x600', '300x600', '320x50', '320x100', '468x60', '970x90', '970x250', '160x300'];
    const siteOf = (name) => name.split('.').slice(-2).join('.');
    const isOutside = (url) => {
      try {
        const { protocol, hostname } = new URL(url, location.href);
        return protocol.startsWith('http') && siteOf(hostname) !== siteOf(location.hostname) && !SAFE.test(hostname);
      } catch {
        return false;
      }
    };
    const isAdSize = (el) => AD_SIZES.includes(`${el.offsetWidth}x${el.offsetHeight}`);

    // Banner-sized frames and images from other sites, or empty banner frames
    const isDisguisedAd = (el) => {
      if (!isAdSize(el)) return false;
      if (el.tagName === 'IFRAME') {
        const src = el.getAttribute('src');
        return !src || src === 'about:blank' || isOutside(src);
      }
      return isOutside(el.closest('a[href]')?.href || location.href);
    };

    let observer = null;
    let timer = 0;
    let sheet = null;
    let count = 0;
    let report = () => {};

    const hide = (el) => {
      if (el === document.body || el === document.documentElement) return false;
      if (el.contains(host) || el.closest(`[${MARK}]`)) return false;
      el.setAttribute(MARK, '');
      // Hidden videos would otherwise keep playing sound
      const media = el.matches('video, audio') ? [el] : el.querySelectorAll('video, audio');
      media.forEach((m) => m.pause());
      count++;
      return true;
    };

    // A large on-page pop-up with a known ad network or an ad label
    const isAdPopup = (el) => {
      const style = getComputedStyle(el);
      if (style.position !== 'fixed' || style.display === 'none') return false;
      const box = el.getBoundingClientRect();
      if (box.width * box.height < innerWidth * innerHeight * 0.3) return false;
      if (/(^|[-_ ])(ad|ads|advert|advertisement|interstitial)([-_ ]|$)/i.test(`${el.id} ${el.getAttribute('class') || ''}`)) return true;
      if ([...el.querySelectorAll('div, span, p, small')]
        .some((x) => /^\s*advertisement\s*$/i.test(x.textContent))) return true;
      return [el, ...el.querySelectorAll('iframe[src], img[src], a[href]')]
        .some((x) => isAdUrl(x.getAttribute('src') || x.getAttribute('href') || location.href));
    };

    const scan = () => {
      const before = count;
      document.querySelectorAll(AD_BOXES).forEach(hide);
      document.querySelectorAll('iframe[src], img[src], video[src], embed[src], a[href]').forEach((el) => {
        if (isAdUrl(el.getAttribute('src') || el.getAttribute('href'))) hide(el);
      });
      document.querySelectorAll('iframe, img').forEach((el) => {
        if (isDisguisedAd(el)) hide(el);
      });
      document.querySelectorAll('html > *, body *').forEach((el) => {
        if (el === host || !isAdPopup(el) || !hide(el)) return;
        // Pop-ups often freeze scrolling, so turn it back on
        sheet.textContent = `[${MARK}]{display:none!important} html,body{overflow:auto!important}`;
      });
      if (count > before) report(count);
    };

    // Scan at most twice a second while the page keeps changing
    const queueScan = () => {
      if (timer) return;
      timer = setTimeout(() => { timer = 0; scan(); }, 500);
    };

    const start = (onBlocked) => {
      if (observer) return;
      report = onBlocked;
      count = 0;
      sheet = document.createElement('style');
      sheet.textContent = `[${MARK}]{display:none!important}`;
      document.head.append(sheet);

      observer = new MutationObserver(queueScan);
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['src', 'href', 'class', 'id', 'style'],
      });
      scan();
    };

    const stop = () => {
      if (!observer) return;
      observer.disconnect();
      observer = null;
      clearTimeout(timer);
      timer = 0;
      sheet.remove();
      document.querySelectorAll(`[${MARK}]`).forEach((el) => el.removeAttribute(MARK));
    };

    return { start, stop, total: () => count };
  })();

  const disableAllButton = button('Disable All Mods', 'rgba(255,255,255,.05)', () => {
    const enabled = mods.filter((m) => m.isOn());
    enabled.forEach((m) => m.turnOff());
    say(enabled.length ? 'All mods disabled' : 'No mods are enabled');
  });
  Object.assign(disableAllButton.style, { ...MOD_BOX, justifySelf: 'start' });
  modRow.append(modCount, disableAllButton);
  updateModCount();

  // ---------- Low Detail ----------
  // Part 1 removes page effects. Part 2 asks canvas games to draw fewer pixels
  const lowDetail = (() => {
    // Animations finish almost instantly instead of being removed, so games
    // that wait for them to end still carry on
    const CSS = `*, *::before, *::after {
      box-shadow: none !important;
      text-shadow: none !important;
      filter: none !important;
      backdrop-filter: none !important;
      animation-duration: 1ms !important;
      animation-delay: 0s !important;
      animation-iteration-count: 1 !important;
      transition-duration: 1ms !important;
      transition-delay: 0s !important;
      scroll-behavior: auto !important;
    }`;

    let active = null;

    // Waits until the game has had a chance to redraw
    const nextFrames = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));
    const pixels = (list) => list.reduce((sum, c) => sum + c.width * c.height, 0);

    const start = (onReady) => {
      if (active) return;
      const sheet = document.createElement('style');
      sheet.textContent = CSS;
      document.head.append(sheet);

      // Remember the real setting so it can be put back exactly
      const original = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');
      const first = window.devicePixelRatio;
      const real = () => (original?.get ? original.get.call(window) : first);
      // Half sharpness, but never so low that the game is unreadable
      const low = () => Math.min(real(), Math.max(0.75, real() * 0.5));
      Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: low, set: () => {} });

      const canvases = [...document.querySelectorAll('canvas')];
      const widths = canvases.map((c) => c.getBoundingClientRect().width);
      const before = pixels(canvases);
      // Canvases with no CSS size would shrink on screen, so hold their size
      const held = new Map();
      const hold = () => held.forEach((_, c) => {
        const factor = low() / real();
        c.style.width = `${c.width / factor}px`;
        c.style.height = `${c.height / factor}px`;
      });
      const onResize = () => nextFrames(() => { if (active === run) hold(); });
      const run = { sheet, original, held, onResize };
      active = run;

      window.dispatchEvent(new Event('resize'));
      window.addEventListener('resize', onResize);
      nextFrames(() => {
        if (active !== run) return;
        canvases.forEach((c, i) => {
          if (c.getBoundingClientRect().width < widths[i] - 1) {
            held.set(c, [c.style.width, c.style.height]);
          }
        });
        hold();
        onReady(pixels(canvases) < before);
      });
    };

    const stop = () => {
      if (!active) return;
      const { sheet, original, held, onResize } = active;
      active = null;
      window.removeEventListener('resize', onResize);
      sheet.remove();
      if (original) Object.defineProperty(window, 'devicePixelRatio', original);
      else delete window.devicePixelRatio;
      held.forEach(([width, height], c) => Object.assign(c.style, { width, height }));
      window.dispatchEvent(new Event('resize'));
    };

    return { start, stop };
  })();

  // ---------- Invert ----------
  // Turns the page upside down. The menu moves to the browser's "top layer",
  // which page rotation doesn't reach. The real cursor never rotates
  const invert = (() => {
    const page = document.documentElement;
    let active = null;

    // How far the page can be scrolled
    const room = () => {
      // Old pages scroll the body instead of the root element
      const s = document.scrollingElement || page;
      return [s.scrollWidth - s.clientWidth, s.scrollHeight - s.clientHeight];
    };
    // Scrolls to the opposite spot, so the same content stays in view
    const mirrorScroll = () => {
      const [x, y] = room();
      window.scrollTo({ left: x - window.scrollX, top: y - window.scrollY, behavior: 'instant' });
    };

    const start = () => {
      if (active) return;
      host.popover = 'manual';
      // Undo the browser's default popover look
      Object.assign(host.style, {
        right: 'auto', bottom: 'auto', margin: '0', border: 'none',
        padding: '0', background: 'transparent', overflow: 'visible',
      });
      host.showPopover();

      const saved = ['transform', 'transform-origin'].map((name) =>
        [name, page.style.getPropertyValue(name), page.style.getPropertyPriority(name)]);
      const aim = () => page.style.setProperty('transform-origin',
        `${page.scrollWidth / 2}px ${page.scrollHeight / 2}px`, 'important');
      aim();
      page.style.setProperty('transform', 'rotate(180deg)', 'important');
      mirrorScroll();

      // Keep the flip centered if the page or window changes size
      const watcher = new ResizeObserver(aim);
      watcher.observe(document.body);
      window.addEventListener('resize', aim);
      active = { saved, aim, watcher };
    };

    const stop = () => {
      if (!active) return;
      const { saved, aim, watcher } = active;
      active = null;
      watcher.disconnect();
      window.removeEventListener('resize', aim);
      saved.forEach(([name, value, priority]) => page.style.setProperty(name, value, priority));
      mirrorScroll();
      host.removeAttribute('popover');
    };

    return { start, stop };
  })();

  // ---------- Outline Elements ----------
  // Draws a red line around every element. Outlines take up no space, so the
  // page layout stays the same
  const outliner = (() => {
    let sheet = null;

    const start = () => {
      if (sheet) return;
      sheet = document.createElement('style');
      // The menu itself is left out
      sheet.textContent = `*:not(#${host.id}) {
        outline: 3px solid red !important;
        outline-offset: -3px !important;
      }`;
      document.head.append(sheet);
    };

    const stop = () => {
      sheet?.remove();
      sheet = null;
    };

    return { start, stop };
  })();

  // ---------- Web Rigger ----------
  // Finds the page's own globals and lets you view, edit, lock and run them
  const rigger = (() => {
    const MAX_DEPTH = 3; // x.y.z
    const PAGE = 60; // Rows added at a time
    const TYPES = ['Variables', 'Objects', 'Arrays', 'Functions', 'Classes', 'Other'];
    const IDENT = /^[A-Za-z_$][\w$]*$/;
    const TEMP = '__pandoroValue';
    const locks = new Map(); // path -> { entry, value }
    const originals = new Map(); // path -> function before it was edited
    let lockTimer = 0;
    let entries = [];
    let tab = 'Variables';
    let limit = PAGE;

    const run = (win, code) => win.eval(code); // Runs in that window's global scope

    const box = make('div', { width: '100%', textAlign: 'left', userSelect: 'text' });
    const note = make('div', { textAlign: 'center', opacity: '.8', minHeight: '18px', overflowWrap: 'anywhere' });
    const tell = (text) => { note.textContent = text; };

    const field = (tag, value = '') => {
      const el = make(tag, {
        width: '100%', boxSizing: 'border-box', padding: '6px 8px', borderRadius: '8px',
        border: '1px solid rgba(255,205,120,.25)', background: 'rgba(0,0,0,.35)',
        color: '#fff4e0', font: '12px ui-monospace, Consolas, monospace',
      });
      el.value = value;
      el.spellcheck = false;
      return el;
    };
    const small = (text, onClick) => {
      const el = button(text, 'rgba(255,255,255,.06)', onClick);
      Object.assign(el.style, { width: 'auto', padding: '3px 9px', fontSize: '11px', borderRadius: '7px' });
      return el;
    };
    const line = (...items) => {
      const el = make('div', { display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center' });
      el.append(...items);
      return el;
    };

    // ----- Reading and writing -----
    const path = (e) => {
      if (!e.parent) return `${e.tag}${e.key}`;
      const p = path(e.parent);
      if (IDENT.test(e.key)) return `${p}.${e.key}`;
      return `${p}[${/^\d+$/.test(e.key) ? e.key : JSON.stringify(e.key)}]`;
    };
    // Getters are never called, because doing so can change the game
    const prop = (obj, key) => {
      const d = Object.getOwnPropertyDescriptor(obj, key);
      return d && !d.get ? d.value : undefined;
    };
    const read = (e) => {
      try {
        if (e.parent) return prop(read(e.parent), e.key);
        return e.lexical ? run(e.win, e.key) : prop(e.win, e.key);
      } catch {
        return undefined;
      }
    };
    const write = (e, value) => {
      if (e.lexical && !e.parent) {
        e.win[TEMP] = value;
        try { run(e.win, `${e.key} = window.${TEMP}`); } finally { delete e.win[TEMP]; }
        return;
      }
      const target = e.parent ? read(e.parent) : e.win;
      if (!Reflect.set(target, e.key, value)) throw new Error('This value is read-only');
    };

    const typeOf = (v) => {
      if (v === null || (typeof v !== 'object' && typeof v !== 'function')) return 'Variables';
      if (typeof v === 'function') {
        try { return /^class\b/.test(Function.prototype.toString.call(v)) ? 'Classes' : 'Functions'; } catch { return 'Functions'; }
      }
      if (Array.isArray(v) || ArrayBuffer.isView(v)) return 'Arrays';
      const tag = Object.prototype.toString.call(v);
      return tag === '[object Object]' ? 'Objects' : 'Other';
    };
    const preview = (v) => {
      try {
        const type = typeOf(v);
        if (type === 'Variables') {
          const text = typeof v === 'string' ? JSON.stringify(v) : String(v);
          return text.length > 60 ? `${text.slice(0, 60)}…` : text;
        }
        if (type === 'Arrays') return `[${v.length} items]`;
        if (type === 'Objects') return `{${Object.keys(v).length} keys}`;
        if (type === 'Functions') return `ƒ (${v.length} args)`;
        if (type === 'Classes') return 'class';
        return Object.prototype.toString.call(v).slice(8, -1);
      } catch {
        return '(unreadable)';
      }
    };
    const children = (e) => {
      const v = read(e);
      if (!['Objects', 'Arrays'].includes(typeOf(v))) return [];
      try {
        const keys = Array.isArray(v) || ArrayBuffer.isView(v)
          ? Array.from({ length: Math.min(v.length, 1000) }, (_, i) => String(i))
          : Object.keys(v).slice(0, 1000);
        return keys.map((key) => ({ key, parent: e, depth: e.depth + 1, win: e.win }));
      } catch {
        return [];
      }
    };

    // Only plain data can be rewritten as JSON without breaking anything
    const isData = (v, seen = new Set()) => {
      if (v === null || ['string', 'boolean'].includes(typeof v)) return true;
      if (typeof v === 'number') return Number.isFinite(v);
      if (typeof v !== 'object' || seen.has(v) || seen.size > 2000) return false;
      const proto = Object.getPrototypeOf(v);
      // Works for objects made inside frames too
      if (!Array.isArray(v) && proto !== null && Object.getPrototypeOf(proto) !== null) return false;
      seen.add(v);
      return Object.values(Object.getOwnPropertyDescriptors(v))
        .every((d) => !d.get && isData(d.value, seen));
    };
    const parse = (text, old, win) => {
      if (typeof old === 'string') return text;
      const t = text.trim();
      const words = { undefined, NaN, Infinity, '-Infinity': -Infinity };
      if (Object.hasOwn(words, t)) return words[t];
      if (typeof old === 'bigint') return BigInt(t.replace(/n$/, ''));
      const value = win.JSON.parse(t);
      if (typeof old === 'number' && typeof value !== 'number') throw new Error('Enter a number');
      return value;
    };

    // ----- Locks: keep putting a value back -----
    const unlockAll = () => {
      locks.clear();
      clearInterval(lockTimer);
      lockTimer = 0;
    };
    mods.push({ isOn: () => locks.size > 0, turnOff: () => { unlockAll(); render(); } });
    const lock = (e, value) => {
      locks.set(path(e), { entry: e, value });
      lockTimer ||= setInterval(() => locks.forEach(({ entry, value: v }) => {
        try { write(entry, v); } catch { /* The game removed it */ }
      }), 100);
      updateModCount();
    };
    const unlock = (e) => {
      locks.delete(path(e));
      if (!locks.size) unlockAll();
      updateModCount();
    };

    // ----- Editor shown under a row -----
    const editor = (e, done) => {
      const v = read(e);
      const type = typeOf(v);
      const wrap = make('div', { display: 'grid', gap: '6px', margin: '6px 0' });
      const attempt = (fn) => () => {
        try { fn(); } catch (err) { tell(`Failed: ${err.message}`); }
      };
      const copy = small('Copy path', () => navigator.clipboard?.writeText(path(e))
        .then(() => tell('Path copied'), () => tell('Copy was blocked')));

      if (type === 'Variables') {
        const input = field('input', typeof v === 'string' ? v : String(v));
        const locked = locks.has(path(e));
        const save = attempt(() => {
          const value = parse(input.value, v, e.win);
          write(e, value);
          if (locks.has(path(e))) lock(e, value);
          tell(`Saved ${path(e)}`);
          done();
        });
        input.addEventListener('keydown', (k) => { if (k.key === 'Enter') save(); });
        wrap.append(input, line(small('Save', save), small(locked ? 'Unlock' : 'Lock', attempt(() => {
          if (locked) unlock(e);
          else {
            const value = parse(input.value, v, e.win);
            write(e, value);
            lock(e, value);
          }
          tell(`${locked ? 'Unlocked' : 'Locked'} ${path(e)}`);
          done();
        })), copy));
      } else if (type === 'Functions' || type === 'Classes') {
        const args = field('input');
        args.placeholder = 'Arguments, e.g. 100, "coins", true';
        const source = field('textarea', Function.prototype.toString.call(v));
        source.rows = 6;
        const call = attempt(() => {
          const list = e.win.JSON.parse(`[${args.value}]`);
          const self = e.parent ? read(e.parent) : e.win;
          const result = type === 'Classes' ? Reflect.construct(v, list) : Reflect.apply(v, self, list);
          tell(`Ran ${path(e)} → ${preview(result)}`);
          if (typeof result?.then === 'function') {
            result.then((r) => tell(`Finished → ${preview(r)}`), (err) => tell(`Failed: ${err?.message ?? err}`));
          }
        });
        const save = attempt(() => {
          const code = source.value;
          if (code.includes('[native code]')) throw new Error('This code is hidden by the browser');
          let fn;
          try {
            fn = run(e.win, `(${code})`);
          } catch (err) {
            // Methods written as name() {} need to sit inside an object
            if (err.name !== 'SyntaxError') throw err;
            fn = Object.values(run(e.win, `({${code}})`))[0];
          }
          if (typeof fn !== 'function') throw new Error('That is not a function');
          if (!originals.has(path(e))) originals.set(path(e), v);
          write(e, fn);
          tell(`Replaced ${path(e)}`);
          done();
        });
        const restore = small('Restore', attempt(() => {
          if (!originals.has(path(e))) throw new Error('It has not been edited');
          write(e, originals.get(path(e)));
          originals.delete(path(e));
          tell(`Restored ${path(e)}`);
          done();
        }));
        wrap.append(args, source, line(small('Run', call), small('Save code', save), restore, copy));
      } else if (type !== 'Other' && isData(v)) {
        const area = field('textarea', JSON.stringify(v, null, 2));
        area.rows = 6;
        wrap.append(area, line(small('Save', attempt(() => {
          const next = e.win.JSON.parse(area.value);
          if (typeof next !== 'object' || next === null || Array.isArray(next) !== Array.isArray(v)) {
            throw new Error(`Keep it ${Array.isArray(v) ? 'an array' : 'an object'}`);
          }
          // Change it in place, so the game keeps using the same one
          if (Array.isArray(v)) {
            v.length = 0;
            next.forEach((item) => v.push(item));
          } else {
            Object.keys(v).forEach((k) => { if (!Object.hasOwn(next, k)) delete v[k]; });
            Object.assign(v, next);
          }
          tell(`Saved ${path(e)}`);
          done();
        })), copy));
      } else {
        wrap.append(make('div', { opacity: '.6' }, 'This one can\'t be rewritten as a whole. Edit its parts instead.'), line(copy));
      }
      return wrap;
    };

    // ----- Rows -----
    const row = (e, fullPath) => {
      const el = make('div', { borderTop: LINE, padding: '5px 0' });
      const head = make('div', { display: 'flex', gap: '6px', alignItems: 'center' });
      const body = make('div');
      const name = make('div', {
        flex: '1', minWidth: '0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        font: '12px ui-monospace, Consolas, monospace',
      });
      const paint = () => {
        name.textContent = `${locks.has(path(e)) ? '🔒 ' : ''}${fullPath ? path(e) : e.key}: ${preview(read(e))}`;
        name.title = path(e);
      };
      let open = '';
      const show = (mode, make_) => {
        open = open === mode ? '' : mode;
        body.replaceChildren(...(open ? [make_()] : []));
      };
      const refresh = () => {
        paint();
        open = '';
        body.replaceChildren();
      };
      if (e.depth < MAX_DEPTH && ['Objects', 'Arrays'].includes(typeOf(read(e)))) {
        head.append(small('▸', () => show('tree', () => {
          const list = make('div', { marginLeft: '14px' });
          const kids = children(e);
          let shown = 0;
          const more = small('Show more', () => add());
          const add = () => {
            more.remove();
            list.append(...kids.slice(shown, shown + PAGE).map((k) => row(k)));
            shown += PAGE;
            if (shown < kids.length) list.append(more);
          };
          add();
          return list;
        })));
      }
      paint();
      head.append(name, small('Edit', () => show('edit', () => editor(e, refresh))));
      el.append(head, body);
      return el;
    };

    // ----- Results screen -----
    const search = field('input');
    search.placeholder = 'Search names, e.g. coins or player.health';
    const chips = line();
    const list = make('div', { maxHeight: '220px', overflowY: 'auto', paddingRight: '4px' });

    // Looks through nested values too, down to x.y.z
    const find = (query) => {
      const found = [];
      const queue = [...entries];
      for (let i = 0; i < queue.length && i < 20000 && found.length < 200; i++) {
        const e = queue[i];
        if (path(e).toLowerCase().includes(query)) found.push(e);
        if (e.depth < MAX_DEPTH && queue.length < 20000) queue.push(...children(e));
      }
      return found;
    };
    const render = () => {
      if (!list.isConnected) return;
      const query = search.value.trim().toLowerCase();
      chips.replaceChildren(...TYPES.map((type) => {
        const chip = small(`${type} ${entries.filter((e) => typeOf(read(e)) === type).length}`, () => {
          tab = type;
          limit = PAGE;
          search.value = '';
          render();
        });
        if (!query && type === tab) chip.style.background = 'rgba(255,180,70,.35)';
        return chip;
      }));
      const matches = query ? find(query) : entries.filter((e) => typeOf(read(e)) === tab);
      list.replaceChildren(...matches.slice(0, limit).map((e) => row(e, true)));
      if (!matches.length) list.append(make('div', { textAlign: 'center', opacity: '.6' }, 'Nothing found'));
      if (matches.length > limit) list.append(small('Show more', () => { limit += PAGE; render(); }));
    };
    let typing = 0;
    search.addEventListener('input', () => {
      clearTimeout(typing);
      typing = setTimeout(() => { limit = PAGE; render(); }, 250);
    });

    // ----- Scanning -----
    // let, const and class globals aren't listed on window, so read the scripts
    // The page plus every frame it is allowed to read, including nested ones
    const findWindows = () => {
      const windows = [window];
      let blocked = 0;
      for (let i = 0; i < windows.length; i++) {
        for (const frame of windows[i].document.querySelectorAll('iframe, frame')) {
          try {
            const win = frame.contentWindow;
            if (win.document) windows.push(win);
          } catch {
            blocked++; // A different origin
          }
        }
      }
      return { windows, blocked };
    };

    const declaredNames = async (win) => {
      const texts = await Promise.all([...win.document.scripts].map(async (s) => {
        if (!s.src) return s.textContent;
        try {
          if (new URL(s.src).origin !== win.origin) return '';
          return await (await fetch(s.src, { signal: AbortSignal.timeout(3000) })).text();
        } catch {
          return '';
        }
      }));
      const pattern = /(?:^|[;{}\n])\s*(?:let|const|class)\s+([A-Za-z_$][\w$]*)/g;
      return new Set(texts.flatMap((t) => [...t.matchAll(pattern)].map((m) => m[1])));
    };

    const scan = async () => {
      const bar = make('div', { width: '0%', height: '100%', background: 'linear-gradient(90deg, #ffb446, #ffd98a)', transition: 'width .15s' });
      const track = make('div', { height: '8px', borderRadius: '4px', overflow: 'hidden', background: 'rgba(255,255,255,.08)' });
      const label = make('div', { textAlign: 'center', marginBottom: '8px' }, 'Scanning...');
      track.append(bar);
      box.replaceChildren(label, track);
      const step = async (percent) => {
        bar.style.width = `${percent}%`;
        label.textContent = `Scanning... ${Math.round(percent)}%`;
        await new Promise((done) => setTimeout(done, 60));
      };
      await step(5);

      // An empty frame shows which names every browser page has
      const frame = make('iframe', { display: 'none' });
      document.documentElement.append(frame);
      const builtIn = new Set(Object.getOwnPropertyNames(frame.contentWindow || {}));
      frame.remove();

      const found = [];
      const { windows, blocked } = findWindows();
      for (const [index, win] of windows.entries()) {
        const tag = index ? `frame${index}:` : '';
        // Each window gets an equal share of the progress bar
        const progress = (part) => step(5 + ((index + part) / windows.length) * 90);
        try {
          const names = Object.getOwnPropertyNames(win)
            .filter((n) => !builtIn.has(n) && !/^\d+$/.test(n) && n !== TEMP);
          names.forEach((key) => found.push({ key, parent: null, depth: 1, win, tag }));
          await progress(0.4);
          const declared = [...await declaredNames(win)].filter((n) => !builtIn.has(n) && !names.includes(n));
          for (let i = 0; i < declared.length; i++) {
            try {
              const v = run(win, declared[i]);
              if (!(v instanceof win.Element && win[declared[i]] === v)) {
                found.push({ key: declared[i], parent: null, depth: 1, lexical: true, win, tag });
              }
            } catch { /* Not a global, or the site blocks eval */ }
            if (i % 100 === 0) await progress(0.4 + (i / declared.length) * 0.6);
          }
        } catch { /* The frame closed or moved while scanning */ }
        await progress(1);
      }
      await step(100);

      entries = found.sort((a, b) => path(a).localeCompare(path(b)));
      tab = TYPES.find((t) => entries.some((e) => typeOf(read(e)) === t)) || 'Variables';
      limit = PAGE;
      search.value = '';
      tell(`Found ${entries.length} globals. Frames scanned: ${windows.length - 1}, blocked: ${blocked}`);
      const tools = line(small('Rescan', scan), small('Refresh values', render), small('Unlock all', () => {
        unlockAll();
        updateModCount();
        render();
      }));
      const top = make('div', { display: 'grid', gap: '7px', marginBottom: '6px' });
      top.append(search, chips, tools, note);
      box.replaceChildren(top, list);
      render();
    };

    return { box, scan, stop: unlockAll };
  })();

  // ---------- Tabs ----------
  // A heading above a two-column grid
  const tabView = (title, cells) => {
    const view = make('div');
    const heading = make('div', {
      position: 'relative',
      fontSize: '13px',
      fontWeight: '700',
      marginBottom: '10px',
      textAlign: 'center',
    });
    heading.append(make('span', { opacity: '.7' }, title));
    const grid = make('div', {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '8px',
    });
    grid.append(...cells);
    view.append(heading, grid);
    return { view, heading };
  };

  const tabButton = (name, onClick = () => {}) => {
    const el = button(name, 'rgba(255,255,255,.05)', onClick);
    Object.assign(el.style, { width: '100%', textAlign: 'center' });
    return el;
  };

  // A spot kept free for a future mod
  const emptySlot = (onClick) => {
    const el = make('button', {
      minHeight: '38px',
      background: 'transparent',
      border: '1px dashed rgba(255,205,120,.3)',
      borderRadius: '10px',
      cursor: 'pointer',
    });
    el.type = 'button';
    el.setAttribute('aria-label', 'Empty mod slot');
    el.addEventListener('click', onClick);
    return el;
  };

  // Swaps one view for another, sliding the new one in from the side
  const switchView = (from, to, x) => {
    // Buttons leaving the screen shouldn't stay lit up
    from.querySelectorAll('button').forEach((el) =>
      el.dispatchEvent(new PointerEvent('pointerleave')));
    from.replaceWith(to);
    content.scrollTop = 0;
    slide(to, x);
  };

  // A button with an on/off switch on its right side
  const toggle = (name, onChange) => {
    let on = false;
    const flip = () => {
      on = !on;
      paint();
      onChange(on);
      updateModCount();
    };
    const el = tabButton(name, flip);
    mods.push({ isOn: () => on, turnOff: () => { if (on) flip(); } });
    Object.assign(el.style, {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    });
    const track = make('span', {
      position: 'relative',
      width: '32px',
      height: '18px',
      borderRadius: '9px',
      transition: 'background .18s ease',
    });
    const knob = make('span', {
      position: 'absolute',
      top: '2px',
      left: '2px',
      width: '14px',
      height: '14px',
      borderRadius: '50%',
      background: '#fff4e0',
      transition: 'transform .18s ease',
    });
    const paint = () => {
      el.setAttribute('aria-checked', String(on));
      track.style.background = on ? '#22a05a' : 'rgba(255,255,255,.18)';
      knob.style.transform = on ? 'translateX(14px)' : 'none';
    };
    el.setAttribute('role', 'switch');
    track.append(knob);
    el.append(track);
    paint();
    return el;
  };

  // Puts a "< Back" button beside a view's heading
  const addBack = ({ heading }, onClick) => {
    const back = button('< Back', 'rgba(255,255,255,.05)', onClick);
    Object.assign(back.style, {
      position: 'absolute',
      left: '0',
      top: '-4px',
      width: 'auto',
      padding: '3px 10px',
      fontSize: '12px',
    });
    // Keep the glow on hover, but don't lift this button
    back.addEventListener('pointerenter', () => { back.style.transform = 'none'; });
    heading.append(back);
  };

  const showTabs = (title, tabs) => {
    content.style.overflowX = 'hidden';

    // The mods inside "Site". "Ads" opens its submods; the rest aren't ready
    const soon = () => say('This mod is coming soon!');
    const openAds = () => {
      noteTitle.textContent = 'More submods soon!';
      switchView(siteMods.view, adsSubmods.view, 60);
    };
    const siteMods = tabView('Select mod', [
      tabButton('Ads', openAds),
      tabButton('Performance', () => {
        noteTitle.textContent = 'More submods soon!';
        switchView(siteMods.view, performanceSubmods.view, 60);
      }),
      tabButton('Page Style', () => {
        noteTitle.textContent = 'More submods soon!';
        switchView(siteMods.view, styleSubmods.view, 60);
      }),
      tabButton('Elements', () => {
        noteTitle.textContent = 'More submods soon!';
        switchView(siteMods.view, elementSubmods.view, 60);
      }),
      emptySlot(soon), emptySlot(soon),
    ]);

    // The mods inside "OP". What they do is still to be decided
    const opMods = tabView('Select mod', [
      tabButton('Web Rigger', () => {
        switchView(opMods.view, webRigger.view, 60);
      }),
      emptySlot(soon),
      emptySlot(soon), emptySlot(soon), emptySlot(soon), emptySlot(soon),
    ]);

    // Web Rigger has no submods: one panel fills the space of all six slots
    const riggerPanel = make('div', {
      gridColumn: '1 / -1',
      minHeight: '130px',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      padding: '14px',
      border: '1px solid rgba(255,205,120,.18)',
      borderRadius: '10px',
      background: 'rgba(255,255,255,.03)',
      textAlign: 'center',
      fontSize: '12px',
      lineHeight: '1.6',
    });
    const intro = make('div', {},
      'Scanning the site will find important variables, objects, arrays, functions and more that can be used to mod it.');
    const scanButton = button('Scan Site', 'rgba(255,180,70,.22)', () => {
      riggerPanel.replaceChildren(rigger.box);
      rigger.scan();
    });
    riggerPanel.append(intro, scanButton);
    const webRigger = tabView('Web Rigger', [riggerPanel]);

    // Submods: Root Mod <- Mod <- Submod. The heading is the mod's name
    const soonSub = () => say('This submod is coming soon!');
    const adsSubmods = tabView('Ads', [
      toggle('Block Ads', (on) => {
        if (!on) {
          adBlocker.stop();
          say('Block Ads: OFF');
          return;
        }
        adBlocker.start((n) => say(`Block Ads: ${n} blocked`));
        say(`Block Ads: ON (${adBlocker.total()} blocked)`);
      }),
      emptySlot(soonSub), emptySlot(soonSub), emptySlot(soonSub),
      emptySlot(soonSub), emptySlot(soonSub),
    ]);

    const performanceSubmods = tabView('Performance', [
      toggle('Low Detail', (on) => {
        if (!on) {
          lowDetail.stop();
          say('Low Detail: OFF');
          return;
        }
        say('Low Detail: ON');
        lowDetail.start((lowered) => say(lowered
          ? 'Low Detail: ON (effects off, resolution lowered)'
          : 'Low Detail: ON (effects off, resolution unchanged)'));
      }),
      emptySlot(soonSub), emptySlot(soonSub), emptySlot(soonSub),
      emptySlot(soonSub), emptySlot(soonSub),
    ]);

    const styleSubmods = tabView('Page Style', [
      toggle('Invert', (on) => {
        if (on) invert.start();
        else invert.stop();
        say(`Invert: ${on ? 'ON' : 'OFF'}`);
      }),
      emptySlot(soonSub), emptySlot(soonSub), emptySlot(soonSub),
      emptySlot(soonSub), emptySlot(soonSub),
    ]);

    const elementSubmods = tabView('Elements', [
      toggle('Outline Elements', (on) => {
        if (on) outliner.start();
        else outliner.stop();
        say(`Outline Elements: ${on ? 'ON' : 'OFF'}`);
      }),
      emptySlot(soonSub), emptySlot(soonSub), emptySlot(soonSub),
      emptySlot(soonSub), emptySlot(soonSub),
    ]);

    const rootMods = tabView(title, tabs.map((name) => tabButton(name, () => {
      if (name === 'Site') {
        noteTitle.textContent = 'More mods soon!';
        switchView(rootMods.view, siteMods.view, 60);
      } else if (name === 'OP') {
        noteTitle.textContent = 'More mods soon!';
        switchView(rootMods.view, opMods.view, 60);
      } else {
        say('This root mod is coming soon!');
      }
    })));

    addBack(siteMods, () => {
      noteTitle.textContent = 'More root mods soon!';
      switchView(siteMods.view, rootMods.view, -60);
    });
    addBack(opMods, () => {
      noteTitle.textContent = 'More root mods soon!';
      switchView(opMods.view, rootMods.view, -60);
    });
    addBack(webRigger, () => {
      switchView(webRigger.view, opMods.view, -60);
    });
    addBack(adsSubmods, () => {
      noteTitle.textContent = 'More mods soon!';
      switchView(adsSubmods.view, siteMods.view, -60);
    });

    addBack(performanceSubmods, () => {
      noteTitle.textContent = 'More mods soon!';
      switchView(performanceSubmods.view, siteMods.view, -60);
    });

    addBack(styleSubmods, () => {
      noteTitle.textContent = 'More mods soon!';
      switchView(styleSubmods.view, siteMods.view, -60);
    });

    addBack(elementSubmods, () => {
      noteTitle.textContent = 'More mods soon!';
      switchView(elementSubmods.view, siteMods.view, -60);
    });

    content.replaceChildren(rootMods.view);

    // The menu grows to fit Web Rigger, and returns to normal elsewhere
    new MutationObserver(() => {
      const tall = webRigger.view.isConnected;
      menu.style.height = tall ? 'auto' : '540px';
      menu.style.minHeight = tall ? '540px' : '';
      content.style.flex = tall ? '1 0 auto' : '1';
    }).observe(content, { childList: true, subtree: true });
  };

  // ---------- Next update countdown ----------
  // Months start at 0, so 0 is January
  const NEXT_UPDATE = Date.UTC(2027, 0, 1, 0, 0, 0);
  const note = make('div', {
    marginTop: '14px',
    textAlign: 'center',
    fontSize: '12px',
    lineHeight: '1.6',
    opacity: '.6',
  });
  const countdown = make('div', { fontVariantNumeric: 'tabular-nums' });
  const noteTitle = make('div', { fontWeight: '700' }, 'More root mods soon!');
  note.append(noteTitle, countdown);

  const updateCountdown = () => {
    const total = Math.max(0, Math.ceil((NEXT_UPDATE - Date.now()) / 1000));
    const parts = [
      Math.floor(total / 86400),
      Math.floor(total / 3600) % 24,
      Math.floor(total / 60) % 60,
      total % 60,
    ];
    countdown.textContent = total
      ? `Expected update in ${parts.map((n) => String(n).padStart(2, '0')).join(':')}`
      : 'Update expected any time now!';
  };
  updateCountdown();
  const countdownTimer = setInterval(updateCountdown, 1000);

  const destroyButton = button('Destroy Client', '#b92d2d', quit);
  Object.assign(destroyButton.style, { display: 'block', margin: '12px auto 0' });

  // ---------- Information page ----------
  const paragraph = (text, styles = {}) =>
    make('p', { margin: '0 0 10px', ...styles }, text);
  const info = make('div', { fontSize: '12px', lineHeight: '1.6', textAlign: 'center' });
  info.append(
    make('div', { fontSize: '13px', fontWeight: '700', marginBottom: '10px', opacity: '.7' },
      'Information'),
    paragraph('Pandoro Client is a mod menu that runs on top of the website you inject it into.'),
    paragraph('It shows the website, whether mods are working and your FPS. More mods are on the way.'),
    paragraph('Press F4 to close the menu or make it appear again.'),
    paragraph('Its purpose is to use mods to make games easier. It is meant mainly for learning, NOT for ruining the experience.'),
    paragraph('By using this product, I, the user, accept the risks of using it, including errors, broken pages, lost progress, and account bans or other penalties from a game or website. I will follow their rules and will not use it to spoil the experience for others.', {
      marginTop: '14px',
      padding: '10px',
      border: '1px solid rgba(248,113,113,.4)',
      borderRadius: '10px',
      background: 'rgba(185,45,45,.15)',
      fontWeight: '700',
    })
  );

  // Slides an element in from the side
  const slide = (el, x, delay = 0) => el.animate(
    [
      { opacity: 0, transform: `translateX(${x}px)` },
      { transform: 'none' },
    ],
    { duration: 380, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
  );

  let previousView = null;
  const openInfo = () => {
    previousView = [...content.childNodes];
    content.style.overflowX = 'hidden';
    content.replaceChildren(info);
    content.scrollTop = 0;
    // Each line arrives slightly after the one before it
    [...info.children].forEach((el, i) => slide(el, 60, i * 60));
  };
  const closeInfo = () => {
    content.replaceChildren(...previousView);
    previousView = null;
    content.scrollTop = 0;
    slide(content, -60);
  };

  const backButton = button('< Back', 'rgba(255,255,255,.05)', closeInfo);
  Object.assign(backButton.style, {
    display: 'block',
    width: 'auto',
    padding: '5px 12px',
    marginBottom: '6px',
  });
  // Keep the glow on hover, but don't lift this button
  backButton.addEventListener('pointerenter', () => { backButton.style.transform = 'none'; });
  info.prepend(backButton);

  // "?" only opens the page; "< Back" closes it
  const helpButton = button('?', 'rgba(255,255,255,.08)', () => {
    if (!previousView) openInfo();
  });
  Object.assign(helpButton.style, {
    position: 'absolute',
    right: '14px',
    top: '0',
    bottom: '0',
    margin: 'auto 0',
    width: '24px',
    height: '24px',
    padding: '0',
    borderRadius: '50%',
    lineHeight: '1',
    textAlign: 'center',
  });
  // Pressing the button shouldn't start dragging the menu
  helpButton.addEventListener('pointerdown', (e) => e.stopPropagation());

  header.style.position = 'relative';
  header.append(helpButton);

  // What shows after injecting
  const showMainContent = () => {
    showTabs('Select a root mod', [
      'Site', 'Settings',
      'OP', 'Utility',
      'Misc', 'Assist',
    ]);
    content.append(note, destroyButton, output, modRow);
    menu.insertBefore(status, content);
    helpButton.style.visibility = '';
    setStatus('green');
    startFps();

    const slideIn = (el, from) => el.animate(
      [{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }],
      { duration: 350, easing: 'ease-out' }
    );
    slideIn(status, 'translateY(-8px)');
    slideIn(content, 'translateY(10px)');
  };

  showInjectionScreen();

  // ---------- Footer ----------
  const footer = make('div', {
    padding: '10px 18px',
    borderTop: LINE,
    background: 'rgba(0,0,0,.2)',
    fontSize: '11px',
    textAlign: 'center',
    color: 'rgba(255,244,224,.5)',
  });

  // Uses the clock and time zone of whoever is running the menu
  const updateFooter = () => {
    const now = new Date();
    const date = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    footer.textContent = `Version ${VERSION} · ${date} · ${time}`;
  };
  updateFooter();
  const clock = setInterval(updateFooter, 1000);

  menu.append(header, content, footer);
  root.append(menu);
  document.body.append(host);

  // On screens smaller than the menu, shrink it so nothing needs scrolling
  let scale = 1;
  const fit = () => {
    // 0.85 makes the whole menu smaller. It shrinks further on small screens
    scale = Math.min(0.85, innerWidth / menu.offsetWidth, innerHeight / menu.offsetHeight);
    host.style.transformOrigin = 'top left';
    host.style.transform = `scale(${scale})`;
  };
  const place = (x, y) => {
    // Keep the menu on screen
    const maxX = Math.max(0, innerWidth - menu.offsetWidth * scale);
    const maxY = Math.max(0, innerHeight - menu.offsetHeight * scale);
    host.style.left = Math.min(maxX, Math.max(0, x)) + 'px';
    host.style.top = Math.min(maxY, Math.max(0, y)) + 'px';
  };
  fit();
  place((innerWidth - menu.offsetWidth * scale) / 2, (innerHeight - menu.offsetHeight * scale) / 2);

  const onResize = () => {
    // A hidden menu has no size to measure
    if (host.style.display === 'none') return;
    fit();
    place(host.offsetLeft, host.offsetTop);
  };
  window.addEventListener('resize', onResize);
  // Refit whenever the menu changes size
  new ResizeObserver(onResize).observe(menu);

  // ---------- Dragging ----------
  let drag = null;
  header.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX - host.offsetLeft, y: e.clientY - host.offsetTop };
    header.setPointerCapture(e.pointerId);
    header.style.cursor = 'grabbing';
    e.preventDefault();
  });
  header.addEventListener('pointermove', (e) => {
    if (!drag) return;
    place(e.clientX - drag.x, e.clientY - drag.y);
  });
  const stopDrag = () => {
    drag = null;
    header.style.cursor = 'grab';
  };
  header.addEventListener('pointerup', stopDrag);
  header.addEventListener('pointercancel', stopDrag);

  // Stop clicks and typing in the menu from also reaching the game
  for (const type of ['pointerdown', 'mousedown', 'mouseup', 'click', 'keydown', 'keyup', 'keypress']) {
    host.addEventListener(type, (e) => e.stopPropagation());
  }

  // ---------- Show / hide (F4) ----------
  const onKey = (e) => {
    // Leave shortcuts such as Alt+F4 and Ctrl+F4 alone
    if (e.code !== 'F4' || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (!e.repeat) {
      host.style.display = host.style.display === 'none' ? 'block' : 'none';
      onResize();
    }
  };
  window.addEventListener('keydown', onKey, true);
  host.cleanup = () => {
    adBlocker.stop();
    lowDetail.stop();
    invert.stop();
    outliner.stop();
    rigger.stop();
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', onResize);
    clearInterval(clock);
    clearInterval(countdownTimer);
    clearTimeout(clearTimer);
    cancelAnimationFrame(fpsFrame);
  };

  // Pop-in animation
  menu.animate(
    [
      { opacity: 0, transform: 'translateY(8px) scale(.96)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 250, easing: 'ease-out' }
  );
})();