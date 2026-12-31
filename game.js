const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const VIEW_W = 1200;
const VIEW_H = 675;
const GROUND_Y = 565;
const GRAVITY = 1850;
const STAGE_LEFT = 80;
const STAGE_RIGHT = 1120;

let scaleFactor = 1, offsetX = 0, offsetY = 0;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = window.innerWidth, ch = window.innerHeight;
  canvas.width = cw * dpr;
  canvas.height = ch * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  scaleFactor = Math.min(cw / VIEW_W, ch / VIEW_H);
  offsetX = (cw - VIEW_W * scaleFactor) * 0.5;
  offsetY = (ch - VIEW_H * scaleFactor) * 0.5;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let selectedCharId = null;
let selectedStageId = STAGES[0].id;
let selectedDiffId = 'normal';
let gameMode = 'versus'; // 'versus' | 'campaign'
let campaignStageIdx = 0;
const CAMPAIGN_SAVE_KEY = 'family_fighter_campaign_v15';

function loadCampaignProgress() {
  try {
    const raw = localStorage.getItem(CAMPAIGN_SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return { cleared: [] };
}

function saveCampaignCleared(stageId) {
  const data = loadCampaignProgress();
  if (!data.cleared.includes(stageId)) data.cleared.push(stageId);
  localStorage.setItem(CAMPAIGN_SAVE_KEY, JSON.stringify(data));
}

function resetCampaignProgress() {
  localStorage.removeItem(CAMPAIGN_SAVE_KEY);
  campaignStageIdx = 0;
  selectedStageId = STAGES[0].id;
  renderCampaignGrid();
}
let gamePhase = 'select'; // select, intro, fight, paused, ko, end
let prevPhaseBeforePause = 'fight';
let roundNum = 1;
let roundTimer = 99;
let phaseTimer = 0;
let shakeTimer = 0, shakePower = 0;
let hitstopTimer = 0;
let p1Wins = 0, p2Wins = 0;
let p1 = null, p2 = null;
let projectiles = [];
let particles = [];
let time = 0;

const CHAR_SHEETS = {};
const CHAR_PORTRAITS = {};

function extractPortrait(sheet, fDef) {
  try {
    const cols = fDef.cols || 3;
    const rows = fDef.rows || 2;
    const fw = sheet.width / cols;
    const fh = sheet.height / rows;
    const cropTop = fDef.cropTop !== undefined ? fDef.cropTop : 0.06;
    const cropHeight = fDef.cropHeight !== undefined ? fDef.cropHeight : 0.85;

    const headSize = Math.min(fw * 0.62, fh * cropHeight * 0.56);
    const sx = fw * 0.5 - headSize * 0.5;
    const sy = fh * cropTop + fh * cropHeight * 0.02;

    const off = document.createElement('canvas');
    off.width = 128;
    off.height = 128;
    const octx = off.getContext('2d');
    octx.drawImage(sheet, sx, sy, headSize, headSize, 0, 0, 128, 128);
    return off.toDataURL('image/png');
  } catch (e) {
    return null;
  }
}

function updateCardPortrait(id, dataUrl) {
  const box = document.querySelector(`.char-avatar[data-id="${id}"]`);
  if (!box || !dataUrl) return;
  box.innerHTML = `<img src="${dataUrl}" class="char-avatar-img" alt="${id}" />`;
}

const STAGE_IMGS = {};
let PROJ_SHEET = null;

function preloadAssets() {
  FIGHTERS.forEach(f => {
    const img = new Image();
    img.onload = () => {
      CHAR_SHEETS[f.id] = img;
      const pUrl = extractPortrait(img, f);
      if (pUrl) {
        CHAR_PORTRAITS[f.id] = pUrl;
        updateCardPortrait(f.id, pUrl);
      }
    };
    img.onerror = () => {};
    img.src = f.sheet;
  });

  function loadStageImg(st, cb) {
    if (STAGE_IMGS[st.id]) { if (cb) cb(STAGE_IMGS[st.id]); return; }
    const tryLoad = (idx) => {
      if (idx >= st.file.length) { if (cb) cb(null); return; }
      const img = new Image();
      img.onload = () => { STAGE_IMGS[st.id] = img; if (cb) cb(img); };
      img.onerror = () => tryLoad(idx + 1);
      img.src = st.file[idx];
    };
    tryLoad(0);
  }
  window.loadStageImg = loadStageImg;
  STAGES.forEach(st => loadStageImg(st));

  // 載入 4 合 1 手繪砲彈特效圖 (火炮 / 得得 / 阿飯 / 阿佩)
  const pImg = new Image();
  pImg.onload = () => { PROJ_SHEET = pImg; };
  pImg.onerror = () => {};
  pImg.src = './images/projectiles_sheet.png';
  const p2Img = new Image();
  p2Img.onload = () => { window.PROJ2_SHEET = p2Img; };
  p2Img.onerror = () => {};
  p2Img.src = './images/projectiles2_sheet.png';
}
preloadAssets();

function drawFighterSheet(sheet, fDef, state) {
  const cols = fDef.cols || 3;
  const rows = fDef.rows || 2;
  const fw = sheet.width / cols;
  const fh = sheet.height / rows;
  let idx = 0;
  if (state === 'idle' || state === 'block') idx = 0;
  else if (state === 'walk' || state === 'jump') idx = 1;
  else if (state === 'light') idx = 2;
  else if (state === 'heavy') idx = 3;
  else if (state === 'super') idx = 4;
  else if (state === 'hurt' || state === 'ko') idx = 5;

  const col = idx % cols;
  const row = Math.floor(idx / cols);
  const cropTop = fDef.cropTop !== undefined ? fDef.cropTop : 0.06;
  const cropHeight = fDef.cropHeight !== undefined ? fDef.cropHeight : 0.85;
  const sx = col * fw;
  const sy = row * fh + fh * cropTop;
  const sh = fh * cropHeight;
  const drawHeight = fDef.drawHeight || 175;
  const dw = (fw / sh) * drawHeight;

  ctx.drawImage(sheet, sx, sy, fw, sh, -dw * 0.5, -drawHeight + 16, dw, drawHeight);
}

const keys = {};
const justPressed = {};
window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'Escape' && (gamePhase === 'fight' || gamePhase === 'intro' || gamePhase === 'paused')) {
    togglePause();
    return;
  }
  if (!keys[e.code]) justPressed[e.code] = true;
  keys[e.code] = true;
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

document.querySelectorAll('.touch-btn').forEach(btn => {
  const code = btn.getAttribute('data-key');
  const down = (e) => { e.preventDefault(); SoundFX.init(); if (!keys[code]) justPressed[code] = true; keys[code] = true; };
  const up = (e) => { e.preventDefault(); keys[code] = false; };
  btn.addEventListener('touchstart', down, { passive: false });
  btn.addEventListener('touchend', up, { passive: false });
  btn.addEventListener('mousedown', down);
  btn.addEventListener('mouseup', up);
});

const selectScreen = document.getElementById('select-screen');
const pauseScreen = document.getElementById('pause-screen');
const endScreen = document.getElementById('end-screen');
const hudLayer = document.getElementById('hud-layer');
const touchControls = document.getElementById('touch-controls');
const btnStart = document.getElementById('btn-start');
const charGrid = document.getElementById('char-grid');
const stageGrid = document.getElementById('stage-grid');
const diffGrid = document.getElementById('diff-grid');
const announcerBanner = document.getElementById('announcer-banner');
const announcerText = document.getElementById('announcer-text');
const announcerSub = document.getElementById('announcer-sub');
const btnModeVersus = document.getElementById('btn-mode-versus');
const btnModeCampaign = document.getElementById('btn-mode-campaign');
const versusStagePicker = document.getElementById('versus-stage-picker');
const campaignStagePicker = document.getElementById('campaign-stage-picker');
const campaignGrid = document.getElementById('campaign-grid');
const campaignProgressText = document.getElementById('campaign-progress-text');
const modeSubtitle = document.getElementById('mode-subtitle');
const btnNextStage = document.getElementById('btn-next-stage');

function setGameMode(mode) {
  gameMode = mode;
  btnModeVersus.classList.toggle('selected', mode === 'versus');
  btnModeCampaign.classList.toggle('selected', mode === 'campaign');
  versusStagePicker.classList.toggle('hidden', mode !== 'versus');
  campaignStagePicker.classList.toggle('hidden', mode !== 'campaign');
  if (mode === 'versus') {
    modeSubtitle.textContent = '自由對戰：選擇角色與專屬場景，電腦將隨機挑選對手！';
    btnStart.textContent = '開始對戰';
  } else {
    modeSubtitle.textContent = '關卡挑戰：依序挑戰 10 個角色鎮守的主場，打贏解鎖下一關！';
    btnStart.textContent = '挑戰本關';
    renderCampaignGrid();
  }
}

function renderCampaignGrid() {
  if (!campaignGrid) return;
  const prog = loadCampaignProgress();
  const clearedCount = prog.cleared.length;
  campaignProgressText.textContent = `${clearedCount} / ${STAGES.length}`;
  campaignGrid.innerHTML = '';

  STAGES.forEach((st, idx) => {
    const isCleared = prog.cleared.includes(st.id);
    const isUnlocked = idx === 0 || isCleared || prog.cleared.includes(STAGES[idx - 1].id);
    const bossDef = FIGHTERS.find(f => f.id === st.bossId) || FIGHTERS[0];
    const btn = document.createElement('button');
    btn.className = 'campaign-btn' + (isCleared ? ' cleared' : '') + (!isUnlocked ? ' locked' : '') + (idx === campaignStageIdx && isUnlocked ? ' selected' : '');
    btn.disabled = !isUnlocked;
    btn.innerHTML = `
      <span class="c-num">STAGE ${idx + 1} ${isCleared ? '✅' : (!isUnlocked ? '🔒' : '')}</span>
      <span>${st.name}</span>
      <span class="c-boss">守關：${bossDef.emoji}${bossDef.name}</span>
    `;
    if (isUnlocked) {
      btn.addEventListener('click', () => {
        SoundFX.init(); SoundFX.block();
        campaignStageIdx = idx;
        selectedStageId = st.id;
        if (window.loadStageImg) window.loadStageImg(st);
        renderCampaignGrid();
      });
    }
    campaignGrid.appendChild(btn);
  });
}

btnModeVersus.addEventListener('click', () => { SoundFX.init(); SoundFX.block(); setGameMode('versus'); });
btnModeCampaign.addEventListener('click', () => { SoundFX.init(); SoundFX.block(); setGameMode('campaign'); });
document.getElementById('btn-reset-campaign').addEventListener('click', () => {
  SoundFX.init();
  resetCampaignProgress();
});

function togglePause(forcePause) {
  if (gamePhase === 'select' || gamePhase === 'end' || gamePhase === 'ko') return;
  const shouldPause = forcePause !== undefined ? forcePause : gamePhase !== 'paused';
  if (shouldPause) {
    prevPhaseBeforePause = gamePhase;
    gamePhase = 'paused';
    pauseScreen.classList.remove('hidden');
  } else {
    gamePhase = prevPhaseBeforePause;
    pauseScreen.classList.add('hidden');
  }
}

function goToSelectScreen() {
  gamePhase = 'select';
  pauseScreen.classList.add('hidden');
  endScreen.classList.add('hidden');
  hudLayer.classList.add('hidden');
  touchControls.classList.add('hidden');
  announcerBanner.classList.add('hidden');
  selectScreen.classList.remove('hidden');
  if (gameMode === 'campaign') renderCampaignGrid();
}

function exitGame() {
  goToSelectScreen();
  // 清空目前選角，回到剛進入遊戲的乾淨首頁狀態
  selectedCharId = null;
  document.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
  btnStart.disabled = true;
}

document.getElementById('btn-pause').addEventListener('click', () => togglePause(true));
document.getElementById('btn-hud-reselect').addEventListener('click', goToSelectScreen);
document.getElementById('btn-exit').addEventListener('click', exitGame);
document.getElementById('btn-resume').addEventListener('click', () => togglePause(false));
document.getElementById('btn-pause-reselect').addEventListener('click', goToSelectScreen);
document.getElementById('btn-pause-exit').addEventListener('click', exitGame);
document.getElementById('btn-reselect').addEventListener('click', goToSelectScreen);
document.getElementById('btn-end-exit').addEventListener('click', exitGame);

function buildCharSelect() {
  charGrid.innerHTML = '';
  FIGHTERS.forEach(f => {
    const card = document.createElement('div');
    card.className = 'char-card';
    card.innerHTML = `
      <div class="char-avatar" data-id="${f.id}" style="background:${f.color}22;">${CHAR_PORTRAITS[f.id] ? `<img src="${CHAR_PORTRAITS[f.id]}" class="char-avatar-img" alt="${f.name}" />` : f.emoji}</div>
      <div class="char-title">${f.name}</div>
      <div class="char-style">${f.style}</div>
      <div class="char-moves">
        <div>輕：${f.lightName}</div>
        <div>重：${f.heavyName}</div>
        <div>必：${f.superName}</div>
      </div>
    `;
    card.addEventListener('click', () => {
      SoundFX.init(); SoundFX.block();
      document.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedCharId = f.id;
      btnStart.disabled = false;
    });
    charGrid.appendChild(card);
  });

  stageGrid.innerHTML = '';
  STAGES.forEach((st, idx) => {
    const b = document.createElement('button');
    b.className = 'stage-btn' + (idx === 0 ? ' selected' : '');
    b.textContent = st.name;
    b.addEventListener('click', () => {
      SoundFX.init(); SoundFX.block();
      document.querySelectorAll('.stage-btn').forEach(x => x.classList.remove('selected'));
      b.classList.add('selected');
      selectedStageId = st.id;
      if (window.loadStageImg) window.loadStageImg(st);
    });
    stageGrid.appendChild(b);
  });

  if (diffGrid) {
    diffGrid.innerHTML = '';
    DIFFICULTIES.forEach(df => {
      const b = document.createElement('button');
      b.className = 'stage-btn' + (df.id === selectedDiffId ? ' selected' : '');
      b.textContent = df.name;
      b.addEventListener('click', () => {
        SoundFX.init(); SoundFX.block();
        diffGrid.querySelectorAll('.stage-btn').forEach(x => x.classList.remove('selected'));
        b.classList.add('selected');
        selectedDiffId = df.id;
      });
      diffGrid.appendChild(b);
    });
  }
}
buildCharSelect();

function showAnnounce(main, sub = '', duration = 1.2) {
  if (main !== 'K.O.!' && main !== 'TIME OVER') {
    announcerSub.style.background = 'linear-gradient(135deg, rgba(201, 94, 44, 0.94), rgba(139, 58, 28, 0.94))';
  }
  announcerText.textContent = main;
  announcerSub.textContent = sub;
  announcerBanner.classList.remove('hidden');
  if (duration > 0) {
    setTimeout(() => {
      if (announcerText.textContent === main) announcerBanner.classList.add('hidden');
    }, duration * 1000);
  }
}

function createFighter(def, x, facing, isCpu) {
  return {
    def, isCpu, x, y: GROUND_Y, vx: 0, vy: 0, facing,
    hp: def.maxHp, maxHp: def.maxHp, sp: 30,
    state: 'idle', stateTimer: 0, hitDone: false, flashTimer: 0,
    aiTimer: 0.4, aiAction: 'approach'
  };
}

function startMatch() {
  const p1Def = FIGHTERS.find(f => f.id === selectedCharId) || FIGHTERS[0];
  let p2Def;
  let bossHpMult = 1.0;

  if (gameMode === 'campaign') {
    const st = STAGES[campaignStageIdx] || STAGES[0];
    selectedStageId = st.id;
    if (window.loadStageImg) window.loadStageImg(st);
    p2Def = FIGHTERS.find(f => f.id === st.bossId) || FIGHTERS[0];
    bossHpMult = 1.05 + campaignStageIdx * 0.05;
  } else {
    const others = FIGHTERS.filter(f => f.id !== p1Def.id);
    p2Def = others[Math.floor(Math.random() * others.length)];
  }

  p1Wins = 0; p2Wins = 0; roundNum = 1;
  p1 = createFighter(p1Def, 310, 1, false);
  p2 = createFighter(p2Def, 890, -1, true);
  if (gameMode === 'campaign') {
    p2.maxHp = Math.round(p2.maxHp * bossHpMult);
    p2.hp = p2.maxHp;
  }

  document.getElementById('p1-name').textContent = `${p1Def.emoji} ${p1Def.name}`;
  document.getElementById('p2-name').textContent = `${p2Def.name} ${p2Def.emoji}`;

  selectScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  endScreen.classList.add('hidden');
  hudLayer.classList.remove('hidden');
  if ('ontouchstart' in window || window.innerWidth < 900) touchControls.classList.remove('hidden');

  startRound();
}

function startRound() {
  p1.x = 310; p1.y = GROUND_Y; p1.vx = 0; p1.vy = 0; p1.facing = 1; p1.hp = p1.maxHp; p1.state = 'idle'; p1.stateTimer = 0;
  p2.x = 890; p2.y = GROUND_Y; p2.vx = 0; p2.vy = 0; p2.facing = -1; p2.hp = p2.maxHp; p2.state = 'idle'; p2.stateTimer = 0;
  projectiles = []; particles = []; roundTimer = 99;
  gamePhase = 'intro'; phaseTimer = 1.6;
  const rLabel = gameMode === 'campaign' ? `STAGE ${campaignStageIdx + 1} · R${roundNum}` : `ROUND ${roundNum}`;
  document.getElementById('round-label').textContent = rLabel;
  updateHUD();
  showAnnounce(`ROUND ${roundNum}`, `${p1.def.name} VS ${p2.def.name}`, 1.0);
  setTimeout(() => { if (gamePhase === 'intro') showAnnounce('FIGHT!', '', 0.7); }, 950);
}

btnStart.addEventListener('click', () => { SoundFX.init(); startMatch(); });
document.getElementById('btn-rematch').addEventListener('click', () => { SoundFX.init(); startMatch(); });

function spawnSpark(x, y, color, count = 10, shape = 'circle') {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 120 + Math.random() * 280;
    particles.push({
      shape,
      x, y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 60,
      life: 0.35 + Math.random() * 0.2,
      maxLife: 0.55,
      size: 6 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 8,
      color
    });
  }
}

function spawnFloatText(x, y, text, color) {
  particles.push({ type: 'text', x, y, vx: 0, vy: -90, life: 0.75, maxLife: 0.75, text, color });
}

function applyDamage(attacker, defender, dmg, kb, isHeavy) {
  const diff = DIFFICULTIES.find(d => d.id === selectedDiffId) || DIFFICULTIES[1];
  if (attacker.isCpu) dmg = Math.max(1, Math.round(dmg * diff.dmgMult));
  const isBlocking = defender.state === 'block' || (
    defender.state === 'walk' &&
    ((defender.facing === 1 && defender.vx < 0) || (defender.facing === -1 && defender.vx > 0))
  );

  if (isBlocking && defender.y >= GROUND_Y - 5) {
    const chip = Math.max(1, Math.round(dmg * 0.2));
    defender.hp = Math.max(0, defender.hp - chip);
    defender.vx = attacker.facing * kb * 0.45;
    defender.state = 'block'; defender.stateTimer = 0.2;
    attacker.sp = Math.min(100, attacker.sp + 6);
    defender.sp = Math.min(100, defender.sp + 8);
    SoundFX.block();
    spawnSpark(defender.x - defender.facing * 24, defender.y - 75, '#fff', 6, 'circle');
    spawnFloatText(defender.x, defender.y - defender.def.height - 15, '防禦!', '#7ce8ff');
  } else {
    defender.hp = Math.max(0, defender.hp - dmg);
    defender.vx = attacker.facing * kb;
    if (isHeavy) defender.vy = -340;
    defender.state = 'hurt'; defender.stateTimer = isHeavy ? 0.42 : 0.26; defender.flashTimer = 0.14;
    attacker.sp = Math.min(100, attacker.sp + (isHeavy ? 15 : 10));
    defender.sp = Math.min(100, defender.sp + 12);
    hitstopTimer = isHeavy ? 0.065 : 0.035;
    shakePower = isHeavy ? 10 : 5; shakeTimer = 0.14;
    if (isHeavy) SoundFX.heavyHit(); else SoundFX.hit();
    const shape = attacker.def.fxStyle === 'sakura' ? 'petal' : (attacker.def.fxStyle === 'star' ? 'star' : (attacker.def.fxStyle === 'electric' ? 'bolt' : 'circle'));
    spawnSpark(defender.x, defender.y - 70, attacker.def.accent, isHeavy ? 16 : 9, shape);
    spawnFloatText(defender.x, defender.y - defender.def.height - 18, `-${dmg}`, isHeavy ? '#ffe066' : '#ff8a80');
  }

  if (defender.hp <= 0) {
    defender.state = 'ko'; defender.vy = -420; defender.vx = attacker.facing * 260;
    gamePhase = 'ko'; phaseTimer = 2.0; SoundFX.ko();
    announcerSub.style.background = `linear-gradient(135deg, ${attacker.def.color}, #4a3525)`;
    showAnnounce('K.O.!', `${attacker.def.emoji} ${attacker.def.name} 獲勝！`, 1.8);
    if (attacker === p1) p1Wins++; else p2Wins++;
  }
}

function performAttack(f, type) {
  if (['hurt', 'block', 'ko', 'light', 'heavy', 'super'].includes(f.state)) return;
  f.hitDone = false;
  if (type === 'light') {
    f.state = 'light'; f.stateTimer = 0.25; f.vx = f.facing * 90; SoundFX.swing();
  } else if (type === 'heavy') {
    f.state = 'heavy'; f.stateTimer = 0.38; SoundFX.special(f.def.heavySfx); SoundFX.speak(f.def, 'heavy');
    if (f.def.heavyType === 'dash') {
      f.vx = f.facing * 520;
      spawnSpark(f.x, f.y - 70, '#ff80ab', 10, 'petal');
    }
  } else if (type === 'super' && f.sp >= 50) {
    f.sp -= 50; f.state = 'super'; f.stateTimer = 0.56; f.vx = f.facing * 320;
    SoundFX.superMove(f.def.heavySfx); SoundFX.speak(f.def, 'super');
    // 依需求：招式施放時不顯示文字
    const shape = f.def.fxStyle === 'sakura' ? 'petal' : (f.def.fxStyle === 'star' ? 'star' : (f.def.fxStyle === 'electric' ? 'bolt' : 'circle'));
    spawnSpark(f.x, f.y - 80, f.def.accent, 26, shape);
  }
}

function updatePlayerInput() {
  let mx = 0;
  if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) mx += 1;

  if (!['hurt', 'block', 'ko', 'light', 'heavy', 'super'].includes(p1.state)) {
    p1.vx = mx * p1.def.speed;
    if (p1.y >= GROUND_Y) p1.state = mx !== 0 ? 'walk' : 'idle';
  }
  if ((justPressed['KeyW'] || justPressed['ArrowUp']) && p1.y >= GROUND_Y && !['hurt', 'light', 'heavy', 'super'].includes(p1.state)) {
    p1.vy = -p1.def.jumpPower; p1.state = 'jump'; SoundFX.jump();
  }
  if (justPressed['KeyJ']) performAttack(p1, 'light');
  if (justPressed['KeyK']) performAttack(p1, 'heavy');
  if (justPressed['KeyL']) performAttack(p1, 'super');
}

function updateAI(dt) {
  if (!p1 || !p2 || gamePhase !== 'fight') return;
  if (['hurt', 'block', 'ko', 'light', 'heavy', 'super'].includes(p2.state)) return;

  const diff = DIFFICULTIES.find(d => d.id === selectedDiffId) || DIFFICULTIES[1];
  const dist = Math.abs(p1.x - p2.x);
  const meleeRange = (p1.def.width + p2.def.width) * 0.5 + 85; // 依放大後的體型動態計算攻擊距離

  p2.aiTimer -= dt;
  if (p2.aiTimer <= 0) {
    p2.aiTimer = diff.aiCdMin + Math.random() * (diff.aiCdMax - diff.aiCdMin);

    // 1. 氣滿就有機會直接放超必殺
    if (p2.sp >= 50 && dist < 340 && Math.random() < diff.superChance) {
      performAttack(p2, 'super');
      return;
    }
    // 2. 近距離強制積極出招（輕擊或重擊）
    if (dist <= meleeRange) {
      const r = Math.random();
      if (r < 0.55) performAttack(p2, 'light');
      else if (r < 0.88) performAttack(p2, 'heavy');
      else p2.aiAction = 'retreat';
      return;
    }
    // 3. 中遠距離：遠程角色優先丟砲彈，近戰角色主動衝刺靠近
    if (dist < 560 && p2.def.heavyType === 'projectile' && Math.random() < diff.heavyChance) {
      performAttack(p2, 'heavy');
      return;
    }
    p2.aiAction = Math.random() < 0.88 ? 'approach' : 'retreat';
  }

  if (p2.aiAction === 'approach') {
    p2.vx = p2.facing * p2.def.speed * diff.speedMult;
    p2.state = 'walk';
  } else if (p2.aiAction === 'retreat') {
    p2.vx = -p2.facing * p2.def.speed * diff.speedMult * 0.75;
    p2.state = 'walk';
  } else {
    p2.vx = 0;
    p2.state = 'idle';
  }
}

function updateFighter(f, other, dt) {
  if (f.flashTimer > 0) f.flashTimer -= dt;
  if (['idle', 'walk'].includes(f.state)) f.facing = other.x >= f.x ? 1 : -1;

  if (f.stateTimer > 0) {
    f.stateTimer -= dt;
    if (f.state === 'light' && !f.hitDone && f.stateTimer < 0.16) {
      f.hitDone = true;
      const dx = (other.x - f.x) * f.facing;
      if (dx > -10 && dx < f.def.lightRange && Math.abs(other.y - f.y) < 110) applyDamage(f, other, f.def.lightDmg, 180, false);
    }
    if (f.state === 'heavy' && !f.hitDone && f.stateTimer < 0.24) {
      f.hitDone = true;
      if (f.def.heavyType === 'projectile') {
        if (f.def.id === 'huopao') {
          // 火炮：三發扇形煙火彈
          [-110, 0, 110].forEach(vy => {
            projectiles.push({ owner: f, kind: 'firework', x: f.x + f.facing * 52, y: f.y - 82, vx: f.facing * f.def.projSpeed, vy, dmg: Math.round(f.def.heavyDmg * 0.55), color: '#ff7043', radius: 13 });
          });
        } else if (f.def.id === 'dede') {
          // 得得：彈弓金星反彈彈
          projectiles.push({ owner: f, kind: 'star', x: f.x + f.facing * 44, y: f.y - 72, vx: f.facing * f.def.projSpeed, vy: -90, dmg: f.def.heavyDmg, color: '#ffca28', radius: 15, bounce: true });
        } else if (f.def.id === 'afan') {
          // 阿飯：電磁力場電球
          projectiles.push({ owner: f, kind: 'orb', x: f.x + f.facing * 48, y: f.y - 78, vx: f.facing * f.def.projSpeed, vy: 0, dmg: f.def.heavyDmg, color: '#00e5ff', radius: 19 });
        } else {
          const kind = f.def.projKind || f.def.fxStyle || 'orb';
          projectiles.push({ owner: f, kind, x: f.x + f.facing * 50, y: f.y - 80, vx: f.facing * f.def.projSpeed, vy: 0, dmg: f.def.heavyDmg, color: f.def.accent, radius: 18 });
        }
      } else {
        const dx = (other.x - f.x) * f.facing;
        if (dx > -15 && dx < 165 && Math.abs(other.y - f.y) < 120) applyDamage(f, other, f.def.heavyDmg, 280, true);
      }
    }
    if (f.state === 'super' && !f.hitDone && f.stateTimer < 0.34) {
      f.hitDone = true;
      const dx = (other.x - f.x) * f.facing;
      if (dx > -40 && dx < 280) applyDamage(f, other, f.def.superDmg, 420, true);
      else projectiles.push({ owner: f, kind: f.def.fxStyle, x: f.x + f.facing * 52, y: f.y - 84, vx: f.facing * 720, vy: 0, dmg: f.def.superDmg, color: f.def.accent, radius: 30 });
    }
    if (f.stateTimer <= 0 && f.state !== 'ko') { f.state = 'idle'; f.vx = 0; }
  }

  f.x += f.vx * dt; f.y += f.vy * dt;
  if (f.y < GROUND_Y) f.vy += GRAVITY * dt;
  else { f.y = GROUND_Y; f.vy = 0; if (f.state === 'jump') f.state = 'idle'; }
  if (['hurt', 'block', 'light', 'heavy', 'ko'].includes(f.state)) f.vx *= Math.pow(0.08, dt);
  f.x = Math.max(STAGE_LEFT, Math.min(STAGE_RIGHT, f.x));
}

function update(dt) {
  if (gamePhase === 'paused') return;
  time += dt;
  if (shakeTimer > 0) shakeTimer -= dt;
  if (hitstopTimer > 0) { hitstopTimer -= dt; return; }

  if (gamePhase === 'intro') {
    phaseTimer -= dt;
    if (phaseTimer <= 0) gamePhase = 'fight';
  } else if (gamePhase === 'fight') {
    roundTimer -= dt;
    if (roundTimer <= 0) {
      roundTimer = 0;
      const winner = p1.hp >= p2.hp ? p1 : p2;
      if (winner === p1) p1Wins++; else p2Wins++;
      gamePhase = 'ko'; phaseTimer = 1.8;
      announcerSub.style.background = `linear-gradient(135deg, ${winner.def.color}, #4a3525)`;
      showAnnounce('TIME OVER', `${winner.def.emoji} ${winner.def.name} 獲勝！`, 1.6);
    }
    updatePlayerInput();
    updateAI(dt);
    updateFighter(p1, p2, dt);
    updateFighter(p2, p1, dt);

    const minDist = (p1.def.width + p2.def.width) * 0.48;
    const dist = Math.abs(p2.x - p1.x);
    if (dist < minDist && Math.abs(p1.y - p2.y) < 90) {
      const push = (minDist - dist) * 0.5;
      if (p1.x <= p2.x) { p1.x -= push; p2.x += push; } else { p1.x += push; p2.x -= push; }
    }
  } else if (gamePhase === 'ko') {
    updateFighter(p1, p2, dt); updateFighter(p2, p1, dt);
    phaseTimer -= dt;
    if (phaseTimer <= 0) {
      if (p1Wins >= 2 || p2Wins >= 2) {
        gamePhase = 'end';
        const won = p1Wins >= 2;
        if (gameMode === 'campaign' && won) {
          saveCampaignCleared(STAGES[campaignStageIdx].id);
          const hasNext = campaignStageIdx < STAGES.length - 1;
          btnNextStage.classList.toggle('hidden', !hasNext);
          document.getElementById('end-title').textContent = hasNext ? '🎉 關卡突破！' : '🏆 全 10 關制霸！';
          document.getElementById('end-subtitle').textContent = `${STAGES[campaignStageIdx].name} 過關！${p1.def.name} ${p1Wins} : ${p2Wins} ${p2.def.name}`;
        } else {
          btnNextStage.classList.add('hidden');
          document.getElementById('end-title').textContent = won ? '🎉 恭喜勝利！' : '💥 再接再厲！';
          document.getElementById('end-subtitle').textContent = `${p1.def.name} ${p1Wins} : ${p2Wins} ${p2.def.name}`;
        }
        endScreen.classList.remove('hidden');
      } else { roundNum++; startRound(); }
    }
  }

  projectiles.forEach(pr => {
    pr.x += pr.vx * dt;
    pr.y += (pr.vy || 0) * dt;
    if (pr.bounce) {
      pr.vy += 460 * dt;
      if (pr.y > GROUND_Y - pr.radius) { pr.y = GROUND_Y - pr.radius; pr.vy = -Math.abs(pr.vy) * 0.82; }
    }
    const target = pr.owner === p1 ? p2 : p1;
    if (Math.abs(pr.x - target.x) < target.def.width * 0.55 && Math.abs(pr.y - (target.y - 70)) < 75 && gamePhase === 'fight') {
      applyDamage(pr.owner, target, pr.dmg, 240, pr.radius > 20);
      pr.dead = true;
    }
    if (pr.x < 0 || pr.x > VIEW_W || pr.y < 0) pr.dead = true;
  });
  projectiles = projectiles.filter(p => !p.dead);

  particles.forEach(pt => {
    pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    if (pt.rot !== undefined) pt.rot += (pt.vrot || 0) * dt;
    if (pt.type !== 'text') pt.vy += 320 * dt;
  });
  particles = particles.filter(pt => pt.life > 0);

  for (const k in justPressed) justPressed[k] = false;
  if (p1 && p2) updateHUD();
}

function updateHUD() {
  const p1Pct = Math.max(0, (p1.hp / p1.maxHp) * 100);
  const p2Pct = Math.max(0, (p2.hp / p2.maxHp) * 100);
  document.getElementById('p1-hp-bar').style.width = `${p1Pct}%`;
  document.getElementById('p1-hp-lag').style.width = `${p1Pct}%`;
  document.getElementById('p2-hp-bar').style.width = `${p2Pct}%`;
  document.getElementById('p2-hp-lag').style.width = `${p2Pct}%`;
  document.getElementById('p1-sp-bar').style.width = `${p1.sp}%`;
  document.getElementById('p2-sp-bar').style.width = `${p2.sp}%`;
  document.getElementById('p1-sp-text').textContent = `${Math.floor(p1.sp)}%`;
  document.getElementById('p2-sp-text').textContent = `${Math.floor(p2.sp)}%`;
  document.getElementById('timer-box').textContent = String(Math.ceil(roundTimer)).padStart(2, '0');
  const renderDots = (id, wins) => {
    document.getElementById(id).innerHTML = `<span class="round-dot ${wins >= 1 ? 'won' : ''}"></span><span class="round-dot ${wins >= 2 ? 'won' : ''}"></span>`;
  };
  renderDots('p1-rounds', p1Wins); renderDots('p2-rounds', p2Wins);
}

function drawArena() {
  const bgImg = STAGE_IMGS[selectedStageId];
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, bgImg.width, bgImg.height, 0, 0, VIEW_W, VIEW_H);
    return;
  }
  const st = STAGES.find(s => s.id === selectedStageId) || STAGES[0];
  const th = st.theme || ['#cfe8f3', '#f8eed2', '#efd9b0', '#e5c994', '#b68c52'];
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, th[0]); sky.addColorStop(0.6, th[1]); sky.addColorStop(1, th[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const floor = ctx.createLinearGradient(0, 490, 0, VIEW_H);
  floor.addColorStop(0, th[3]); floor.addColorStop(1, th[4]);
  ctx.fillStyle = floor; ctx.fillRect(0, 490, VIEW_W, VIEW_H - 490);
  ctx.strokeStyle = '#4a3525'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 490); ctx.lineTo(VIEW_W, 490); ctx.stroke();
}

function drawSignatureFX(f) {
  const style = f.def.fxStyle;
  const isSuper = f.state === 'super';
  ctx.save();
  ctx.lineCap = 'round';
  if (style === 'fire') {
    // 火炮：烈焰衝擊波與火星光環
    ctx.strokeStyle = isSuper ? '#ff3d00' : '#ff9100';
    ctx.lineWidth = isSuper ? 18 : 10;
    ctx.beginPath(); ctx.arc(46, -80, isSuper ? 120 : 72, -1.0, 0.9); ctx.stroke();
    ctx.strokeStyle = '#ffea00';
    ctx.lineWidth = isSuper ? 8 : 4;
    ctx.beginPath(); ctx.arc(54, -80, isSuper ? 95 : 58, -0.7, 0.7); ctx.stroke();
  } else if (style === 'sakura') {
    // 阿佩：雙層粉藍幻影彩帶旋風
    ctx.strokeStyle = '#ff80ab';
    ctx.lineWidth = isSuper ? 12 : 7;
    ctx.beginPath(); ctx.ellipse(26, -78, isSuper ? 125 : 75, isSuper ? 55 : 32, -0.25, time * 12, time * 12 + Math.PI * 1.4); ctx.stroke();
    ctx.strokeStyle = '#80d8ff';
    ctx.lineWidth = isSuper ? 8 : 5;
    ctx.beginPath(); ctx.ellipse(26, -86, isSuper ? 110 : 64, isSuper ? 44 : 24, 0.25, -time * 14, -time * 14 + Math.PI * 1.3); ctx.stroke();
  } else if (style === 'star') {
    // 得得：滑板金色速度弧光
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = isSuper ? 14 : 8;
    ctx.beginPath(); ctx.arc(38, -60, isSuper ? 102 : 66, -1.3, 0.6); ctx.stroke();
    ctx.strokeStyle = '#fff59d';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-20, -45); ctx.lineTo(isSuper ? 130 : 90, -45); ctx.stroke();
  } else if (style === 'electric') {
    // 阿飯：科技雷射光束與鋸齒電弧
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = isSuper ? 12 : 6;
    ctx.beginPath();
    ctx.moveTo(30, -90);
    for (let i = 1; i <= 6; i++) {
      ctx.lineTo(30 + i * (isSuper ? 32 : 20), -90 + (Math.random() - 0.5) * (isSuper ? 46 : 22));
    }
    ctx.stroke();
    ctx.strokeStyle = '#e0f7fa';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFighter(f) {
  ctx.save();
  const sScale = Math.max(0.5, 1 - (GROUND_Y - f.y) / 380);
  ctx.fillStyle = 'rgba(58, 42, 26, 0.28)';
  ctx.beginPath(); ctx.ellipse(f.x, GROUND_Y + 6, f.def.width * 0.68 * sScale, 14 * sScale, 0, 0, Math.PI * 2); ctx.fill();

  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);

  let bob = 0, skewX = 0, sx = 1, sy = 1, rot = 0;
  const phase = time * 3.8 + (f.def.id.length * 1.1);
  if (f.state === 'idle') {
    // 細膩呼吸動作：腳底固定、胸腔微幅起伏伸縮 + 自然左右重心微移（非單純上下晃）
    const br = Math.sin(phase);
    const sway = Math.sin(phase * 0.5);
    sy = 1 + br * 0.022;
    sx = 1 - br * 0.015;
    skewX = sway * 0.028;
    rot = sway * 0.018;
  } else if (f.state === 'walk') {
    bob = -Math.abs(Math.sin(time * 14)) * 6;
    rot = 0.04;
  } else if (f.state === 'ko') {
    rot = -Math.PI / 2.3;
  } else if (f.state === 'hurt') {
    rot = -0.14;
  } else if (f.state === 'light' || f.state === 'heavy') {
    sx = 1.03; sy = 0.98; rot = 0.05;
  } else if (f.state === 'super') {
    sx = 1.06; sy = 0.97;
  }
  ctx.translate(0, bob);
  ctx.rotate(rot);
  ctx.transform(sx, 0, skewX, sy, 0, 0);

  const sheet = CHAR_SHEETS[f.def.id];
  if (sheet) {
    if (f.flashTimer > 0) ctx.filter = 'brightness(1.8)';
    drawFighterSheet(sheet, f.def, f.state);
    ctx.filter = 'none';
  } else {
    const w = f.def.width, h = f.def.height;
    ctx.fillStyle = f.flashTimer > 0 ? '#ffffff' : f.def.bodyColor;
    ctx.strokeStyle = '#4a3525'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-w * 0.42, -h * 0.68, w * 0.84, h * 0.56, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = f.flashTimer > 0 ? '#ffffff' : f.def.skinColor;
    ctx.beginPath(); ctx.arc(0, -h * 0.82, w * 0.36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3d2c1e'; ctx.beginPath(); ctx.arc(w * 0.14, -h * 0.84, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.font = `${Math.round(w * 0.48)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(f.def.emoji, 0, -h * 1.15);
  }

  if (f.state === 'light' || f.state === 'heavy' || f.state === 'super') drawSignatureFX(f);
  if (f.state === 'block') {
    ctx.strokeStyle = '#7ce8ff'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(f.def.width * 0.35, -f.def.height * 0.5, 58, -1.2, 1.2); ctx.stroke();
  }
  ctx.restore();
}

function drawProjectile(pr) {
  ctx.save();
  ctx.translate(pr.x, pr.y);
  const dir = pr.vx >= 0 ? 1 : -1;
  ctx.scale(dir, 1);

  const p2Map = { acorn: 0, ink_scroll: 1, soundwave: 2, bike_wheel: 3, lightstick: 4, baseball: 5 };
  if (window.PROJ2_SHEET && p2Map[pr.kind] !== undefined) {
    const idx = p2Map[pr.kind];
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const fw = window.PROJ2_SHEET.width / 3;
    const fh = window.PROJ2_SHEET.height / 2;
    const sx = col * fw;
    const sy = row * fh + fh * 0.24;
    const sh = fh * 0.36;
    const drawSize = Math.max(56, pr.radius * 3.8);
    const dw = (fw / sh) * drawSize;
    ctx.drawImage(window.PROJ2_SHEET, sx, sy, fw, sh, -dw * 0.5, -drawSize * 0.5, dw, drawSize);
    ctx.restore();
    return;
  }

  // 優先使用手繪 4 合 1 砲彈圖檔 (images/projectiles_sheet.png)
  if (PROJ_SHEET) {
    let idx = 3; // 預設阿佩櫻花花瓣氣刃
    if (pr.kind === 'firework' || pr.kind === 'fire') idx = 0;      // 火炮：煙火火箭彈
    else if (pr.kind === 'star') idx = 1;                           // 得得：旋轉金星彈
    else if (pr.kind === 'orb' || pr.kind === 'electric') idx = 2;  // 阿飯：電磁能量球

    const fw = PROJ_SHEET.width / 4;
    const fh = PROJ_SHEET.height;
    // 只裁取中間砲彈本體，避開上下方的文字標籤
    const sx = idx * fw;
    const sy = fh * 0.24;
    const sh = fh * 0.48;
    const drawSize = Math.max(48, pr.radius * 3.8);
    const dw = (fw / sh) * drawSize;

    if (pr.kind === 'star') ctx.rotate(time * 10);
    else if (pr.kind === 'sakura' || idx === 3) ctx.rotate(time * 8);

    ctx.drawImage(PROJ_SHEET, sx, sy, fw, sh, -dw * 0.5, -drawSize * 0.5, dw, drawSize);
    ctx.restore();
    return;
  }

  if (pr.kind === 'firework' || pr.kind === 'fire') {
    // 火炮：煙火火箭彈（彈頭 + 彈身 + 尾翼 + 噴射火焰）
    const r = pr.radius;
    // 尾焰
    ctx.fillStyle = '#ffea00';
    ctx.beginPath();
    ctx.moveTo(-r * 1.1, -r * 0.35);
    ctx.lineTo(-r * (2.2 + Math.sin(time * 40) * 0.4), 0);
    ctx.lineTo(-r * 1.1, r * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ff5722';
    ctx.beginPath();
    ctx.moveTo(-r * 0.9, -r * 0.45);
    ctx.lineTo(-r * 1.65, 0);
    ctx.lineTo(-r * 0.9, r * 0.45);
    ctx.closePath();
    ctx.fill();
    // 彈身
    ctx.fillStyle = '#e53935';
    ctx.strokeStyle = '#4a3525';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-r * 0.9, -r * 0.55, r * 1.5, r * 1.1, 4);
    ctx.fill();
    ctx.stroke();
    // 彈頭
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.moveTo(r * 0.6, -r * 0.58);
    ctx.lineTo(r * 1.45, 0);
    ctx.lineTo(r * 0.6, r * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (pr.kind === 'star') {
    // 得得：旋轉金星彈弓彈 + 速度拖尾
    ctx.fillStyle = 'rgba(255, 224, 102, 0.55)';
    ctx.beginPath();
    ctx.moveTo(-pr.radius * 0.3, -pr.radius * 0.5);
    ctx.lineTo(-pr.radius * 2.2, 0);
    ctx.lineTo(-pr.radius * 0.3, pr.radius * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.rotate(time * 14);
    ctx.fillStyle = '#ffe066';
    ctx.strokeStyle = '#c95e2c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? pr.radius * 1.15 : pr.radius * 0.48;
      const a = (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (pr.kind === 'orb' || pr.kind === 'electric') {
    // 阿飯：帶雙層電環與閃電尖刺的電磁能量球
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = time * 10 + (i * Math.PI) / 4;
      const r1 = pr.radius * 0.7;
      const r2 = pr.radius * (1.25 + (i % 2) * 0.35);
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a + 0.18) * r2, Math.sin(a + 0.18) * r2);
    }
    ctx.stroke();
    ctx.fillStyle = '#00b8d4';
    ctx.strokeStyle = '#e0f7fa';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, pr.radius * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, pr.radius * 0.38, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // 阿佩/其他：旋風花瓣氣刃
    ctx.rotate(time * 12);
    ctx.fillStyle = '#ff80ab';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.ellipse(pr.radius * 0.6, 0, pr.radius * 0.75, pr.radius * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function render() {
  const cw = window.innerWidth, ch = window.innerHeight;
  ctx.clearRect(0, 0, cw, ch);
  ctx.save(); ctx.translate(offsetX, offsetY); ctx.scale(scaleFactor, scaleFactor);
  ctx.beginPath(); ctx.rect(0, 0, VIEW_W, VIEW_H); ctx.clip();
  if (shakeTimer > 0) ctx.translate((Math.random() - 0.5) * shakePower * 2, (Math.random() - 0.5) * shakePower * 2);
  drawArena();
  if (p1) drawFighter(p1);
  if (p2) drawFighter(p2);
  projectiles.forEach(drawProjectile);
  particles.forEach(pt => {
    ctx.save(); ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    if (pt.type === 'text') {
      ctx.font = '900 28px "Noto Sans TC"'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#4a3525';
      ctx.strokeText(pt.text, pt.x, pt.y); ctx.fillStyle = pt.color; ctx.fillText(pt.text, pt.x, pt.y);
    } else if (pt.shape === 'petal') {
      ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot || 0);
      ctx.fillStyle = pt.color; ctx.beginPath(); ctx.ellipse(0, 0, pt.size, pt.size * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (pt.shape === 'star') {
      ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot || 0);
      ctx.fillStyle = pt.color; ctx.fillRect(-pt.size * 0.5, -pt.size * 0.5, pt.size, pt.size);
    } else {
      ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
  ctx.restore();
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now; update(dt); render(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);


btnNextStage.addEventListener('click', () => {
  SoundFX.init();
  if (campaignStageIdx < STAGES.length - 1) {
    campaignStageIdx++;
    selectedStageId = STAGES[campaignStageIdx].id;
  }
  startMatch();
});
