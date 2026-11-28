(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CARDS = [
    ["Você é incrivelmente linda!", "E isso fica ainda mais evidente quando você nem está tentando."],
    ["Seu sorriso merece o mundo inteiro.", "Ele ilumina o ambiente de um jeito que ninguém mais consegue."],
    ["Você tem uma beleza que vai muito além da aparência.", "Ela está no seu jeito de olhar, de falar e de cuidar."],
    ["Seu jeito é único e especial.", "Não existe outra Jennifer. Nunca precisou existir."],
    ["Você merece ser valorizada todos os dias.", "Não apenas hoje. Todos os dias, sem exceção."],
    ["Nunca deixe ninguém fazer você duvidar do seu brilho.", "Quem não enxerga o seu valor é quem está no escuro, não você."],
    ["Sua existência torna o mundo mais bonito.", "Mesmo nos dias em que você não percebe."],
    ["Você é muito mais especial do que imagina.", "Respire fundo e guarde isso com você."]
  ];
  const BOXES = [
    ["Sua beleza", "Você é linda de um jeito que palavras não conseguem explicar."],
    ["Seu sorriso", "Seu sorriso é um daqueles detalhes que merecem ser admirados."],
    ["Sua essência", "Seu jeito de ser é uma das coisas mais especiais em você."]
  ];

  /* ---------- scroll suave ---------- */
  document.querySelectorAll('[data-scroll]').forEach(b =>
    b.addEventListener('click', () => { $(b.dataset.scroll).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); burst(b, 8); }));

  /* ---------- construir cartões e caixas ---------- */
  const cardsEl = $('#cards');
  CARDS.forEach(([front, back]) => {
    const c = document.createElement('button');
    c.className = 'card';
    c.setAttribute('aria-label', front + ' Toque para ler um recado extra.');
    c.innerHTML = `<div class="card-in"><div class="face">${front}</div><div class="face back">${back}</div></div>`;
    c.addEventListener('click', e => { c.classList.toggle('flip'); if (c.classList.contains('flip')) burst(c, 6); });
    cardsEl.appendChild(c);
  });
  const boxesEl = $('#boxes');
  BOXES.forEach(([title, msg]) => {
    const b = document.createElement('button');
    b.className = 'box';
    b.setAttribute('aria-expanded', 'false');
    b.innerHTML = `<span class="gift" aria-hidden="true">🎁</span><h3>${title}</h3><p>${msg}</p>`;
    b.addEventListener('click', () => {
      const open = b.classList.toggle('open');
      b.setAttribute('aria-expanded', open);
      $('.gift', b).textContent = open ? '💖' : '🎁';
      if (open) burst(b, 12);
    });
    boxesEl.appendChild(b);
  });

  /* ---------- revelação ao rolar ---------- */
  const typed = new WeakSet();
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const s = en.target; s.classList.add('in');
    if (s.id === 'mensagem' && !typed.has(s)) { typed.add(s); showLines($('#firstText')); }
    if (s.id === 'elogios' && !typed.has(s)) { typed.add(s); [...cardsEl.children].forEach((c, i) => setTimeout(() => c.classList.add('show'), i * 380)); }
    if (s.id === 'carta' && !typed.has(s)) { typed.add(s); showLines($('#letterText'), 1500); }
    if (s.id === 'final' && !typed.has(s)) { typed.add(s); setTimeout(() => burst(s.querySelector('h2'), 40), 700); }
  }), { threshold: .35 });
  document.querySelectorAll('.reveal').forEach(s => io.observe(s));

  function showLines(box, step = 900) {
    box.classList.add('lines');
    [...box.children].forEach((p, i) => setTimeout(() => p.classList.add('on'), 500 + i * step));
  }

  /* ---------- segredo ---------- */
  $('#secretBtn').addEventListener('click', e => {
    const t = $('#secretText'); t.hidden = false; e.currentTarget.hidden = true;
    showLines(t, 1500); burst(t, 30);
    t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });

  /* ---------- ler novamente ---------- */
  $('#again').addEventListener('click', () => {
    document.querySelectorAll('.card').forEach(c => c.classList.remove('flip', 'show'));
    document.querySelectorAll('.box').forEach(b => { b.classList.remove('open'); $('.gift', b).textContent = '🎁'; });
    $('#secretText').hidden = true; $('#secretBtn').hidden = false;
    document.querySelectorAll('.lines p').forEach(p => p.classList.remove('on'));
    document.querySelectorAll('.reveal').forEach(s => s.classList.remove('in'));
    typed_reset();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
  function typed_reset() { ['mensagem', 'elogios', 'carta', 'final'].forEach(id => typed.delete($('#' + id))); }

  /* ---------- perfil do dispositivo ---------- */
  const mobile = matchMedia('(max-width: 700px)').matches || matchMedia('(pointer: coarse)').matches;
  const lowEnd = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 2;
  const tier = lowEnd ? .6 : 1;
  const rnd = (x, y) => x + Math.random() * (y - x);
  const heartsEl = $('#hearts');
  const EMO = ['❤️', '💖', '💗', '💕', '🌸'];

  /* ---------- corações flutuantes: pool fixo, sem criar/remover elementos ---------- */
  if (!reduce) {
    const place = h => { h.style.setProperty('--x', rnd(2, 96) + 'vw'); h.style.setProperty('--dx', rnd(-60, 60) + 'px'); };
    const N = Math.round((mobile ? 7 : 11) * tier);
    for (let i = 0; i < N; i++) {
      const h = document.createElement('span'), d = rnd(10, 18);
      h.className = 'fh'; h.textContent = EMO[i % EMO.length];
      h.style.fontSize = rnd(12, 28) + 'px'; h.style.setProperty('--o', rnd(.35, .7).toFixed(2));
      h.style.animationDuration = d + 's'; h.style.animationDelay = -rnd(0, d) + 's';
      place(h); h.addEventListener('animationiteration', () => place(h)); heartsEl.appendChild(h);
    }
  }

  /* ---------- explosão de corações: pool reutilizável ---------- */
  const MAXB = mobile ? 22 : 36, bursts = [];
  function burstEl() {
    let b = bursts.find(x => !x._busy);
    if (!b && bursts.length < MAXB) {
      b = document.createElement('span'); b.className = 'burst';
      b.addEventListener('animationend', () => { b._busy = false; b.classList.remove('on'); });
      heartsEl.appendChild(b); bursts.push(b);
    }
    return b;
  }
  function burst(el, n = 14) {
    if (reduce) return;
    n = Math.max(3, Math.round(n * (mobile ? .6 : 1) * tier));
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, batch = [];
    for (let i = 0; i < n; i++) {
      const b = burstEl(); if (!b) break;
      const a = Math.random() * 6.283, d = 60 + Math.random() * 140;
      b._busy = true; b.classList.remove('on'); b.textContent = EMO[Math.random() * EMO.length | 0];
      b.style.fontSize = rnd(14, 28) + 'px';
      b.style.setProperty('--cx', cx + 'px'); b.style.setProperty('--cy', cy + 'px');
      b.style.setProperty('--x', Math.cos(a) * d + 'px'); b.style.setProperty('--y', Math.sin(a) * d - 40 + 'px');
      b.style.setProperty('--r', rnd(-60, 60) + 'deg'); batch.push(b);
    }
    void heartsEl.offsetWidth; // um único reflow por explosão
    batch.forEach(b => b.classList.add('on'));
  }

  /* ---------- partículas brilhantes: sprite pré-renderizado, loop com dt e adaptação ---------- */
  const cv = $('#sparkles'), ctx = cv.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.75);
  let W = 0, H = 0, P = [], raf = 0, last = 0, slow = 0, running = false;
  const sprite = document.createElement('canvas'); sprite.width = sprite.height = 32;
  { const g = sprite.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.25, 'rgba(247,168,196,.9)');
    gr.addColorStop(.6, 'rgba(214,51,108,.25)'); gr.addColorStop(1, 'rgba(214,51,108,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }
  const mk = () => ({ x: Math.random() * W, y: Math.random() * H, t: Math.random() * 6.28, v: rnd(.6, 1.8), s: rnd(7, 16) });
  function size() { W = innerWidth; H = innerHeight; cv.width = W * dpr | 0; cv.height = H * dpr | 0; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function fit() { const n = Math.round(Math.min(48, Math.max(14, W * H / 32000)) * tier * (mobile ? .7 : 1)); while (P.length < n) P.push(mk()); P.length = Math.min(P.length, n); }
  function draw(now) {
    const dt = Math.min((now - last) / 1000, .1); last = now;
    ctx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.t += p.v * dt; p.y -= 9 * dt; if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      ctx.globalAlpha = .25 + .55 * Math.abs(Math.sin(p.t));
      ctx.drawImage(sprite, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    ctx.globalAlpha = 1;
    // se os quadros demorarem mais de ~24 ms por um tempo, reduz as partículas
    if (dt > .024 && P.length > 10) { if (++slow > 45) { P.length = Math.max(10, Math.floor(P.length * .7)); slow = 0; } } else if (slow > 0) slow--;
  }
  function loop(now) { if (!running) return; draw(now); raf = requestAnimationFrame(loop); }
  function startFx() { if (running || reduce || document.body.classList.contains('locked')) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
  function stopFx() { running = false; cancelAnimationFrame(raf); }
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { size(); fit(); if (reduce) draw(performance.now()); }, 150); }, { passive: true });
  document.addEventListener('visibilitychange', () => document.hidden ? stopFx() : startFx());
  size(); fit(); reduce ? draw(performance.now()) : startFx();

  /* pausa animações CSS infinitas das seções que estão fora da tela */
  const vis = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)), { rootMargin: '15% 0px' });
  document.querySelectorAll('.screen').forEach(s => vis.observe(s));

  /* ---------- galeria de desenhos fofos ---------- */
  const fl = (x, y, c) => `<g>${[0,72,144,216,288].map(a => `<circle cx="${x+9*Math.cos(a*Math.PI/180)}" cy="${y+9*Math.sin(a*Math.PI/180)}" r="7" fill="${c}"/>`).join('')}<circle cx="${x}" cy="${y}" r="5" fill="#FFD66B"/></g>`;
  const eyes = (y, d) => `<circle cx="${100-d}" cy="${y}" r="4.5" fill="#54263D"/><circle cx="${100+d}" cy="${y}" r="4.5" fill="#54263D"/><circle cx="${100-d-14}" cy="${y+14}" r="7" fill="#F7A8C4" opacity=".6"/><circle cx="${100+d+14}" cy="${y+14}" r="7" fill="#F7A8C4" opacity=".6"/>`;
  const GAL = [
    [`<svg viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="72" cy="55" rx="14" ry="42" fill="#fff" stroke="#F7A8C4" stroke-width="3"/><ellipse cx="128" cy="55" rx="14" ry="42" fill="#fff" stroke="#F7A8C4" stroke-width="3"/><ellipse cx="72" cy="58" rx="6" ry="28" fill="#F7A8C4"/><ellipse cx="128" cy="58" rx="6" ry="28" fill="#F7A8C4"/><circle cx="100" cy="125" r="55" fill="#fff" stroke="#F7A8C4" stroke-width="3"/>${eyes(118,22)}<path d="M100 128l-5-4h10z" fill="#D6336C"/><path d="M92 136q8 7 16 0" stroke="#54263D" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`, 'Delicadeza', 'Você tem a delicadeza de quem faz o mundo ficar mais macio.'],
    [`<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M48 90l8-52 36 28zM152 90l-8-52-36 28z" fill="#FFD9B8"/><circle cx="100" cy="115" r="58" fill="#FFD9B8"/>${eyes(108,24)}<path d="M100 122l-6-5h12z" fill="#D6336C"/><path d="M92 130q8 7 16 0" stroke="#54263D" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M62 120h-30M62 130l-28 8M138 120h30M138 130l28 8" stroke="#54263D" stroke-width="2" stroke-linecap="round"/></svg>`, 'Carinho', 'Que o seu dia tenha o mesmo aconchego de um gatinho dormindo ao sol.'],
    [`<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 190V110M80 190l20-80M120 190l-20-80" stroke="#6BAA75" stroke-width="5" stroke-linecap="round" fill="none"/>${fl(100,70,'#F7A8C4')}${fl(62,100,'#fff')}${fl(138,100,'#FCE4EC')}<path d="M100 165l-22 12 22 6 22-6z" fill="#D6336C"/></svg>`, 'Flores', 'Flores para você, porque você também faz tudo ao redor florescer.'],
    [`<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" rx="30" fill="#FCE4EC"/><g fill="#fff"><circle cx="70" cy="125" r="28"/><circle cx="105" cy="112" r="36"/><circle cx="140" cy="128" r="26"/><rect x="60" y="125" width="95" height="30" rx="15"/></g><path d="M105 140c-18-12-22-22-14-28 6-4 12-1 14 4 2-5 8-8 14-4 8 6 4 16-14 28z" fill="#D6336C"/><circle cx="45" cy="45" r="4" fill="#FFD66B"/><circle cx="160" cy="55" r="3" fill="#FFD66B"/></svg>`, 'Céu rosa', 'Mesmo nos dias nublados, existe um céu rosa esperando por você.']
  ];
  const gal = $('#gallery');
  GAL.forEach(([svg, t, msg]) => {
    const b = document.createElement('button'); b.className = 'pic';
    b.innerHTML = `${svg}<p>${t}</p>`;
    let on = false;
    b.addEventListener('click', () => { on = !on; $('p', b).textContent = on ? msg : t; if (on) burst(b, 10); });
    gal.appendChild(b);
  });

  /* ---------- packs: imagem aleatória + frase romântica ---------- */
  const S = inner => `<svg viewBox="0 0 200 200" aria-hidden="true">${inner}</svg>`;
  const bouq = (a, b, c) => S(`<path d="M100 190V110M80 190l20-80M120 190l-20-80" stroke="#6BAA75" stroke-width="5" stroke-linecap="round" fill="none"/>${fl(100,70,a)}${fl(62,100,b)}${fl(138,100,c)}<path d="M100 165l-22 12 22 6 22-6z" fill="#D6336C"/>`);
  const hrt = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0c-38-26-46-46-30-58 12-9 26-2 30 8 4-10 18-17 30-8 16 12 8 32-30 58z" fill="${c}"/>`;
  const bear = S('<circle cx="55" cy="55" r="22" fill="#F4C7A9"/><circle cx="145" cy="55" r="22" fill="#F4C7A9"/><circle cx="100" cy="95" r="52" fill="#F4C7A9"/><ellipse cx="100" cy="112" rx="22" ry="17" fill="#FCE4EC"/><circle cx="80" cy="90" r="5" fill="#54263D"/><circle cx="120" cy="90" r="5" fill="#54263D"/><ellipse cx="100" cy="106" rx="6" ry="4.5" fill="#54263D"/><path d="M92 118q8 8 16 0" stroke="#54263D" stroke-width="2.5" fill="none" stroke-linecap="round"/>' + hrt(100, 192, .8, '#D6336C'));
  const chick = S(`<circle cx="100" cy="115" r="55" fill="#FFE27A"/><path d="M92 112h16l-8 12z" fill="#F29A4B"/>${eyes(100,22)}<path d="M100 60q-8-14-18-10M100 60q2-16 14-14" stroke="#FFE27A" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  const moon = S('<mask id="mk"><rect width="200" height="200" fill="#fff"/><circle cx="125" cy="85" r="44" fill="#000"/></mask><circle cx="100" cy="105" r="52" fill="#FFD66B" mask="url(#mk)"/><circle cx="150" cy="130" r="4" fill="#fff"/><circle cx="60" cy="40" r="3" fill="#fff"/><circle cx="155" cy="50" r="3.5" fill="#FFD66B"/>' + hrt(150, 168, .22, '#D6336C'));
  const rainbow = S('<g fill="none" stroke-width="12" stroke-linecap="round"><path d="M30 140A70 70 0 0 1 170 140" stroke="#F7A8C4"/><path d="M45 140A55 55 0 0 1 155 140" stroke="#FFD66B"/><path d="M60 140A40 40 0 0 1 140 140" stroke="#9AD6C4"/></g><g fill="#fff"><circle cx="40" cy="148" r="16"/><circle cx="62" cy="152" r="14"/><circle cx="160" cy="148" r="16"/><circle cx="138" cy="152" r="14"/></g>');
  const hearts3 = (a, b, c) => S(hrt(100, 165, 1.7, a) + hrt(52, 70, .6, b) + hrt(150, 62, .5, c) + '<circle cx="165" cy="120" r="4" fill="#FFD66B"/><circle cx="38" cy="130" r="3" fill="#FFD66B"/>');
  const PACKS = {
    'Flores': { imgs: [bouq('#F7A8C4', '#fff', '#FCE4EC'), bouq('#D6336C', '#F7A8C4', '#fff'), bouq('#FFD66B', '#F7A8C4', '#FCE4EC')],
      msgs: ['Você floresce até nos dias difíceis.', 'Se eu pudesse, te daria um jardim inteiro.', 'Seu jeito perfuma o dia de quem está perto.', 'Existem flores lindas, mas nenhuma como você.', 'Você é a parte mais bonita de qualquer cenário.', 'Que o seu dia floresça tanto quanto você merece.'] },
    'Bichinhos': { imgs: [GAL[0][0], GAL[1][0], bear, chick],
      msgs: ['Você dá vontade de abraçar.', 'Seu carinho é daqueles que aquecem.', 'Tem um jeitinho seu que derrete qualquer coração.', 'Hoje o dia pede colo e chocolate quente.', 'Você é fofa até quando está séria.', 'Lembre-se de descansar e se cuidar com carinho.'] },
    'Céu': { imgs: [GAL[3][0], moon, rainbow],
      msgs: ['Mesmo nublado, você ilumina tudo.', 'Você é a estrela que eu escolheria sempre.', 'Que a noite traga calma e o dia, alegria.', 'Seu brilho não precisa de licença para existir.', 'Depois da chuva sempre vem um arco-íris.', 'Olhe para o céu e lembre que você é rara.'] },
    'Corações': { imgs: [hearts3('#D6336C', '#F7A8C4', '#FCE4EC'), hearts3('#F7A8C4', '#D6336C', '#fff'), hearts3('#e8648f', '#FCE4EC', '#D6336C')],
      msgs: ['Meu coração agora é todo seu.', 'Você merece todo o carinho do mundo.', 'Pensei em você agora e sorri.', 'Nunca vou deixar de te lembrar o quanto é linda.', 'Um abraço apertado, mesmo de longe.', 'Você é um motivo constante de sorriso.'] }
  };
  const names = Object.keys(PACKS); let cur = 'Todos', lastKey = '';
  const chips = $('#chips'), pImg = $('#packImg'), pMsg = $('#packMsg');
  ['Todos', ...names].forEach(nm => {
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = nm; b.setAttribute('aria-pressed', nm === cur);
    b.addEventListener('click', () => { cur = nm; chips.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    chips.appendChild(b);
  });
  const pick = arr => arr[Math.random() * arr.length | 0];
  $('#packBtn').addEventListener('click', e => {
    let k, pk, im, ms;
    for (let t = 0; t < 8; t++) {
      pk = PACKS[cur === 'Todos' ? pick(names) : cur]; im = pick(pk.imgs); ms = pick(pk.msgs); k = im + ms;
      if (k !== lastKey) break;
    }
    lastKey = k; pImg.innerHTML = im; pMsg.textContent = ms;
    pImg.classList.remove('pop'); pMsg.classList.remove('pop'); void pImg.offsetWidth;
    pImg.classList.add('pop'); pMsg.classList.add('pop'); burst(e.currentTarget, 10);
  });

  /* ---------- potinho de motivos ---------- */
  const REASONS = ['Seu sorriso deixa qualquer dia melhor.','Você tem coragem mesmo quando está com medo.','Seu jeito de cuidar faz as pessoas se sentirem em casa.','Você é linda por dentro e por fora.','Sua risada é contagiante.','Você faz o simples parecer especial.','Sua sensibilidade é uma força.','Você merece descanso e carinho sem culpa.','Você já superou dias difíceis e continua aqui.','Seu brilho não depende da opinião de ninguém.','Você é inspiradora, mesmo sem perceber.','Você é Jennifer Flores, e isso já é motivo de sobra.'];
  let pool = [], n = 0; const rEl = $('#reason');
  $('#reasonBtn').addEventListener('click', e => {
    if (!pool.length) pool = REASONS.map((_, i) => i).sort(() => Math.random() - .5);
    rEl.textContent = REASONS[pool.pop()]; n++;
    rEl.classList.remove('pop'); void rEl.offsetWidth; rEl.classList.add('pop');
    $('#reasonCount').textContent = `${n} ${n === 1 ? 'motivo tirado' : 'motivos tirados'}`;
    burst(e.currentTarget, 10);
  });

  /* ---------- trilha sonora romântica ---------- */
  // Para usar uma música sua, coloque um arquivo "musica.mp3" na mesma pasta. Sem ele, toca a trilha sintetizada.
  const mBtn = $('#music'); let ac, master, timer, bar = 0, nextT = 0, audioEl = null, playing = false;
  const CH = [[130.81,261.63,329.63,392],[98,196,246.94,293.66],[110,220,261.63,329.63],[87.31,174.61,220,261.63]];
  const MEL = [659.25,0,587.33,523.25, 587.33,0,493.88,587.33, 523.25,0,659.25,523.25, 440,0,349.23,440];
  function note(f, t, d, v, type = 'sine') {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .06); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(master); o.start(t); o.stop(t + d + .1);
  }
  function playBar(t) {
    const c = CH[bar % 4], b = .9;
    c.forEach(f => note(f, t, 4.2, .03, 'triangle'));
    for (let i = 0; i < 8; i++) note(c[1 + i % 3] * (i > 3 ? 2 : 1), t + i * b / 2, 1.4, .025);
    for (let i = 0; i < 4; i++) { const f = MEL[(bar % 4) * 4 + i]; if (f) note(f, t + i * b, 2, .05); }
    bar++;
  }
  function synth() {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    if (!master) { master = ac.createGain(); master.gain.value = .9; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; master.connect(lp).connect(ac.destination); }
    nextT = ac.currentTime + .05;
    const pump = () => { while (nextT < ac.currentTime + 2.5) { playBar(nextT); nextT += 3.6; } };
    pump(); timer = setInterval(pump, 1000);
  }
  function setUI(on) { playing = on; mBtn.setAttribute('aria-pressed', on); mBtn.setAttribute('aria-label', on ? 'Desativar trilha sonora' : 'Ativar trilha sonora'); const s = $('#musicStart'); if (s) s.textContent = on ? '🎧 Trilha ativada' : '🎧 Ativar trilha sonora'; }
  function startMusic() {
    if (playing) return; setUI(true);
    audioEl = new Audio('musica.mp3'); audioEl.loop = true; audioEl.volume = .55;
    audioEl.play().catch(() => { audioEl = null; synth(); });
  }
  function stopMusic() { setUI(false); clearInterval(timer); if (audioEl) audioEl.pause(); if (ac) ac.suspend(); }
  mBtn.addEventListener('click', () => playing ? stopMusic() : startMusic());
  $('#musicStart').addEventListener('click', () => playing ? stopMusic() : startMusic());
  /* ---------- tela de senha ---------- */
  // Para trocar a senha, edite SENHA. Maiúsculas, acentos e espaços são ignorados.
  const SENHA = 'amor';
  const DICA = 'Dica: uma palavra que só nós dois sabemos.'; // deixe '' para não mostrar dica
  const lock = $('#lock');
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '');
  let opened = false; try { opened = sessionStorage.getItem('jf-open') === '1'; } catch (e) {}
  if (opened) { document.body.classList.remove('locked'); lock.remove(); }
  else {
    stopFx();
    const inp = $('#lockInput'), box = $('#lockForm'), err = $('#lockErr'), eye = $('#lockEye');
    $('#lockHint').textContent = DICA;
    setTimeout(() => inp.focus({ preventScroll: true }), 80);
    eye.addEventListener('click', () => {
      const show = inp.type === 'password'; inp.type = show ? 'text' : 'password';
      eye.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha');
    });
    box.addEventListener('animationend', e => { if (e.target === box) box.classList.remove('bad'); });
    box.addEventListener('submit', e => {
      e.preventDefault();
      const v = norm(inp.value);
      if (v && v === norm(SENHA)) {
        try { sessionStorage.setItem('jf-open', '1'); } catch (x) {}
        document.body.classList.remove('locked'); lock.classList.add('out');
        window.scrollTo(0, 0); startFx(); setTimeout(() => lock.remove(), 700);
      } else {
        err.hidden = false; box.classList.remove('bad'); void box.offsetWidth; box.classList.add('bad'); inp.select();
      }
    });
  }
})();
