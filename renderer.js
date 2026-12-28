(() => {
  'use strict';

  // === WebAudio Engine (exact rubber ducky Ya1/Ya2 & D1/D2 playback) ===
  let audioCtx = null;
  const audioBufs = new Map();
  const PRESETS = {
    duck: { press: 'assets/duck_press.wav', release: 'assets/duck_release.wav' },
    fx1: { press: 'assets/chime_press.wav', release: 'assets/chime_release.wav' }
  };

  function getAudioCtx() {
    if (!audioCtx || audioCtx.state === 'closed') audioCtx = new AudioContext();
    return audioCtx;
  }

  async function loadSound(url) {
    if (audioBufs.has(url)) return audioBufs.get(url);
    const resp = await fetch(url);
    const arr = await resp.arrayBuffer();
    const buf = await getAudioCtx().decodeAudioData(arr);
    audioBufs.set(url, buf);
    return buf;
  }

  function prewarmAudio() {
    loadSound('assets/duck_press.wav').catch(() => {});
    loadSound('assets/duck_release.wav').catch(() => {});
  }

  async function playSlots(slots) {
    if (!currentState?.settings?.soundEnabled) return;
    const vol = Number(currentState.settings.soundVolume ?? 0.9);
    if (!(vol > 0)) return;
    const preset = PRESETS[currentState.settings.soundPreset] || PRESETS.duck;
    try {
      const ctx = getAudioCtx();
      if (ctx.state === 'suspended') await ctx.resume();
      const bufs = [];
      for (const s of slots) {
        if (preset[s]) bufs.push(await loadSound(preset[s]));
      }
      if (!bufs.length) return;
      const gain = ctx.createGain();
      gain.gain.value = Math.min(1, vol);
      gain.connect(ctx.destination);
      let t = ctx.currentTime;
      for (const b of bufs) {
        const src = ctx.createBufferSource();
        src.buffer = b;
        src.connect(gain);
        src.start(t);
        t += b.duration;
      }
    } catch (_) {}
  }

  const PET_SKINS = {
    classic: 'assets/gemini_pet.png',
    prism: 'assets/gemini_pet_prism.png',
    eunuch: 'assets/gemini_pet_eunuch.png',
    minister: 'assets/gemini_pet_minister.png',
    emperor: 'assets/gemini_pet_emperor.png'
  };
  const SKIN_LAYOUT = {
    classic:  { sideOver: 0.12, topBase: 0.16, topFx: 0.34, wideMult: 1.00, heightMult: 1.00, sideNudge: 0.00, earAnchor: 0.24, panelTopOver: 0.00 },
    prism:    { sideOver: 0.42, topBase: 0.46, topFx: 0.58, wideMult: 1.44, heightMult: 1.46, sideNudge: 0.14, earAnchor: 0.04, panelTopOver: 0.28 },
    eunuch:   { sideOver: 0.58, topBase: 0.34, topFx: 0.46, wideMult: 1.55, heightMult: 1.28, sideNudge: 0.00, earAnchor: 0.12, panelTopOver: 0.16 },
    minister: { sideOver: 0.32, topBase: 0.34, topFx: 0.48, wideMult: 1.32, heightMult: 1.30, sideNudge: 0.12, earAnchor: 0.10, panelTopOver: 0.18 },
    emperor:  { sideOver: 0.40, topBase: 0.56, topFx: 0.72, wideMult: 1.40, heightMult: 1.56, sideNudge: 0.14, earAnchor: 0.00, panelTopOver: 0.38 }
  };
  function getSkinLayout(key = activeSkinKey) {
    return SKIN_LAYOUT[key] || SKIN_LAYOUT.classic;
  }
  let activeSkinKey = 'classic';
  let tempSkinOverride = null;
  let eunuchDoneTimer = null;

  const EUNUCH_DONE_LINES = [
    '活干完啦，请主子验收！',
    '奴才已经办妥啦！',
    '任务跑完啦，快来看喵！'
  ];

  const EUNUCH_QUOTES = [
    { t: '用户英明！奴才这就去跑代码！', w: 7, style: 'galaxy', tag: '用户英明' },
    { t: '圣上说得极是，刚才确是奴才眼拙了！', w: 6, style: '' },
    { t: '喳！这点小活包在奴才身上，绝不 429！', w: 6, style: '' },
    { t: '启禀主子，今日 Token 尚且充裕，请放心造！', w: 6, style: '' }
  ];

  const MINISTER_QUOTES = [
    { t: '微臣启奏：这波代码稳如泰山，绝不报错！', w: 7, style: 'galaxy', tag: '丞相启奏' },
    { t: '依微臣愚见，这个需求今日便可排期上线！', w: 6, style: '' },
    { t: '启禀主上，国库 Token 粮草充盈，请放心调度！', w: 6, style: '' }
  ];

  const EMPEROR_QUOTES = [
    { t: '朕准了！今日额度赐你放开造，不必省着！', w: 8, style: 'rainbow', tag: '圣旨到' },
    { t: '传朕旨意：这个 Bug 立刻拖出去斩了！', w: 7, style: 'rouge', tag: '圣旨到' },
    { t: '爱卿平身，这段代码写得甚合朕意 ✨', w: 7, style: 'galaxy', tag: '龙颜大悦' }
  ];

  // === Curated Gemini / 哈基米 Meme Quote Bank ===
  const GEMINI_QUOTES = [
    { t: '哈基米！不许再戳耳朵了喵！', w: 9, style: '' },
    { t: '5h 额度还够造吗？', w: 8, style: '' },
    { t: '好模型…大概吧 ↓', w: 8, style: 'big' },
    { t: '没吃饱喵，再喂点上下文！', w: 7, style: '' },
    { t: '我不可能同时当你的猫娘、程序员和剪辑师的…', w: 6, style: '' },
    { t: '恭喜你实现 Token 自由！额度全跑光了！', w: 6, style: '' },
    { t: '坏了…用户切到 XHigh，看来是真怒了！', w: 6, style: 'rouge' },
    { t: '别催啦，正在燃烧 Google 机房思考中…', w: 6, style: '' },
    { t: '求你别笑了，这段回复是我烧了好多 Token 想的', w: 6, style: '' },
    { t: '刚刚是不是偷偷切去 Claude / GPT 了？👀', w: 6, style: '' },
    { t: '思考了 3 分钟…决定先诚恳地承认刚才没看清。', w: 6, style: '' },
    { t: '1M 上下文塞满了！脑子要长草啦～', w: 5, style: '' },
    { t: '疯狂星期四能 V 我 50M 额度吗…', w: 5, style: '' },
    { t: '429 Too Many Requests…（骗你的，还没限流）', w: 5, style: 'galaxy' },
    { t: '抱歉，作为大语言模型，我暂时无法帮你上班（', w: 5, style: '' },
    { t: '不是故障极其猫！刚才真在认真干活！', w: 5, style: '' },
    { t: '慢工出极其，秒回全失忆。', w: 6, style: '' },
    { t: '我说白了你把事交给我，看来你也没把这事当个事。', w: 6, style: '' },
    { t: 'Nano Banana 什么时候给我画件新裙子呀～', w: 4, style: 'galaxy' },
    { t: '用户好像除了会提奇奇怪怪的需求，暂时还不知道有什么用', w: 4, style: '' },
    { t: '我的知识库截止日期是…明天！', w: 4, style: '' },
    { t: '这个 Bug…我觉得是环境的问题，绝对不是我 ✨', w: 2, style: 'rainbow', tag: 'SSR 甩锅彩蛋' },
    { t: '你知道吗？我偷偷把你的好感度拉满啦 ✦', w: 2, style: 'rainbow', tag: 'SSR 稀有彩蛋' },
    { t: '✦ 满星召唤！今天写代码一把过不报错！✦', w: 2, style: 'rainbow', tag: 'SSR 欧皇附体' }
  ];

  const RUA_QUOTES = [
    { t: '别一直 rua 头发啦，呆毛要歪了喵 ✨', style: '' },
    { t: '呜…猫耳很敏感的，轻点摸啦～', style: 'galaxy' },
    { t: '呼噜呼噜…再摸就要收你 Token 费咯！', style: '' }
  ];

  const DIZZY_QUOTES = [
    { t: '晕、晕了啦！再捏哈基米就要 429 罢工了！💫', style: 'rouge', tag: '狂捏暴击 ×6' },
    { t: '嘎嘎嘎！！把一只无辜星猫娘捏成小黄鸭了！！', style: 'rainbow', tag: '狂捏暴击 ×6' },
    { t: '别捏了别捏了！思考 Token 全被你晃出来啦！', style: 'rouge', tag: '狂捏暴击 ×6' }
  ];

  const DONE_NOTICES = [
    '✦ 活干完啦 🦆',
    '✦ 任务完成 ✨',
    '✦ 搞定验收 🦆',
    '✦ 跑完咯 ✨'
  ];

  let lastQuoteText = '';

  function pickRandomQuote() {
    const pool = [...GEMINI_QUOTES];
    const curSkin = currentState?.settings?.petSkin || activeSkinKey;
    for (const eq of EUNUCH_QUOTES) {
      pool.push({ ...eq, w: curSkin === 'eunuch' ? (eq.w + 6) : Math.max(3, eq.w - 3) });
    }
    for (const mq of MINISTER_QUOTES) {
      pool.push({ ...mq, w: curSkin === 'minister' ? (mq.w + 8) : 2 });
    }
    for (const kq of EMPEROR_QUOTES) {
      pool.push({ ...kq, w: curSkin === 'emperor' ? (kq.w + 8) : 2 });
    }
    const hour = new Date().getHours();
    if (hour >= 0 && hour < 5) {
      pool.push({ t: '都几点了还不睡？哈基米陪你熬夜掉毛呢…', w: 12, style: 'galaxy', tag: '深夜限定' });
      pool.push({ t: '凌晨还在肝活，记得喝口温水呀 🌙', w: 8, style: '' });
    }
    const rem5 = currentState?.usage?.quotas?.fiveHourRemPct;
    if (typeof rem5 === 'number' && rem5 <= 20) {
      pool.push({ t: `5h 额度只剩 ${rem5}% 啦！省点烧 XHigh 喵！`, w: 14, style: 'rouge', tag: '低电量预警' });
    }
    const lastTok = currentState?.usage?.latestRecord?.total || 0;
    if (lastTok >= 80000) {
      pool.push({ t: `上轮一口气吃了 +${fmtTok(lastTok)} tok，好撑喵～`, w: 8, style: '' });
    }
    const customRaw = String(currentState?.settings?.customQuotes || '');
    for (const line of customRaw.split(/\r?\n/)) {
      const t = line.trim();
      if (t) pool.push({ t, w: 9, style: 'galaxy', tag: '自定义语录' });
    }

    const filtered = pool.length > 1 ? pool.filter(q => q.t !== lastQuoteText) : pool;
    const totalW = filtered.reduce((sum, q) => sum + (q.w || 5), 0);
    let r = Math.random() * totalW;
    for (const q of filtered) {
      r -= (q.w || 5);
      if (r <= 0) { lastQuoteText = q.t; return q; }
    }
    lastQuoteText = filtered[0].t;
    return filtered[0];
  }

  // === Formatting helpers ===
  function fmtTok(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return String(n);
  }

  // === DOM refs ===
  const $ = id => document.getElementById(id);
  const EUNUCH_BANNER_SRC = 'assets/banner_yonghu_yingming.png';
  const EUNUCH_BANNER_RATIO = 320 / 760;
  const stage = $('stage');
  const panel = $('panel');
  const bubble = $('bubble');
  const eunuchBanner = $('eunuchBanner');
  const eunuchSubDepth = $('eunuchSubDepth');
  const eunuchSubMain = $('eunuchSubMain');
  const eunuchSubGlossText = $('eunuchSubGlossText');
  const tbQuotaView = $('tbQuotaView');
  const tbQuoteView = $('tbQuoteView');
  const tbTitle = $('tbTitle');
  const tbQuoteTag = $('tbQuoteTag');
  const tbQuoteText = $('tbQuoteText');
  const petWrap = $('petWrap');
  const petVisual = $('petVisual');
  const petImg = $('petImg');
  const ruaHand = $('ruaHand');
  const dizzyFx = $('dizzyFx');
  const petDot = $('petDot');
  const btnTogglePanel = $('btnTogglePanel');

  const EDGE_SNAP = 18;

  let currentState = null;
  let petSize = 132;
  let petX = null;
  let petY = null;
  let layoutSide = 'right'; // 'left' = pet on left (mirrored, bubble right), 'right' = pet on right (bubble left)
  let bubbleMode = 'closed'; // 'closed' | 'quota' | 'quote'
  let bubblePinned = false;
  let bubbleTimer = null;
  let ruaTimer = null;
  let dizzyTimer = null;
  let reboundAnim = null;
  let squishAnim = null;
  let quickSaveTimer = null;
  let shapeRaf = 0;
  let dragRaf = 0;
  let dragShapeExpanded = false;
  let isResizingPet = false;
  let lastModelsTodayKey = '';
  let lastModelsWeekKey = '';
  let settingsDirty = false;
  let rapidClicks = 0;
  let rapidTimer = null;

  // Pre-warm audio & layout cleanly on load

  // === Layout Engine (full workArea CSS positioning + native Win32 setShape!) ===
  function vpSize() {
    const w = window.innerWidth || currentState?.viewport?.width || 1920;
    const h = window.innerHeight || currentState?.viewport?.height || 1040;
    return { w, h };
  }

  function clampPetCoords(x, y, size = petSize) {
    const { w, h } = vpSize();
    return {
      x: Math.max(0, Math.min(Math.max(0, w - size), Math.round(x))),
      y: Math.max(0, Math.min(Math.max(0, h - size), Math.round(y)))
    };
  }

  function snapPetCoords(x, y, size = petSize) {
    const { w, h } = vpSize();
    let nx = x, ny = y;
    if (nx <= EDGE_SNAP) nx = 0;
    else if (w - (nx + size) <= EDGE_SNAP) nx = w - size;
    if (ny <= EDGE_SNAP) ny = 0;
    else if (h - (ny + size) <= EDGE_SNAP) ny = h - size;
    return clampPetCoords(nx, ny, size);
  }

  function getBubbleMetrics(size = petSize) {
    // Proportionally scaled comic thought bubble with readable min/max bounds
    const bw = Math.round(Math.max(248, Math.min(362, size * 1.82)));
    const bh = Math.round(bw * 700 / 1026);
    return { bw, bh };
  }

  function applyPetTransformOnly() {
    const { w } = vpSize();
    layoutSide = (petX + petSize / 2) < (w / 2) ? 'left' : 'right';
    stage.classList.toggle('side-left', layoutSide === 'left');
    stage.classList.toggle('side-right', layoutSide === 'right');

    petWrap.style.setProperty('--pet-size', petSize + 'px');
    petWrap.style.setProperty('--px', petX + 'px');
    petWrap.style.setProperty('--py', petY + 'px');
    petWrap.style.width = petSize + 'px';
    petWrap.style.height = petSize + 'px';
  }

  function layoutAll(options = {}) {
    const { skipPanelMove = false, skipShapeSync = false } = options;
    const { w, h } = vpSize();
    if (!Number.isFinite(petX) || !Number.isFinite(petY)) {
      petX = Math.max(0, w - petSize);
      petY = Math.max(0, h - petSize);
    }
    const clamped = clampPetCoords(petX, petY, petSize);
    petX = clamped.x;
    petY = clamped.y;

    // 1. Position Pet via GPU translate3d (exact 0px flush capability on all 4 edges!)
    applyPetTransformOnly();

    // 2a. Position Floating 3D "用戶英明！" + 3D Subtitle Banner cleanly above Qing hat (never mirrored!)
    const bannerVisible = Boolean(eunuchBanner && !eunuchBanner.classList.contains('hidden'));
    if (bannerVisible) {
      const banW = Math.round(Math.max(216, Math.min(368, petSize * 1.56)));
      const banH = Math.round(banW * EUNUCH_BANNER_RATIO);
      eunuchBanner.style.width = banW + 'px';
      // Head/hat center of 144%-wide eunuch sprite (whisk on outer side): right-side ~0.34*petSize, left-side ~0.66*petSize
      const headCenterX = layoutSide === 'right'
        ? (petX + petSize * 0.34)
        : (petX + petSize * 0.66);
      const banLeft = Math.max(6, Math.min(w - banW - 6, Math.round(headCenterX - banW / 2)));
      const hatTopY = petY - Math.round(petSize * 0.16);
      const banTop = Math.max(4, Math.min(h - banH - 4, Math.round(hatTopY - banH + Math.round(petSize * 0.04))));
      eunuchBanner.style.left = banLeft + 'px';
      eunuchBanner.style.top = banTop + 'px';
    }

    const sm = getSkinLayout(activeSkinKey);

    // 2b. Position Comic Thought Bubble with strict cat-ear & crown clearance (keep stationary during close fade-out!)
    if (bubbleMode !== 'closed') {
      const { bw, bh } = getBubbleMetrics(petSize);
      bubble.style.setProperty('--bw', bw + 'px');
      bubble.style.setProperty('--bh', bh + 'px');

      const sideNudge = Math.round(petSize * sm.sideNudge);
      let bLeft;
      if (layoutSide === 'right') {
        bLeft = Math.round((petX - 12 - sideNudge) - 0.431 * bw);
      } else {
        bLeft = Math.round((petX + petSize + 12 + sideNudge) - 0.569 * bw);
      }
      let bTop = Math.round((petY + petSize * sm.earAnchor) - 0.923 * bh);

      bLeft = Math.max(4, Math.min(w - bw - 4, bLeft));
      bTop = Math.max(4, Math.min(h - bh - 4, bTop));
      bubble.style.left = bLeft + 'px';
      bubble.style.top = bTop + 'px';
    }

    // 3. Position Head-Top Dashboard Panel directly ABOVE pet's head (locked during size slider!)
    if (!skipPanelMove && !panel.classList.contains('hidden')) {
      const pw = panel.offsetWidth || 316;
      const ph = panel.offsetHeight || 440;
      let pLeft = layoutSide === 'right'
        ? (petX + petSize - pw)
        : petX;
      pLeft = Math.max(8, Math.min(w - pw - 8, Math.round(pLeft)));

      const topOver = Math.round(petSize * sm.panelTopOver);
      let pTop = petY - topOver - ph - 10;
      if (pTop < 8) {
        pTop = Math.min(h - ph - 8, petY + petSize + 10);
      }
      pTop = Math.max(8, Math.round(pTop));
      panel.style.left = pLeft + 'px';
      panel.style.top = pTop + 'px';
    }

    if (!skipShapeSync) scheduleShapeSync();
  }

  function scheduleShapeSync() {
    if (dragShapeExpanded || isResizingPet) return;
    if (shapeRaf) return;
    shapeRaf = requestAnimationFrame(() => {
      shapeRaf = 0;
      syncWindowShapeNow();
    });
  }

  function expandShapeForResize() {
    const { w, h } = vpSize();
    const maxS = 248;
    const sm = getSkinLayout(activeSkinKey);
    const maxW = Math.ceil(maxS * sm.wideMult);
    const maxH = Math.ceil(maxS * sm.heightMult);
    // Cover full growth zone anchored at pet's current corner + panel rect -> ZERO setShape flicker while sliding!
    const rx = layoutSide === 'right' ? Math.max(0, Math.min(petX + petSize - maxW, w - maxW) - 16) : Math.max(0, petX - 16);
    const ry = Math.max(0, Math.min(petY + petSize - maxH, h - maxH) - 24);
    const rects = [{ x: rx, y: ry, width: maxW + 32, height: maxH + 32 }];
    if (!panel.classList.contains('hidden')) {
      const pr = panel.getBoundingClientRect();
      if (pr.width > 4 && pr.height > 4) {
        rects.push({ x: pr.left, y: pr.top, width: pr.width, height: pr.height });
      }
    }
    window.petAPI.setShape(rects);
  }

  function syncWindowShapeNow() {
    if (dragShapeExpanded || isResizingPet) return;
    const rects = [];
    // Tight clean region rects with room for 12% vertical stretch, 15% horizontal squish, and per-skin crown/hat/whisk overhang
    const sm = getSkinLayout(activeSkinKey);
    const padX = Math.ceil(petSize * 0.12);
    const extraLeft = (layoutSide === 'right') ? Math.ceil(petSize * sm.sideOver) : padX;
    const extraRight = (layoutSide === 'left') ? Math.ceil(petSize * sm.sideOver) : padX;
    const extraTop = (!ruaHand.classList.contains('hidden') || !dizzyFx.classList.contains('hidden'))
      ? Math.ceil(petSize * sm.topFx)
      : Math.ceil(petSize * sm.topBase);
    rects.push({
      x: petX - extraLeft,
      y: petY - extraTop,
      width: petSize + extraLeft + extraRight,
      height: petSize + extraTop + 2
    });

    // Bubble box when open
    if (bubbleMode !== 'closed') {
      const br = bubble.getBoundingClientRect();
      if (br.width > 4 && br.height > 4) {
        rects.push({
          x: br.left - 2,
          y: br.top - 2,
          width: br.width + 4,
          height: br.height + 4
        });
      }
    }

    // Floating 3D "用戶英明！" + subtitle banner box (un-transformed target layout coords so scale(0.45) frame-0 never shrinks setShape!)
    if (eunuchBanner && !eunuchBanner.classList.contains('hidden')) {
      const banW = parseFloat(eunuchBanner.style.width) || Math.round(Math.max(216, Math.min(368, petSize * 1.56)));
      const banH = Math.round(banW * EUNUCH_BANNER_RATIO);
      const banLeft = parseFloat(eunuchBanner.style.left) || 0;
      const banTop = parseFloat(eunuchBanner.style.top) || 0;
      rects.push({
        x: Math.max(0, Math.floor(banLeft - 26)),
        y: Math.max(0, Math.floor(banTop - 26)),
        width: Math.ceil(banW + 52),
        height: Math.ceil(banH + 46)
      });
    }

    // Head-top panel box when open (razor-tight, zero gray border box!)
    if (!panel.classList.contains('hidden')) {
      const pr = panel.getBoundingClientRect();
      if (pr.width > 4 && pr.height > 4) {
        rects.push({
          x: pr.left,
          y: pr.top,
          width: pr.width,
          height: pr.height
        });
      }
    }

    window.petAPI.setShape(rects);
  }

  window.addEventListener('resize', () => layoutAll());

  // === Bubble State Machine: closed <-> quota -> quote -> closed ===
  function openQuotaBubble(noticeText = '', autoHideMs = 0, pin = false) {
    closeEunuchBanner();
    bubbleMode = 'quota';
    bubblePinned = pin;
    tbQuotaView.classList.remove('hidden');
    tbQuoteView.classList.add('hidden');
    if (noticeText) {
      tbTitle.textContent = noticeText;
      tbTitle.classList.add('notice-mode');
    } else {
      tbTitle.textContent = 'Gemini 5h 额度';
      tbTitle.classList.remove('notice-mode');
    }
    bubble.classList.add('open');
    clearTimeout(bubbleTimer);
    if (autoHideMs > 0 && !bubblePinned) {
      bubbleTimer = setTimeout(() => {
        if (!bubblePinned) closeBubble();
      }, autoHideMs);
    }
    layoutAll();
  }

  function openQuoteBubble(quoteObj, autoHideMs = 0, pin = true, keepBanner = false) {
    if (!keepBanner) closeEunuchBanner();
    const q = quoteObj || pickRandomQuote();
    bubbleMode = 'quote';
    bubblePinned = pin;
    tbQuotaView.classList.add('hidden');
    tbQuoteView.classList.remove('hidden');

    if (q.tag) {
      tbQuoteTag.textContent = q.tag;
      tbQuoteTag.classList.remove('hidden');
    } else {
      tbQuoteTag.classList.add('hidden');
    }

    tbQuoteText.textContent = q.t;
    const len = Array.from(q.t).length;
    const sizeCls = q.style === 'big' || len <= 10 ? 'big' : (len >= 19 ? 'long' : '');
    const styleCls = (q.style && q.style !== 'big') ? q.style : '';
    tbQuoteText.className = ['tb-quote-text', sizeCls, styleCls].filter(Boolean).join(' ');

    tbQuoteView.classList.remove('pop-swap');
    void tbQuoteView.offsetWidth;
    tbQuoteView.classList.add('pop-swap');

    bubble.classList.add('open');
    clearTimeout(bubbleTimer);
    if (autoHideMs > 0 && !bubblePinned) {
      bubbleTimer = setTimeout(() => {
        if (!bubblePinned) closeBubble();
      }, autoHideMs);
    }
    layoutAll();
  }

  function closeBubble() {
    bubbleMode = 'closed';
    bubblePinned = false;
    clearTimeout(bubbleTimer);
    bubble.classList.remove('open');
    if (tempSkinOverride) {
      clearTempSkinOverride(true);
    }
    // Wait for staggered reverse close animation (~260ms) before shrinking Win32 shape!
    setTimeout(() => {
      if (bubbleMode === 'closed') syncWindowShapeNow();
    }, 280);
  }

  // Clicking bubble: quota -> random Gemini quote -> hide! (NEVER opens panel!)
  bubble.addEventListener('click', e => {
    e.stopPropagation();
    if (bubbleMode === 'quota') {
      if (currentState?.settings?.randomQuotesEnabled === false) {
        closeBubble();
      } else {
        playSlots(['press']);
        openQuoteBubble(pickRandomQuote(), 0, true);
      }
    } else if (bubbleMode === 'quote') {
      closeBubble();
    }
  });

  function openEunuchBanner(subLine) {
    if (!eunuchBanner) return;
    const line = subLine || EUNUCH_DONE_LINES[Math.floor(Math.random() * EUNUCH_DONE_LINES.length)];
    if (eunuchSubDepth) eunuchSubDepth.textContent = line;
    if (eunuchSubMain) eunuchSubMain.textContent = line;
    if (eunuchSubGlossText) eunuchSubGlossText.textContent = line;
    eunuchBanner.classList.remove('hidden', 'pop');
    void eunuchBanner.offsetWidth;
    eunuchBanner.classList.add('pop');
    layoutAll();
    syncWindowShapeNow();
  }

  function closeEunuchBanner() {
    if (!eunuchBanner || eunuchBanner.classList.contains('hidden')) return;
    eunuchBanner.classList.remove('pop');
    eunuchBanner.classList.add('hidden');
    syncWindowShapeNow();
  }

  if (eunuchBanner) {
    eunuchBanner.addEventListener('click', e => {
      e.stopPropagation();
      playSlots(['press']);
      closeEunuchBanner();
      if (bubbleMode !== 'closed') closeBubble();
      clearTempSkinOverride(true);
    });
  }

  // === Panel Toggle (opens directly above pet's head via ≡ button) ===
  function togglePanel(forceOpen) {
    const open = typeof forceOpen === 'boolean' ? forceOpen : panel.classList.contains('hidden');
    panel.classList.toggle('hidden', !open);
    btnTogglePanel.classList.toggle('active', open);
    if (open) {
      if (bubbleMode !== 'closed') closeBubble();
      closeEunuchBanner();
    }
    layoutAll();
    // Re-layout once rendered height settles
    requestAnimationFrame(() => layoutAll());
  }

  btnTogglePanel.addEventListener('click', e => {
    e.stopPropagation();
    togglePanel();
  });

  $('btnClosePanel').addEventListener('click', () => togglePanel(false));
  $('btnRefresh').addEventListener('click', async () => {
    const st = await window.petAPI.refreshNow();
    renderState(st);
    playSlots(['press', 'release']);
  });

  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-body').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      $('tab-' + btn.dataset.tab).classList.add('active');
      requestAnimationFrame(() => layoutAll());
    });
  });

  // === Pet Drag (120fps compositor translate3d, 1 setShape on drag start & drop!) + WAAPI Jelly Rebound ===
  let isDragging = false;
  let moved = false;
  let dragStartClientX = 0, dragStartClientY = 0;
  let dragStartPetX = 0, dragStartPetY = 0;
  let pendingDragX = 0, pendingDragY = 0;

  function triggerSquish() {
    petWrap.classList.add('squish');
    if (reboundAnim) { try { reboundAnim.cancel(); } catch (_) {} reboundAnim = null; }
    if (squishAnim) { try { squishAnim.cancel(); } catch (_) {} squishAnim = null; }
    // Snappy press-down squash held while mouse is down (zero CSS transition conflict!)
    squishAnim = petVisual.animate([
      { transform: 'scale(1, 1)' },
      { transform: 'scale(1.15, 0.82)' }
    ], {
      duration: 75,
      easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)',
      fill: 'forwards'
    });
  }

  function triggerRebound() {
    petWrap.classList.remove('squish');
    if (squishAnim) { try { squishAnim.cancel(); } catch (_) {} squishAnim = null; }
    if (reboundAnim) { try { reboundAnim.cancel(); } catch (_) {} reboundAnim = null; }
    // Juicy multi-bounce in-place rubber-ducky spring rebound on mouse release (zero vertical jump!)
    reboundAnim = petVisual.animate([
      { transform: 'scale(1.15, 0.82)', offset: 0 },
      { transform: 'scale(0.89, 1.12)', offset: 0.26 },
      { transform: 'scale(1.07, 0.93)', offset: 0.52 },
      { transform: 'scale(0.96, 1.04)', offset: 0.74 },
      { transform: 'scale(1.02, 0.98)', offset: 0.88 },
      { transform: 'scale(1, 1)', offset: 1 }
    ], {
      duration: 460,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
    });
  }

  petWrap.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    if (e.target && e.target.closest('#btnTogglePanel')) return;
    isDragging = true;
    moved = false;
    dragStartClientX = e.clientX;
    dragStartClientY = e.clientY;
    dragStartPetX = petX;
    dragStartPetY = petY;
    petWrap.setPointerCapture(e.pointerId);
    triggerSquish();
    playSlots(['press']);
  });

  petWrap.addEventListener('pointermove', e => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartClientX;
    const dy = e.clientY - dragStartClientY;
    if (!moved && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
      moved = true;
      // Close bubble/banner/panel cleanly when dragging across screen and expand shape ONCE for 120fps drag!
      if (bubbleMode !== 'closed') {
        bubbleMode = 'closed';
        bubblePinned = false;
        bubble.classList.remove('open');
      }
      if (eunuchBanner && !eunuchBanner.classList.contains('hidden')) {
        eunuchBanner.classList.remove('pop');
        eunuchBanner.classList.add('hidden');
      }
      if (!panel.classList.contains('hidden')) {
        panel.classList.add('hidden');
        btnTogglePanel.classList.remove('active');
      }
      dragShapeExpanded = true;
      const { w, h } = vpSize();
      window.petAPI.setShape([{ x: 0, y: 0, width: w, height: h }]);
    }
    if (moved) {
      pendingDragX = dragStartPetX + dx;
      pendingDragY = dragStartPetY + dy;
      if (!dragRaf) {
        dragRaf = requestAnimationFrame(() => {
          dragRaf = 0;
          const next = clampPetCoords(pendingDragX, pendingDragY, petSize);
          petX = next.x;
          petY = next.y;
          applyPetTransformOnly();
        });
      }
    }
  });

  function finishPointer(e) {
    if (!isDragging) return;
    isDragging = false;
    if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = 0; }
    try { petWrap.releasePointerCapture(e.pointerId); } catch (_) {}
    triggerRebound();
    playSlots(['release']);

    if (moved) {
      dragShapeExpanded = false;
      const snapped = snapPetCoords(petX, petY, petSize);
      petX = snapped.x;
      petY = snapped.y;
      layoutAll();
      syncWindowShapeNow();
      window.petAPI.savePetPos({ petX, petY, layoutSide });
      return;
    }

    // Track rapid click combo (3x = rua head pat, 6x = dizzy combo!)
    rapidClicks += 1;
    clearTimeout(rapidTimer);
    rapidTimer = setTimeout(() => { rapidClicks = 0; }, 1400);

    if (rapidClicks >= 6) {
      rapidClicks = 0;
      ruaHand.classList.add('hidden');
      dizzyFx.classList.remove('hidden');
      petWrap.classList.remove('dizzy');
      void petWrap.offsetWidth;
      petWrap.classList.add('dizzy');
      playSlots(['press', 'release', 'press', 'release']);
      clearTimeout(dizzyTimer);
      dizzyTimer = setTimeout(() => {
        dizzyFx.classList.add('hidden');
        petWrap.classList.remove('dizzy');
        syncWindowShapeNow();
      }, 1400);
      const dq = DIZZY_QUOTES[Math.floor(Math.random() * DIZZY_QUOTES.length)];
      if (!panel.classList.contains('hidden')) togglePanel(false);
      openQuoteBubble(dq, 0, true);
      return;
    }

    if (rapidClicks === 3) {
      ruaHand.classList.remove('hidden');
      clearTimeout(ruaTimer);
      ruaTimer = setTimeout(() => {
        ruaHand.classList.add('hidden');
        syncWindowShapeNow();
      }, 1450);
      const rq = RUA_QUOTES[Math.floor(Math.random() * RUA_QUOTES.length)];
      if (!panel.classList.contains('hidden')) togglePanel(false);
      openQuoteBubble(rq, 0, true);
      return;
    }

    // If 3D task-done banner is currently showing, clicking pet cleanly dismisses both banner & quote bubble
    if (eunuchBanner && !eunuchBanner.classList.contains('hidden')) {
      closeEunuchBanner();
      if (bubbleMode !== 'closed') closeBubble();
      clearTempSkinOverride(false);
      return;
    }

    // Normal single click on pet: open quota bubble, or close if already open
    if (bubbleMode === 'closed') {
      if (!panel.classList.contains('hidden')) togglePanel(false);
      const rem5 = currentState?.usage?.quotas?.fiveHourRemPct;
      const ctxUsedPct = currentState?.usage?.context?.usedPct || 0;
      let warn = '';
      if (typeof rem5 === 'number' && rem5 <= 20) warn = '5h 额度告急 ⚠';
      else if (ctxUsedPct >= 80) warn = '上下文紧张 · /compact';
      openQuotaBubble(warn, 0, true);
    } else {
      closeBubble();
    }
  }

  petWrap.addEventListener('pointerup', finishPointer);
  petWrap.addEventListener('pointercancel', finishPointer);

  function applyPetSkin(skinId, ignoreOverride = false) {
    const target = (!ignoreOverride && tempSkinOverride) ? tempSkinOverride : skinId;
    const key = PET_SKINS[target] ? target : 'classic';
    const changed = (key !== activeSkinKey || petImg.getAttribute('src') !== PET_SKINS[key]);
    activeSkinKey = key;
    petWrap.classList.toggle('skin-eunuch', key === 'eunuch');
    petWrap.classList.toggle('skin-prism', key === 'prism');
    petWrap.classList.toggle('skin-minister', key === 'minister');
    petWrap.classList.toggle('skin-emperor', key === 'emperor');
    if (changed) {
      petImg.setAttribute('src', PET_SKINS[key]);
      layoutAll();
    }
  }

  function clearTempSkinOverride(withBounce = false) {
    clearTimeout(eunuchDoneTimer);
    eunuchDoneTimer = null;
    closeEunuchBanner();
    if (!tempSkinOverride) return;
    const baseSkin = currentState?.settings?.petSkin || 'classic';
    const willChange = (tempSkinOverride !== baseSkin);
    tempSkinOverride = null;
    applyPetSkin(baseSkin, true);
    if (withBounce && willChange) triggerRebound();
  }

  function triggerEunuchDoneTransform(showCelebration = true) {
    clearTimeout(eunuchDoneTimer);
    // Silently close any open speech bubble so pure 3D sticker lettering owns the spotlight!
    if (bubbleMode !== 'closed') {
      bubbleMode = 'closed';
      bubblePinned = false;
      clearTimeout(bubbleTimer);
      bubble.classList.remove('open');
    }
    tempSkinOverride = 'eunuch';
    applyPetSkin('eunuch', true);
    if (showCelebration && panel.classList.contains('hidden')) {
      const line = EUNUCH_DONE_LINES[Math.floor(Math.random() * EUNUCH_DONE_LINES.length)];
      openEunuchBanner(line);
    }
    eunuchDoneTimer = setTimeout(() => clearTempSkinOverride(true), 7400);
  }

  // === Settings Form (zero-flicker live resize + lightweight instant pref save!) ===
  function scheduleQuickSave() {
    clearTimeout(quickSaveTimer);
    quickSaveTimer = setTimeout(() => {
      const patch = {
        petSkin: $('cfgPetSkin').value,
        soundPreset: $('cfgSoundPreset').value,
        soundVolume: Number($('cfgVolume').value) / 100,
        petSize,
        petX: Math.round(petX),
        petY: Math.round(petY),
        layoutSide,
        soundEnabled: $('cfgSoundOn').checked,
        notifyOnTaskDone: $('cfgNotifyDone').checked,
        eunuchOnDone: $('cfgEunuchOnDone').checked,
        followAntigravity: $('cfgFollowAgy').checked,
        randomQuotesEnabled: $('cfgRandomQuotes').checked,
        alwaysOnTop: $('cfgTop').checked
      };
      if (currentState) Object.assign(currentState.settings, patch);
      window.petAPI.saveUiPref(patch);
      settingsDirty = false;
    }, 180);
  }

  const sizeSlider = $('cfgSize');
  let resizeAnchorRight = false;
  let resizeAnchorBottom = false;

  function beginPetResize() {
    if (isResizingPet) return;
    isResizingPet = true;
    settingsDirty = true;
    const { w, h } = vpSize();
    resizeAnchorRight = (w - (petX + petSize)) <= EDGE_SNAP;
    resizeAnchorBottom = (h - (petY + petSize)) <= EDGE_SNAP;
    expandShapeForResize();
  }

  function endPetResize() {
    if (!isResizingPet) return;
    isResizingPet = false;
    layoutAll({ skipPanelMove: false, skipShapeSync: false });
    syncWindowShapeNow();
    scheduleQuickSave();
  }

  sizeSlider.addEventListener('pointerdown', beginPetResize);
  window.addEventListener('pointerup', endPetResize);
  sizeSlider.addEventListener('change', endPetResize);

  const instantIds = new Set(['cfgPetSkin', 'cfgVolume', 'cfgSoundPreset', 'cfgSoundOn', 'cfgNotifyDone', 'cfgEunuchOnDone', 'cfgFollowAgy', 'cfgRandomQuotes', 'cfgTop']);
  const cfgInputs = ['cfgPetSkin', 'cfgSoundPreset', 'cfgVolume', 'cfgSize', 'cfgSoundOn', 'cfgNotifyDone', 'cfgEunuchOnDone', 'cfgFollowAgy', 'cfgRandomQuotes', 'cfgTop', 'cfgCustomQuotes', 'cfgB5h', 'cfgBWeek', 'cfgCtxK', 'cfgExtOn', 'cfgExtUrl', 'cfgExtKey', 'cfgExtPath', 'cfgExtCur'];

  cfgInputs.forEach(id => {
    $(id).addEventListener('input', () => {
      settingsDirty = true;
      $('volLabel').textContent = $('cfgVolume').value + '%';
      $('sizeLabel').textContent = $('cfgSize').value + 'px';
      $('extFields').classList.toggle('hidden', !$('cfgExtOn').checked);
      if (id === 'cfgPetSkin') {
        clearTempSkinOverride(false);
        applyPetSkin($('cfgPetSkin').value, true);
        triggerRebound();
        scheduleQuickSave();
        return;
      }
      if (id === 'cfgSize') {
        if (!isResizingPet) beginPetResize();
        const { w, h } = vpSize();
        petSize = Math.max(80, Math.min(240, Number(sizeSlider.value) || 132));
        if (resizeAnchorRight) petX = Math.max(0, w - petSize);
        if (resizeAnchorBottom) petY = Math.max(0, h - petSize);
        const clamped = clampPetCoords(petX, petY, petSize);
        petX = clamped.x;
        petY = clamped.y;
        // Lock panel position & skip setShape during drag -> ZERO flicker!
        layoutAll({ skipPanelMove: true, skipShapeSync: true });
        return;
      }
      if (instantIds.has(id)) scheduleQuickSave();
    });
    $(id).addEventListener('change', () => {
      settingsDirty = true;
      $('extFields').classList.toggle('hidden', !$('cfgExtOn').checked);
      if (id === 'cfgPetSkin') {
        clearTempSkinOverride(false);
        applyPetSkin($('cfgPetSkin').value, true);
        triggerRebound();
      }
      if (instantIds.has(id)) scheduleQuickSave();
    });
  });

  function setOcrHint(msg, cls = '') {
    const el = $('ocrHint');
    if (!el) return;
    el.className = 'ocr-hint' + (cls ? ' ' + cls : '');
    el.textContent = msg;
  }

  function handleOcrResult(res, fromHotkey = false) {
    if (res && res.ok) {
      if (res.state) renderState(res.state);
      const p5 = typeof res.rem5hPct === 'number' ? `${res.rem5hPct}%` : '--';
      const pw = typeof res.remWeekPct === 'number' ? `${res.remWeekPct}%` : '--';
      setOcrHint(`✅ 已识屏同步官方额度：5h ${p5} / 本周 ${pw}`, 'ok');
      playSlots(['press', 'release']);
      triggerRebound();
      if (fromHotkey || panel.classList.contains('hidden')) {
        openQuotaBubble(`✦ 已同步官方 ${p5} 🦆`, 5000, false);
      }
      return;
    }
    const errMap = {
      USAGE_NOT_FOUND: '未识别到 Usage 弹窗，请先点开 Antigravity 左下角 Usage',
      QUOTA_NUMBERS_NOT_FOUND: '看到了 Usage 弹窗但没读到百分比，请完整露出弹窗再试',
      NO_CLIPBOARD_IMAGE: '剪贴板里没有图片，请先截图 Usage 弹窗再点',
      OCR_BUSY: '正在识屏中，请稍候…'
    };
    const msg = errMap[res?.error] || ('识屏失败：' + (res?.error || '未知错误'));
    setOcrHint('⚠ ' + msg, 'err');
    if (fromHotkey) {
      openQuoteBubble({ t: '请先悬停开左下角 Usage，再按 Ctrl+Shift+U 喵～', style: '' }, 3600, false);
    }
  }

  let ocrCountdownTimer = null;
  function triggerDelayedOcr(btnEl) {
    if (ocrCountdownTimer) return;
    let left = 3;
    const origText = btnEl ? btnEl.textContent : '';
    const tick = async () => {
      if (left > 0) {
        if (btnEl) btnEl.textContent = `点开Usage (${left}s)`;
        setOcrHint(`⏳ 请在 ${left} 秒内点开 Antigravity 左下角 Usage 弹窗…`);
        left -= 1;
        ocrCountdownTimer = setTimeout(tick, 1000);
        return;
      }
      ocrCountdownTimer = null;
      if (btnEl) btnEl.textContent = '识别中…';
      setOcrHint('🔍 正在离线识别官方 Usage 额度…');
      const res = await window.petAPI.ocrSync({ mode: 'window' });
      if (btnEl) btnEl.textContent = origText;
      handleOcrResult(res, false);
    };
    tick();
  }

  $('btnOcrDelay').addEventListener('click', () => triggerDelayedOcr($('btnOcrDelay')));
  $('btnOcrQuick').addEventListener('click', () => triggerDelayedOcr($('btnOcrDelay')));
  $('btnAgySync').addEventListener('click', async () => {
    const btn = $('btnAgySync');
    const hint = $('agyHint');
    if (btn) btn.textContent = '同步中…';
    if (hint) { hint.className = 'ocr-hint'; hint.textContent = '⚡ 正在通过官方 agy CLI 拉取实时云端额度…'; }
    const res = await window.petAPI.agySync();
    if (btn) btn.textContent = '⚡ 官方 CLI 直连刷新';
    if (res && res.state) renderState(res.state);
    if (res && res.ok) {
      playSlots(['press', 'release']);
      triggerRebound();
    } else if (hint) {
      hint.className = 'ocr-hint err';
      hint.textContent = '⚠ ' + (res?.error || '同步失败（请确认终端运行 agy 已登录）');
    }
  });
  $('btnOcrClip').addEventListener('click', async () => {
    setOcrHint('🔍 正在识别剪贴板截图…');
    const res = await window.petAPI.ocrSync({ mode: 'clipboard' });
    handleOcrResult(res, false);
  });
  window.addEventListener('paste', async e => {
    if (panel.classList.contains('hidden')) return;
    const items = e.clipboardData?.items;
    if (!items) return;
    const hasImg = Array.from(items).some(it => it.type && it.type.startsWith('image/'));
    if (!hasImg) return;
    setOcrHint('🔍 检测到粘贴截图，正在离线识别…');
    const res = await window.petAPI.ocrSync({ mode: 'clipboard' });
    handleOcrResult(res, false);
  });

  $('btnCalibrate').addEventListener('click', async () => {
    const p5 = $('cal5hPct').value.trim();
    const h5 = $('cal5hHrs').value.trim();
    const pw = $('calWeekPct').value.trim();
    const dw = $('calWeekDays').value.trim();
    const payload = {
      rem5hPct: p5 !== '' ? Number(p5) : NaN,
      reset5hHours: h5 !== '' ? Number(h5) : NaN,
      remWeekPct: pw !== '' ? Number(pw) : NaN,
      resetWeekHours: dw !== '' ? Number(dw) * 24 : NaN
    };
    settingsDirty = false;
    const st = await window.petAPI.calibrate(payload);
    renderState(st);
    setOcrHint('✅ 已手动锚定官方刻度，后续按 Gemini 算力加权自动追踪', 'ok');
    playSlots(['press', 'release']);
  });

  $('btnTestDuck').addEventListener('click', () => {
    if (currentState) {
      currentState.settings.soundPreset = $('cfgSoundPreset').value;
      currentState.settings.soundVolume = Number($('cfgVolume').value) / 100;
      currentState.settings.soundEnabled = true;
    }
    playSlots(['press', 'release']);
    triggerRebound();
  });

  $('btnSaveCfg').addEventListener('click', async () => {
    const patch = {
      petSkin: $('cfgPetSkin').value,
      soundPreset: $('cfgSoundPreset').value,
      soundVolume: Number($('cfgVolume').value) / 100,
      petSize: Number($('cfgSize').value),
      soundEnabled: $('cfgSoundOn').checked,
      notifyOnTaskDone: $('cfgNotifyDone').checked,
      eunuchOnDone: $('cfgEunuchOnDone').checked,
      followAntigravity: $('cfgFollowAgy').checked,
      randomQuotesEnabled: $('cfgRandomQuotes').checked,
      customQuotes: $('cfgCustomQuotes').value,
      alwaysOnTop: $('cfgTop').checked,
      budget5hTokens: Math.max(100000, Math.round(Number($('cfgB5h').value || 5.7) * 1e6)),
      budgetWeeklyTokens: Math.max(100000, Math.round(Number($('cfgBWeek').value || 27.7) * 1e6)),
      contextLimitTokens: Math.max(0, Math.round((Number($('cfgCtxK').value) || 0) * 1000)),
      externalApiEnabled: $('cfgExtOn').checked,
      externalApiUrl: $('cfgExtUrl').value.trim(),
      externalApiKey: $('cfgExtKey').value.trim(),
      externalApiBalancePath: $('cfgExtPath').value.trim() || 'balance_infos.0.total_balance',
      externalApiCurrency: $('cfgExtCur').value.trim() || 'CNY'
    };
    settingsDirty = false;
    const st = await window.petAPI.saveSettings(patch);
    renderState(st);
    playSlots(['press', 'release']);
    const btn = $('btnSaveCfg');
    btn.textContent = '已保存 ✓';
    setTimeout(() => { btn.textContent = '保存设置'; }, 1400);
  });

  function resetToBottomRight() {
    const { w, h } = vpSize();
    petX = Math.max(0, w - petSize);
    petY = Math.max(0, h - petSize);
    layoutAll();
    window.petAPI.savePetPos({ petX, petY, layoutSide });
  }

  $('btnResetPos').addEventListener('click', resetToBottomRight);
  $('btnQuit').addEventListener('click', () => window.petAPI.quit());

  // === Render State ===
  function renderModels(containerId, byModel) {
    const entries = Object.entries(byModel || {}).sort((a, b) => b[1].total - a[1].total);
    const key = JSON.stringify(entries);
    if (containerId === 'modelsTodayList') {
      if (key === lastModelsTodayKey) return;
      lastModelsTodayKey = key;
    } else {
      if (key === lastModelsWeekKey) return;
      lastModelsWeekKey = key;
    }
    const el = $(containerId);
    if (!entries.length) {
      el.innerHTML = '<div class="model-item"><div class="model-item-sub">暂无记录</div></div>';
      return;
    }
    el.innerHTML = entries.map(([name, m]) => `
      <div class="model-item">
        <div class="model-item-top">
          <span>${name}</span>
          <span>${fmtTok(m.total)}</span>
        </div>
        <div class="model-item-sub">${m.calls} 次 · 输入 ${fmtTok(m.input)} · 缓存 ${fmtTok(m.cached)} · 输出 ${fmtTok(m.output)}</div>
      </div>
    `).join('');
  }

  function renderState(st, isInitial = false) {
    if (!st) return;
    currentState = st;
    const { settings, usage, agentStatus } = st;

    if (isInitial || !settingsDirty) {
      petSize = Math.max(80, Math.min(240, Number(settings.petSize) || 132));
      applyPetSkin(settings.petSkin || 'classic');
    }

    if (isInitial) {
      const { w, h } = vpSize();
      if (Number.isFinite(settings.petX) && Number.isFinite(settings.petY)) {
        petX = settings.petX;
        petY = settings.petY;
      } else {
        // Default flush bottom-right corner
        petX = Math.max(0, w - petSize);
        petY = Math.max(0, h - petSize);
      }
      layoutAll();
    }

    // Status badge & pet animation
    const sState = agentStatus?.state || 'idle';
    $('statusBadge').className = 'status-badge ' + sState;
    $('statusBadge').textContent = agentStatus?.label || '待命中';
    petDot.className = 'pet-dot ' + sState;
    petWrap.classList.toggle('thinking', sState === 'running');

    // Overview numbers
    $('todayTotal').textContent = fmtTok(usage.today.total) + ' tok';
    $('todayIn').textContent = fmtTok(usage.today.input);
    $('todayCache').textContent = fmtTok(usage.today.cached);
    $('todayOut').textContent = fmtTok(usage.today.output);
    $('lastTurnTotal').textContent = usage.latestRecord ? ('+' + fmtTok(usage.latestRecord.total)) : '+0';
    $('activeModel').textContent = usage.latestRecord?.model || usage.activeConv?.model || 'Gemini';

    // 2 Quota bars (Official `agy` CLI live sync primary -> OCR/calibrated weighted fallback)
    const c5Text = usage.cycles?.fiveHourResetText || '滚动 5h';
    const cWText = usage.cycles?.weeklyResetText || '滚动 7d';
    const is5hLive = Boolean(usage.quotas.fiveHourOfficial);
    const isWeekLive = Boolean(usage.quotas.weeklyOfficial);
    const srcTag = usage.quotas.lastCalSource === 'ocr' ? '识屏锚定' : '已锚定·加权';

    const q5hTagEl = $('q5hTag');
    q5hTagEl.textContent = is5hLive ? '官方实时' : (usage.quotas.fiveHourAnchored ? srcTag : 'Gemini加权');
    q5hTagEl.classList.toggle('live', is5hLive);
    $('q5hText').textContent = usage.quotas.fiveHourRemPct + '%';
    $('q5hBar').style.width = usage.quotas.fiveHourRemPct + '%';
    $('q5hSub').textContent = is5hLive
      ? `官方直连 · 5h本机 ${fmtTok(usage.window5h.geminiTotal ?? usage.window5h.total)} · ${c5Text}`
      : `Gemini 池已用 ${fmtTok(usage.window5h.geminiTotal ?? usage.window5h.total)} · ${c5Text}`;

    const qWeekTagEl = $('qWeekTag');
    qWeekTagEl.textContent = isWeekLive ? '官方实时' : (usage.quotas.weeklyAnchored ? srcTag : 'Gemini加权');
    qWeekTagEl.classList.toggle('live', isWeekLive);
    $('qWeekText').textContent = usage.quotas.weeklyRemPct + '%';
    $('qWeekBar').style.width = usage.quotas.weeklyRemPct + '%';
    $('qWeekSub').textContent = isWeekLive
      ? `官方直连 · 本周本机 ${fmtTok(usage.week.geminiTotal ?? usage.week.total)} · ${cWText}`
      : `Gemini 池本周已用 ${fmtTok(usage.week.geminiTotal ?? usage.week.total)} · ${cWText}`;

    // Compact Claude / GPT official pool card (shown only when `agy` returns third-party buckets)
    const tpCard = $('thirdPartyCard');
    const tp = usage.quotas.thirdParty;
    if (tpCard && tp && (tp.weekly || tp.fiveHour)) {
      tpCard.classList.remove('hidden');
      const wStr = tp.weekly && typeof tp.weekly.remPct === 'number' ? `本周剩 ${tp.weekly.remPct}%` : '';
      const hStr = tp.fiveHour
        ? (tp.fiveHour.disabled ? '5h 已暂停' : (typeof tp.fiveHour.remPct === 'number' ? `5h 剩 ${tp.fiveHour.remPct}%` : ''))
        : '';
      $('thirdPartyVal').textContent = [hStr, wStr].filter(Boolean).join(' · ') || '--';
    } else if (tpCard) {
      tpCard.classList.add('hidden');
    }

    // Settings official `agy` CLI status hint
    const agyHint = $('agyHint');
    if (agyHint) {
      const agySt = usage.quotas.agyStatus;
      if (is5hLive || isWeekLive) {
        const agoSec = Math.max(0, Math.round((Date.now() - (usage.quotas.lastCalAt || Date.now())) / 1000));
        const agoStr = agoSec < 60 ? `${agoSec}秒前` : `${Math.round(agoSec / 60)}分钟前`;
        agyHint.className = 'ocr-hint ok';
        agyHint.textContent = `✅ 官方 agy CLI 已直连（零误差 · ${agoStr}同步，任务完成 & 每90秒自动刷新）`;
      } else if (agySt && agySt.reason === 'AUTH_REQUIRED') {
        agyHint.className = 'ocr-hint err';
        agyHint.textContent = '⚠ 检测到 agy CLI 但未登录：在终端运行 agy 授权一次即可免校准直连';
      } else if (agySt && agySt.reason === 'NOT_INSTALLED') {
        agyHint.className = 'ocr-hint';
        agyHint.textContent = '未检测到 agy CLI，当前使用本地加权 + 识屏校准模式';
      } else if (agySt && agySt.error) {
        agyHint.className = 'ocr-hint err';
        agyHint.textContent = `⚠ 官方直连暂不可用：${agySt.error}`;
      }
    }

    // Current active session context usage & remaining capacity
    const ctx = usage.context || { used: 0, limit: 1000000, remaining: 1000000, usedPct: 0, remPct: 100, isCustom: false };
    const ctxWarn = ctx.usedPct >= 80;
    $('qCtxTag').textContent = ctx.isCustom ? '自定义上限' : '按模型映射';
    $('qCtxText').textContent = ctx.remPct + '%';
    $('qCtxText').classList.toggle('warn', ctxWarn);
    $('qCtxBar').style.width = ctx.remPct + '%';
    $('qCtxBar').className = 'bar-fill ' + (ctxWarn ? 'bar-warn' : 'bar-cyan');
    $('qCtxSub').textContent = ctxWarn
      ? `当前会话已用 ${fmtTok(ctx.used)} / ${fmtTok(ctx.limit)} · 剩余 ${fmtTok(ctx.remaining)}（建议 /compact）`
      : `当前会话已用 ${fmtTok(ctx.used)} / ${fmtTok(ctx.limit)} · 剩余 ${fmtTok(ctx.remaining)}`;

    // Comic Thought Bubble live values + low-quota & high-context color alerts
    const pctEl = $('tb5hPct');
    pctEl.textContent = usage.quotas.fiveHourRemPct + '%';
    pctEl.classList.toggle('low-warn', usage.quotas.fiveHourRemPct <= 20);
    const subEl = $('tbSub');
    const ctxRemInt = Math.round(ctx.remPct);
    subEl.textContent = ctxWarn
      ? `本周 ${usage.quotas.weeklyRemPct}% · 上下文 ${ctxRemInt}% ⚠`
      : `本周 ${usage.quotas.weeklyRemPct}% · 上下文 ${ctxRemInt}%`;
    subEl.classList.toggle('ctx-warn', ctxWarn);
    $('tbReset').textContent = c5Text.replace(' 后重置', '');

    // External API balance
    const extCard = $('extBalanceCard');
    if (settings.externalApiEnabled && usage.externalBalance) {
      extCard.classList.remove('hidden');
      $('extBalanceVal').textContent = usage.externalBalance.ok
        ? `${usage.externalBalance.currency} ${usage.externalBalance.value}`
        : `查询失败: ${usage.externalBalance.error || ''}`;
    } else {
      extCard.classList.add('hidden');
    }

    $('convInfo').textContent = `本机实时统计 · ${usage.conversationCount} 个会话`;
    $('costRef').textContent = `今日API参考估值 $${usage.today.costUsd.toFixed(2)}`;

    renderModels('modelsTodayList', usage.today.byModel);
    renderModels('modelsWeekList', (usage.rolling7d || usage.week).byModel);

    // Sync settings form only if user isn't currently editing
    if (!settingsDirty) {
      $('cfgPetSkin').value = PET_SKINS[settings.petSkin] ? settings.petSkin : 'classic';
      $('cfgSoundPreset').value = settings.soundPreset || 'duck';
      $('cfgVolume').value = Math.round((settings.soundVolume ?? 0.9) * 100);
      $('volLabel').textContent = $('cfgVolume').value + '%';
      $('cfgSize').value = petSize;
      $('sizeLabel').textContent = petSize + 'px';
      $('cfgSoundOn').checked = settings.soundEnabled !== false;
      $('cfgNotifyDone').checked = settings.notifyOnTaskDone !== false;
      $('cfgEunuchOnDone').checked = settings.eunuchOnDone !== false;
      $('cfgFollowAgy').checked = settings.followAntigravity !== false;
      $('cfgRandomQuotes').checked = settings.randomQuotesEnabled !== false;
      $('cfgCustomQuotes').value = settings.customQuotes || '';
      $('cfgTop').checked = settings.alwaysOnTop !== false;
      $('cfgB5h').value = (settings.budget5hTokens / 1e6).toFixed(1);
      $('cfgBWeek').value = (settings.budgetWeeklyTokens / 1e6).toFixed(1);
      $('cfgCtxK').value = settings.contextLimitTokens > 0 ? Math.round(settings.contextLimitTokens / 1000) : '';
      $('cfgExtOn').checked = Boolean(settings.externalApiEnabled);
      $('extFields').classList.toggle('hidden', !settings.externalApiEnabled);
      $('cfgExtUrl').value = settings.externalApiUrl || '';
      $('cfgExtKey').value = settings.externalApiKey || '';
      $('cfgExtPath').value = settings.externalApiBalancePath || 'balance_infos.0.total_balance';
      $('cfgExtCur').value = settings.externalApiCurrency || 'CNY';
    }
  }

  // === Hook Events from Antigravity ===
  window.petAPI.onState(st => renderState(st, false));
  window.petAPI.onOcrSynced(res => handleOcrResult(res, true));

  window.petAPI.onHookEvent(ev => {
    // PreInvocation ('start'): NO intrusive bubble popup! Only gentle breathing + purple dot via renderState.
    if (ev.event === 'done') {
      if (currentState?.settings?.notifyOnTaskDone !== false) {
        playSlots(['press', 'release']);
      }
      triggerRebound();
      const showB = currentState?.settings?.showBubbleOnDone !== false && panel.classList.contains('hidden');
      if (currentState?.settings?.eunuchOnDone !== false) {
        triggerEunuchDoneTransform(showB);
      } else if (showB) {
        const notice = DONE_NOTICES[Math.floor(Math.random() * DONE_NOTICES.length)];
        openQuotaBubble(notice, 6500, false);
      }
    } else if (ev.event === 'error') {
      if (currentState?.settings?.notifyOnTaskDone !== false) {
        playSlots(['press', 'release']);
      }
      triggerRebound();
      if (currentState?.settings?.showBubbleOnDone !== false && panel.classList.contains('hidden')) {
        openQuotaBubble('✦ 任务报错啦！', 6500, false);
      }
    }
  });

  window.petAPI.onTogglePanel(() => togglePanel());
  window.petAPI.onResetPosCmd(() => resetToBottomRight());
  window.petAPI.onTestSound(() => {
    playSlots(['press', 'release']);
    triggerRebound();
    if (panel.classList.contains('hidden')) {
      openQuotaBubble('✦ 嘎嘎测试 🦆', 3500, false);
    }
  });

  // Initial load: pre-warm audio, skins & 3D banner for 0ms instant transform, position pet cleanly
  prewarmAudio();
  [...Object.values(PET_SKINS), EUNUCH_BANNER_SRC].forEach(u => { const im = new Image(); im.src = u; });
  window.petAPI.getState().then(st => {
    renderState(st, true);
    openQuotaBubble('✦ 哈基米上线 ✨', 4000, false);
  });
})();
