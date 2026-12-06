const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const preview = byId('motion-preview');
const toggle = document.querySelector('.preview-toggle');
let previewEnabled = !motionPreference.matches;
let previewVisible = false;
function syncPreview() {
  const shouldPlay = previewEnabled && previewVisible && !byId('works').hidden && !viewer.open && !document.hidden;
  if (!shouldPlay) {
    preview.pause();
    return;
  }
  const src='media/preview-'+selectedFilm+'.mp4';
  if (preview.getAttribute('src')!==src) {
    preview.hidden=true;
    preview.src=src;
  }
  preview.muted=true;
  preview.play().catch(()=>{if(preview.paused) preview.hidden=true});
}
function previewState() {
  const playing=!preview.paused && !preview.ended;
  toggle.textContent=playing?'暂停预览':'播放预览';
  toggle.setAttribute('aria-pressed',String(playing));
  if(playing) preview.hidden=false;
}
preview.addEventListener('playing',previewState);
preview.addEventListener('pause',previewState);
toggle.onclick=()=>{
  previewEnabled=preview.paused;
  syncPreview();
};
new IntersectionObserver(([entry])=>{
  previewVisible=entry.isIntersecting;
  syncPreview();
},{threshold:0.15}).observe(byId('feature-display'));
document.addEventListener('filmchange',()=>{
  preview.hidden=true;
  preview.removeAttribute('src');
  preview.load();
  syncPreview();
});
viewer.addEventListener('close',syncPreview);
document.addEventListener('visibilitychange',syncPreview);
motionPreference.addEventListener('change',()=>{
  previewEnabled=!motionPreference.matches;
  syncPreview();
});

const waveControl = document.querySelector('.experience-playback');
const wave = document.querySelector('.experience-wave');
const waveProfile = wave.querySelector('.wave-profile');

let wavePhase = 0;
let waveFrame = 0;
let lastWaveTime = 0;
let waveVisible = false;
let wavePaused = false;

function animateWave(now) {
  if (lastWaveTime) {
    const period = motionPreference.matches ? 15000 : 6400;
    wavePhase = (wavePhase + Math.min(now - lastWaveTime, 64) * 2 * Math.PI / period) % (2 * Math.PI);
  }
  const amplitude = .84 + .24 * Math.sin(wavePhase);
  // One 480-unit wavelength per cycle makes the horizontal wrap seamless.
  const shift = -480 * wavePhase / (2 * Math.PI);
  waveProfile.setAttribute('transform', `translate(${shift} 50) scale(1 ${amplitude}) translate(0 -50)`);
  lastWaveTime = now;
  waveFrame = requestAnimationFrame(animateWave);
}

function syncWave() {
  cancelAnimationFrame(waveFrame);
  lastWaveTime = 0;
  if (waveVisible && !wavePaused && !document.hidden) waveFrame = requestAnimationFrame(animateWave);
}
new IntersectionObserver(([entry]) => {
  waveVisible = entry.isIntersecting;
  syncWave();
}).observe(wave);
document.addEventListener('visibilitychange', syncWave);
waveControl.hidden = false;
waveControl.addEventListener('click', () => {
  wavePaused = !wavePaused;
  waveControl.dataset.paused = String(wavePaused);
  const label = wavePaused ? '播放波浪动效' : '暂停波浪动效';
  waveControl.setAttribute('aria-label', label);
  waveControl.title = label;
  syncWave();
});

document.addEventListener('viewchange', syncPreview);

const aboutView = document.getElementById('about');
const typeControl = aboutView.querySelector('.about-playback');
function setTypeMotion(state) {
  aboutView.dataset.typeMotion = state;
  typeControl.dataset.paused = String(state !== 'playing');
  const label = state === 'playing' ? '暂停页头动效' : '播放页头动效';
  typeControl.title = label;
  typeControl.setAttribute('aria-label', label);
}
function syncTypePreference() {
  setTypeMotion(motionPreference.matches ? 'still' : 'playing');
}
syncTypePreference();
typeControl.hidden = false;
typeControl.addEventListener('click', () => {
  setTypeMotion(aboutView.dataset.typeMotion === 'playing' ? 'paused' : 'playing');
});
motionPreference.addEventListener('change', syncTypePreference);
