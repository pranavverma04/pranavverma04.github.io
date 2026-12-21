// Showcases: two folders (Hardware, Software). ?g=<id> shows that group as grid cards, one per project.
(() => {
  const box = document.querySelector('.show-body');
  if (!box || !window.WORK) return;

  // old #id links from the first version still work
  const old = location.hash.slice(1);
  if (WORK.some((w) => w.id === old)) { location.replace('project.html?p=' + old); return; }

  const group = GROUPS.find((g) => g.id === new URLSearchParams(location.search).get('g'));
  const inGroup = (g) => WORK.filter((w) => w.group === g.id);

  if (group) {
    document.title = group.title + '. Pranav';
    document.querySelector('.show').classList.add('in-group');
    document.querySelector('.show-intro').innerHTML =
      `<a class="up" href="showcase.html">\u2190 Showcases</a><h1>${group.title}</h1><p>${group.line} Open one.</p>`;
    box.innerHTML = `<div class="sheets">${inGroup(group).map((w, i) => `
      <a class="sheet" href="project.html?p=${w.id}">
        <div class="sheet-grid">
          <span class="no">0${i + 1}</span>
          <div class="pile">${[1, 2, 3].map((n) => `<img src="media/pile/${w.id}-${n}.jpg?v=2" alt="" width="880" height="495">`).join('')}</div>
          <span class="count">${w.status.replace('Hardware \u00b7 ', '')}</span>
        </div>
        <h2>${w.title}</h2>
        <p>${w.line}</p>
      </a>`).join('')}</div>`;
  } else {
    document.documentElement.classList.add('folders-page');
    const svg = window.folderSVG();
    box.innerHTML = `<div class="folders">${GROUPS.map((g) =>
      `<a class="folder" href="showcase.html?g=${g.id}">${svg}<b>${g.title}</b></a>`).join('')}</div>`;
  }

  (window.siteReady || Promise.resolve()).then(() => {
    if (!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.from('.show-intro > *', { y: 20, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' });
    if (!group) {
      gsap.from('.folder', { y: 30, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'back.out(1.6)', delay: 0.15 });
    } else {
      gsap.from('.sheet', { y: 60, opacity: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out', delay: 0.1 });
      // photos drop on the sheet one by one; the CSS keeps their final tilt
      document.querySelectorAll('.pile').forEach((p, i) => {
        gsap.from(p.children, { y: -70, opacity: 0, duration: 0.6, stagger: 0.12, ease: 'back.out(1.4)', delay: 0.45 + Math.min(i, 2) * 0.14, clearProps: 'transform,opacity' });
      });
    }
  });
})();
