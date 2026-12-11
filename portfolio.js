document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Année automatique dans le pied de page */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* 2. Barre de progression + bouton retour en haut */
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  document.body.prepend(progress);

  const topBtn = document.createElement('button');
  topBtn.className = 'back-to-top';
  topBtn.type = 'button';
  topBtn.setAttribute('aria-label', 'Retour en haut de la page');
  topBtn.textContent = '↑';
  document.body.appendChild(topBtn);
  topBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  let ticking = false;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    progress.style.transform = `scaleX(${ratio})`;
    topBtn.classList.toggle('show', window.scrollY > 500);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  /* 3. Lien du menu actif selon la section visible */
  const links = [...document.querySelectorAll('.nav-link')];
  const targets = links
    .map(link => ({ link, el: document.querySelector(link.getAttribute('href')) }))
    .filter(t => t.el);

  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const match = targets.find(t => t.el === entry.target);
        if (match) match.link.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px' });
  targets.forEach(t => spy.observe(t.el));

  // Retire le lien actif quand on revient tout en haut
  window.addEventListener('scroll', () => {
    if (window.scrollY < 200) links.forEach(l => l.classList.remove('active'));
  }, { passive: true });

  /* 4. Apparition progressive des compétences et des expériences */
  const items = document.querySelectorAll('.box-aptitude, .exp-desc1');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    items.forEach(item => {
      item.classList.add('reveal');
      const siblings = [...item.parentElement.children];
      item.style.setProperty('--delay', `${siblings.indexOf(item) * 0.12}s`);
    });
    const revealer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    items.forEach(item => revealer.observe(item));
  }

  /* 5. Effet machine à écrire sur la phrase d'accroche */
  const tagline = document.querySelector('.description');
  if (tagline && !reduceMotion) {
    const fullText = tagline.textContent.trim();
    tagline.setAttribute('aria-label', fullText);
    tagline.textContent = '';
    tagline.classList.add('typing-cursor');
    let i = 0;
    const type = () => {
      tagline.textContent = fullText.slice(0, ++i);
      if (i < fullText.length) {
        setTimeout(type, 45);
      } else {
        setTimeout(() => tagline.classList.remove('typing-cursor'), 1500);
      }
    };
    setTimeout(type, 2000);
  }
});