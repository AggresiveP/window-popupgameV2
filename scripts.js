let gameActive = false;
let gravityBreach = false;
let activeWindows = [];
let mouseX = 0;
let mouseY = 0;
let spamInterval = null;
let audioCtx = null;
let anomalyDelay = 4000;
let pixelStormIntensity = 0.15;
let maxParticles = 350;
let meltdownNodes = [];

const audioStartup = document.getElementById('startup-sound');
const audioPopup = document.getElementById('popup-sound');

function triggerAudioStutter() {
  if (!audioPopup) return;
  try {
    audioPopup.currentTime = 0.05;
    audioPopup.volume = 0.6;
    audioPopup.play().catch(() => {});
    
    // Snabba CD-stutters för analog repig CD-känsla
    setTimeout(() => { audioPopup.currentTime = 0.02; }, 35);
    setTimeout(() => { audioPopup.currentTime = 0.05; }, 70);
    setTimeout(() => { audioPopup.currentTime = 0.08; }, 105);
  } catch (e) {}
}

// 1. Syntetisera vitt brus (analogt elektromagnetiskt sprakande)
function playGlitchStaticSound(duration = 0.15) {
  if (!audioCtx) return;
  try {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    const bufferSize = audioCtx.sampleRate * duration;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = buffer;
    
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000 + Math.random() * 2000, audioCtx.currentTime);
    filter.Q.setValueAtTime(2.0, audioCtx.currentTime);
    
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime); // behaglig volym
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    
    noiseNode.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    noiseNode.start();
  } catch (e) {}
}

// 2. Syntetisera råa BIOS / Emergency beeps
function playEmergencyBeep() {
  if (!audioCtx) return;
  try {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    const now = audioCtx.currentTime;
    
    // Första tonen (sågtandsvåg för retro digital-virus-estetik)
    const osc1 = audioCtx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(880, now); // Högt A
    
    const gain1 = audioCtx.createGain();
    gain1.gain.setValueAtTime(0.04, now);
    gain1.gain.setValueAtTime(0.04, now + 0.08);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    
    // Andra tonen (lågt efterföljande beep)
    const osc2 = audioCtx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(740, now + 0.1);
    
    const gain2 = audioCtx.createGain();
    gain2.gain.setValueAtTime(0.001, now);
    gain2.gain.setValueAtTime(0.04, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    
    osc2.connect(gain2);
    gain2.connect(audioCtx.destination);
    
    osc1.start(now);
    osc1.stop(now + 0.12);
    
    osc2.start(now + 0.1);
    osc2.stop(now + 0.22);
  } catch (e) {}
}

// 3. Spela det besatta nedsaktade Demon-XP ljudet
function playDistortedXpSound() {
  if (!audioStartup) return;
  try {
    audioStartup.currentTime = 0;
    audioStartup.playbackRate = 0.52; // Demoniskt nedsaktat och djup pitch
    audioStartup.volume = 0.5;
    audioStartup.play().catch(() => {});
  } catch (e) {}
}

// 4. Syntetisera ett vackert vinstackord när systemet återställs
function playWinChime() {
  if (!audioCtx) return;
  try {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    const now = audioCtx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C-dur arpeggio som stiger
    
    notes.forEach((freq, index) => {
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + index * 0.1);
      
      const gainNode = audioCtx.createGain();
      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.setValueAtTime(0.04, now + index * 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + index * 0.1 + 1.0);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start(now + index * 0.1);
      osc.stop(now + index * 0.1 + 1.2);
    });
  } catch (e) {}
}

// 5. Syntetisera ett öronbedövande digitalt modem skrik under Void Meltdown
function playVoidMeltdownSound() {
  if (!audioCtx) return;
  try {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const now = audioCtx.currentTime;
    
    // Fyrkantsvåg för rå retro/digital sprak
    const osc1 = audioCtx.createOscillator();
    osc1.type = 'square';
    osc1.frequency.setValueAtTime(550, now);
    
    // Sågtandsvåg för analogt/sågande skrik
    const osc2 = audioCtx.createOscillator();
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(280, now);
    
    // LFO som snabbt modulerar frekvensen (skapar brinnande dial-up-effekt)
    const lfo = audioCtx.createOscillator();
    lfo.type = 'sawtooth';
    lfo.frequency.setValueAtTime(28, now); // hög hastighet för kaotiskt darrande
    
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.setValueAtTime(650, now); // vild moduleringsdjup
    
    // Filter med hög resonans för skrikig ton
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'peaking';
    filter.frequency.setValueAtTime(950, now);
    filter.Q.setValueAtTime(4.5, now);
    
    const lfoRateInterval = setInterval(() => {
      if (!gameActive || !gravityBreach) {
        clearInterval(lfoRateInterval);
        return;
      }
      try {
        const t = audioCtx.currentTime;
        lfo.frequency.setValueAtTime(18 + Math.random() * 35, t);
        lfoGain.gain.setValueAtTime(350 + Math.random() * 700, t);
        filter.frequency.setValueAtTime(750 + Math.random() * 1100, t);
      } catch(e) {}
    }, 55);
    
    const mainGain = audioCtx.createGain();
    mainGain.gain.setValueAtTime(0.08, now); // kontrollerad men intensiv volym
    
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfoGain.connect(osc2.frequency);
    
    osc1.connect(filter);
    osc2.connect(filter);
    
    filter.connect(mainGain);
    mainGain.connect(audioCtx.destination);
    
    lfo.start(now);
    osc1.start(now);
    osc2.start(now);
    
    meltdownNodes.push(osc1, osc2, lfo, filter, mainGain, { stop: () => clearInterval(lfoRateInterval) });
    
    // Generera pulserande analoga bios-brus under tiden
    const noiseInterval = setInterval(() => {
      if (!gameActive || !gravityBreach) {
        clearInterval(noiseInterval);
        return;
      }
      playGlitchStaticSound(0.2);
    }, 350);
    
    meltdownNodes.push({ stop: () => clearInterval(noiseInterval) });
    
  } catch (e) {}
}


// Håll koll på var musen rör sig för magnet-fysiken
document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

// Canvas partikelsystem för flytande text under gravitationskollapsen
const canvas = document.getElementById('gravity-particles');
const ctx = canvas.getContext('2d');
let particles = [];

function resizeCanvas() {
  if (canvas) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const particleChars = ['0', '1', 'C', 'R', 'I', 'T', 'I', 'C', 'A', 'L', 'E', 'R', 'R', 'O', 'R', '{', '}', ';', '[', ']', '$', '?', '👁️', '☠️', 'VOID', 'ANOMALY'];

const asciiGifs = [
  // 1. Skallen
  [
`     ______
  .-"      "-.
 /            \\
|  _     _     |
| (o)   (o)    |
|      ^       |
 \\    ___     /
  '-._____.-'
   / / / / /`,
`     ______
  .-"      "-.
 /            \\
|  _     _     |
| (X)   (X)    |
|      ^       |
 \\   (===)    /
  '-._____.-'
   \\ \\ \\ \\ \\`,
`     ______
  .-"      "-.
 /            \\
|  *     *     |
| (_)   (_)    |
|      ^       |
 \\    ___     /
  '-._____.-'
   | | | | |`
  ],
  // 2. Ögat
  [
`     .-----------.
    /   .-----.   \\
   |   /   o   \\   |
   |   \\   _   /   |
    \\   '-----'   /
     '-----------'`,
`     .-----------.
    /   .-----.   \\
   |   / < o   \\  |
   |   \\_______/  |
    \\   '-----'   /
     '-----------'`,
`     .-----------.
    /   .-----.   \\
   |   /   o > \\  |
   |   \\___ _ _/  |
    \\   '-----'   /
     '-----------'`,
`     .-----------.
    /             \\
   |  -----------  |
   |  -----------  |
    \\             /
     '-----------'`
  ],
  // 3. Vortex
  [
`     . . . . . .
    .  * * * *  .
   . *  @ @ @  * .
   . * @  X  @ * .
   . *  @ @ @  * .
    .  * * * *  .
     . . . . . .`,
`     * * * * * *
    *  @ @ @ @  *
   * @  + + +  @ *
   * @ +  O  + @ *
   * @  + + +  @ *
    *  @ @ @ @  *
     * * * * * *`,
`     # # # # # #
    #  + + + +  #
   # +  . . .  + #
   # + .  *  . + #
   # +  . . .  + #
    #  + + + +  #
     # # # # # #`,
`     + + + + + +
    +  . . . .  +
   + .  * * *  . +
   + . *  @  * . +
   + .  * * *  . +
    +  . . . .  +
     + + + + + +`
  ]
];


function spawnParticles(x, y, count = 5, color = '#ff3333') {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      char: particleChars[Math.floor(Math.random() * particleChars.length)],
      color: color,
      size: Math.random() * 8 + 10,
      opacity: 1.0,
      decay: Math.random() * 0.015 + 0.005,
      angle: Math.random() * Math.PI * 2,
      va: (Math.random() - 0.5) * 0.08
    });
  }
}

// Dela upp ett fönster i svävande pixelblock vid stängning/krasch
function shatterWindowIntoPixels(el, colorScheme = 'xp', count = 130) {
  if (!canvas) return;
  const rect = el.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;
  const startX = rect.left;
  const startY = rect.top;
  
  // Bestäm färgpalett baserat på typ av fönster
  let colors = ['#bfbfbf', '#000080', '#ffffff', '#808080', '#1084d0'];
  if (colorScheme === 'red') {
    colors = ['#ff3333', '#800000', '#000000', '#ff9999', '#ff1111'];
  } else if (colorScheme === 'green') {
    colors = ['#00ff00', '#004400', '#000000', '#88ff88', '#00aa00'];
  }
  
  for (let i = 0; i < count; i++) {
    const px = startX + Math.random() * width;
    const py = startY + Math.random() * height;
    
    // Explosion utåt från fönstrets geometriska mitt
    const centerX = startX + width / 2;
    const centerY = startY + height / 2;
    const dx = px - centerX;
    const dy = py - centerY;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    
    const speed = Math.random() * 4 + 1.5;
    const vx = (dx / dist) * speed + (Math.random() - 0.5) * 2;
    const vy = (dy / dist) * speed + (Math.random() - 0.5) * 2;
    
    particles.push({
      type: 'pixel',
      x: px,
      y: py,
      vx: vx,
      vy: vy,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 3 + 3,
      opacity: 1.0,
      decay: Math.random() * 0.008 + 0.003,
      angle: Math.random() * Math.PI * 2,
      va: (Math.random() - 0.5) * 0.15
    });
  }
}

function updateAndDrawParticles() {
  if (!canvas) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!gravityBreach || !gameActive) {
    particles = [];
    return;
  }

  // Kopiera arrayen för att undvika problem med mutationer under loop
  const currentParticles = [...particles];
  
  for (let i = currentParticles.length - 1; i >= 0; i--) {
    const p = currentParticles[i];
    
    // Mus-magnetism för partiklar
    const dx = mouseX - p.x;
    const dy = mouseY - p.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 220 && dist > 10) {
      p.vx += (dx / dist) * 0.07;
      p.vy += (dy / dist) * 0.07;
    }

    p.vx *= 0.98;
    p.vy *= 0.98;

    p.x += p.vx;
    p.y += p.vy;
    p.angle += p.va;
    p.opacity -= p.decay;

    if (p.opacity <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = p.color;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    
    if (p.type === 'pixel') {
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
    } else {
      ctx.font = `bold ${p.size}px monospace`;
      ctx.fillText(p.char, -p.size / 2, p.size / 2);
    }
    
    ctx.restore();
  }
}

// 1. STARTA SYSTEMET (När man klickar på svarta rutan)
document.getElementById('start-overlay').addEventListener('click', () => {
  // Initiera Web Audio API context för programmatiska ljudeffekter
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (AudioContextClass) {
    audioCtx = new AudioContextClass();
  }

  audioStartup.volume = 0.4; 
  audioStartup.play().catch(() => {});
  document.getElementById('start-overlay').remove(); 
  gameActive = true;
  
  // Fönstren registreras när de öppnas (via dblclick) eller när gravitations-kollapsen sker.
  // Detta förhindrar att dolda fönster registreras med felaktiga (100, 100) koordinater.

  // Starta det tunga gravitations-kaoset efter exakt 10 sekunder
  setTimeout(triggerGravityBreach, 10000);
});

// Funktion för att ge fönstren viktlöshet, hastighet och rotation
function registerWindow(el) {
  if (activeWindows.some(w => w.el === el)) return;
  
  activeWindows.push({
    el: el,
    x: el.offsetLeft || 100,
    y: el.offsetTop || 100,
    vx: (Math.random() - 0.5) * 4, 
    vy: (Math.random() - 0.5) * 4, 
    angle: 0,
    va: (Math.random() - 0.5) * 2 
  });
  makeElementDraggable(el);
}

// 2. ÖPPNA OCH STÄNGA PROGRAM (Dubbelklick på ikoner)
document.querySelectorAll('.icon').forEach(icon => {
  icon.addEventListener('dblclick', () => {
    const targetId = icon.getAttribute('open-target');
    const targetWin = document.getElementById(targetId);
    targetWin.classList.remove('window-closing');
    targetWin.style.display = 'block';
    registerWindow(targetWin);
  });
});

document.querySelectorAll('.close-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const win = e.target.closest('.window');
    const winObj = activeWindows.find(w => w.el === win);
    const currentAngle = winObj ? winObj.angle : 0;

    if (gravityBreach) {
      triggerAudioStutter();
      // Krossa fönstret i hundratals flygande pixlar!
      shatterWindowIntoPixels(win, win.id === 'cmd-window' ? 'green' : 'xp');
    }

    win.style.setProperty('--current-rotation', `${currentAngle}deg`);
    win.classList.add('window-closing');
    activeWindows = activeWindows.filter(w => w.el !== win);

    setTimeout(() => {
      win.style.display = 'none';
      win.classList.remove('window-closing');
    }, 300);
  });
});

// 3. SKRÄCK-VIRUSET: Gravitationsläckan aktiveras!
function triggerGravityBreach() {
  if (!gameActive) return;
  gravityBreach = true;
  document.body.style.backgroundColor = '#1a0000'; // Hemsidan blir mörkröd
  document.body.classList.add('anomaly-pulse'); // Aktivera den läskiga blinkande CRT-bakgrunden
  
  // Spela det besatta nedsaktade Windows-ljudet (Demon-XP)
  playDistortedXpSound();

  // Tvinga upp alla grundfönster på skärmen
  document.getElementById('notepad-window').style.display = 'block';
  document.getElementById('cmd-window').style.display = 'block';
  registerWindow(document.getElementById('notepad-window'));
  registerWindow(document.getElementById('cmd-window'));

  // Stor gravitations-explosion av röda partiklar från mitten av skärmen!
  spawnParticles(window.innerWidth / 2, window.innerHeight / 2, 80, '#ff1111');

  // Skapa den besatta AI-anomalin
  createAnomalyAI();

  // Skapa det korrupta DOS-fönstret som spamar ASCII-gifs
  createCorruptDosWindow();
  
  // Starta den jobbiga popup-loopen (ett nytt felmeddelande var 5:e sekund)
  createPopup();
  spamInterval = setInterval(createPopup, 5000);

  // Trigga den glitchande blåskärms-händelsen efter exakt 15 sekunder!
  setTimeout(() => {
    if (gravityBreach && gameActive) {
      triggerGlitchBsod();
    }
  }, 15000);

  // Kicka igång fysik-motorn i 60 FPS
  requestAnimationFrame(updatePhysics);
}

// Skapa den besatta AI-anomalin
function createAnomalyAI() {
  const anomaly = document.createElement('div');
  anomaly.className = 'window anomaly-window';
  anomaly.style.left = '300px';
  anomaly.style.top = '200px';
  anomaly.innerHTML = `
    <div class="title-bar drag-handle">
      <div class="title-bar-text">👁️ SYSTEM_ANOMALY.EXE</div>
    </div>
    <div class="window-body" style="background: black; color: red; font-family: monospace;">
      <p id="anomaly-text" style="text-align:center; font-size:14px; min-height: 50px;">JAG HAR KONTROLLEN NU...</p>
    </div>
  `;
  document.body.appendChild(anomaly);
  registerWindow(anomaly);

  const phrases = [
    "VARFÖR FÖRSÖKER DU FIXA MIG?",
    "GRAVITATIONEN TILLHÖR MIG.",
    "DU KAN INTE FLY UT.",
    "GRAVITY.STABILIZE KOMMER INTE HJÄLPA."
  ];
  
  function scheduleAnomalyText() {
    setTimeout(() => {
      if (!gameActive || !gravityBreach) return;
      
      const txt = document.getElementById('anomaly-text');
      const cmdHist = document.getElementById('cmd-history');
      if (txt) {
        const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
        txt.innerText = randomPhrase;
        
        // AI:n skriver direkt i din kommandotolk för att störa dig
        if (cmdHist) {
          cmdHist.innerHTML += `<br><span style="color:red;">ANOMALY: ${randomPhrase}</span><br>C:\\WINDOWS>`;
          const body = document.querySelector('.cmd-body');
          if (body) body.scrollTop = body.scrollHeight;
        }
        
        // Skaka om anomalifönstret och MS-DOS-fönstret vid glitch-attacker!
        anomaly.classList.add('glitch-shake');
        setTimeout(() => anomaly.classList.remove('glitch-shake'), 400);

        const cmdWin = document.getElementById('cmd-window');
        if (cmdWin) {
          cmdWin.classList.add('glitch-shake');
          setTimeout(() => cmdWin.classList.remove('glitch-shake'), 400);
        }

        // Spruta ut röda partiklar runt AI-fönstret vid utbrottet
        const rect = anomaly.getBoundingClientRect();
        spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 12, '#ff1111');

        if (audioPopup) {
          audioPopup.currentTime = 0;
          audioPopup.play().catch(() => {});
        }
      }
      
      // Boka nästa textvisning
      scheduleAnomalyText();
    }, anomalyDelay);
  }
  
  scheduleAnomalyText();
}

// Skapa det korrupta DOS-fönstret som spamar ASCII-gifs
function createCorruptDosWindow() {
  if (!gameActive || !gravityBreach) return;

  // Syntetisera retro BIOS-varningssignal
  playEmergencyBeep();

  const win = document.createElement('div');
  win.className = 'window corrupt-dos-window';
  
  // Slumpa startpositionen
  const startX = Math.floor(Math.random() * (window.innerWidth - 340));
  const startY = Math.floor(Math.random() * (window.innerHeight - 260));
  win.style.left = startX + 'px';
  win.style.top = startY + 'px';
  
  win.innerHTML = `
    <div class="title-bar drag-handle">
      <div class="title-bar-text">☠️ ANOMALY_DOS.EXE</div>
      <div class="title-bar-controls">
        <button class="dos-close popup-close">X</button>
      </div>
    </div>
    <div class="corrupt-dos-body">
      <pre id="ascii-screen"></pre>
    </div>
  `;
  
  document.body.appendChild(win);
  registerWindow(win);
  
  // Knuffa igång det i zero-g
  const winObj = activeWindows.find(w => w.el === win);
  if (winObj) {
    winObj.vx = (Math.random() - 0.5) * 6;
    winObj.vy = (Math.random() - 0.5) * 6;
    winObj.va = (Math.random() - 0.5) * 4;
  }
  
  // Välj en slumpmässig ASCII-gif från databasen för detta fönster
  const selectedGifIndex = Math.floor(Math.random() * asciiGifs.length);
  const gifFrames = asciiGifs[selectedGifIndex];
  let currentFrame = 0;
  
  const screenEl = win.querySelector('#ascii-screen');
  
  // Spela upp animationen i 6 FPS (166ms per frame)
  const animInterval = setInterval(() => {
    if (!win.parentNode || !gravityBreach || !gameActive) {
      clearInterval(animInterval);
      return;
    }
    
    // Rita nästa bildruta
    screenEl.innerText = gifFrames[currentFrame];
    currentFrame = (currentFrame + 1) % gifFrames.length;
    
    // Telex/hårddisk-teckenknatter i låg volym
    if (winObj && !win.classList.contains('window-glitching')) {
      try {
        const tempAudio = audioPopup.cloneNode();
        tempAudio.volume = 0.08; // Väldigt låg volym så det inte är störande
        tempAudio.currentTime = 0.02;
        tempAudio.play().catch(() => {});
      } catch (e) {}
    }
  }, 166);
  
  // Stängningsfunktion
  win.querySelector('.dos-close').addEventListener('click', () => {
    clearInterval(animInterval);
    
    const winObj = activeWindows.find(w => w.el === win);
    const currentAngle = winObj ? winObj.angle : 0;
    
    triggerAudioStutter();
    
    // Krossa fönstret i hundratals röda/svarta pixelblock!
    shatterWindowIntoPixels(win, 'red');
    
    win.style.setProperty('--current-rotation', `${currentAngle}deg`);
    win.classList.add('window-closing');
    
    activeWindows = activeWindows.filter(w => w.el !== win);
    
    setTimeout(() => {
      win.remove();
      
      // AI:n spawmar om fönstret efter 15 sekunder!
      if (gravityBreach && gameActive) {
        setTimeout(() => {
          if (gravityBreach && gameActive) {
            createCorruptDosWindow();
            // Ljudstörning när det återuppstår
            triggerAudioStutter();
          }
        }, 15000);
      }
    }, 300);
  });
}

// Trigga en extrem glitchande Blåskärm (BSOD-jumpscare) med interaktiva ASCII Popups
function triggerGlitchBsod() {
  if (!gameActive || !gravityBreach) return;

  const bsod = document.createElement('div');
  bsod.className = 'bsod-overlay';
  
  const text = `
    <div class="bsod-title">Windows</div>
    <br><br>
    Ett dödligt undantagsfel 0x00000666 har inträffat på adressen GRAVITY_CORE_COLLAPSE.
    Den besatta anomalin SYSTEM_ANOMALY.EXE har tagit full kontroll över operativsystemets kärna.
    
    <br><br>
    * Gravitationsfältet är instabilt. Svävande partiklar uppmätta i VOID-sektorn.
    * Stäng alla inkommande ASCII-popups för att återställa gränssnittet.
    * Skriv sedan gravity.stabilize i MS-DOS Prompt för att rensa virussystemet.
    
    <br><br>
    Väntar på användaråtgärd _
  `;

  // Använd regex med lookahead för att endast svepa in faktiska ord och tal i spans, och lämna HTML-taggar orörda!
  const floatingHtml = text.replace(/([a-zA-Z0-9åäöÅÄÖ_\.\*:\x7f-\xff]+)(?![^<>]*>)/g, (word) => {
    const floatY = (Math.random() * -15 - 5) + 'px';
    const floatR = (Math.random() * 8 - 4) + 'deg';
    const delay = (Math.random() * 1.5) + 's';
    return `<span class="bsod-letter-float" style="--float-y: ${floatY}; --float-r: ${floatR}; animation-delay: ${delay};">${word}</span>`;
  });

  bsod.innerHTML = `<div class="bsod-bg-content">${floatingHtml}</div>`;
  document.body.appendChild(bsod);

  // --- Ljudsynthesis (Syntetisk alarmsiren via Web Audio API) ---
  let alarmInterval = null;
  let osc = null;
  let oscGain = null;

  if (audioCtx) {
    try {
      if (audioCtx.state === 'suspended') audioCtx.resume();
      
      const now = audioCtx.currentTime;
      osc = audioCtx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(350, now);
      
      oscGain = audioCtx.createGain();
      oscGain.gain.setValueAtTime(0.04, now);
      
      osc.connect(oscGain);
      oscGain.connect(audioCtx.destination);
      osc.start(now);
      
      let freqDirection = 1;
      let freq = 350;
      alarmInterval = setInterval(() => {
        if (!bsod.parentNode) {
          clearInterval(alarmInterval);
          return;
        }
        
        if (bsod.classList.contains('bsod-void-melt')) {
          // Siren avstängd under Void Meltdown (modemljudet tar över)
          return;
        }
        
        if (bsod.classList.contains('bsod-corrupt')) {
          // Kaotiskt, intensivt och obehagligt surr
          freq = 500 + Math.random() * 400;
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
          oscGain.gain.setValueAtTime(0.05 + Math.random() * 0.02, audioCtx.currentTime);
        } else {
          // Långsamt sirensvep
          freq += 20 * freqDirection;
          if (freq > 520 || freq < 350) freqDirection *= -1;
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        }
      }, 30);

    } catch (e) {}
  }

  // Efter 1.6 sekunder: gör blåskärmen blodröd, skakande och ljudhackande
  setTimeout(() => {
    if (bsod.parentNode && !bsod.classList.contains('bsod-void-melt')) {
      bsod.classList.add('bsod-corrupt');
      triggerAudioStutter();
      spawnParticles(window.innerWidth / 2, window.innerHeight / 2, 45, '#ff1111');
    }
  }, 1600);

  // Mallar för ASCII-popups
  const asciiPopupTemplates = [
    `+-----------------------------------+
| <span class="ascii-btn dos-close-btn">[X]</span> CRITICAL_ERROR.SYS            |
+-----------------------------------+
|                                   |
|   GRAVITATION DETEKTERAD I RAM!   |
|   SYSTEMETS INTEGRITET ÄR FÖRLORAD|
|                                   |
|             <span class="ascii-btn dos-close-btn">[ OK ]</span>                |
+-----------------------------------+`,
    `+-----------------------------------+
| <span class="ascii-btn dos-close-btn">[X]</span> EYE_OF_THE_VOID.EXE           |
+-----------------------------------+
|                                   |
|        JAG SER DIG HELA TIDEN...  |
|             .-----------.         |
|            /   .-----.   \\        |
|           |   /   o   \\   |       |
|            \\   '-----'   /        |
|             '-----------'         |
|                                   |
|            <span class="ascii-btn dos-close-btn">[ STÄNG ]</span>              |
+-----------------------------------+`,
    `+-----------------------------------+
| <span class="ascii-btn dos-close-btn">[X]</span> CORE_CORRUPTION.SYS             |
+-----------------------------------+
|                                   |
|   GRAVITATIONSKÄRNAN ÄR INSTABIL  |
|   KODDEGRADERING UPPGÅR TILL 99%  |
|                                   |
|            <span class="ascii-btn dos-close-btn">[ AVBRYT ]</span>             |
+-----------------------------------+`
  ];

  let activeAsciiPopups = 0;

  // Skapa och placera en enskild ASCII-popup på blåskärmen
  function spawnAsciiPopup(x, y) {
    activeAsciiPopups++;
    const popup = document.createElement('div');
    popup.className = 'ascii-popup';
    popup.style.left = x + 'px';
    popup.style.top = y + 'px';
    
    // Om vi redan är i meltdown, låt den nyspawnade fönstret genast börja flyta!
    if (bsod.classList.contains('bsod-void-melt')) {
      popup.classList.add('ascii-popup-float');
    }
    
    // Slumpa mall
    const template = asciiPopupTemplates[Math.floor(Math.random() * asciiPopupTemplates.length)];
    popup.innerHTML = `<pre>${template}</pre>`;
    bsod.appendChild(popup);
    
    // Animation för upp-poppande
    popup.style.transform = 'scale(0)';
    popup.style.transition = 'transform 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    setTimeout(() => popup.style.transform = 'scale(1)', 10);
    
    // Rå BIOS-felton
    playGlitchStaticSound(0.08);
    
    // Lägg till stängnings-lyssnare på retroknapparna
    popup.querySelectorAll('.dos-close-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        
        // Splittra popupen i röda pixlar!
        shatterWindowIntoPixels(popup, 'red');
        playGlitchStaticSound(0.12);
        
        popup.remove();
        activeAsciiPopups--;
        
        // När sista popupen stängs, reboota och återgå till spelet!
        if (activeAsciiPopups === 0) {
          rebootFromBsod();
        }
      });
    });
  }

  // Funktion för att starta om datorn och stänga BSOD
  function rebootFromBsod() {
    clearTimeout(voidMeltdownTimeout);
    if (osc) {
      try {
        oscGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
        setTimeout(() => osc.stop(), 120);
      } catch (e) {}
    }
    clearInterval(alarmInterval);
    
    // Stoppa meltdown-ljud om det körs
    meltdownNodes.forEach(node => {
      try {
        if (node && typeof node.stop === 'function') {
          node.stop();
        } else if (node && typeof node.disconnect === 'function') {
          node.disconnect();
        }
      } catch(e) {}
    });
    meltdownNodes = [];

    // Syntetisera det kristallklara vinstackordet som reboot-chime!
    playWinChime();
    
    // Om vi var mitt i en Void Meltdown, öka anomalins svårighetsgrad!
    if (bsod.classList.contains('bsod-void-melt')) {
      anomalyDelay = 2000; // Skriv dubbelt så snabbt!
      pixelStormIntensity = 0.45; // Kraftigare pixelstorm!
      maxParticles = 700; // Tillåt fler partiklar!
      
      // Skriv i DOS-fönstret att systemet startade om efter meltdown
      const cmdHist = document.getElementById('cmd-history');
      if (cmdHist) {
        cmdHist.innerHTML += `<br><span style="color:#ff3333; font-weight:bold;">⚠️ SYSTEM REBOOTED AFTER VOID MELTDOWN ⚠️</span>`;
        cmdHist.innerHTML += `<br><span style="color:#ff3333;">VARNING: Anomalins aktivitet har fördubblats! Snabba dig på!</span><br>C:\\WINDOWS>`;
        const body = document.querySelector('.cmd-body');
        if (body) body.scrollTop = body.scrollHeight;
      }
      
      // Krossa själva blåskärmen i en GIGANTISK pixelsplittring med 500 partiklar!
      shatterWindowIntoPixels(bsod, 'red', 500);
    } else {
      // Normal stängning krossar med 130 partiklar
      shatterWindowIntoPixels(bsod, 'red');
    }
    
    triggerAudioStutter();
    bsod.remove();
  }

  // Boka Void Meltdown efter 10 sekunder inuti blåskärmen!
  let voidMeltdownTimeout = setTimeout(() => {
    if (bsod.parentNode && gravityBreach && gameActive) {
      triggerVoidMeltdown();
    }
  }, 10000);

  // Den extrema Tomrumsinversionen (Void Meltdown)
  function triggerVoidMeltdown() {
    // 1. Skärmkollaps till kolsvart/rött flimmer
    bsod.classList.remove('bsod-corrupt');
    bsod.classList.add('bsod-void-melt');
    
    // Stoppa den vanliga sirenen och dess intervall
    if (alarmInterval) clearInterval(alarmInterval);
    if (osc) {
      try {
        osc.stop();
      } catch(e) {}
    }
    
    // Ersätt all bakgrundstext med det gigantiska ASCII-anomali-ögat och varningstext
    const bgContent = bsod.querySelector('.bsod-bg-content');
    if (bgContent) {
      bgContent.innerHTML = `
        <div class="bsod-title" style="animation: glitch-shake 0.1s infinite;">⚠️ VOID_CORE_MELTDOWN: SYSTEM OVERFLOW ⚠️</div>
        <br><br>
        <pre style="font-size: 16px; line-height: 1.25; color: #ff3333; text-align: center; text-shadow: 0 0 10px #ff0000; font-weight: bold; width: 100%; font-family: 'Courier New', Courier, monospace; margin: 20px 0;">
           .-----------.
          /   .-----.   \\
         |   /   (O) \\   |
         |   \\      /   |
          \\   '-----'   /
           '-----------'
        </pre>
        <br>
        <div style="font-size: 18px; text-align: center; font-weight: bold; color: #ff3333; text-shadow: 0 0 8px #ff0000; font-family: 'Courier New', Courier, monospace; line-height: 1.6;">
          ANOMALIN HAR DEGRADERAT SYSTEMKÄRNAN
          <br>
          <span style="font-size: 22px; color: #ffffff; text-shadow: 0 0 12px #ff0000; animation: anomaly-pulse 0.5s infinite alternate;">STÄNG ALLA FLYTANDE POPUPS FÖR REBOOT!</span>
        </div>
      `;
    }
    
    // 2. Alla kvarvarande ASCII-popups börjar flyta kaotiskt
    bsod.querySelectorAll('.ascii-popup').forEach(popup => {
      popup.classList.add('ascii-popup-float');
    });
    
    // 3. Syntetisera det öronbedövande dial-up-ljudet
    playVoidMeltdownSound();
  }

  // Starta det diagonala ASCII-popup-kaoset efter 3.2 sekunder!
  setTimeout(() => {
    if (!bsod.parentNode) return;
    
    // Beräkna startkoordinater och diagonala steg
    const startX = Math.floor(window.innerWidth * 0.15);
    const startY = Math.floor(window.innerHeight * 0.2);
    
    for (let i = 0; i < 7; i++) {
      const px = startX + i * 50;
      const py = startY + i * 40;
      
      // Spawna popups successivt var 200:e millisekund för en häftig kaskad-effekt!
      setTimeout(() => {
        if (bsod.parentNode && gravityBreach && gameActive) {
          spawnAsciiPopup(px, py);
        }
      }, i * 200);
    }
  }, 3200);
}

// Skapa de jobbiga felmeddelandena som inte går att stänga
function createPopup() {
  if (!gameActive || !gravityBreach) return;

  // Syntetisera retro BIOS-varningssignal
  playEmergencyBeep();

  audioPopup.currentTime = 0;
  audioPopup.play().catch(() => {});

  const popup = document.createElement('div');
  popup.className = 'window popup-error';
  
  // Slumpa ut fönstren över skärmen
  const randomX = Math.floor(Math.random() * (window.innerWidth - 260));
  const randomY = Math.floor(Math.random() * (window.innerHeight - 150));
  popup.style.left = randomX + 'px';
  popup.style.top = randomY + 'px';

  popup.innerHTML = `
    <div class="title-bar drag-handle">
      <div class="title-bar-text">Genvägsfel</div>
      <div class="title-bar-controls">
        <button class="popup-close">X</button>
      </div>
    </div>
    <div class="window-body">
      <p style="display:flex; align-items:center; gap:10px; margin:5px 0;">
        <svg viewBox="0 0 32 32" width="32" height="32" style="flex-shrink:0;">
          <circle cx="16" cy="16" r="14" fill="#ff3333" stroke="#000" stroke-width="2" />
          <line x1="10" y1="10" x2="22" y2="22" stroke="#fff" stroke-width="3" stroke-linecap="round" />
          <line x1="22" y1="10" x2="10" y2="22" stroke="#fff" stroke-width="3" stroke-linecap="round" />
        </svg>
        popup.exe har kraschat.
      </p>
      <div style="display:flex; justify-content:flex-end; margin-top:10px;">
        <button class="popup-close" style="width: 60px;">OK</button>
      </div>
    </div>
  `;

  document.body.appendChild(popup);
  registerWindow(popup);

  // Skaka till popupen läskigt när den dyker upp!
  popup.classList.add('glitch-shake');
  setTimeout(() => popup.classList.remove('glitch-shake'), 400);

  // Skapa en liten sprängning av röda partiklar runt fönstret
  spawnParticles(randomX + 125, randomY + 75, 12, '#ff3333');

  // Om användaren klickar bort popuppen, stängs den på riktigt med en snygg animering
  popup.querySelectorAll('.popup-close').forEach(btn => {
    btn.addEventListener('click', () => {
      const winObj = activeWindows.find(w => w.el === popup);
      const currentAngle = winObj ? winObj.angle : 0;
      
      triggerAudioStutter();

      // Krossa fönstret i hundratals röda/svarta pixelblock!
      shatterWindowIntoPixels(popup, 'red');
      
      popup.style.setProperty('--current-rotation', `${currentAngle}deg`);
      popup.classList.add('window-closing');
      
      activeWindows = activeWindows.filter(w => w.el !== popup);
      
      setTimeout(() => {
        popup.remove(); 
      }, 300);
    });
  });
}

// Funktion för att trigga en visuell glitch-effekt på ett fönster
function triggerGlitch(el, angle) {
  if (el.classList.contains('window-glitching') || el.classList.contains('window-closing')) return;
  
  // Syntetisera skarp krock-brusblixt
  playGlitchStaticSound(0.2);

  el.style.setProperty('--current-rotation', `${angle}deg`);
  el.classList.add('window-glitching');
  
  // Teckenläckage: spruta ut partiklar av glitch-karaktär vid utbrottet!
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  spawnParticles(cx, cy, 6, Math.random() < 0.5 ? '#ff2222' : '#00ff00');
  
  setTimeout(() => {
    el.classList.remove('window-glitching');
  }, 250);
}

// 4. FYSIKMOTORN (Hanterar flytande läge, studs och mus-magneten)
function updatePhysics() {
  if (!gravityBreach || !gameActive) return;

  // Uppdatera och rita ut partikelfysiken
  updateAndDrawParticles();

  // Spawna en löpande pixelstorm (döda pixlar) runt om på skärmen
  if (Math.random() < pixelStormIntensity && particles.length < maxParticles) {
    particles.push({
      type: 'pixel',
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 2.5,
      vy: (Math.random() - 0.5) * 2.5,
      color: ['#ff3333', '#00ff00', '#00ffff', '#ff00ff', '#ffff00'][Math.floor(Math.random() * 5)],
      size: Math.random() * 2 + 2, // 2px till 4px stora döda pixlar
      opacity: 0.9,
      decay: Math.random() * 0.005 + 0.002, // Svävar väldigt länge
      angle: Math.random() * Math.PI * 2,
      va: (Math.random() - 0.5) * 0.1
    });
  }

  // FÖNSTER-MOT-FÖNSTER COLLISION & REPULSION
  for (let i = 0; i < activeWindows.length; i++) {
    for (let j = i + 1; j < activeWindows.length; j++) {
      const w1 = activeWindows[i];
      const w2 = activeWindows[j];

      // Ignorera stängda fönster eller fönster som håller på att stängas
      if (w1.el.style.display === 'none' || w2.el.style.display === 'none' ||
          w1.el.classList.contains('window-closing') || w2.el.classList.contains('window-closing')) {
        continue;
      }

      const r1 = w1.el.getBoundingClientRect();
      const r2 = w2.el.getBoundingClientRect();

      const c1x = r1.left + r1.width / 2;
      const c1y = r1.top + r1.height / 2;
      const c2x = r2.left + r2.width / 2;
      const c2y = r2.top + r2.height / 2;

      const dx = c2x - c1x;
      const dy = c2y - c1y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Beräkna minsta godtagbara avstånd baserat på fönstrens storlek
      const radius1 = (r1.width + r1.height) / 4;
      const radius2 = (r2.width + r2.height) / 4;
      const minDist = radius1 + radius2 + 12;

      if (dist < minDist && dist > 1) {
        const overlap = minDist - dist;
        const force = (overlap / minDist) * 0.45; // Justera kraften

        const pushX = (dx / dist) * force;
        const pushY = (dy / dist) * force;

        // Tryck iväg dem från varandra (Newtoniansk reaktion)
        w1.vx -= pushX;
        w1.vy -= pushY;
        w2.vx += pushX;
        w2.vy += pushY;

        // Ge fönstren en rotationsknuff vid kollision
        w1.va -= pushX * 0.18;
        w2.va += pushX * 0.18;

        // Trigga avancerad krock-glitch vid hårda krockar
        if (overlap > 10) {
          triggerGlitch(w1.el, w1.angle);
          triggerGlitch(w2.el, w2.angle);
          
          // Ljudglitch (stutter) ibland vid kollision för extra retroskräck
          if (Math.random() < 0.15) {
            triggerAudioStutter();
          }
        }
      }
    }
  }

  activeWindows.forEach(w => {
    // Ignorera fönster under stängningsanimation
    if (w.el.classList.contains('window-closing')) return;

    const winRect = w.el.getBoundingClientRect();
    const winCenterX = winRect.left + winRect.width / 2;
    const winCenterY = winRect.top + winRect.height / 2;
    
    const diffX = mouseX - winCenterX;
    const diffY = mouseY - winCenterY;
    const distance = Math.sqrt(diffX * diffX + diffY * diffY);

    // MUS-JÄMVIKT (Orbitering runt musen)
    if (distance > 180 && distance < 450) {
      // Soft dragning på håll
      w.vx += (diffX / distance) * 0.15;
      w.vy += (diffY / distance) * 0.15;
    } else if (distance < 130 && distance > 10) {
      // Kraftfull knuff bortåt om man kommer för nära (Mus-repulsion)
      w.vx -= (diffX / distance) * 0.4;
      w.vy -= (diffY / distance) * 0.4;
    }

    // ELEKTROMAGNETISK STÖRNING (Närkontakt med muspekaren)
    if (distance < 140) {
      w.el.style.setProperty('--current-rotation', `${w.angle}deg`);
      w.el.classList.add('window-hover-glitch');
      
      // Slumpmässiga gnistor/partiklar och elektromagnetiskt brus vid närkontakt
      if (Math.random() < 0.1) {
        spawnParticles(winCenterX, winCenterY, 1, '#ff3333');
        playGlitchStaticSound(0.06);
      }
    } else {
      w.el.classList.remove('window-hover-glitch');
    }

    // Applicera friktion/dämpning
    w.vx *= 0.96;
    w.vy *= 0.96;
    w.va *= 0.93; // Lite mer dämpning på rotationen för stabilisering

    // FJÄDERKRAFT (Spring Torque) - strävar hela tiden mot 0 grader (upprätt)
    const springTorque = -w.angle * 0.05;
    w.va += springTorque;

    // Uppdatera position och vinkel utifrån hastighet
    w.x += w.vx;
    w.y += w.vy;
    w.angle += w.va;

    // Stenhård rotationsgräns på max ±20 grader (och mjuk studs)
    if (w.angle > 20) {
      w.angle = 20;
      w.va *= -0.3;
    } else if (w.angle < -20) {
      w.angle = -20;
      w.va *= -0.3;
    }

    const width = w.el.offsetWidth;
    const height = w.el.offsetHeight;

    // Läck ut glitch-partiklar (bokstäver/kod) från svävande fönster emellanåt!
    if (Math.random() < 0.04) {
      spawnParticles(
        w.x + width / 2, 
        w.y + height / 2, 
        1, 
        Math.random() < 0.3 ? '#00ff00' : '#ff2222'
      );
    }

    // Studsa mot webbläsarens väggar
    if (w.x < 0) { w.x = 0; w.vx *= -1; }
    if (w.x + width > window.innerWidth) { w.x = window.innerWidth - width; w.vx *= -1; }
    if (w.y < 0) { w.y = 0; w.vy *= -1; }
    if (w.y + height > window.innerHeight - 35) { w.y = window.innerHeight - 35 - height; w.vy *= -1; }

    // Applicera rörelsen och rotationen på skärmen
    w.el.style.left = w.x + 'px';
    w.el.style.top = w.y + 'px';
    w.el.style.transform = `rotate(${w.angle}deg)`;
  });

  requestAnimationFrame(updatePhysics);
}

// 5. KOMMANDOTOLKEN (Spelets lösning)
const cmdInput = document.getElementById('cmd-input');
const cmdHistory = document.getElementById('cmd-history');

cmdInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const command = cmdInput.value.trim();
    cmdHistory.innerHTML += command + '<br>';
    
    if (command === 'gravity.stabilize') {
      // VINST! Stoppa viruset och återställ allt
      gravityBreach = false;
      clearInterval(spamInterval);
      document.body.style.backgroundColor = '#008080'; // Tillbaka till grönblå
      document.body.classList.remove('anomaly-pulse'); // Stoppa glitch-effekterna
      
      // Syntetisera det vackra vinstljudet
      playWinChime();
      
      // Rensa alla partiklar
      particles = [];
      if (canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      
      // Rensa bort alla felmeddelanden, besatta AI-fönster och korrupta DOS-fönster
      document.querySelectorAll('.popup-error').forEach(p => p.remove());
      document.querySelectorAll('.corrupt-dos-window').forEach(d => d.remove());
      const anomaly = document.querySelector('.anomaly-window');
      if (anomaly) anomaly.remove();

      // Stoppa flygandet och räta upp alla fönster som är kvar
      activeWindows.forEach(w => {
        w.vx = 0; w.vy = 0; w.va = 0; w.angle = 0;
        w.el.style.transform = 'none';
      });
      activeWindows = activeWindows.filter(w => 
        !w.el.classList.contains('anomaly-window') && 
        !w.el.classList.contains('popup-error') &&
        !w.el.classList.contains('corrupt-dos-window')
      );

      cmdHistory.innerHTML += '<br><span style="color:white; background:blue; padding:2px;">SUCCESS: Gravitations-kärnan stabiliserad.</span><br><br>C:\\WINDOWS>';
    } else if (command !== '') {
      cmdHistory.innerHTML += 'Felaktigt kommando.<br><br>C:\\WINDOWS>';
    }
    
    cmdInput.value = '';
    const body = document.querySelector('.cmd-body');
    body.scrollTop = body.scrollHeight;
  }
});

// 6. MANUELL DRA-OCH-SLÄPP (Om man vill ta tag i fönstren själv)
function makeElementDraggable(el) {
  const handle = el.querySelector('.drag-handle');
  if (!handle) return;

  handle.addEventListener('mousedown', (e) => {
    // Bring the clicked window to the front by setting a higher z-index
    const maxZ = Math.max(...activeWindows.map(w => parseInt(w.el.style.zIndex) || 10), 10);
    el.style.zIndex = maxZ + 1;

    const winObj = activeWindows.find(w => w.el === el);
    if (winObj) { winObj.vx = 0; winObj.vy = 0; winObj.va = 0; }

    // Use unrotated layout coordinates to prevent dragging offset jumps when rotated
    const shiftX = winObj ? (e.clientX - winObj.x) : (e.clientX - el.offsetLeft);
    const shiftY = winObj ? (e.clientY - winObj.y) : (e.clientY - el.offsetTop);

    function moveAt(clientX, clientY) {
      if (winObj) {
        winObj.x = clientX - shiftX;
        winObj.y = clientY - shiftY;
        el.style.left = winObj.x + 'px';
        el.style.top = winObj.y + 'px';
        
        // Läck ut partiklar vid dragning under gravitationsutbrottet
        if (gravityBreach && Math.random() < 0.4) {
          spawnParticles(clientX, clientY, 2, Math.random() < 0.3 ? '#00ff00' : '#ff3333');
        }
      } else {
        el.style.left = clientX - shiftX + 'px';
        el.style.top = clientY - shiftY + 'px';
      }
    }

    function onMouseMove(event) {
      moveAt(event.clientX, event.clientY);
    }

    document.addEventListener('mousemove', onMouseMove);

    document.addEventListener('mouseup', () => {
      document.removeEventListener('mousemove', onMouseMove);
      // Ge fönstret en ny slumpmässig knuff i rymden när man släpper det
      if (winObj && gravityBreach) {
        winObj.vx = (Math.random() - 0.5) * 5;
        winObj.vy = (Math.random() - 0.5) * 5;
        winObj.va = (Math.random() - 0.5) * 2;
        
        // Spawn en explosion av partiklar när fönstret kastas iväg!
        const rect = el.getBoundingClientRect();
        spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 15, '#ff3333');
      }
    }, { once: true });
  });
}
