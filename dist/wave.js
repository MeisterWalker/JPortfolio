(() => {
  const sprites = [...document.querySelectorAll('.pixel-wave')];
  if (!sprites.length) return;
  const portrait = document.querySelector('#portrait');
  const about = document.querySelector('#about');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 601px)');
  const visible = new Map(sprites.map(sprite => [sprite, true]));
  function update() {
    for (const sprite of sprites) sprite.classList.toggle('is-playing', visible.get(sprite) && !document.hidden && !reduced.matches);
  }
  function selectScene() {
    if (!portrait || !about) return;
    const coffee = desktop.matches && about.getBoundingClientRect().top < innerHeight * .62;
    portrait.classList.toggle('is-coffee', coffee);
    portrait.setAttribute('aria-label', coffee ? 'Pixel art John Paul working at his laptop and sipping coffee' : 'Pixel art portrait of John Paul Lacaron waving hello');
  }
  let queued = false;
  window.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; selectScene(); });
  }, {passive:true});
  window.addEventListener('resize', selectScene);
  desktop.addEventListener('change', selectScene);
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) visible.set(entry.target, entry.isIntersecting);
      update();
    });
    sprites.forEach(sprite => observer.observe(sprite));
  }
  selectScene();
  update();
})();
