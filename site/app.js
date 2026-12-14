/* Traffic Tutor — Kerala learner's test practice.
   All progress lives in one small localStorage entry:
   { n: name, l: lang, t: theme, lv: level, i: index in level, c: correct in level,
     r: retry ids injected into this level, w: ids answered wrong (asked again later) } */
(() => {
  'use strict';
  const KEY = 'trafficTutor';
  const LEVEL_SIZE = 10;
  const RETRIES_PER_LEVEL = 3;

  const $ = (s, el = document) => el.querySelector(s);
  const screen = $('#screen');
  const cop = $('#cop');
  const bubble = $('#bubble');

  /* ---------- state ---------- */
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const S = Object.assign({ n: '', l: 'ml', t: '', lv: 0, i: 0, c: 0, r: [], w: [] }, load());
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));

  /* ---------- text ---------- */
  const T = {
    ml: {
      hello: 'നമസ്കാരം! ഞാൻ ഓഫീസർ കുഞ്ചൻ 🐘 ലേണേഴ്സ് ടെസ്റ്റിന് തയ്യാറെടുക്കാം!',
      askName: 'നിങ്ങളുടെ പേര് എന്താണ്?',
      namePh: 'പേര് ഇവിടെ എഴുതുക',
      start: 'തുടങ്ങാം 🚦',
      welcome: n => `വീണ്ടും സ്വാഗതം, ${n}! 👋`,
      level: 'ലെവൽ', of: '/', continue: n => `ലെവൽ ${n} തുടരുക ▶`,
      done: 'പൂർത്തിയായി', mistakes: 'വീണ്ടും ചോദിക്കാനുള്ളവ', questions: 'ചോദ്യങ്ങൾ',
      review: n => `തെറ്റിയവ പരിശീലിക്കുക (${n})`,
      easy: 'എളുപ്പം', medium: 'ഇടത്തരം', hard: 'കടുപ്പം', retry: 'വീണ്ടും',
      next: 'അടുത്തത് ➜', finish: 'ഫലം കാണുക 🏁',
      result: 'ലെവൽ ഫലം', nextLevel: 'അടുത്ത ലെവൽ ▶', home: 'ഹോം',
      practice: 'പരിശീലനം (പുരോഗതി മാറില്ല)',
      reset: 'പുരോഗതി മായ്ക്കുക', resetQ: 'എല്ലാ പുരോഗതിയും മായ്ക്കണോ?',
      changeName: 'പേര് മാറ്റുക',
      allDone: 'എല്ലാ ലെവലുകളും പൂർത്തിയാക്കി! 🎉',
      noMistakes: 'തെറ്റിയ ചോദ്യങ്ങളൊന്നുമില്ല! 🌟',
      picPick: 'ശരിയായ ചിത്രം തിരഞ്ഞെടുക്കുക',
      ask: ['ഇതിന് ഉത്തരം പറയാമോ? 🤔', 'ശ്രദ്ധിച്ച് വായിക്കൂ 👀', 'അടുത്ത ചോദ്യം ഇതാ!', 'ആലോചിച്ച് ഉത്തരം നൽകൂ 🧠'],
      askRetry: 'ഇത് മുമ്പ് തെറ്റിയതാണ്, ഇത്തവണ ശരിയാക്കാം! 💪',
      right: ['ശരിയാണ്! മിടുക്കൻ! 👏', 'കൃത്യം! നല്ല ഡ്രൈവർ! 🚗', 'അടിപൊളി! 🎉', 'സൂപ്പർ! അങ്ങനെ തന്നെ! ⭐'],
      rightRetry: 'കണ്ടോ! ഇത്തവണ ശരിയാക്കി! 🎉',
      wrongEasy: 'ഹേയ്! ഇത് എളുപ്പമുള്ള ചോദ്യമായിരുന്നു! 😤 ശരിയുത്തരം നന്നായി ഓർത്തുവെക്കൂ!',
      wrongEasyAgain: 'വീണ്ടും തെറ്റോ?! 😡 ഇത് ഞാൻ വീണ്ടും ചോദിക്കും!',
      wrongMed: 'ശ്ശോ, തെറ്റിപ്പോയി 😟 ഇത് പിന്നീട് വീണ്ടും ചോദിക്കും.',
      wrongHard: 'സാരമില്ല, ഇതൊരു കടുപ്പമുള്ള ചോദ്യമാണ് 😌 ഞാൻ പിന്നീട് വീണ്ടും ചോദിക്കാം!',
      res: (c, t) => `${t}-ൽ ${c} ശരി`,
      resGreat: 'ഗംഭീരം! നിങ്ങൾ തയ്യാറാണ്! 🏆', resOk: 'നന്നായി! കുറച്ചുകൂടി പരിശീലിക്കാം 👍', resLow: 'സാരമില്ല, തെറ്റിയവ ഞാൻ വീണ്ടും ചോദിക്കും 💪',
      homeTalk: n => `${n}, നമുക്ക് പഠനം തുടരാം! 🚦`,
      test: 'മോക്ക് ടെസ്റ്റ് എഴുതുക 📝', testTitle: 'മോക്ക് ടെസ്റ്റ്',
      testPick: 'എത്ര ചോദ്യങ്ങൾ വേണം?',
      testWarn: '⚠️ ടെസ്റ്റ് തുടങ്ങിയാൽ പൂർത്തിയാക്കണം. ഇടയ്ക്ക് പുറത്തുപോയാൽ ആദ്യം മുതൽ വീണ്ടും എഴുതേണ്ടിവരും. ഫലം എവിടെയും സേവ് ചെയ്യില്ല.',
      testIntro: 'ഓരോ ടെസ്റ്റിലും പുതിയ ചോദ്യങ്ങൾ! ടെസ്റ്റിനിടയിൽ ശരി/തെറ്റ് കാണിക്കില്ല 🤫',
      testScale: g => `ജയം ${g[0]}+ · നല്ലത് ${g[1]}+ · മികച്ചത് ${g[2]}+`,
      testGo: 'ആരംഭിക്കുക', testCancel: 'തിരികെ',
      testAsk: ['ശ്രദ്ധിച്ച് എഴുതൂ 📝', 'സമയമെടുത്ത് ആലോചിക്കൂ 🧠', 'നിങ്ങൾക്ക് കഴിയും! 💪'],
      testExitQ: 'ടെസ്റ്റ് ഉപേക്ഷിക്കണോ? ഇതുവരെയുള്ളതെല്ലാം നഷ്ടപ്പെടും, വീണ്ടും ആദ്യം മുതൽ തുടങ്ങേണ്ടിവരും.',
      testResult: 'ടെസ്റ്റ് ഫലം',
      gExc: 'മികച്ചത്! 🏆', gGood: 'നല്ലത്! 👍', gPass: 'ജയിച്ചു ✅', gFail: 'ജയിക്കാനായില്ല ❌',
      sayExc: 'ഗംഭീരം! നിങ്ങൾ റോഡിന് തയ്യാറാണ്! 🏆', sayGood: 'നല്ല പ്രകടനം! 👍', sayPass: 'ജയിച്ചു! കുറച്ചുകൂടി പരിശീലിച്ചാൽ മികച്ചതാക്കാം ✅', sayFail: 'സാരമില്ല, കുറച്ചുകൂടി പരിശീലിച്ച് വീണ്ടും ശ്രമിക്കൂ 💪',
      wrongList: 'തെറ്റിയ ചോദ്യങ്ങൾ', yourAns: 'നിങ്ങളുടെ ഉത്തരം', rightAns: 'ശരിയുത്തരം', retake: 'പുതിയ ടെസ്റ്റ് 🔄',
    },
    en: {
      hello: "Hello! I'm Officer Kunjan 🐘 Let's get you ready for the learner's test!",
      askName: "What's your name?",
      namePh: 'Type your name',
      start: "Let's go 🚦",
      welcome: n => `Welcome back, ${n}! 👋`,
      level: 'Level', of: '/', continue: n => `Continue level ${n} ▶`,
      done: 'Completed', mistakes: 'To ask again', questions: 'Questions',
      review: n => `Practice mistakes (${n})`,
      easy: 'Easy', medium: 'Medium', hard: 'Hard', retry: 'Again',
      next: 'Next ➜', finish: 'See result 🏁',
      result: 'Level result', nextLevel: 'Next level ▶', home: 'Home',
      practice: "Practice (progress won't change)",
      reset: 'Reset progress', resetQ: 'Erase all progress?',
      changeName: 'Change name',
      allDone: 'You finished every level! 🎉',
      noMistakes: 'No mistakes to practise! 🌟',
      picPick: 'Pick the correct picture',
      ask: ['Can you answer this one? 🤔', 'Read it carefully 👀', "Here's the next question!", 'Think, then answer 🧠'],
      askRetry: 'You missed this one before. Get it right this time! 💪',
      right: ['Correct! Well done! 👏', 'Exactly! Safe driver! 🚗', 'Awesome! 🎉', 'Super! Keep going! ⭐'],
      rightRetry: 'See? You got it this time! 🎉',
      wrongEasy: "Hey! That was an easy one! 😤 Remember the right answer properly!",
      wrongEasyAgain: "Wrong again?! 😡 I'm asking this one again!",
      wrongMed: "Oops, not quite 😟 I'll bring this back later.",
      wrongHard: "It's fine, that's a hard one 😌 I'll ask you again later!",
      res: (c, t) => `${c} of ${t} correct`,
      resGreat: "Brilliant! You're road-ready! 🏆", resOk: 'Good job! A little more practice 👍', resLow: "No worries, I'll ask the missed ones again 💪",
      homeTalk: n => `${n}, let's keep learning! 🚦`,
      test: 'Take a mock test 📝', testTitle: 'Mock test',
      testPick: 'How many questions?',
      testWarn: "⚠️ Once the test starts you must finish it. If you leave midway, you'll have to start again from the beginning. Results are not saved anywhere.",
      testIntro: "New questions every test! Right/wrong isn't shown until the end 🤫",
      testScale: g => `Pass ${g[0]}+ · Good ${g[1]}+ · Excellent ${g[2]}+`,
      testGo: 'Start', testCancel: 'Back',
      testAsk: ['Answer carefully 📝', 'Take your time 🧠', 'You can do it! 💪'],
      testExitQ: "Quit the test? Your answers will be lost and you'll have to start again from the beginning.",
      testResult: 'Test result',
      gExc: 'Excellent! 🏆', gGood: 'Good! 👍', gPass: 'Passed ✅', gFail: 'Not passed ❌',
      sayExc: "Brilliant! You're road-ready! 🏆", sayGood: 'Great work! 👍', sayPass: 'You passed! A bit more practice to ace it ✅', sayFail: 'No worries, practise a bit more and try again 💪',
      wrongList: 'Wrong answers', yourAns: 'Your answer', rightAns: 'Correct answer', retake: 'New test 🔄',
    },
  };
  const t = k => T[S.l][k];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- character ---------- */
  // line(key, arg): a bubble text that re-renders in the current language
  let lastLine = null;
  function line(key, arg) {
    const r = Math.random();
    return () => { const v = T[S.l][key]; return typeof v === 'function' ? v(arg) : Array.isArray(v) ? v[Math.floor(r * v.length)] : v; };
  }
  function say(ln, mood = 'idle') {
    lastLine = ln;
    const text = ln();
    cop.dataset.mood = '';
    void cop.offsetWidth;            // restart animations
    cop.dataset.mood = mood;
    bubble.className = 'bubble ' + mood;
    bubble.textContent = text;
    bubble.style.animation = 'none'; void bubble.offsetWidth; bubble.style.animation = '';
  }

  function confetti() {
    const box = $('#confetti');
    const colors = ['#22a85a', '#1f6feb', '#ffc83d', '#e5484d', '#7c4dff'];
    for (let k = 0; k < 40; k++) {
      const i = document.createElement('i');
      i.style.left = Math.random() * 100 + 'vw';
      i.style.background = pick(colors);
      i.style.animationDelay = Math.random() * .3 + 's';
      i.style.animationDuration = 1 + Math.random() * .8 + 's';
      box.appendChild(i);
      setTimeout(() => i.remove(), 2300);
    }
  }

  /* ---------- theme & language ---------- */
  function applyTheme() {
    const theme = S.t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
    $('#themeBtn').textContent = theme === 'dark' ? '☀️' : '🌙';
  }
  function applyLang() {
    document.documentElement.lang = S.l;
    document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === S.l));
  }
  $('#themeBtn').onclick = () => {
    S.t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    save(); applyTheme();
  };
  document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => {
    S.l = b.dataset.lang; save(); applyLang(); if (lastLine) bubble.textContent = lastLine(); view && view(true);
  });
  $('#homeBtn').onclick = () => { if (inTest() && !confirm(t('testExitQ'))) return; home(); };
  const inTest = () => run && run.mode === 'test' && view === renderQ;
  // leaving/reloading mid-test loses it (nothing is stored), so warn first
  addEventListener('beforeunload', e => { if (inTest()) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- data ---------- */
  let Q = [], byId = {}, seq = [], nLevels = 0;
  let view = null;      // current render fn (re-called on language change)

  const levelIds = lv => seq.slice(lv * LEVEL_SIZE, lv * LEVEL_SIZE + LEVEL_SIZE);
  const levelDiff = lv => {
    const ids = levelIds(lv); const cnt = { 1: 0, 2: 0, 3: 0 };
    ids.forEach(id => cnt[byId[id].d]++);
    return +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  };
  const diffName = d => t(['', 'easy', 'medium', 'hard'][d]);

  // main questions with retries spread through the level
  function buildItems(main, retries) {
    const items = main.map(id => ({ id, retry: false }));
    retries.forEach((id, k) => {
      const pos = Math.min(items.length, Math.round(((k + 1) * (items.length + 1)) / (retries.length + 1)) + k);
      items.splice(pos, 0, { id, retry: true });
    });
    return items;
  }

  /* ---------- screens ---------- */
  function welcome() {
    view = welcome;
    say(line('hello'), 'happy');
    screen.innerHTML = `
      <div class="card">
        <h2>${t('askName')}</h2>
        <input class="name" id="nameIn" maxlength="24" placeholder="${t('namePh')}" value="${esc(S.n)}" autocomplete="given-name">
        <button class="btn block" id="go">${t('start')}</button>
      </div>`;
    const inp = $('#nameIn');
    const go = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } S.n = v; save(); home(); };
    $('#go').onclick = go;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    setTimeout(() => inp.focus(), 50);
  }

  function home(rerender) {
    if (!S.n) return welcome();
    view = home;
    if (!rerender || cop.dataset.mood !== 'happy') say(S.lv || S.i ? line('welcome', S.n) : line('homeTalk', S.n), 'happy');
    const finished = S.lv >= nLevels;
    const lvBtns = Array.from({ length: nLevels }, (_, k) => {
      const d = levelDiff(k);
      const cls = k < S.lv ? 'done' : k === S.lv ? 'cur' : 'lock';
      return `<button class="lv d${d} ${cls}" data-lv="${k}" title="${t('level')} ${k + 1} · ${diffName(d)}">${k + 1}</button>`;
    }).join('');
    screen.innerHTML = `
      <div class="card">
        <h2>${t('welcome')(esc(S.n))}</h2>
        <div class="stats">
          <div class="stat"><b>${Math.min(S.lv, nLevels)}</b><span>${t('done')}</span></div>
          <div class="stat"><b>${nLevels}</b><span>${t('level')}</span></div>
          <div class="stat"><b>${S.w.length}</b><span>${t('mistakes')}</span></div>
        </div>
        ${finished ? `<p class="big">${t('allDone')}</p>` :
          `<button class="btn block" id="cont">${t('continue')(S.lv + 1)}</button>`}
        <button class="btn block test-btn" id="testBtn">${t('test')}</button>
        <div class="row" style="margin-top:10px">
          <button class="btn ghost" id="rev" ${S.w.length ? '' : 'disabled'}>${t('review')(S.w.length)}</button>
        </div>
        <div class="levels">${lvBtns}</div>
        <div class="legend">
          <span><i class="dot" style="background:var(--easy)"></i>${t('easy')}</span>
          <span><i class="dot" style="background:var(--med)"></i>${t('medium')}</span>
          <span><i class="dot" style="background:var(--hard)"></i>${t('hard')}</span>
          <span>· ${Q.length} ${t('questions')}</span>
        </div>
        <div class="row" style="margin-top:16px;justify-content:space-between">
          <button class="btn ghost" id="ren">${t('changeName')}</button>
          <button class="btn ghost" id="reset">${t('reset')}</button>
        </div>
      </div>`;
    if (!finished) $('#cont').onclick = () => startLevel();
    $('#rev').onclick = () => S.w.length && startReview();
    $('#testBtn').onclick = () => testSetup();
    $('#ren').onclick = () => welcome();
    $('#reset').onclick = () => {
      if (!confirm(t('resetQ'))) return;
      Object.assign(S, { lv: 0, i: 0, c: 0, r: [], w: [] }); save(); home();
    };
    screen.querySelectorAll('.lv').forEach(b => b.onclick = () => {
      const k = +b.dataset.lv;
      if (k === S.lv) startLevel();
      else if (k < S.lv) startPractice(k);
    });
  }

  /* ---------- quiz engine ---------- */
  let run = null;   // { mode: 'level'|'practice'|'review', items, i, c, lv, cur }

  function startLevel() {
    if (S.i === 0 && !S.r.length) {
      const main = new Set(levelIds(S.lv));
      S.r = S.w.filter(id => !main.has(id) && byId[id]).slice(0, RETRIES_PER_LEVEL);
      S.c = 0; save();
    }
    run = { mode: 'level', lv: S.lv, items: buildItems(levelIds(S.lv), S.r), i: S.i, c: S.c };
    ask();
  }
  function startPractice(lv) {
    run = { mode: 'practice', lv, items: buildItems(levelIds(lv), []), i: 0, c: 0 };
    ask();
  }
  function startReview() {
    const ids = S.w.filter(id => byId[id]).slice(0, 15).sort(() => Math.random() - .5);
    run = { mode: 'review', lv: -1, items: ids.map(id => ({ id, retry: true })), i: 0, c: 0 };
    ask();
  }

  /* ---------- mock test (kept in memory only; never saved) ---------- */
  const TEST_SIZES = [20, 30, 50, 100];
  // pass / good / excellent = 60% / 75% / 90% (20 → 12 / 15 / 18)
  const grades = n => [.6, .75, .9].map(p => Math.ceil(n * p));

  function testSetup() {
    view = testSetup;
    say(line('testIntro'), 'think');
    screen.innerHTML = `
      <div class="card">
        <h2>${t('testTitle')}</h2>
        <p><b>${t('testPick')}</b></p>
        <div class="sizes">${TEST_SIZES.map(n =>
          `<button class="size" data-n="${n}"><b>${n}</b><span>${t('testScale')(grades(n))}</span></button>`).join('')}</div>
        <p class="warn">${t('testWarn')}</p>
        <button class="btn ghost" id="tBack">${t('testCancel')}</button>
      </div>`;
    screen.querySelectorAll('.size').forEach(b => b.onclick = () => startTest(+b.dataset.n));
    $('#tBack').onclick = () => home();
  }

  function startTest(n) {
    // easy : medium : hard = 5 : 3 : 2
    const want = { 1: Math.round(n * .5), 2: Math.round(n * .3) };
    want[3] = n - want[1] - want[2];
    const ids = [];
    [1, 2, 3].forEach(d => {
      const pool = Q.filter(q => q.d === d).map(q => q.n);
      ids.push(...shuffledOrder(pool.length).slice(0, want[d]).map(k => pool[k]));
    });
    const items = shuffledOrder(ids.length).map(k => ({ id: ids[k], retry: false }));
    run = { mode: 'test', items, i: 0, c: 0, answers: [] };
    ask();
  }

  function testNext() {
    const { q, picked } = run.cur;
    run.answers.push({ id: q.n, picked });
    if (picked === q.a) run.c++;
    run.i++;
    if (run.i < run.items.length) return ask();
    showTestResult();
  }

  function showTestResult() {
    const total = run.items.length, c = run.c, g = grades(total);
    const lvl = c >= g[2] ? 'Exc' : c >= g[1] ? 'Good' : c >= g[0] ? 'Pass' : 'Fail';
    const wrong = run.answers.filter(a => a.picked !== byId[a.id].a);
    const optHtml = (q, oi) => q.oi ? `<img src="img/${q.oi[oi]}" alt="">` : esc((q[S.l] || q.ml).o[oi]);
    const render = () => {
      view = render;
      screen.innerHTML = `
        <div class="card" style="text-align:center">
          <h2>${t('testResult')}</h2>
          <p class="grade g${lvl}">${t('g' + lvl)}</p>
          <p class="big">${T[S.l].res(c, total)}</p>
          <p class="muted">${t('testScale')(g)}</p>
          <div class="row" style="justify-content:center;margin-top:10px">
            <button class="btn" id="again">${t('retake')}</button>
            <button class="btn ghost" id="hm">${t('home')}</button>
          </div>
        </div>
        ${wrong.length ? `<div class="card" style="margin-top:14px">
          <h3>${t('wrongList')} (${wrong.length})</h3>
          ${wrong.map(a => { const q = byId[a.id], L = q[S.l] || q.ml; return `
            <div class="wrong">
              <div class="qtext">${esc(L.q)}</div>
              ${q.img ? `<div class="qimg"><img src="img/${q.img}" alt=""></div>` : ''}
              <div class="ans bad"><small>${t('yourAns')}</small>${optHtml(q, a.picked)}</div>
              <div class="ans ok"><small>${t('rightAns')}</small>${optHtml(q, q.a)}</div>
              <div class="qnum">#${q.n}</div>
            </div>`; }).join('')}
        </div>` : ''}`;
      $('#again').onclick = testSetup;
      $('#hm').onclick = () => home();
    };
    say(line('say' + lvl), lvl === 'Fail' ? 'calm' : 'happy');
    if (lvl !== 'Fail') confetti();
    render();
    scrollTo({ top: 0 });
  }

  function shuffledOrder(n) {
    const a = [...Array(n).keys()];
    for (let k = n - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
    return a;
  }

  function ask() {
    const it = run.items[run.i];
    const q = byId[it.id];
    const nOpts = (q.oi || q.ml.o).length;
    run.cur = { item: it, q, order: it.retry ? shuffledOrder(nOpts) : [...Array(nOpts).keys()], picked: null };
    say(run.mode === 'test' ? line('testAsk') : it.retry ? line('askRetry') : line('ask'), 'think');
    view = renderQ;
    renderQ();
  }

  function renderQ() {
    const { q, item, order, picked } = run.cur;
    const L = q[S.l] || q.ml;
    const total = run.items.length;
    const pics = !!q.oi;
    const test = run.mode === 'test';
    const head = test ? t('testTitle') : run.mode === 'level' ? `${t('level')} ${run.lv + 1}` : run.mode === 'practice' ? `${t('level')} ${run.lv + 1} · ${t('practice')}` : t('review')(S.w.length);
    const opts = order.map((oi, pos) => {
      let cls = 'opt' + (pics ? ' pic' : '');
      if (test) { if (oi === picked) cls += ' sel'; }
      else if (picked !== null) {
        if (oi === q.a) cls += ' ok';
        else if (oi === picked) cls += ' bad';
        else cls += ' dim';
      }
      const body = pics ? `<img src="img/${q.oi[oi]}" alt="${String.fromCharCode(65 + pos)}">` : `<span>${esc(L.o[oi])}</span>`;
      return `<button class="${cls}" data-o="${oi}" ${picked !== null && !test ? 'disabled' : ''}><span class="key">${String.fromCharCode(65 + pos)}</span>${body}</button>`;
    }).join('');
    const last = run.i + 1 >= total;
    screen.innerHTML = `
      <div class="card${test && picked !== null ? ' still' : ''}">
        <div class="qhead">
          <span><b>${head}</b> · ${run.i + 1}${t('of')}${total}</span>
          ${test ? '' : `<span>${item.retry ? `<span class="chip retry">↻ ${t('retry')}</span> ` : ''}<span class="chip d${q.d}">${diffName(q.d)}</span></span>`}
        </div>
        <div class="progress"><i style="width:${(run.i + (picked !== null ? 1 : 0)) / total * 100}%"></i></div>
        <div class="qtext">${esc(L.q)}</div>
        ${q.img ? `<div class="qimg"><img src="img/${q.img}" alt=""></div>` : ''}
        ${pics ? `<p class="muted">${t('picPick')}</p>` : ''}
        <div class="opts ${pics ? 'pics' : ''}">${opts}</div>
        ${picked !== null ? `<button class="btn block next" id="nextBtn">${last ? t('finish') : t('next')}</button>` : ''}
        <div class="qnum" style="margin-top:10px">#${q.n}</div>
      </div>`;
    screen.querySelectorAll('.opt').forEach(b => b.onclick = () => answer(+b.dataset.o));
    const nb = $('#nextBtn');
    if (nb) { nb.onclick = test ? testNext : next; nb.focus({ preventScroll: true }); }
  }

  function answer(oi) {
    const cur = run.cur;
    if (run.mode === 'test') { cur.picked = oi; return renderQ(); }   // can change until "Next"; no feedback
    if (cur.picked !== null) return;
    cur.picked = oi;
    const { q, item } = cur;
    const id = q.n;
    const wasWrongBefore = S.w.includes(id);
    if (oi === q.a) {
      run.c++;
      S.w = S.w.filter(x => x !== id);
      say(item.retry ? line('rightRetry') : line('right'), 'happy');
      confetti();
    } else {
      S.w = S.w.filter(x => x !== id); S.w.push(id);      // goes to the back of the "ask again" queue
      if (q.d === 1) say(wasWrongBefore ? line('wrongEasyAgain') : line('wrongEasy'), 'mad');
      else if (q.d === 2) say(line('wrongMed'), 'sad');
      else say(line('wrongHard'), 'calm');
      if (navigator.vibrate) navigator.vibrate(q.d === 1 ? [80, 40, 80] : 60);
    }
    if (run.mode === 'level') { S.i = run.i + 1; S.c = run.c; }
    save();
    renderQ();
  }

  function next() {
    run.i++;
    if (run.i < run.items.length) return ask();
    // level finished
    const total = run.items.length, c = run.c;
    if (run.mode === 'level') { S.lv++; S.i = 0; S.c = 0; S.r = []; save(); }
    showResult(c, total);
  }

  function showResult(c, total) {
    const ratio = c / total;
    const stars = ratio >= .9 ? 3 : ratio >= .6 ? 2 : ratio > 0 ? 1 : 0;
    const msgKey = ratio >= .9 ? 'resGreat' : ratio >= .6 ? 'resOk' : 'resLow';
    const mode = run.mode;
    const render = () => {
      view = render;
      screen.innerHTML = `
        <div class="card" style="text-align:center">
          <h2>${mode === 'review' ? t('review')(S.w.length) : t('result')}</h2>
          <div class="stars">${[0, 1, 2].map(k => `<span>${k < stars ? '⭐' : '☆'}</span>`).join('')}</div>
          <p class="big">${T[S.l].res(c, total)}</p>
          <p class="muted">${t(msgKey)}</p>
          <div class="row" style="justify-content:center;margin-top:10px">
            ${mode === 'level' && S.lv < nLevels ? `<button class="btn" id="nl">${t('nextLevel')}</button>` : ''}
            <button class="btn ghost" id="hm">${t('home')}</button>
          </div>
        </div>`;
      const nl = $('#nl'); if (nl) nl.onclick = startLevel;
      $('#hm').onclick = () => home();
    };
    say(line(msgKey), ratio >= .6 ? 'happy' : 'calm');
    if (ratio >= .6) confetti();
    render();
  }

  document.addEventListener('keydown', e => {
    if (!run || view !== renderQ || e.target.tagName === 'INPUT') return;
    const k = e.key.toUpperCase();
    if ((run.cur.picked === null || run.mode === 'test') && /^[1-5A-E]$/.test(k)) {
      const pos = /\d/.test(k) ? +k - 1 : k.charCodeAt(0) - 65;
      const oi = run.cur.order[pos];
      if (oi !== undefined) answer(oi);
    }
  });

  /* ---------- boot ---------- */
  applyTheme(); applyLang();
  fetch('questions.json').then(r => r.json()).then(data => {
    Q = data;
    Q.forEach(q => byId[q.n] = q);
    seq = [...Q].sort((a, b) => a.d - b.d || a.n - b.n).map(q => q.n);
    nLevels = Math.ceil(seq.length / LEVEL_SIZE);
    S.w = S.w.filter(id => byId[id]);
    S.r = S.r.filter(id => byId[id]);
    save();
    S.n ? home() : welcome();
  }).catch(() => { screen.innerHTML = '<div class="card">Could not load questions.</div>'; });
})();
