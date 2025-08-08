// Infinite Progress Bar - script.js
const bar = document.getElementById('progressBar');
const percentText = document.getElementById('percentText');
const message = document.getElementById('message');
const toggleBtn = document.getElementById('toggleBtn');
const speedInput = document.getElementById('speed');
const randomEventsChk = document.getElementById('randomEvents');
const cyclesEl = document.getElementById('cycles');

let percent = 0;
let running = true;
let cycleCount = 0;
let installing = false;

// per-tick increment base (will be multiplied by speed)
let baseStep = 0.25;   // percent per tick
let tickMs = 30;       // ms between ticks
let tickTimer = null;

function rnd(min, max){ return Math.floor(Math.random()*(max-min+1))+min; }

function updateVisuals(){
  bar.style.width = Math.max(0, Math.min(100, percent)) + '%';
  percentText.textContent = Math.floor(percent) + '%';
}

function showMessage(txt, short=true){
  message.textContent = txt;
  if(!short){
    // keep visible longer (no-op here, but could add animations)
  }
}

// Random events scheduler
let randomEventHandle = null;
function scheduleRandomEvent(){
  if(!randomEventsChk.checked) return;
  const delay = rnd(2500, 9000);
  randomEventHandle = setTimeout(()=>{
    const r = Math.random();
    if(r < 0.45) backwardJump();       // rollback a bit
    else if(r < 0.75) stallForSeconds(); // temporary stall
    else minorGlitch();                // tiny jump or text glitch
    scheduleRandomEvent();
  }, delay);
}

function backwardJump(){
  if(installing) return;
  const amount = rnd(5, 35);
  percent = Math.max(3, percent - amount);
  showMessage(`Recalculating... rollback by ${amount}%`);
  updateVisuals();
}

function stallForSeconds(){
  if(installing) return;
  const seconds = rnd(1,5);
  showMessage('Stalled. Waiting for a resource...');
  running = false;
  toggleBtn.textContent = 'Resume';
  setTimeout(()=>{
    showMessage('Resource found. Continuing...');
    running = true;
    toggleBtn.textContent = 'Pause';
  }, seconds * 1000);
}

function minorGlitch(){
  if(installing) return;
  const r = Math.random();
  if(r < 0.5){
    // tiny forward jump
    percent = Math.min(100, percent + rnd(1,8));
    showMessage('Applying micro-patch...');
  } else {
    showMessage('Verifying files...');
  }
  updateVisuals();
}

// Main ticking loop
function tick(){
  if(!running || installing) return;
  // speed slider modifies effective increment
  const speedFactor = parseFloat(speedInput.value) || 0.25;
  percent += baseStep * speedFactor;

  // natural small random fluctuation
  if(Math.random() < 0.02) percent += (Math.random()*1.2 - 0.6);

  // clamp
  if(percent >= 100){
    percent = 100;
    updateVisuals();
    onReachedHundred();
  } else {
    updateVisuals();
    // occasional messages
    if(percent < 10 && Math.random() < 0.03) showMessage('Preparing components...');
    else if(percent > 30 && percent < 70 && Math.random() < 0.03) showMessage('Optimizing modules...');
    else if(percent > 70 && percent < 98 && Math.random() < 0.03) showMessage('Finalizing...');
  }
}

function onReachedHundred(){
  if(installing) return;
  installing = true;
  showMessage('Installing updates... Do not turn off your device');
  // fake installation progress animation of dots
  let dot = 0;
  const installDuration = rnd(1500, 3500); // ms
  const installTicker = setInterval(()=>{
    dot = (dot+1) % 4;
    message.textContent = 'Installing updates' + '.'.repeat(dot);
  }, 400);

  setTimeout(()=>{
    clearInterval(installTicker);
    // After 'installation' — sometimes succeed briefly, often fail and rollback
    const fail = Math.random() < 0.78; // mostly fail to keep it useless
    if(fail){
      showMessage('Update failed. Restarting services...');
      percent = rnd(8, 55);
    } else {
      // rare success — but then keep the joke going by "checking for new updates"
      showMessage('Update complete. Checking for additional updates...');
      percent = rnd(0, 12);
    }
    cycleCount++;
    cyclesEl.textContent = 'Cycles: ' + cycleCount;
    updateVisuals();
    installing = false;
  }, installDuration);
}

// start / stop
toggleBtn.addEventListener('click', ()=>{
  running = !running;
  toggleBtn.textContent = running ? 'Pause' : 'Resume';
  if(running && !tickTimer) startTicking();
});

// speed input feedback
speedInput.addEventListener('input', ()=>{
  showMessage('Speed set to ' + speedInput.value);
});

// random events checkbox
randomEventsChk.addEventListener('change', ()=>{
  if(randomEventsChk.checked) scheduleRandomEvent();
  else if(randomEventHandle) clearTimeout(randomEventHandle);
});

function startTicking(){
  if(tickTimer) return;
  tickTimer = setInterval(tick, tickMs);
  scheduleRandomEvent();
}

function stopTicking(){
  if(tickTimer) clearInterval(tickTimer);
  tickTimer = null;
  if(randomEventHandle) clearTimeout(randomEventHandle);
}

// initialize
updateVisuals();
showMessage('Starting...');
startTicking();
