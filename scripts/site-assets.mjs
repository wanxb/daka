// This one public manifest drives preview and static export, so neither can expose extra project files by accident.
const site = new URL('../site/', import.meta.url);
const demo = new URL('../prototype/', import.meta.url);
export const siteAssets = new Map();
// robots/sitemap/llms are public discovery files for search engines and AI answers; they carry no user data.
for (const name of ['index.html', 'styles.css', 'app.js', 'robots.txt', 'sitemap.xml', 'llms.txt']) {
  siteAssets.set(`/${name}`, new URL(name, site));
}
siteAssets.set('/', new URL('index.html', site));
for (const name of [
  'brand.webp',
  // The selected final film is a public release asset; intermediate renders remain ignored under media/.
  'product-film.mp4',
  'product-film-poster.webp',
  'book.svg',
  'run.svg',
  'music.svg',
  'writing.svg',
  'dumbbell.svg',
  'LICENSE-Phosphor.txt',
]) {
  siteAssets.set(`/assets/${name}`, new URL(`assets/${name}`, site));
}
// Publish the supplied official code verbatim from its source; do not redraw, crop, or recompress its encoded pattern.
siteAssets.set(
  '/assets/miniprogram-code.jpg',
  new URL('../images/gh_32d36c5a6904_258.jpg', import.meta.url),
);
for (const name of [
  'index.html',
  'board.html',
  'styles.css',
  'app.js',
  'appearance.js',
  // The embedded prototype references these locally even when sharing controls are hidden.
  'share-preview.js',
  'share-preview.css',
  // Same official app artwork as the native poster.
  'brand.png',
  // Prototype review uses the user's smaller official code verbatim.
  'miniprogram-code.jpg',
  'confetti-review.js',
  'vendor/tsparticles-confetti-4.6.0.min.js',
  'vendor/LICENSE-tsparticles-confetti.txt',
]) {
  siteAssets.set(`/demo/${name}`, new URL(name, demo));
}
