/* Nisreen Art Studio — redesign concept interactions */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header + mobile nav ---------- */
  const top = $('#top'), nav = $('#nav'), burger = $('#burger');
  addEventListener('scroll', () => top.classList.toggle('scrolled', scrollY > 10), { passive: true });
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', nav).forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));

  /* ---------- Hero collage parallax ---------- */
  const collage = $('#collage');
  if (collage && !reduce && matchMedia('(pointer: fine)').matches) {
    const layers = $$('[data-depth]', collage);
    $('.hero').addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      layers.forEach(l => { const d = +l.dataset.depth; l.style.transform = `translate(${x * d}px, ${y * d}px)`; });
    });
  }

  /* ---------- Class tabs ---------- */
  const tabs = $$('.tabs [role="tab"]');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(o => o.setAttribute('aria-selected', o === t));
    $$('.prog').forEach(p => { p.hidden = p.dataset.for !== t.dataset.tab; });
  }));

  /* ---------- Gallery ---------- */
  const ART = [
    ['abstracts15', 'abstract', 'Abstract in violet and pink'],
    ['florals7', 'floral', 'Sunflower, palette knife'],
    ['landscape17', 'landscape', 'Autumn path'],
    ['abstracts19', 'abstract', 'Abstract in blue'],
    ['florals2', 'floral', 'Red poppy'],
    ['seascape3', 'sea', 'Sunset over the water'],
    ['landscape25', 'landscape', 'Birch trees'],
    ['portraits4', 'portrait', 'Portrait with red roses'],
    ['abstracts13', 'abstract', 'Abstract in pink light'],
    ['florals13', 'floral', 'Blue crocus'],
    ['cityscapes2', 'sea', 'Mississauga towers'],
    ['landscape20', 'landscape', 'Winter sunrise'],
    ['mural12', 'mural', 'Painted doors mural'],
    ['abstracts6', 'abstract', 'Abstract city lights'],
    ['florals17', 'floral', 'White blossom'],
    ['seascape1', 'sea', 'Ocean wave'],
    ['portraits8', 'portrait', 'Lion, black and white'],
    ['landscape24', 'landscape', 'Mountain lake'],
    ['craft29', 'mural', 'Hand-painted plate'],
    ['florals11', 'floral', 'Wildflower field'],
    ['cityscapes6', 'sea', 'Toronto skyline'],
    ['abstracts23', 'abstract', 'Abstract in blue rain'],
    ['mural19', 'mural', 'Hand-painted chair'],
    ['landscape15', 'landscape', 'Purple pond'],
    ['portraits3', 'portrait', 'Figure by the sea'],
    ['florals5', 'floral', 'Garden bouquet'],
    ['seascape4', 'sea', 'Sailboats'],
    ['mural16', 'mural', 'Community bench mural'],
    ['abstracts18', 'abstract', 'Abstract in bright colours'],
    ['landscape13', 'landscape', 'Rocky Mountains'],
    ['craft6', 'mural', 'Hand-painted glassware'],
    ['mural5', 'mural', 'Hand-painted chair'],
  ];
  const masonry = $('#masonry');
  let visible = [];
  const renderGallery = f => {
    visible = ART.filter(a => f === 'all' || a[1] === f);
    masonry.innerHTML = visible.map(([src, , title], i) =>
      `<button class="tile" type="button" data-i="${i}" style="animation-delay:${Math.min(i, 12) * 35}ms">` +
      `<img src="assets/art/${src}.jpg" alt="${title} by Nisreen Askar" loading="lazy"><span>${title}</span></button>`).join('');
  };
  renderGallery('all');
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(o => o.classList.toggle('on', o === b));
    renderGallery(b.dataset.f);
  }));

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('#lb-img'), lbCap = $('#lb-cap');
  let cur = 0;
  const show = i => {
    cur = (i + visible.length) % visible.length;
    const [src, , title] = visible[cur];
    lbImg.src = `assets/art/${src}.jpg`; lbImg.alt = `${title} by Nisreen Askar`; lbCap.textContent = title;
  };
  masonry.addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) { show(+t.dataset.i); lb.showModal(); } });
  $('.lb-nav.prev').addEventListener('click', () => show(cur - 1));
  $('.lb-nav.next').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  $('#lb-ask').addEventListener('click', () => { lb.close(); openBook(`Artwork: ${visible[cur][2]}`); });

  /* ---------- Booking ---------- */
  const PROGRAMS = [
    'Little Makers (ages 5–8)', 'Kids Art Club (ages 8–12)', 'Art Camp (ages 6–12)', 'Teen Studio (ages 13–17)',
    'Portfolio Prep (teens)', 'Acrylic & Oil Painting (adults)', 'Palette-Knife Workshop (adults)', 'Private Lesson (adult)',
    'Birthday party', 'Paint night', 'Team / corporate event', 'Mural / commission',
  ];
  const book = $('#book'), form = $('#book-form'), opts = $('#opts'), err = $('#book-err');
  const btnNext = $('#next'), btnBack = $('#back'), sendMail = $('#send-mail'), sendText = $('#send-text');
  let step = 1;

  const drawOpts = extra => {
    const list = extra && !PROGRAMS.includes(extra) ? [extra, ...PROGRAMS] : PROGRAMS;
    opts.innerHTML = list.map(p => `<label><input type="radio" name="program" value="${p.replace(/"/g, '&quot;')}"${p === extra ? ' checked' : ''}> ${p}</label>`).join('');
  };
  const go = n => {
    step = n;
    $$('.step', form).forEach(s => { s.hidden = +s.dataset.step !== n; });
    $$('.steps li', form).forEach((li, i) => li.classList.toggle('on', i < n));
    btnBack.hidden = n === 1; btnNext.hidden = n === 3; sendMail.hidden = sendText.hidden = n !== 3;
    err.textContent = '';
  };
  const data = () => Object.fromEntries(new FormData(form));
  const message = d => [
    `Hi Nisreen! I'd like to book: ${d.program}.`,
    d.who && `Painter: ${d.who}`,
    d.notes && `Notes: ${d.notes}`,
    `— ${d.name} (${d.contact})`,
  ].filter(Boolean).join('\n');

  const openBook = preset => { form.reset(); drawOpts(preset || null); go(1); book.showModal(); };
  window.openBook = openBook;
  $$('[data-book]').forEach(b => b.addEventListener('click', () => { nav.classList.remove('open'); openBook(b.dataset.book); }));

  btnNext.addEventListener('click', () => {
    const d = data();
    if (step === 1 && !d.program) { err.textContent = 'Please choose what you would like to book.'; return; }
    if (step === 2 && (!d.name?.trim() || !d.contact?.trim())) { err.textContent = 'Please add your name and a phone or email.'; return; }
    if (step === 2) {
      const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      $('#summary').innerHTML = '<dl>' + [['Booking', d.program], ['Painter', d.who], ['Notes', d.notes], ['Name', d.name], ['Contact', d.contact]]
        .filter(r => r[1]).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('') + '</dl>';
      const msg = message(d);
      sendMail.href = `mailto:NisreenArt@yahoo.com?subject=${encodeURIComponent('Booking request: ' + d.program)}&body=${encodeURIComponent(msg)}`;
      sendText.href = `sms:+16472411141?&body=${encodeURIComponent(msg)}`;
    }
    go(step + 1);
  });
  btnBack.addEventListener('click', () => go(step - 1));

  $$('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

  /* ---------- Reveal on scroll ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
    $$('.head, .about-grid, .visit-grid, .events, blockquote').forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }
})();
