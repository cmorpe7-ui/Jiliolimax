// Presentation only. The game supplies the final outcome before each animation.
const Motion = (() => {
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches ||
    localStorage.getItem('rp.motion') === 'reduce';
  const seen = new WeakMap();
  function deal(row, cards, hidden = false) {
    cards.forEach((card, i) => {
      const back = hidden && i === 1;
      const flip = seen.get(card) && !back;
      const fresh = !seen.has(card);
      seen.set(card, back);
      if (reduced() || (!fresh && !flip)) return;
      const el = row.children[i];
      const box = el.getBoundingClientRect();
      const from = `translate(${innerWidth * .84 - box.right}px, ${20-box.top}px) rotate(28deg) scale(.64)`;
      const cover = el.cloneNode(false);
      cover.setAttribute('aria-hidden', 'true');
      cover.style.cssText = 'position:absolute;inset:0;background:repeating-linear-gradient(45deg,#132447 0 4px,#355489 4px 6px);border:3px double #ffe4a0;z-index:5';
      el.style.position = 'relative';
      if (!back) el.append(cover);
      const duration = flip ? 310 : 350;
      el.animate([
        { transform: flip ? 'none' : from },
        { transform: 'perspective(500px) translateY(-9px) rotateY(90deg)', offset: .52 },
        { transform: 'translateY(2px) rotateY(4deg)', offset: .88 },
        { transform: 'none' }
      ], duration);
      if (!back) cover.animate([{opacity:1},{opacity:0}],{delay:duration*.52,duration:1,fill:'both'})
        .finished.then(() => cover.remove());
    });
  }

  async function toss(el, faces, i) {
    if (reduced()) return;
    const size = Math.min(el.offsetWidth,el.offsetHeight) || 30;
    const stage = document.createElement('div');
    const cube = document.createElement('div');
    stage.style.cssText = `position:relative;perspective:450px;width:${size}px;height:${size}px;flex:none`;
    cube.style.cssText = 'position:absolute;inset:0;transform-style:preserve-3d';
    stage.append(cube);
    const turns = ['Y(0','Y(90','Y(180','Y(-90','X(90','X(-90'];
    faces.forEach(({bg,text,name},j) => {
      const face = document.createElement('div');
      face.style.cssText = `position:absolute;inset:0;display:grid;place-items:center;border-radius:14%;background:${bg};color:${text};box-shadow:inset 0 2px 2px #fff8,inset 0 -4px 6px #0004;font:bold ${typeof name==='number'?size*.9:size*.17}px sans-serif;text-transform:uppercase;backface-visibility:hidden;transform:rotate${turns[j]}deg) translateZ(${size/2}px)`;
      face.textContent = typeof name === 'number' ? String.fromCodePoint(0x267f+name) : name;
      cube.append(face);
    });
    el.before(stage);
    const display = el.style.display;
    el.style.display = 'none';
    const duration = 760 + i*150;
    const dir = i===1 ? -1 : 1;
    stage.animate(['0 0','0 -28px','0 0','0 -9px','0 0'].map(translate=>({translate})),{duration,easing:'ease-in-out'});
    try {
      await cube.animate([
        {transform:`rotateX(-720deg) rotateY(${dir*450}deg)`},
        {transform:`rotateX(-85deg) rotateY(${dir*18}deg)`,offset:.72},
        {transform:'rotateX(12deg) rotateY(0deg)',offset:.91},
        {transform:'rotateX(0deg) rotateY(0deg)'}
      ],duration).finished;
    } finally {
      stage.remove();
      el.style.display = display;
    }
  }
  return { reduced, deal, toss };
})();
