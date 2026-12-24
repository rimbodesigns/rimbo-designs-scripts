// Prints the speed block for the head code of the Blog posts template (Webflow > Blog posts Template > Custom code > head).
// It is rdPostBuild from main.js, made small, plus the few lines that run it while the page is still being read.
//   node tools/post-head.js            prints the block with Webflow's CMS fields in it
//   require('./post-head').block(cover, card)   the same with real addresses, for testing
const fs = require('fs'), path = require('path');

function build() {
  const main = fs.readFileSync(path.join(__dirname, '..', 'main.js'), 'utf8');
  const start = main.indexOf('  function rdPostBuild(card) {');
  const end = main.indexOf('\n  }\n', start) + 4;
  return main.slice(start, end).split('\n')
    .map(l => l.replace(/(^|\s)\/\/ .*$/, '').trim()).filter(Boolean).join('\n');
}
const field = p => `{{wf {&quot;path&quot;:&quot;${p}&quot;,&quot;type&quot;:&quot;ImageRef&quot;\\} }}`;
const FONTS = ['68b025db738fc57555d5e08f_Integral-Heavy.woff2', '6603db04efccc89ef43b319b_AkkuratLLSub-Regular.woff2']
  .map(f => `<link rel="preload" as="font" type="font/woff2" crossorigin href="https://cdn.prod.website-files.com/5b9ab5ab7d8a747bcc7b3216/${f}">`).join('\n');

function block(cover, card) {
  return `<!-- POST TOP, SPEED (2026-12-24): the cover and the two title fonts load first, and the top of the post is built before the first paint. The one script that can't live in main.js, which runs after the page is already on screen. Made from rdPostBuild in main.js by tools/post-head.js: change it there, never here. -->
<link rel="preload" as="image" fetchpriority="high" imagesrcset="${card} 1200w, ${cover} 1920w" imagesizes="(max-width: 767px) 400px, 1024px">
${FONTS}
<style>.rf:not(.rf-go) .post_intro { visibility: hidden; }</style>
<script>
window.rdPostCard = "${card}";
(function () {
if (document.readyState !== 'loading' || /[?&]edit\\b/.test(location.search)) return;
${build()}
var root = document.documentElement, watch, done;
function ready() {
if (done) return;
var box = document.querySelector('.post_richtext-box');
if (!box || !(box.nextElementSibling || document.readyState !== 'loading')) return;
done = true;
watch.disconnect();
try { if (rdPostBuild(window.rdPostCard)) root.classList.add('rf-go'); else root.classList.remove('rf'); }
catch (e) { root.classList.add('rf-go'); console.error(e); }
}
root.classList.add('rf');
watch = new MutationObserver(ready);
watch.observe(root, { childList: true, subtree: true });
document.addEventListener('DOMContentLoaded', ready);
})();
</script>`;
}
module.exports = { block };
if (require.main === module) console.log(block(field('cover-image'), field('blog-overview-image')));
