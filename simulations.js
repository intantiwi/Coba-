// AcoustiLab - Physics Simulation Engines (HTML5 Canvas)

// Global Simulation States
const dopplerState = {
    canvas: null,
    ctx: null,
    animationId: null,
    isPlaying: false,
    
    // Physics variables
    fs: 400,          // Source frequency (Hz)
    v: 340,           // Sound velocity (m/s)
    vs: 40,           // Source velocity (m/s)
    vp: 20,           // Listener velocity (m/s)
    vsDir: 'approach', // 'approach' or 'recede'
    vpDir: 'recede',   // 'approach' or 'recede'
    
    // Canvas animation variables
    xs: 120,          // Source X position
    xp: 480,          // Listener X position
    yPos: 150,        // Y position of road level
    waves: [],        // Array of emitted waves {x, y, radius, time}
    waveSpawnTimer: 0,
    time: 0,
    
    // Flashing effects
    listenerFlash: 0,
    sirenFlash: 0
};

const dawaiState = {
    canvas: null,
    ctx: null,
    animationId: null,
    
    // Physics variables
    L: 1.0,           // String length (m)
    F: 100,           // Tension force (N)
    mu: 0.005,        // Linear mass density (kg/m)
    harmonic: 1,      // Harmonik 1, 2, or 3
    
    // Animation
    time: 0
};

const pipeState = {
    canvas: null,
    ctx: null,
    animationId: null,
    
    // Physics
    L: 1.0,           // Pipe length (m)
    v: 340,           // Sound velocity (m/s)
    harmonic: 1,      // Harmonik 1, 2, or 3
    
    // Animation
    time: 0,
    particles: []     // Longitudinal air particles {eqX, eqY, x, y, size}
};

// Initialize variables on load
window.addEventListener('load', () => {
    // Doppler setup
    dopplerState.canvas = document.getElementById('doppler-canvas');
    if (dopplerState.canvas) dopplerState.ctx = dopplerState.canvas.getContext('2d');
    
    // Dawai setup
    dawaiState.canvas = document.getElementById('dawai-canvas');
    if (dawaiState.canvas) dawaiState.ctx = dawaiState.canvas.getContext('2d');
    
    // Pipe setup
    pipeState.canvas = document.getElementById('pipa-canvas');
    if (pipeState.canvas) pipeState.ctx = pipeState.canvas.getContext('2d');
    
    // Initialize default calculations display
    calculateDoppler();
    calculateDawai();
    calculatePipe();
    
    // Draw initial idle frames
    redrawActiveSimulations();
});

// Theme helpers to get styling colors
function getThemeColors() {
    const isLight = document.body.classList.contains('light-mode');
    return {
        text: isLight ? '#1f2937' : '#f3f4f6',
        textMuted: isLight ? '#64748b' : '#9ca3af',
        border: isLight ? 'rgba(0, 0, 0, 0.1)' : 'rgba(255, 255, 255, 0.08)',
        road: isLight ? '#e2e8f0' : '#1e293b',
        primary: '#7c3aed',
        primaryLight: '#a78bfa',
        secondary: '#0284c7',
        secondaryLight: '#38bdf8',
        accent: '#d946ef',
        waveColor: isLight ? 'rgba(124, 58, 237, 0.25)' : 'rgba(167, 139, 250, 0.3)',
        waveHitColor: isLight ? 'rgba(2, 132, 199, 0.5)' : 'rgba(56, 189, 248, 0.6)'
    };
}

// ----------------------------------------------------
// I. EFEK DOPPLER SIMULATOR
// ----------------------------------------------------

function calculateDoppler() {
    // Formula Doppler: fp = fs * (v +/- vp) / (v -/+ vs)
    // approach / recede directions relative to each other:
    // vp: + if approaching source, - if receding
    // vs: - if approaching listener, + if receding
    
    const vpSign = dopplerState.vpDir === 'approach' ? 1 : -1;
    const vsSign = dopplerState.vsDir === 'approach' ? -1 : 1;
    
    const vpTerm = dopplerState.v + (dopplerState.vp * vpSign);
    const vsTerm = dopplerState.v + (dopplerState.vs * vsSign);
    
    let fp = 0;
    if (vsTerm !== 0) {
        fp = dopplerState.fs * (vpTerm / vsTerm);
    }
    
    // Limit to integer and update labels
    const fpRound = Math.round(fp);
    
    document.getElementById('doppler-val-fs').textContent = `${dopplerState.fs} Hz`;
    document.getElementById('doppler-val-fp').textContent = `${fpRound} Hz`;
    
    // Determine movement state string
    let directionStr = "Diam";
    if (dopplerState.vs > 0 && dopplerState.vp > 0) {
        directionStr = `S (${dopplerState.vsDir === 'approach' ? 'Mendekati' : 'Menjauhi'}), P (${dopplerState.vpDir === 'approach' ? 'Mendekati' : 'Menjauhi'})`;
    } else if (dopplerState.vs > 0) {
        directionStr = `Sumber ${dopplerState.vsDir === 'approach' ? 'Mendekati' : 'Menjauhi'}`;
    } else if (dopplerState.vp > 0) {
        directionStr = `Pendengar ${dopplerState.vpDir === 'approach' ? 'Mendekati' : 'Menjauhi'}`;
    }
    
    document.getElementById('doppler-val-direction').textContent = directionStr;
    document.getElementById('doppler-status').textContent = `Status: ${dopplerState.isPlaying ? 'Bergerak' : 'Diam'}`;
}

function updateDopplerParam(param, val) {
    if (param === 'fs') dopplerState.fs = val;
    if (param === 'v') dopplerState.v = val;
    if (param === 'vs') dopplerState.vs = val;
    if (param === 'vp') dopplerState.vp = val;
    calculateDoppler();
}

function setDopplerDirection(entity, dir) {
    if (entity === 's') {
        dopplerState.vsDir = dir;
        document.getElementById('doppler-dir-vs-approach').classList.toggle('active', dir === 'approach');
        document.getElementById('doppler-dir-vs-recede').classList.toggle('active', dir === 'recede');
    } else if (entity === 'p') {
        dopplerState.vpDir = dir;
        document.getElementById('doppler-dir-vp-approach').classList.toggle('active', dir === 'approach');
        document.getElementById('doppler-dir-vp-recede').classList.toggle('active', dir === 'recede');
    }
    calculateDoppler();
}

function playDopplerSim() {
    if (dopplerState.isPlaying) return;
    dopplerState.isPlaying = true;
    document.getElementById('btn-doppler-play').disabled = true;
    document.getElementById('btn-doppler-pause').disabled = false;
    
    // Start loop
    animateDoppler();
}

function pauseDopplerSim() {
    dopplerState.isPlaying = false;
    document.getElementById('btn-doppler-play').disabled = false;
    document.getElementById('btn-doppler-pause').disabled = true;
    cancelAnimationFrame(dopplerState.animationId);
}

function resetDopplerSim() {
    pauseDopplerSim();
    dopplerState.xs = 120;
    dopplerState.xp = 480;
    dopplerState.waves = [];
    dopplerState.waveSpawnTimer = 0;
    dopplerState.time = 0;
    dopplerState.listenerFlash = 0;
    calculateDoppler();
    drawDopplerFrame();
}

function drawDopplerFrame() {
    const ctx = dopplerState.ctx;
    const canvas = dopplerState.canvas;
    if (!ctx || !canvas) return;
    
    const colors = getThemeColors();
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw sky/ground separation (Road line)
    ctx.beginPath();
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 2;
    ctx.moveTo(0, dopplerState.yPos + 25);
    ctx.lineTo(canvas.width, dopplerState.yPos + 25);
    ctx.stroke();
    
    // Draw road band
    ctx.fillStyle = colors.road;
    ctx.fillRect(0, dopplerState.yPos - 10, canvas.width, 35);
    
    // Draw road center dashed line
    ctx.beginPath();
    ctx.strokeStyle = '#eab308'; // Yellow dash
    ctx.lineWidth = 1;
    ctx.setLineDash([10, 10]);
    ctx.moveTo(0, dopplerState.yPos + 8);
    ctx.lineTo(canvas.width, dopplerState.yPos + 8);
    ctx.stroke();
    ctx.setLineDash([]); // Reset dashed line
    
    // 1. Draw Sound Waves Circles
    dopplerState.waves.forEach(wave => {
        ctx.beginPath();
        // Calculate transparency based on age
        const maxRadius = 350;
        const opacity = Math.max(0, 1 - (wave.radius / maxRadius));
        
        // Highlight wave when hitting listener
        const distanceToListener = Math.abs(wave.x - dopplerState.xp);
        const isHitting = Math.abs(wave.radius - distanceToListener) < 8;
        
        ctx.strokeStyle = isHitting ? colors.waveHitColor : colors.waveColor;
        ctx.lineWidth = isHitting ? 3 : 1.5;
        
        // Solid or transparent
        ctx.strokeStyle = ctx.strokeStyle.replace(/[\d\.]+\)$/, `${opacity})`);
        
        ctx.arc(wave.x, wave.y, wave.radius, 0, Math.PI * 2);
        ctx.stroke();
        
        // Handle collision event triggers (visual pulse)
        if (isHitting && !wave.hitRegistered && dopplerState.isPlaying) {
            dopplerState.listenerFlash = 15; // frames of flash
            wave.hitRegistered = true;
        }
    });

    // 2. Draw Listener (Orang)
    const px = dopplerState.xp;
    const py = dopplerState.yPos;
    
    ctx.save();
    // Flash listener if hit by wave crest
    if (dopplerState.listenerFlash > 0) {
        ctx.shadowColor = colors.secondaryLight;
        ctx.shadowBlur = 15;
        dopplerState.listenerFlash--;
    }
    
    // Draw simple vector person
    ctx.fillStyle = colors.secondary;
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 2;
    
    // Head
    ctx.beginPath();
    ctx.arc(px, py - 30, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Torso
    ctx.beginPath();
    ctx.moveTo(px, py - 22);
    ctx.lineTo(px, py - 5);
    ctx.stroke();
    // Arms
    ctx.beginPath();
    ctx.moveTo(px - 8, py - 18);
    ctx.lineTo(px + 8, py - 18);
    ctx.stroke();
    // Legs
    ctx.beginPath();
    ctx.moveTo(px, py - 5);
    ctx.lineTo(px - 6, py + 12);
    ctx.moveTo(px, py - 5);
    ctx.lineTo(px + 6, py + 12);
    ctx.stroke();
    
    // Listener text label
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 11px Outfit';
    ctx.fillText("PENDENGAR", px - 32, py - 45);
    
    ctx.restore();

    // 3. Draw Source (Ambulans)
    const sx = dopplerState.xs;
    const sy = dopplerState.yPos;
    
    ctx.save();
    
    // Ambulance body (cabin back)
    ctx.fillStyle = '#ef4444'; // Red
    ctx.fillRect(sx - 35, sy - 20, 45, 26);
    
    // Ambulance cab (front cabin)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(sx + 10, sy + 6);
    ctx.lineTo(sx + 25, sy + 6);
    ctx.lineTo(sx + 20, sy - 8);
    ctx.lineTo(sx + 10, sy - 8);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = '#f3f4f6'; // white cabin body
    ctx.fillRect(sx + 10, sy - 8, 10, 14);
    
    // Window glass
    ctx.fillStyle = '#38bdf8'; // Blue glass
    ctx.beginPath();
    ctx.moveTo(sx + 12, sy - 5);
    ctx.lineTo(sx + 18, sy - 5);
    ctx.lineTo(sx + 16, sy + 1);
    ctx.lineTo(sx + 12, sy + 1);
    ctx.closePath();
    ctx.fill();
    
    // Wheels
    ctx.fillStyle = '#1e293b'; // wheel base
    ctx.beginPath();
    ctx.arc(sx - 20, sy + 8, 7, 0, Math.PI * 2);
    ctx.arc(sx + 12, sy + 8, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8'; // wheel hubcaps
    ctx.beginPath();
    ctx.arc(sx - 20, sy + 8, 3, 0, Math.PI * 2);
    ctx.arc(sx + 12, sy + 8, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Siren base & flashing light
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(sx - 10, sy - 23, 6, 3);
    
    // Flashing siren light
    dopplerState.sirenFlash = (dopplerState.sirenFlash + 1) % 20;
    if (dopplerState.isPlaying && dopplerState.sirenFlash < 10) {
        ctx.fillStyle = '#00bfff'; // Blue light
        ctx.shadowColor = '#00bfff';
        ctx.shadowBlur = 12;
    } else {
        ctx.fillStyle = '#ef4444'; // Red light
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.arc(sx - 7, sy - 25, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Reset shadow
    ctx.shadowBlur = 0;
    
    // Source text label
    ctx.fillStyle = colors.text;
    ctx.font = 'bold 11px Outfit';
    ctx.fillText("SUMBER (S)", sx - 24, sy - 33);
    
    ctx.restore();
}

function animateDoppler() {
    if (!dopplerState.isPlaying) return;
    
    // Time step
    dopplerState.time += 1;
    
    // Convert m/s speeds into visual canvas speeds
    // Scale: Sound velocity 340 m/s corresponds to 3.0 pixels per frame
    const scale = 3.0 / dopplerState.v;
    const vsPx = dopplerState.vs * scale;
    const vpPx = dopplerState.vp * scale;
    const vSoundPx = 3.0; // speed of sound expansion
    
    // Update X Positions based on toggled direction vectors
    // Left-to-right calculations
    // Source approaching: moves towards listener.
    if (dopplerState.vsDir === 'approach') {
        if (dopplerState.xs < dopplerState.xp) {
            dopplerState.xs += vsPx;
        } else {
            dopplerState.xs -= vsPx;
        }
    } else { // recede
        if (dopplerState.xs < dopplerState.xp) {
            dopplerState.xs -= vsPx;
        } else {
            dopplerState.xs += vsPx;
        }
    }
    
    // Listener approaching: moves towards source
    if (dopplerState.vpDir === 'approach') {
        if (dopplerState.xp < dopplerState.xs) {
            dopplerState.xp += vpPx;
        } else {
            dopplerState.xp -= vpPx;
        }
    } else { // recede
        if (dopplerState.xp < dopplerState.xs) {
            dopplerState.xp -= vpPx;
        } else {
            dopplerState.xp += vpPx;
        }
    }
    
    // Bound wrapping/reset
    // If they go off-screen too far, reset loop to keep it clean
    if (dopplerState.xs < -100 || dopplerState.xs > 700 || dopplerState.xp < -100 || dopplerState.xp > 700) {
        dopplerState.xs = 120;
        dopplerState.xp = 480;
        dopplerState.waves = [];
    }
    
    // Sound wave emissions
    // Frequency of wave emissions is proportional to fs (frequency of source)
    // T = 60 frames / (fs / 200) -> Higher fs means smaller interval
    const emitInterval = Math.max(8, Math.round(1800 / dopplerState.fs));
    
    dopplerState.waveSpawnTimer++;
    if (dopplerState.waveSpawnTimer >= emitInterval) {
        dopplerState.waveSpawnTimer = 0;
        // Spawn wave centered on the current ambulance position
        dopplerState.waves.push({
            x: dopplerState.xs,
            y: dopplerState.yPos - 5,
            radius: 0,
            hitRegistered: false
        });
    }
    
    // Update wave radius expansion
    dopplerState.waves.forEach(wave => {
        wave.radius += vSoundPx;
    });
    
    // Filter out old/huge waves to optimize memory
    dopplerState.waves = dopplerState.waves.filter(wave => wave.radius < 500);
    
    // Render and loop
    drawDopplerFrame();
    dopplerState.animationId = requestAnimationFrame(animateDoppler);
}


// ----------------------------------------------------
// II. DAWAI (SENAR) SIMULATOR
// ----------------------------------------------------

function calculateDawai() {
    // Melde formula: v = sqrt(F / mu)
    // Harmonic frequency: fn = (n+1) * v / (2L)
    const v = Math.sqrt(dawaiState.F / dawaiState.mu);
    const f0 = v / (2 * dawaiState.L);
    
    const valV = Math.round(v);
    const valF0 = Math.round(f0);
    const valF1 = Math.round(f0 * 2);
    const valF2 = Math.round(f0 * 3);
    
    document.getElementById('dawai-val-v').textContent = `${valV} m/s`;
    document.getElementById('dawai-val-f0').textContent = `${valF0} Hz`;
    document.getElementById('dawai-val-f1').textContent = `${valF1} Hz`;
    document.getElementById('dawai-val-f2').textContent = `${valF2} Hz`;
}

function updateDawaiParam(param, val) {
    if (param === 'L') dawaiState.L = val;
    if (param === 'F') dawaiState.F = val;
    if (param === 'mu') dawaiState.mu = val;
    calculateDawai();
}

function setDawaiHarmonic(harmonicNum) {
    dawaiState.harmonic = harmonicNum;
    
    // Toggle active classes
    const buttons = document.querySelectorAll('.harmonic-selector button');
    // If on Dawai page, the buttons selector will find the right buttons
    // Since class names match, we can toggle based on text or relative positions
    const dawaiSec = document.getElementById('dawai');
    const dButtons = dawaiSec.querySelectorAll('.btn-harmonic');
    dButtons.forEach((btn, idx) => {
        btn.classList.toggle('active', idx + 1 === harmonicNum);
    });
}

function drawDawaiFrame() {
    const ctx = dawaiState.ctx;
    const canvas = dawaiState.canvas;
    if (!ctx || !canvas) return;
    
    const colors = getThemeColors();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const startX = 60;
    const endX = canvas.width - 60;
    const width = endX - startX;
    const centerY = canvas.height / 2;
    
    // Physics output for frequency scaling
    const v = Math.sqrt(dawaiState.F / dawaiState.mu);
    const f0 = v / (2 * dawaiState.L);
    const currentFreq = f0 * dawaiState.harmonic;
    
    // Speed of animation loop scaling
    const animSpeed = 0.05 + (currentFreq * 0.0003); // higher frequency, vibrates faster
    dawaiState.time += Math.min(0.2, animSpeed);
    
    // Amplitude multiplier: cosmetic scaling
    const maxAmp = 40;
    const amp = maxAmp * Math.sin(dawaiState.time);
    
    // 1. Draw gridlines/labels in background
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(startX, centerY);
    ctx.lineTo(endX, centerY);
    ctx.stroke();
    
    // 2. Draw Envelope (Dotted boundary of maximum vibration)
    ctx.save();
    ctx.strokeStyle = colors.textMuted;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    
    // Upper envelope
    ctx.beginPath();
    for (let x = startX; x <= endX; x++) {
        const relativeX = (x - startX) / width; // 0 to 1
        const envelopeY = centerY - maxAmp * Math.sin(dawaiState.harmonic * Math.PI * relativeX);
        if (x === startX) ctx.moveTo(startX, envelopeY);
        else ctx.lineTo(x, envelopeY);
    }
    ctx.stroke();

    // Lower envelope
    ctx.beginPath();
    for (let x = startX; x <= endX; x++) {
        const relativeX = (x - startX) / width;
        const envelopeY = centerY + maxAmp * Math.sin(dawaiState.harmonic * Math.PI * relativeX);
        if (x === startX) ctx.moveTo(startX, envelopeY);
        else ctx.lineTo(x, envelopeY);
    }
    ctx.stroke();
    ctx.restore();
    
    // 3. Draw Nodes (S) and Antinodes (P) indicators
    ctx.fillStyle = colors.textMuted;
    ctx.font = '600 11px Outfit';
    
    const numNodes = dawaiState.harmonic + 1;
    const numAntinodes = dawaiState.harmonic;
    
    // Draw Simpul
    for (let i = 0; i < numNodes; i++) {
        const nodeX = startX + (width * (i / (numNodes - 1)));
        ctx.beginPath();
        ctx.arc(nodeX, centerY, 5, 0, Math.PI*2);
        ctx.fillStyle = colors.primaryLight;
        ctx.fill();
        ctx.fillStyle = colors.text;
        ctx.fillText(`S`, nodeX - 4, centerY + 22);
    }
    
    // Draw Perut
    for (let i = 0; i < numAntinodes; i++) {
        const antinodeX = startX + (width * ((i + 0.5) / numAntinodes));
        ctx.fillStyle = colors.secondaryLight;
        ctx.fillText(`P`, antinodeX - 4, centerY - 52);
    }
    
    // 4. Draw Oscillating String line
    ctx.beginPath();
    ctx.strokeStyle = colors.primary;
    ctx.lineWidth = 3.5;
    ctx.shadowColor = colors.primaryLight;
    ctx.shadowBlur = 10;
    
    for (let x = startX; x <= endX; x++) {
        const relativeX = (x - startX) / width; // 0 to 1
        const y = centerY - amp * Math.sin(dawaiState.harmonic * Math.PI * relativeX);
        
        if (x === startX) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    // Reset shadow
    ctx.shadowBlur = 0;
    
    // 5. Draw pinned wall anchors
    ctx.fillStyle = '#475569';
    ctx.fillRect(startX - 10, centerY - 25, 10, 50);
    ctx.fillRect(endX, centerY - 25, 10, 50);
}

function animateDawai() {
    drawDawaiFrame();
    dawaiState.animationId = requestAnimationFrame(animateDawai);
}


// ----------------------------------------------------
// III. PIPA ORGANA TERBUKA SIMULATOR
// ----------------------------------------------------

function calculatePipe() {
    // Formula: fn = (n+1) * v / (2L)
    const f0 = pipeState.v / (2 * pipeState.L);
    
    const valF0 = Math.round(f0);
    const valF1 = Math.round(f0 * 2);
    const valF2 = Math.round(f0 * 3);
    const valF3 = Math.round(f0 * 4);
    
    document.getElementById('pipa-val-f0').textContent = `${valF0} Hz`;
    document.getElementById('pipa-val-f1').textContent = `${valF1} Hz`;
    document.getElementById('pipa-val-f2').textContent = `${valF2} Hz`;
    document.getElementById('pipa-val-f3').textContent = `${valF3} Hz`;
}

function updatePipeParam(param, val) {
    if (param === 'L') pipeState.L = val;
    if (param === 'v') pipeState.v = val;
    calculatePipe();
    
    // Regenerate particle arrays when pipe length scales
    initPipeParticles();
}

function setPipeHarmonic(harmonicNum) {
    pipeState.harmonic = harmonicNum;
    
    // Toggle active classes
    const pipeSec = document.getElementById('pipa');
    const pButtons = pipeSec.querySelectorAll('.btn-harmonic');
    pButtons.forEach((btn, idx) => {
        btn.classList.toggle('active', idx + 1 === harmonicNum);
    });
}

function initPipeParticles() {
    const canvas = pipeState.canvas;
    if (!canvas) return;
    
    const startX = 80;
    const endX = canvas.width - 80;
    const width = endX - startX;
    const centerY = canvas.height / 2;
    const height = 80; // Tube height
    
    pipeState.particles = [];
    
    // Spawn particles in a grid inside the tube
    // Total count = 300 to show density fields clearly
    const rows = 12;
    const cols = 28;
    
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            // Add slight randomness to coordinates to represent random distribution of molecules
            const jitterX = (Math.random() - 0.5) * 8;
            const jitterY = (Math.random() - 0.5) * 4;
            
            const eqX = startX + (width * (c / (cols - 1))) + jitterX;
            const eqY = centerY - (height / 2) + (height * ((r + 0.5) / rows)) + jitterY;
            
            pipeState.particles.push({
                eqX: eqX,
                eqY: eqY,
                x: eqX,
                y: eqY,
                size: Math.random() * 1.5 + 1.2
            });
        }
    }
}

function drawPipeFrame() {
    const ctx = pipeState.ctx;
    const canvas = pipeState.canvas;
    if (!ctx || !canvas) return;
    
    const colors = getThemeColors();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const startX = 80;
    const endX = canvas.width - 80;
    const width = endX - startX;
    const centerY = canvas.height / 2;
    const height = 80;
    
    // Standing displacement wave: ends are antinodes!
    // y = A * cos(k*x) * cos(w*t)
    // Harmonik 1 (n=1): k = 1 * pi / L (antinodes at ends, node in middle)
    const kVal = pipeState.harmonic * Math.PI;
    
    const currentFreq = (pipeState.v / (2 * pipeState.L)) * pipeState.harmonic;
    const animSpeed = 0.05 + (currentFreq * 0.0001);
    pipeState.time += animSpeed;
    
    const cosWt = Math.cos(pipeState.time);
    const maxDisp = 18; // Max particle displacement in pixels
    
    // Initialize particles once if empty
    if (pipeState.particles.length === 0) {
        initPipeParticles();
    }
    
    // 1. Draw Pipe Boundary (tube open at ends)
    ctx.strokeStyle = colors.text;
    ctx.lineWidth = 3.5;
    
    // Upper wall
    ctx.beginPath();
    ctx.moveTo(startX, centerY - height/2);
    ctx.lineTo(endX, centerY - height/2);
    ctx.stroke();
    
    // Lower wall
    ctx.beginPath();
    ctx.moveTo(startX, centerY + height/2);
    ctx.lineTo(endX, centerY + height/2);
    ctx.stroke();
    
    // 2. Animate and Draw air particles (longitudinal oscillation)
    ctx.fillStyle = colors.textMuted;
    pipeState.particles.forEach(p => {
        const relativeX = (p.eqX - startX) / width; // 0 to 1
        
        // Displacement: s(x) = s0 * cos(k * x)
        // Note: For open pipe, displacement at ends is maximum: cos(0) = 1, cos(k*1) = cos(n*pi) = +/-1
        const sX = maxDisp * Math.cos(kVal * relativeX) * cosWt;
        
        p.x = p.eqX + sX;
        
        // Draw particle dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
        
        // Color dense particles with a blue accent highlight to show high pressure regions dynamically
        // High density occurs at displacement nodes where particles crowd together
        // Density is proportional to the gradient of displacement: ds/dx = -k * s0 * sin(kx) * cos(wt)
        const densityFactor = -Math.sin(kVal * relativeX) * cosWt;
        if (Math.abs(densityFactor) > 0.65) {
            ctx.fillStyle = colors.secondaryLight;
        } else {
            ctx.fillStyle = colors.textMuted;
        }
        ctx.fill();
    });

    // 3. Draw Displacement Envelope Curves (aesthetic overlay)
    ctx.save();
    ctx.strokeStyle = colors.accent;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    
    const ampY = 24;
    const waveCosWt = Math.cos(pipeState.time);
    
    // Upper envelope
    ctx.beginPath();
    for (let x = startX; x <= endX; x++) {
        const relX = (x - startX) / width;
        const yVal = centerY - height/2 - 20 - (ampY * Math.cos(kVal * relX) * waveCosWt);
        if (x === startX) ctx.moveTo(startX, yVal);
        else ctx.lineTo(x, yVal);
    }
    ctx.stroke();

    // Lower envelope (for symmetrical textbook view)
    ctx.beginPath();
    for (let x = startX; x <= endX; x++) {
        const relX = (x - startX) / width;
        const yVal = centerY - height/2 - 20 + (ampY * Math.cos(kVal * relX) * waveCosWt);
        if (x === startX) ctx.moveTo(startX, yVal);
        else ctx.lineTo(x, yVal);
    }
    ctx.stroke();
    ctx.restore();
    
    // Labels for open pipe nodes & antinodes
    ctx.fillStyle = colors.text;
    ctx.font = '600 11px Outfit';
    
    // Let's identify nodes (S) and antinodes (P) for displacement:
    // For n = 1: P at x=0, S at x=0.5, P at x=1
    // For n = 2: P at 0, S at 0.25, P at 0.5, S at 0.75, P at 1
    // Number of antinodes = harmonic + 1. Number of nodes = harmonic.
    const numAntinodes = pipeState.harmonic + 1;
    const numNodes = pipeState.harmonic;
    
    // Antinode labels (P)
    for (let i = 0; i < numAntinodes; i++) {
        const pX = startX + (width * (i / (numAntinodes - 1)));
        ctx.fillStyle = colors.accent;
        ctx.fillText(`P`, pX - 4, centerY - height/2 - 50);
    }
    
    // Node labels (S)
    for (let i = 0; i < numNodes; i++) {
        const sX = startX + (width * ((i + 0.5) / numNodes));
        ctx.fillStyle = colors.secondaryLight;
        ctx.fillText(`S`, sX - 4, centerY - height/2 - 50);
        
        // Draw vertical dotted line to show node location inside tube
        ctx.strokeStyle = colors.border;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(sX, centerY - height/2);
        ctx.lineTo(sX, centerY + height/2);
        ctx.stroke();
        ctx.setLineDash([]);
    }
}

function animatePipe() {
    drawPipeFrame();
    pipeState.animationId = requestAnimationFrame(animatePipe);
}


// ----------------------------------------------------
// IV. SPA SIMULATION RUNTIME HANDLERS
// ----------------------------------------------------

function handleSimulationLifecycles(activeSection) {
    // 1. Doppler lifecycle
    if (activeSection === 'doppler') {
        // Redraw initial state but don't force play loop until user clicks Play
        drawDopplerFrame();
        if (dopplerState.isPlaying) {
            cancelAnimationFrame(dopplerState.animationId);
            animateDoppler();
        }
    } else {
        // Stop loops
        cancelAnimationFrame(dopplerState.animationId);
        // We do not change play state so it is remembered if they go back
    }
    
    // 2. Dawai lifecycle
    if (activeSection === 'dawai') {
        cancelAnimationFrame(dawaiState.animationId);
        animateDawai();
    } else {
        cancelAnimationFrame(dawaiState.animationId);
    }
    
    // 3. Pipe lifecycle
    if (activeSection === 'pipa') {
        cancelAnimationFrame(pipeState.animationId);
        initPipeParticles(); // refresh particle count
        animatePipe();
    } else {
        cancelAnimationFrame(pipeState.animationId);
    }
}

function redrawActiveSimulations() {
    // Check which section is active and redraw its canvas
    const activeSec = state.currentSection;
    if (activeSec === 'doppler') {
        drawDopplerFrame();
    } else if (activeSec === 'dawai') {
        // Dawai is always running via animation frames if open
    } else if (activeSec === 'pipa') {
        initPipeParticles();
    }
}
