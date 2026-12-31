const DIFFICULTIES = [
  { id: 'easy', name: '簡單', aiCdMin: 0.55, aiCdMax: 0.9, dmgMult: 0.72, superChance: 0.18, heavyChance: 0.25, speedMult: 0.72 },
  { id: 'normal', name: '普通', aiCdMin: 0.28, aiCdMax: 0.55, dmgMult: 1.0, superChance: 0.45, heavyChance: 0.38, speedMult: 0.88 },
  { id: 'hard', name: '困難', aiCdMin: 0.14, aiCdMax: 0.3, dmgMult: 1.28, superChance: 0.72, heavyChance: 0.58, speedMult: 1.05 }
];

const STAGES = [
  { id: 'site',      name: '工地',         bossId: 'huopao', file: ['./images/stages/bg_site.jpg', './images/stages/bg_site.png'],           theme: ['#546e7a', '#ff8a65', '#cfd8dc', '#78909c', '#37474f'] },
  { id: 'sakura',    name: '櫻花樹下',     bossId: 'apei',   file: ['./images/stages/bg_sakura.jpg', './images/stages/bg_sakura.png'],       theme: ['#f8bbd0', '#fce4ec', '#fff8e1', '#e6b8a2', '#b07d62'] },
  { id: 'lego',      name: '樂高積木背景', bossId: 'dede',   file: ['./images/stages/bg_lego.jpg', './images/stages/bg_lego.png'],           theme: ['#4fc3f7', '#fff59d', '#ff8a65', '#ffd54f', '#f57c00'] },
  { id: 'park',      name: '公園',         bossId: 'afan',   file: ['./images/stages/bg_park.jpg', './images/stages/bg_park.png'],           theme: ['#81d4fa', '#c8e6c9', '#fff9c4', '#8bc34a', '#558b2f'] },
  { id: 'floor',     name: '家裡地板上',   bossId: 'pudin',  file: ['./images/stages/bg_floor.jpg', './images/stages/bg_floor.png'],       theme: ['#fff3e0', '#ffe0b2', '#f5e6cc', '#deb887', '#a67b5b'] },
  { id: 'bookstore', name: '書局',         bossId: 'shufen', file: ['./images/stages/bg_bookstore.jpg', './images/stages/bg_bookstore.png'], theme: ['#8d6e63', '#d7ccc8', '#fff8e1', '#a1887f', '#5d4037'] },
  { id: 'classroom', name: '學校教室',     bossId: 'yang',   file: ['./images/stages/bg_classroom.jpg', './images/stages/bg_classroom.png'], theme: ['#90caf9', '#e3f2fd', '#f1f8e9', '#8d6e63', '#4e342e'] },
  { id: 'mountain',  name: '山上平地處',   bossId: 'roger',  file: ['./images/stages/bg_mountain.jpg', './images/stages/bg_mountain.png'], theme: ['#64b5f6', '#e1f5fe', '#eceff1', '#90a4ae', '#455a64'] },
  { id: 'techstore', name: '3C 賣場',      bossId: 'chun',   file: ['./images/stages/bg_techstore.jpg', './images/stages/bg_techstore.png'], theme: ['#1a237e', '#3949ab', '#00e5ff', '#37474f', '#212121'] },
  { id: 'stadium',   name: '球場',         bossId: 'kaikai', file: ['./images/stages/bg_stadium.jpg', './images/stages/bg_stadium.png'],   theme: ['#42a5f5', '#c8e6c9', '#fff59d', '#66bb6a', '#2e7d32'] }
];

const FIGHTERS = [
  {
    id: 'huopao',
    name: '火炮',
    en: 'HUOPAO',
    style: '50歲重砲大叔｜重火力',
    emoji: '🔥',
    sheet: './images/huopao_sheet.png',
    cols: 3, rows: 2,
    cropTop: 0.02, cropHeight: 0.96,
    drawHeight: 295,
    voiceLines: { light: '喝！', heavy: '看我的煙火砲！', super: '火炮全開！全彈開花！' },
    voicePitch: 0.72, voiceRate: 1.05,
    voiceFiles: { heavy: './voices/huopao_heavy.wav', super: './voices/huopao_super.wav' },
    color: '#d9534f', accent: '#ff7043', bodyColor: '#6b7d4c', skinColor: '#e8be9e',
    width: 98, height: 222, speed: 250, jumpPower: 640, maxHp: 125,
    lightName: '震地火炮拳', heavyName: '連環煙火發射', superName: '全彈開花！',
    heavySfx: 'cannon', lightDmg: 9, heavyDmg: 17, superDmg: 32, lightRange: 108,
    heavyType: 'projectile', projKind: 'firework', projColor: '#ff7043', projSpeed: 540, fxStyle: 'fire'
  },
  {
    id: 'apei',
    name: '阿佩',
    en: 'A-PEI',
    style: '青春極速少女｜敏捷連段',
    emoji: '🌸',
    sheet: './images/apei_sheet.png',
    cols: 3, rows: 2,
    cropTop: 0.02, cropHeight: 0.96,
    drawHeight: 270,
    voiceLines: { light: '嗨呀！', heavy: '彩帶連打！', super: '百花繽紛掌！' },
    voicePitch: 1.38, voiceRate: 1.18,
    voiceFiles: { heavy: './voices/apei_heavy.wav', super: './voices/apei_super.wav' },
    color: '#e9649b', accent: '#ff80ab', bodyColor: '#f06292', skinColor: '#fde2cc',
    width: 82, height: 204, speed: 370, jumpPower: 710, maxHp: 95,
    lightName: '迴旋飛燕踢', heavyName: '幻影彩帶連打', superName: '百花繽紛掌！',
    heavySfx: 'ribbon', lightDmg: 7, heavyDmg: 14, superDmg: 28, lightRange: 112,
    heavyType: 'dash', projKind: 'sakura', projColor: '#f48fb1', projSpeed: 0, fxStyle: 'sakura'
  },
  {
    id: 'dede',
    name: '得得',
    en: 'DE-DE',
    style: '8歲帥氣小霸王｜花式滑板',
    emoji: '🛹',
    sheet: './images/dede_sheet.png',
    cols: 3, rows: 2,
    cropTop: 0.02, cropHeight: 0.96,
    drawHeight: 185,
    voiceLines: { light: '嘿！', heavy: '彈弓射擊！', super: '極限滑空衝刺！' },
    voicePitch: 1.48, voiceRate: 1.22,
    voiceFiles: { heavy: './voices/dede_heavy.wav', super: './voices/dede_super.wav' },
    color: '#f39c12', accent: '#ffe066', bodyColor: '#3498db', skinColor: '#fce0c5',
    width: 64, height: 138, speed: 335, jumpPower: 730, maxHp: 92,
    lightName: '滑板迴旋重擊', heavyName: '彈弓超能彈射', superName: '極限滑空衝刺！',
    heavySfx: 'slingshot', lightDmg: 8, heavyDmg: 13, superDmg: 29, lightRange: 100,
    heavyType: 'projectile', projKind: 'star', projColor: '#ffca28', projSpeed: 640, fxStyle: 'star'
  },
  {
    id: 'afan',
    name: '阿飯',
    en: 'A-FAN',
    style: '8歲探險神童｜無人機科技',
    emoji: '🤖',
    sheet: './images/afan_sheet.png',
    cols: 3, rows: 2,
    cropTop: 0.02, cropHeight: 0.96,
    drawHeight: 185,
    voiceLines: { light: '鎖定！', heavy: '電磁陷阱！', super: '天才全彈磁暴！' },
    voicePitch: 1.28, voiceRate: 1.12,
    voiceFiles: { heavy: './voices/afan_heavy.wav', super: './voices/afan_super.wav' },
    color: '#2980b9', accent: '#00e5ff', bodyColor: '#eef2f3', skinColor: '#fde5ce',
    width: 64, height: 138, speed: 295, jumpPower: 660, maxHp: 96,
    lightName: '無人機雷射掃描', heavyName: '電磁力場陷阱', superName: '天才全彈磁暴！',
    heavySfx: 'laser', lightDmg: 7, heavyDmg: 15, superDmg: 30, lightRange: 128,
    heavyType: 'projectile', projKind: 'orb', projColor: '#00e5ff', projSpeed: 490, fxStyle: 'electric'
  },
  {
    id: 'pudin',
    name: '倉鼠',
    en: 'HAMSTER',
    style: '最小體型｜旋風飛速堅果',
    emoji: '🐹',
    sheet: './images/pudin_sheet.png',
    cols: 3, rows: 2,
    cropTop: 0.02, cropHeight: 0.96,
    drawHeight: 135,
    voiceLines: { light: '吱！', heavy: '飛速堅果！', super: '倉鼠滾球大暴走！' },
    voicePitch: 1.65, voiceRate: 1.32,
    color: '#d49a4a', accent: '#ffe082', bodyColor: '#e0b068', skinColor: '#fce4c4',
    width: 48, height: 96, speed: 410, jumpPower: 760, maxHp: 85,
    lightName: '小爪快拳', heavyName: '旋風飛速堅果', superName: '超音速堅果彈！',
    heavySfx: 'slingshot', lightDmg: 7, heavyDmg: 14, superDmg: 29, lightRange: 92,
    heavyType: 'projectile', projKind: 'acorn', projColor: '#ffe082', projSpeed: 680, fxStyle: 'star'
  },
  {
    id: 'shufen',
    name: '繡鳳',
    en: 'XIUFENG',
    style: '知性成熟｜墨氣書卷風刃',
    emoji: '📜',
    sheet: './images/shufen_sheet.png',
    cols: 3, rows: 2,
    cropTop: 0.02, cropHeight: 0.96,
    drawHeight: 265,
    voiceLines: { light: '定！', heavy: '墨氣書卷風刃！', super: '萬卷風華破！' },
    voicePitch: 1.12, voiceRate: 1.05,
    color: '#3c7a76', accent: '#80cbc4', bodyColor: '#5c8d89', skinColor: '#f8dfd0',
    width: 78, height: 198, speed: 300, jumpPower: 670, maxHp: 105,
    lightName: '書卷挑擊', heavyName: '墨氣書卷風刃', superName: '水墨旋風斬！',
    heavySfx: 'ribbon', lightDmg: 8, heavyDmg: 16, superDmg: 31, lightRange: 122,
    heavyType: 'projectile', projKind: 'ink_scroll', projColor: '#80cbc4', projSpeed: 560, fxStyle: 'electric'
  },
  {
    id: 'yang',
    name: '亞氛',
    en: 'YAFEN',
    style: '連珠砲老師｜連珠砲聲波彈',
    emoji: '📢',
    sheet: './images/yang_sheet.png',
    cols: 3, rows: 2,
    cropTop: 0.02, cropHeight: 0.96,
    drawHeight: 260,
    voiceLines: { light: '安靜！', heavy: '連珠砲聲波彈！', super: '全班注意！震波連擊！' },
    voicePitch: 1.25, voiceRate: 1.35,
    color: '#8e6c53', accent: '#64b5f6', bodyColor: '#a98467', skinColor: '#fce1cf',
    width: 76, height: 195, speed: 315, jumpPower: 680, maxHp: 100,
    lightName: '教鞭點名擊', heavyName: '連珠砲聲波彈', superName: '高分貝音爆！',
    heavySfx: 'laser', lightDmg: 8, heavyDmg: 15, superDmg: 30, lightRange: 118,
    heavyType: 'projectile', projKind: 'soundwave', projColor: '#64b5f6', projSpeed: 610, fxStyle: 'electric'
  },
  {
    id: 'roger',
    name: '羅傑',
    en: 'ROGER',
    style: '單車騎士｜暴風單車飛輪',
    emoji: '🚴',
    sheet: './images/roger_sheet.png',
    cols: 3, rows: 2,
    cropTop: 0.02, cropHeight: 0.96,
    drawHeight: 285,
    voiceLines: { light: '閃開！', heavy: '暴風單車飛輪！', super: '極速衝刺撞擊！' },
    voicePitch: 0.85, voiceRate: 1.12,
    color: '#546e7a', accent: '#ff8a65', bodyColor: '#607d8b', skinColor: '#e4b898',
    width: 96, height: 215, speed: 340, jumpPower: 650, maxHp: 120,
    lightName: '前輪輾壓', heavyName: '暴風單車飛輪', superName: '烈焰車輪衝刺！',
    heavySfx: 'cannon', lightDmg: 9, heavyDmg: 17, superDmg: 33, lightRange: 116,
    heavyType: 'projectile', projKind: 'bike_wheel', projColor: '#ff8a65', projSpeed: 580, fxStyle: 'fire'
  },
  {
    id: 'chun',
    name: '阿君',
    en: 'A-JUN',
    style: '應援達人｜應援光劍音浪',
    emoji: '📣',
    sheet: './images/chun_sheet.png',
    cols: 3, rows: 2,
    cropTop: 0.02, cropHeight: 0.96,
    drawHeight: 255,
    voiceLines: { light: '加油！', heavy: '應援光劍音浪！', super: '全場應援大合唱！' },
    voicePitch: 1.18, voiceRate: 1.2,
    color: '#c65d47', accent: '#f48fb1', bodyColor: '#b85d43', skinColor: '#f6d8c0',
    width: 80, height: 192, speed: 310, jumpPower: 690, maxHp: 108,
    lightName: '應援棒揮擊', heavyName: '應援光劍音浪', superName: '彩虹音浪爆裂！',
    heavySfx: 'ribbon', lightDmg: 8, heavyDmg: 15, superDmg: 30, lightRange: 115,
    heavyType: 'projectile', projKind: 'lightstick', projColor: '#f48fb1', projSpeed: 550, fxStyle: 'sakura'
  },
  {
    id: 'kaikai',
    name: '該該',
    en: 'GAI-GAI',
    style: '強棒打者｜烈焰全壘打棒球',
    emoji: '⚾',
    sheet: './images/kaikai_sheet.png',
    cols: 3, rows: 2,
    cropTop: 0.02, cropHeight: 0.96,
    drawHeight: 288,
    voiceLines: { light: '揮棒！', heavy: '烈焰全壘打！', super: '再見全壘打！' },
    voicePitch: 0.9, voiceRate: 1.08,
    color: '#c0392b', accent: '#ff7043', bodyColor: '#7f8c8d', skinColor: '#e5bc9c',
    width: 94, height: 216, speed: 285, jumpPower: 660, maxHp: 122,
    lightName: '短打突襲', heavyName: '烈焰全壘打棒球', superName: '火球直擊全壘打！',
    heavySfx: 'cannon', lightDmg: 9, heavyDmg: 18, superDmg: 34, lightRange: 120,
    heavyType: 'projectile', projKind: 'baseball', projColor: '#ff7043', projSpeed: 630, fxStyle: 'fire'
  }
];

const SoundFX = {
  ctx: null,
  buffers: {},
  loaded: false,
  files: {
    swing: './sounds/swing.wav',
    hit: './sounds/hit.wav',
    heavyHit: './sounds/heavy_hit.wav',
    block: './sounds/block.wav',
    cannon: './sounds/cannon.wav',
    ribbon: './sounds/ribbon.wav',
    slingshot: './sounds/slingshot.wav',
    laser: './sounds/laser.wav'
  },
  init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!this.ctx && AC) this.ctx = new AC();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    if (this.ctx) this.preloadVoices();
    if (this.ctx && !this.loaded) {
      this.loaded = true;
      Object.entries(this.files).forEach(([key, url]) => {
        fetch(url)
          .then(r => r.ok ? r.arrayBuffer() : null)
          .then(buf => buf ? this.ctx.decodeAudioData(buf) : null)
          .then(decoded => { if (decoded) this.buffers[key] = decoded; })
          .catch(() => {});
      });
    }
  },
  playBuf(key, vol = 0.85, rateJitter = 0.06) {
    if (!this.ctx || !this.buffers[key]) return false;
    const src = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    src.buffer = this.buffers[key];
    src.playbackRate.value = 1 + (Math.random() - 0.5) * rateJitter * 2;
    g.gain.value = vol;
    src.connect(g);
    g.connect(this.ctx.destination);
    src.start(0);
    return true;
  },
  tone(freq, dur, type = 'sine', vol = 0.08, endFreq = null) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    o.connect(g);
    g.connect(this.ctx.destination);
    o.start(now);
    o.stop(now + dur);
  },
  voiceBuffers: {},
  preloadVoices() {
    if (!this.ctx || this._voicesLoaded) return;
    this._voicesLoaded = true;
    FIGHTERS.forEach(f => {
      if (!f.voiceFiles) return;
      Object.entries(f.voiceFiles).forEach(([k, url]) => {
        fetch(url)
          .then(r => r.ok ? r.arrayBuffer() : null)
          .then(buf => buf ? this.ctx.decodeAudioData(buf) : null)
          .then(decoded => { if (decoded) this.voiceBuffers[`${f.id}_${k}`] = decoded; })
          .catch(() => {});
      });
    });
  },
  speak(fDef, type) {
    const key = `${fDef.id}_${type}`;
    if (this.ctx && this.voiceBuffers[key]) {
      const src = this.ctx.createBufferSource();
      const g = this.ctx.createGain();
      src.buffer = this.voiceBuffers[key];
      g.gain.value = 0.95;
      src.connect(g); g.connect(this.ctx.destination);
      src.start(0);
      return;
    }
    const line = fDef.voiceLines && fDef.voiceLines[type];
    if (line && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(line);
        u.lang = 'zh-TW';
        u.pitch = fDef.voicePitch || 1.0;
        u.rate = fDef.voiceRate || 1.15;
        u.volume = 0.85;
        window.speechSynthesis.speak(u);
      } catch (e) {}
    }
  },
  swing() { if (!this.playBuf('swing', 0.72, 0.08)) this.tone(300, 0.08, 'triangle', 0.06, 140); },
  hit() { if (!this.playBuf('hit', 0.85, 0.08)) this.tone(180, 0.1, 'square', 0.09, 60); },
  heavyHit() { if (!this.playBuf('heavyHit', 0.92, 0.05)) this.tone(140, 0.18, 'sawtooth', 0.12, 42); },
  block() { if (!this.playBuf('block', 0.75, 0.05)) this.tone(520, 0.07, 'triangle', 0.07, 320); },
  special(key) {
    if (!this.playBuf(key, 0.9, 0.04)) this.tone(440, 0.18, 'sawtooth', 0.09, 880);
  },
  jump() { this.tone(240, 0.12, 'sine', 0.06, 520); },
  superMove(key) {
    this.playBuf(key || 'heavyHit', 0.95, 0.02);
    this.tone(440, 0.18, 'sawtooth', 0.07, 880);
  },
  ko() {
    this.playBuf('heavyHit', 1.0, 0.01);
    this.tone(220, 0.35, 'sawtooth', 0.1, 55);
  }
};
