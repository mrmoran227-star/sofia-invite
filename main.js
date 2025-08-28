// SPA navigation helpers
const screens = {
  intro: document.getElementById('screen-intro'),
  scratch: document.getElementById('screen-scratch'),
  lock: document.getElementById('screen-lock'),
  sliders: document.getElementById('screen-sliders'),
  invite: document.getElementById('screen-invite'),
};

function go(to){
  Object.values(screens).forEach(s=>s.classList.remove('active'));
  screens[to].classList.add('active');
}

// Intro
document.getElementById('startBtn').addEventListener('click', ()=>go('scratch'));

// Scratch card
const scratchCanvas = document.getElementById('scratchCanvas');
const ctx = scratchCanvas.getContext('2d');
let isDown = false;
let cleared = false;

function initScratch(){
  // coat with gray
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#3a3f55';
  ctx.fillRect(0,0,scratchCanvas.width, scratchCanvas.height);
  // subtle texture lines (already in CSS BG, but add overlay)
  ctx.fillStyle = 'rgba(255,255,255,.04)';
  for(let i=0;i<scratchCanvas.height;i+=6){
    ctx.fillRect(0,i, scratchCanvas.width, 2);
  }
  ctx.globalCompositeOperation = 'destination-out';
}
initScratch();

function scratch(x,y){
  ctx.beginPath();
  ctx.arc(x,y,18,0,Math.PI*2);
  ctx.fill();
}

function getClearedRatio(){
  const pixels = ctx.getImageData(0,0,scratchCanvas.width, scratchCanvas.height).data;
  let transparent = 0;
  for(let i=3;i<pixels.length;i+=4){
    if(pixels[i]===0) transparent++;
  }
  return transparent / (scratchCanvas.width* scratchCanvas.height);
}

function handlePointer(e, down){
  const rect = scratchCanvas.getBoundingClientRect();
  const x = (e.touches? e.touches[0].clientX: e.clientX) - rect.left;
  const y = (e.touches? e.touches[0].clientY: e.clientY) - rect.top;
  scratch(x,y);
  if(!cleared){
    const r = getClearedRatio();
    if(r>0.6){
      cleared = true;
      document.getElementById('toLock').disabled = false;
    }
  }
}

scratchCanvas.addEventListener('mousedown', ()=>isDown=true);
scratchCanvas.addEventListener('mouseup', ()=>isDown=false);
scratchCanvas.addEventListener('mouseleave', ()=>isDown=false);
scratchCanvas.addEventListener('mousemove', (e)=>{ if(isDown) handlePointer(e,true) });
scratchCanvas.addEventListener('touchstart', (e)=>{ e.preventDefault(); handlePointer(e,true) }, {passive:false});
scratchCanvas.addEventListener('touchmove', (e)=>{ e.preventDefault(); handlePointer(e,true) }, {passive:false});

document.getElementById('toLock').addEventListener('click', ()=>go('lock'));

// Code lock
const checkBtn = document.getElementById('checkCode');
const codeInput = document.getElementById('codeInput');
const codeMsg = document.getElementById('codeMsg');
checkBtn.addEventListener('click', ()=>{
  if(codeInput.value.trim()==='2908'){
    codeMsg.textContent = 'Правильно!';
    codeMsg.className = 'msg ok';
    setTimeout(()=>go('sliders'), 600);
  } else {
    codeMsg.textContent = 'Майже! Перевір ще раз 😉';
    codeMsg.className = 'msg err';
  }
});

// Sliders puzzle
const targets = [72, 28, 64];
const tol = 4;
const s1 = document.getElementById('s1');
const s2 = document.getElementById('s2');
const s3 = document.getElementById('s3');
const sliderMsg = document.getElementById('sliderMsg');
const finishBtn = document.getElementById('finishBtn');

function checkSliders(){
  const vals = [parseInt(s1.value), parseInt(s2.value), parseInt(s3.value)];
  const ok = vals.every((v,i)=> Math.abs(v - targets[i]) <= tol);
  finishBtn.disabled = !ok;
  sliderMsg.textContent = ok ? 'Ідеально! Натисни кнопку нижче.' : '';
  sliderMsg.className = ok ? 'msg ok' : 'msg';
}
[s1,s2,s3].forEach(el=>el.addEventListener('input', checkSliders));
checkSliders();

finishBtn.addEventListener('click', ()=>{
  go('invite');
  startConfetti();
  setTimeout(stopConfetti, 5500);
});

// Lightweight confetti
let confettiCtx, confettiCanvas, confettiTimer;
function startConfetti(){
  confettiCanvas = document.getElementById('confetti');
  confettiCtx = confettiCanvas.getContext('2d');
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);
  const pieces = Array.from({length: 140}).map(()=> ({
    x: Math.random()*confettiCanvas.width,
    y: - Math.random()*confettiCanvas.height,
    r: 4+Math.random()*6,
    vx: -1+Math.random()*2,
    vy: 2+Math.random()*3,
    rot: Math.random()*Math.PI*2,
    vr: -0.1+Math.random()*0.2,
  }));
  function tick(){
    confettiCtx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
    for(const p of pieces){
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      if(p.y > confettiCanvas.height+20) p.y = -10;
      drawPiece(p);
    }
    confettiTimer = requestAnimationFrame(tick);
  }
  tick();
}
function stopConfetti(){
  if(confettiTimer) cancelAnimationFrame(confettiTimer);
}
function resizeConfetti(){
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
function drawPiece(p){
  confettiCtx.save();
  confettiCtx.translate(p.x, p.y);
  confettiCtx.rotate(p.rot);
  confettiCtx.fillStyle = ['#ffb3c1','#ffd6a5','#b3e9ff','#baffc9','#fdf1ff'][Math.floor(Math.random()*5)];
  confettiCtx.fillRect(-p.r/2, -p.r/2, p.r, p.r*1.6);
  confettiCtx.restore();
}
