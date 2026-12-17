const fs = require('fs'),
  path = require('path'),
  os = require('os'),
  cp = require('child_process'),
  assert = require('assert');
(async () => {
  const c = cp.spawn(
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    [
      '--headless',
      '--no-first-run',
      '--mute-audio',
      '--remote-debugging-pipe',
      '--user-data-dir=' + fs.mkdtempSync(path.join(os.tmpdir(), 'lobby-')),
    ],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
  );
  let sid,
    id = 0,
    buf = '',
    q = new Map();
  c.stdio[4].on('data', (data) => {
    buf += data;
    while (buf.includes('\0')) {
      const i = buf.indexOf('\0'),
        m = JSON.parse(buf.slice(0, i));
      buf = buf.slice(i + 1);
      if (q.has(m.id)) {
        q.get(m.id)(m.result);
        q.delete(m.id);
      }
    }
  });
  function call(method, params = {}) {
    return new Promise((r) => {
      q.set(++id, r);
      c.stdio[3].write(JSON.stringify({ id, method, params, sessionId: sid }) + '\0');
    });
  }
  const run = async (expression) =>
    (await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result
      .value;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const timeout = setTimeout(() => {
    c.kill();
    process.exit(1);
  }, 180000);
  try {
    const t = await call('Target.createTarget', { url: 'about:blank' });
    sid = (await call('Target.attachToTarget', { targetId: t.targetId, flatten: true })).sessionId;
    await call('Page.enable');
    await call('Page.addScriptToEvaluateOnNewDocument', {
      source:
        "window.failures=[];window.addEventListener('error',e=>window.failures.push(e.message));window.addEventListener('unhandledrejection',e=>window.failures.push(String(e.reason)))",
    });
    await call('Page.navigate', { url: 'http://127.0.0.1:' + process.argv[2] + '/index.html' });
    for (let i = 0; i < 80 && !(await run("typeof openGameModal==='function'")); i++) await wait(150);
    await wait(550);
    console.log(
      'Loaded',
      await run("[window.failures,ready,online,document.querySelectorAll('.game-card').length]"),
    );
    assert(await run('ready && online && !failures.length'));
    await run("openGameModal('wild-bounty-showdown','demo')");
    await wait(900);
    console.log('Tailwind loaded:', await run("typeof tailwind==='object'"));
    for (const [width, height] of [
      [390, 844],
      [1366, 768],
    ]) {
      await call('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: width === 390,
      });
      await wait(550);
      for (const name of ['gmReloadBtn', 'gmFullscreenBtn']) {
        const pos = await run(
          "(()=>{let b=document.getElementById('" +
            name +
            "'),r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return b.contains(document.elementFromPoint(x,y))&&!b.classList.contains('hidden')?{x,y}:null})()",
        );
        console.log(width, name, pos);
        if (!pos)
          console.log(
            await run(
              "(()=>{let b=document.getElementById('gmFullscreenBtn'),r=b.getBoundingClientRect();return [r.toJSON(),document.elementFromPoint(r.x+16,r.y+16)?.outerHTML.slice(0,180),innerWidth,b.className]})()",
            ),
          );
        assert(pos);
        await run(
          "window.loaded=false;document.getElementById('playable-game-frame').addEventListener('load',()=>window.loaded=true,{once:true})",
        );
        for (const type of ['mousePressed', 'mouseReleased'])
          await call('Input.dispatchMouseEvent', { ...pos, type, button: 'left', clickCount: 1 });
        await wait(600);
        if (name === 'gmReloadBtn') assert(await run('window.loaded'));
        else {
          assert(await run("document.fullscreenElement?.id==='gmIframeContainer'"));
          await run('document.exitFullscreen()');
          await wait(250);
        }
      }
    }
    await run('closeGameModal()');
    await wait(150);
    console.log('header', await run("document.querySelector('header').getBoundingClientRect().width"));
    const ids = await run('GAMES.map(g=>g.id)');
    for (const id of ids) {
      const loaded = await run(
        "new Promise(r=>{const f=$id('playable-game-frame'); f.addEventListener('load',()=>r(true),{once:true});openGameModal('" +
          id +
          "','demo');setTimeout(()=>r(false),4500)})",
      );
      const check = await run(
        "(()=>{const w=$id('playable-game-frame').contentWindow;return [w.failures,w.document.querySelector('header img')?.getAttribute('src'),w.document.body.innerText.length]})()",
      );
      console.log(id, loaded, check);
      assert(loaded && check[0].length === 0 && check[2] > 20);
      if (id === 'wild-bounty-showdown') {
        const result = await run(`(async()=>{
       const w=$id('playable-game-frame').contentWindow,d=w.document;
       const tap=id=>d.getElementById(id).click();
       const wait=ms=>new Promise(r=>setTimeout(r,ms));
       const shown=id=>d.getElementById(id).classList.contains('open');
       tap('btn-menu');
       const menu=shown('modal-menu');tap('btn-menu-close');
       tap('btn-auto');const auto=shown('modal-auto');tap('btn-auto-close');
       tap('btn-turbo');tap('btn-buy-feature');
       const buy=shown('modal-buy');tap('btn-buy-confirm');
       for(let i=0;i<140&&!shown('modal-fs-intro');i++){
         if(shown('celebration-overlay'))tap('celebration-overlay');
         await wait(100);
       }
       const bonus=shown('modal-fs-intro');
       if(bonus)tap('btn-fs-start');
       await wait(120);
       const m=d.querySelector('.mult-plaque.active');
       return [menu,auto,buy,bonus,w.WildBountyAPI.getState().inFreeSpins,m?.textContent,d.querySelectorAll('.sym-cell').length,w.failures];
     })()`);
        console.log('Bounty bonus', result);
        assert.deepEqual(result, [true, true, true, true, true, 'x8', 24, []]);
      }
      if (!id.startsWith('super-ace') && !id.startsWith('wild-bounty')) {
        assert(check[1]?.endsWith(id + '.webp'));
        const action = {
          'color-game':'rollDice', 'super-sic-bo':'roll', 'blackjack-vip':'startRound',
          'speed-baccarat':'dealHand', 'crazy-time':'spinCrazyWheel',
          'lightning-roulette':'spinWheel','pula-puti':'dropBalls','drop-ball':'dropOne'
        }[id] || 'spin';
        const played = await run(`(async()=>{
          const w=$id('playable-game-frame').contentWindow, d=w.document;
          d.querySelector('[onclick^="placeBet("],[onclick^="addChip("]')?.click();
          let moves=0;
          const animate=w.Element.prototype.animate;
          w.Element.prototype.animate=function(...args){moves++;return animate.apply(this,args)};
          try {
            await w['${action}']();
            if ('${action}'==='dropOne') await new Promise(r=>setTimeout(r,2300));
            return [moves,w.failures,d.querySelectorAll('#reelGrid > .slot-cell').length];
          } catch(e){return [0,[e.stack]]}
        })()`);
        console.log('Round',id,played);
        assert(played && !played[1].length);
        if (!['dropOne','spinWheel','dropBalls'].includes(action)) assert(played[0]>0);
        if (action==='spin') assert(played[2]>=9);
      }
    }
    await run('closeGameModal()');
    await wait(200);
    await run("hub('profile')");
    assert(await run('panel.open'));
    console.log('Final errors', await run('window.failures'));
    assert(await run('!failures.length'));
    if (process.argv[3] === 'fixture') {
      const until = async (expr) => {
        for (let i = 0; i < 80; i++) {
          if (await run(expr)) return;
          await wait(100);
        }
        throw Error(expr + ' ' + (await run("JSON.stringify([failures,$id('hubError').textContent])")));
      };
      await run(`$id('signupBtn').click();window.form=document.querySelector('form[data-action=register]');
     form.elements.name.value='test_account';form.elements.password.value='demo_example_123';
     form.querySelector('[type=checkbox]').checked=true;form.querySelector('button').click()`);
      await until("$id('inbox').textContent.length>0");
      await run(
        "form.elements.code.value=$id('inbox').textContent.split(' · ')[1];form.requestSubmit()",
      );
      await until("player?.name==='test_account' && !!panel.querySelector('code')");
      await run("panel.close();openCashierModal();$id('cashierSubmitBtn').click()");
      await until('player.balance===1050000 && player.version===1');
      await run(
        "toggleFavorite('fortune-gems',{stopPropagation(){}});openGameModal('fortune-gems','real')",
      );
      await until("!!$id('playable-game-frame').contentDocument?.getElementById('spinBtn')");
      await wait(400);
      await run("$id('playable-game-frame').contentDocument.getElementById('spinBtn').click()");
      await until('player.version>=2');
      await wait(2500);
      await run('closeGameModal();signOut()');
      await until('!player');
      await run(`$id('loginBtn').click();window.form=document.querySelector('form[data-action=login]');
     form.elements.name.value='test_account';form.elements.password.value='demo_example_123';form.requestSubmit()`);
      await until(
        "player?.name==='test_account' && appState.favorites.has('fortune-gems') && player.history.some(h=>h.game==='fortune-gems')",
      );
      await run(
        "hub('limits');panel.querySelector('select').value='15';panel.querySelector('form').requestSubmit()",
      );
      await until('player.paused>now()');
      assert(await run('!canPlay()'));
      await run('signOut()');
      await until('!player');
      console.log('Registration, credit addition, spin, persistence, sign-in and play break passed');
    }
    if (process.argv[3] === 'fixture') {
      // Only use the temporary database created by tests/run_browser.py.
      const pass = fs.readFileSync(0, 'utf8').trim();
      await run(`$id('accountBtn').click();
        window.form=document.querySelector('form[data-action=login]');
        form.elements.name.value='admin';
        form.elements.password.value=${JSON.stringify(pass)};
        form.requestSubmit()`);
      for (let i=0; i<60 && !(await run("player?.name==='admin'")); i++) await wait(100);
      assert(await run("player?.name==='admin'"));
      await run("hub('admin')");
      await wait(500);
      assert(await run("panel.innerText.includes('Administrator') && panel.innerText.includes('test_account')"));
      console.log('Admin dashboard passed');
    }
    console.log('PASS');
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    clearTimeout(timeout);
    c.kill();
  }
})();
