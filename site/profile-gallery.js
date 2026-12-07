(() => {
  // Local file pages cannot reliably download a sibling PNG through an anchor.
  if (location.protocol === 'file:') {
    const resume = document.createElement('script');
    resume.src = 'downloads/resume-local.js';
    document.head.append(resume);
  }

  const dialog = document.getElementById('photo-viewer');
  const image = document.getElementById('photo-image');
  const title = document.getElementById('photo-title');
  const original = document.getElementById('photo-original');
  const pager = document.getElementById('photo-pager');
  const position = document.getElementById('photo-position');
  let slides = [];
  let index = 0;

  function showSlide(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;
    const slide = slides[index];
    title.textContent = slide.dataset.title;
    image.alt = slide.dataset.title;
    image.src = slide.dataset.fit || slide.href;
    original.href = slide.href;
    position.textContent = (index + 1) + ' / ' + slides.length;
  }

  for (const album of document.querySelectorAll('.photo-set')) {
    const links = [...album.querySelectorAll('a[data-title]')];
    album.addEventListener('click', event => {
      const link = event.target.closest('a[data-title]');
      if (!link || !links.includes(link)) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      slides = links;
      const single = slides.length === 1;
      document.getElementById('photo-category').textContent = single ? '' : album.dataset.album;
      pager.hidden = single;
      dialog.toggleAttribute('data-single', single);
      showSlide(links.indexOf(link));
      dialog.showModal();
    });
  }

  document.getElementById('photo-prev').addEventListener('click', () => showSlide(index - 1));
  document.getElementById('photo-next').addEventListener('click', () => showSlide(index + 1));
  document.getElementById('photo-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (slides.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showSlide(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  document.addEventListener('viewchange', () => {
    if (dialog.open) dialog.close();
  });
})();
