import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../accueil-mosaique.js', import.meta.url), 'utf8');
const mappingSource = readFileSync(new URL('../collections/accueil-ma-art.js', import.meta.url), 'utf8');
const mapped = { window: {} };
runInNewContext(mappingSource, mapped);
const posterMap = mapped.window.MA_ART_HOME_POSTERS;
const knownPosters = Object.keys(posterMap);

function element(tag) {
  return {
    tagName: tag,
    className: '',
    children: [],
    dataset: {},
    style: { setProperty(key, value) { this[key] = value; } },
    classList: { add(...names) { this.names = (this.names || []).concat(names); } },
    setAttribute() {},
    appendChild(child) { this.children.push(child); },
    insertBefore(child) { this.children.unshift(child); },
    querySelector(selector) {
      return selector === '.mc-wall-plane'
        ? this.children.find(child => child.className === 'mc-wall-plane') : null;
    },
    addEventListener() {},
    remove() { this.removed = true; }
  };
}

function render({ online = true, preview = true, archive = posterMap } = {}) {
  const host = element('host');
  const doc = {
    readyState: 'complete',
    querySelector(selector) {
      return selector === '#title-screen-overlay .suite-wall' ? host : null;
    },
    createElement: element,
    createDocumentFragment: () => element('fragment')
  };
  const groups = {};
  for (let group = 0; group < 10; group++) {
    groups['G' + group] = Array.from(
      { length: 12 }, (_, index) => knownPosters[(index * 10 + group) % 45]
    );
  }
  runInNewContext(source, {
    window: { PREVIEW_POSTERS: preview ? groups : undefined, MA_ART_HOME_POSTERS: archive },
    document: doc,
    navigator: { onLine: online }
  });
  const columns = host.children[0].children[0].children;
  const cards = columns.flatMap(column => column.children);
  const imgs = cards.flatMap(card => card.children);
  return { columns, cards, imgs, host };
}

test('cinematic wall uses 45 distinct local posters shipped alongside the site', () => {
  const { columns, cards, imgs } = render();
  assert.equal(columns.length, 9);
  assert.equal(cards.length, 45);
  assert.equal(imgs.length, 45);
  assert.equal(new Set(imgs.map(img => [img.style['--poster-x'], img.style['--poster-y']].join(','))).size, 45);
  for (const path of Object.values(posterMap)) {
    assert.match(path, /^assets\/affiches-accueil\/[a-f0-9]{24}\.jpg$/);
    const file = readFileSync(new URL('../' + path, import.meta.url));
    assert.equal(file.readUInt16BE(0), 0xffd8);
  }
  const atlas = readFileSync(new URL('../assets/affiches-mosaique.webp', import.meta.url));
  assert.equal(atlas.toString('ascii', 8, 12), 'WEBP');
  assert(cards.every(card => card.style['--crop-x'] && card.style['--crop-y']));
  assert(!source.includes('kaptain.stream/'));
  assert(!source.includes('https://image.tmdb.org/t/p/'));
  assert.equal(knownPosters.length, 45);
  assert.equal(new Set(Object.values(posterMap)).size, 45);
});

test('offline and missing archive retain the independent local poster wall', () => {
  for (const options of [{ online: false }, { archive: {} }]) {
    const { cards, imgs, host } = render(options);
    assert.equal(cards.length, 45);
    assert.equal(imgs.length, 0);
    assert(host.classList.names.includes('mc-wall-local-posters'));
    assert(cards.every(card => card.style['--crop-x'] && card.style['--crop-y']));
  }
});


test('refreshing or removing the dynamic preview catalogue cannot empty the archived wall', () => {
  const withPreview = render().imgs.map(img => [img.style['--poster-x'], img.style['--poster-y']].join(','));
  const withoutPreview = render({ preview: false }).imgs.map(img => [img.style['--poster-x'], img.style['--poster-y']].join(','));
  assert.equal(withoutPreview.length, 45);
  assert.deepEqual(withoutPreview, withPreview);
});
test('invalid archive URLs and duplicate files are never requested', () => {
  const first = Object.values(posterMap)[0];
  const { imgs, cards } = render({archive:{a:first,b:first,c:'https://example.com/image.jpg',d:'../secret.jpg'}});
  assert.equal(cards.length,45);
  assert.equal(imgs.length,1);
  assert.equal(imgs[0].style.backgroundImage, 'url("' + first + '")');
});
