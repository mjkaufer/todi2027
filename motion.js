const hero = document.querySelector('.hero');
const album = hero.querySelector('.album');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(pointer: fine)');
let lastSpark = 0;
function tilt(x, y) {
  album.style.setProperty('--x', Math.max(-6, Math.min(6, x)) + 'px');
  album.style.setProperty('--y', Math.max(-6, Math.min(6, y)) + 'px');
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
