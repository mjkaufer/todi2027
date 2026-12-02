const hero = document.querySelector('.hero');
const album = hero.querySelector('.album');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(pointer: fine)');
let lastSpark = 0;
function tilt(x, y) {
  const dx = Math.max(-6, Math.min(6, x));
  const dy = Math.max(-6, Math.min(6, y));
  album.style.setProperty('--x', dx + 'px');
  album.style.setProperty('--y', dy + 'px');
  const phase = (dx + dy * .6) * Math.PI / 7;
  album.style.setProperty('--orbit-x', Math.sin(phase) * 6 + 'px');
  album.style.setProperty('--orbit-y', (1 - Math.cos(phase)) * 4 + 'px');
  album.style.setProperty('--star-angle', (dx + dy * .45) + 'deg');
  album.style.setProperty('--star-light', 1 + Math.hypot(dx, dy) * .035);
}
hero.addEventListener('pointermove', event => {
  if (reduced.matches || !fine.matches || event.pointerType !== 'mouse') return;
  const box = hero.getBoundingClientRect();
  tilt(((event.clientX - box.left) / box.width - .5) * 12, ((event.clientY - box.top) / box.height - .5) * 12);
  if (performance.now() - lastSpark < 150) return;
  lastSpark = performance.now();
  const spark = document.createElement('span');
  spark.className = 'spark';
  spark.setAttribute('aria-hidden', 'true');
  spark.textContent = '✧';
  spark.style.left = event.clientX + 8 + 'px';
  spark.style.top = event.clientY + 6 + 'px';
  document.body.append(spark);
  setTimeout(() => spark.remove(), 700);
});
hero.addEventListener('pointerleave', () => tilt(0, 0));
if (window.isSecureContext && window.DeviceOrientationEvent && matchMedia('(pointer: coarse)').matches && !reduced.matches) {
  const button = document.createElement('button');
  button.className = 'tilt';
  button.textContent = 'Tilt the photos';
  album.after(button);
  button.addEventListener('click', async () => {
    try {
      if (DeviceOrientationEvent.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') return;
      let center;
      window.addEventListener('deviceorientation', e => {
        if (reduced.matches || e.beta == null || e.gamma == null) return;
        center ??= [e.gamma, e.beta];
        tilt((e.gamma - center[0]) / 3, (e.beta - center[1]) / 3);
      });
      button.remove();
    } catch { button.textContent = 'Tilt unavailable'; }
  });
}

const timer = document.querySelector('[data-ceremony]');
const ceremony = Date.parse(timer.dataset.ceremony);
function updateCountdown() {
  const minutes = Math.ceil((ceremony - Date.now()) / 60000);
  if (minutes <= 0) {
    timer.nextElementSibling.textContent = 'Caitlin & Matthew';
    timer.textContent = 'Just married! ♥';
    return;
  }
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes / 60) % 24;
  const remainder = minutes % 60;
  timer.textContent = days + (days === 1 ? ' day' : ' days') + ' · ' + hours + ' hr · ' + remainder + ' min';
  setTimeout(updateCountdown, 60000 - Date.now() % 60000 + 25);
}
updateCountdown();

let scrollFrame = 0;
function updatePhotoFan() {
  scrollFrame = 0;
  const progress = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight));
  album.style.setProperty('--scroll-progress', progress);
  album.style.setProperty('--fan', progress * 4 + 'deg');
}
function queuePhotoFan() {
  if (!reduced.matches && !scrollFrame) scrollFrame = requestAnimationFrame(updatePhotoFan);
}
window.addEventListener('scroll', queuePhotoFan, { passive:true });
window.addEventListener('resize', queuePhotoFan);
queuePhotoFan();
