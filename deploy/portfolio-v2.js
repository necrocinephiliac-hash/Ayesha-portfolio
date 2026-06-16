/* Shared site JS — nav, scrollspy, reveal, poem reader, blog filter */

function toggleMenu() {
  const nl = document.getElementById('navLinks'), tg = document.getElementById('navToggle');
  const open = nl.classList.toggle('open');
  tg.classList.toggle('open', open);
  tg.setAttribute('aria-expanded', open);
}
function closeMenu() {
  const nl = document.getElementById('navLinks'), tg = document.getElementById('navToggle');
  if (!nl) return;
  nl.classList.remove('open');
  tg.classList.remove('open');
  tg.setAttribute('aria-expanded', false);
}
document.querySelectorAll('.nav-links a').forEach(function (a) {
  a.addEventListener('click', closeMenu);
});

/* scrollspy — hash links only, scroll-position based */
(function () {
  const links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'))
    .filter(function (a) { return a.getAttribute('href').charAt(0) === '#'; });
  const ids = links.map(function (a) { return a.getAttribute('href').slice(1); });
  function spy() {
    let current = '';
    ids.forEach(function (id) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = id;
    });
    if (window.scrollY < 10) current = '';
    links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + current); });
  }
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', spy);
  window.addEventListener('load', spy);
  spy();
})();

/* scroll reveal — visible by default; hidden state only once animation pipeline is live */
(function () {
  const els = Array.prototype.slice.call(document.querySelectorAll('.rv'));
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function reveal() {
    els.forEach(function (el) {
      if (el.classList.contains('vis')) return;
      if (el.getBoundingClientRect().top < window.innerHeight * 0.94) el.classList.add('vis');
    });
  }
  requestAnimationFrame(function () {
    reveal();
    document.documentElement.classList.add('js-anim');
    window.addEventListener('scroll', reveal, { passive: true });
    window.addEventListener('resize', reveal);
  });
  setTimeout(function () { els.forEach(function (el) { el.classList.add('vis'); }); }, 4000);
})();

/* poem reader */
const POEMS = {
  silences: {
    plat: 'Button Poetry · 2021',
    title: 'On the Weight of Accumulated Silences',
    meta: 'Published · Written form · Identity',
    body: 'My mother knows three ways to ask\nif I have eaten. None of them\nis the question she means.\n\nI learned the trick from her,\nhow to fold a sentence in half\nand in half again, until it fits\nunder the tongue like a sleeping pill.\n\nThere were years at that table\nwhen the loudest thing in the house\nwas the ceiling fan. We sat.\nWe passed the salt.\n\nSome nights I still rehearse\nwhat I should have said in 2014 —\nout loud, to the bathroom mirror,\nto no one.\n\nWhat you don\u2019t say doesn\u2019t leave.\nIt rents a room in you.\nIt pays on time.\nIt stays.'
  },
  cartography: {
    plat: 'Button Poetry · 2021',
    title: 'Cartography of a Body That Forgot Itself',
    meta: 'Published · Diaspora · Language',
    body: 'The first word I lost was \u09a6\u09b0\u099c\u09be.\nDoor. I stood in front of one\nand reached for it in Bengali\nand found only English in my hand.\n\nNobody warns you about the order:\nnouns first, the small ones,\nthen the names of spices,\nthen the sound my grandmother made\ncalling me in from the rain.\n\nI have an accent in two languages now.\nIn one I\u2019m a tourist.\nIn the other, a guest\nwho stayed long enough\nthat no one says guest anymore,\nbut everyone still clears\nthe good chair.\n\nIf you want a map of me,\nstart there. The good chair.\nThe doorway. The rain.'
  },
  instructions: {
    plat: 'Button Poetry · 2020',
    title: 'Instructions for Leaving Without Looking Back',
    meta: 'Published · Prose poetry · Grief',
    body: 'Pack light. Leave the mirrors.\nTake the keys, though you won\u2019t need them.\nA lock you can\u2019t open anymore\nis still something to hold.\n\nDon\u2019t go on a Friday. Fridays\nhave a way of forgiving people,\nand you\u2019ll want to stay angry\nfor at least the bus ride.\n\nEat something. Grief hates\na fed body. It prefers you hollow\nso it can hear itself echo.\n\nAnd when you reach wherever it is\nyou\u2019re going — unpack slowly.\nOne drawer a week.\n\nYou\u2019d be surprised what leaves\non its own, if you stop\nchecking whether it\u2019s still there.'
  },
  bilingual: {
    plat: 'Button Poetry · 2020',
    title: 'Bilingual',
    meta: 'Published · Language · Identity',
    body: 'Bengali sits in the back of my mouth\nlike a sweet I\u2019m saving.\nEnglish lives in the front,\nall teeth, good at meetings.\n\nMy grandmother died in Bengali.\nMy rent is due in English.\n\nThere are things I can only confess\nin the language my mother scolded me in,\nand things I can only want\nin the one she didn\u2019t understand.\n\nPeople ask which one I think in.\nHonestly? Neither.\nThere\u2019s a third room, no signage,\nwhere both of them take their shoes off\nat the door and stop performing.\n\nI write from there.\nNothing makes it out clean.'
  }
};
function openPoem(id) {
  const p = POEMS[id], m = document.getElementById('poem-modal');
  if (!p || !m) return;
  document.getElementById('pm-plat').textContent = p.plat;
  document.getElementById('pm-title').textContent = p.title;
  document.getElementById('pm-body').textContent = p.body;
  document.getElementById('pm-meta').textContent = p.meta;
  m.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closePoem() {
  const m = document.getElementById('poem-modal');
  if (!m) return;
  m.classList.remove('open');
  document.body.style.overflow = '';
}
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { closePoem(); closeEssay(); }
});

/* hero name — split into letters; ripple radiates from a drop point */
(function () {
  const el = document.querySelector('.hero-name');
  if (!el || el.dataset.split) return;
  el.dataset.split = '1';
  const dot = el.querySelector('.dot');
  const name = (dot ? el.textContent.replace(dot.textContent, '') : el.textContent).trim();
  const chars = name.split('');
  // drop point sits a touch right of centre, in "Irfan"
  const drop = name.indexOf('I') > -1 ? name.indexOf('I') + 2 : chars.length / 2;
  const frag = document.createDocumentFragment();
  chars.forEach(function (c, i) {
    const s = document.createElement('span');
    s.className = 'hn-ch';
    s.textContent = c;
    // ripple travels outward from the drop; spaces still hold their slot
    const dist = Math.abs(i - drop);
    s.style.setProperty('--d', (dist * 0.085).toFixed(3) + 's');
    frag.appendChild(s);
  });
  el.textContent = '';
  el.appendChild(frag);
  if (dot) el.appendChild(dot);
})();

/* essay & blog post reader */
function openEssay(id) {
  const e = window.WRITING && window.WRITING[id], m = document.getElementById('essay-modal');
  if (!e || !m) return;
  document.getElementById('em-tag').textContent = e.tag;
  document.getElementById('em-title').textContent = e.title;
  document.getElementById('em-sub').textContent = e.sub;
  const body = document.getElementById('em-body');
  body.innerHTML = '';
  e.body.split(/\n\s*\n/).forEach(function (para) {
    const p = document.createElement('p');
    p.textContent = para;
    body.appendChild(p);
  });
  document.getElementById('em-meta').textContent = e.meta;
  m.classList.add('open');
  m.querySelector('.pm-card').scrollTop = 0;
  document.body.style.overflow = 'hidden';
}
function closeEssay() {
  const m = document.getElementById('essay-modal');
  if (!m) return;
  m.classList.remove('open');
  document.body.style.overflow = '';
}

/* contact form — composes a pre-filled email, no backend needed */
function sendForm() {
  const g = function (id) { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
  const name = g('cf-name'), email = g('cf-email'), subject = g('cf-subject'), budget = g('cf-budget'), msg = g('cf-message');
  const note = document.getElementById('cf-note');
  if (!name || !msg) {
    if (note) note.textContent = 'Add your name and a few lines about the project, then hit send.';
    return;
  }
  const lines = ['Name: ' + name, email ? 'Reply-to: ' + email : '', budget ? 'Budget: ' + budget : '', '', msg].filter(Boolean).join('\n');
  const subj = subject || ('Project enquiry — ' + name);
  if (note) note.textContent = 'Opening your email app with the message pre-filled… If nothing happens, write directly to ayeshairfan.work@gmail.com.';
  location.href = 'mailto:ayeshairfan.work@gmail.com?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(lines);
}

/* newsletter — composes a subscribe email from the visitor's own inbox */
function subscribe(inputId) {
  const input = document.getElementById(inputId);
  const email = input ? input.value.trim() : '';
  const noteId = inputId.replace('nl-email', 'nl-note');
  const note = document.getElementById(noteId);
  const body = 'Hi Ayesha,\n\nPlease add me to your essay list.' + (email ? '\n\nAddress to use: ' + email : '');
  if (note) note.textContent = 'Opening your email app… send that message and you\u2019re on the list.';
  location.href = 'mailto:ayeshairfan.work@gmail.com?subject=' + encodeURIComponent('Subscribe me — essays') + '&body=' + encodeURIComponent(body);
}

/* blog filter */
function fb2(cat, btn) {
  const bar = document.querySelector('.filter-bar');
  if (!bar) return;
  bar.querySelectorAll('.fb').forEach(function (b) { b.classList.remove('active'); });
  btn.classList.add('active');
  document.querySelectorAll('#blog-g .bc').forEach(function (c) {
    c.style.display = (cat === 'all' || c.dataset.bcat === cat) ? 'block' : 'none';
  });
}
