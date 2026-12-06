const coverRoot = document.documentElement;
if (['', '#home', '#top'].includes(location.hash)) coverRoot.dataset.entrance = 'pending';

document.addEventListener('DOMContentLoaded', async () => {
  if (coverRoot.dataset.entrance !== 'pending') return;

  const portrait = document.querySelector('.cover-portrait');
  await Promise.race([
    portrait.decode().catch(() => {}),
    new Promise(resolve => setTimeout(resolve, 180))
  ]);

  // Keep the starting pose until the tab can actually paint it.
  function revealWhenVisible() {
    if (document.hidden) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (document.hidden || coverRoot.dataset.entrance !== 'pending') return;
      coverRoot.dataset.entrance = 'playing';
      document.removeEventListener('visibilitychange', revealWhenVisible);
    }));
  }
  document.addEventListener('visibilitychange', revealWhenVisible);
  revealWhenVisible();
});
