const DIFFICULTIES = [
  { id: 'easy', name: '簡單', aiCdMin: 0.55, aiCdMax: 0.9, dmgMult: 0.72, superChance: 0.18, heavyChance: 0.25, speedMult: 0.72 },
  { id: 'normal', name: '普通', aiCdMin: 0.28, aiCdMax: 0.55, dmgMult: 1.0, superChance: 0.45, heavyChance: 0.38, speedMult: 0.88 },
  { id: 'hard', name: '困難', aiCdMin: 0.14, aiCdMax: 0.3, dmgMult: 1.28, superChance: 0.72, heavyChance: 0.58, speedMult: 1.05 }
];

const STAGES = [
  { id: 'dojo', name: '木造道場', file: ['./images/bg_dojo.jpg', './images/bg_dojo.png'] },
  { id: 'court', name: '黃昏籃球場', file: ['./images/bg_court.jpg', './images/bg_court.png'] },
  { id: 'beach', name: '海濱木棧道', file: ['./images/bg_beach.jpg', './images/bg_beach.png'] }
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
    color: '#d9534f',
    accent: '#ff7043',
    bodyColor: '#6b7d4c',
    skinColor: '#e8be9e',
    width: 98, height: 222,
    speed: 250, jumpPower: 640, maxHp: 125,
    lightName: '震地火炮拳',
    heavyName: '連環煙火發射',
    superName: '全彈開花！',
    heavySfx: 'cannon',
    lightDmg: 9, heavyDmg: 17, superDmg: 32,
    lightRange: 108,
    heavyType: 'projectile',
    projColor: '#ff7043',
    projSpeed: 540,
    fxStyle: 'fire'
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
    color: '#e9649b',
    accent: '#ff80ab',
    bodyColor: '#f06292',
    skinColor: '#fde2cc',
    width: 82, height: 204,
    speed: 370, jumpPower: 710, maxHp: 95,
    lightName: '迴旋飛燕踢',
    heavyName: '幻影彩帶連打',
    superName: '百花繽紛掌！',
    heavySfx: 'ribbon',
    lightDmg: 7, heavyDmg: 14, superDmg: 28,
    lightRange: 112,
    heavyType: 'dash',
    projColor: '#f48fb1',
    projSpeed: 0,
    fxStyle: 'sakura'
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
    color: '#f39c12',
    accent: '#ffe066',
    bodyColor: '#3498db',
    skinColor: '#fce0c5',
    width: 64, height: 138,
    speed: 335, jumpPower: 730, maxHp: 92,
    lightName: '滑板迴旋重擊',
    heavyName: '彈弓超能彈射',
    superName: '極限滑空衝刺！',
    heavySfx: 'slingshot',
    lightDmg: 8, heavyDmg: 13, superDmg: 29,
    lightRange: 100,
    heavyType: 'projectile',
    projColor: '#ffca28',
    projSpeed: 640,
    fxStyle: 'star'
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
    color: '#2980b9',
    accent: '#00e5ff',
    bodyColor: '#eef2f3',
    skinColor: '#fde5ce',
    width: 64, height: 138,
    speed: 295, jumpPower: 660, maxHp: 96,
    lightName: '無人機雷射掃描',
    heavyName: '電磁力場陷阱',
    superName: '天才全彈磁暴！',
    heavySfx: 'laser',
    lightDmg: 7, heavyDmg: 15, superDmg: 30,
    lightRange: 128,
    heavyType: 'projectile',
    projColor: '#00e5ff',
    projSpeed: 490,
    fxStyle: 'electric'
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
