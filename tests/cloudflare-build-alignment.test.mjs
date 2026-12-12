import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=await readFile(new URL('../wrangler.toml',import.meta.url),'utf8');
const inline=await readFile(new URL('../services/catalogue-recovery-cloudflare/wrangler.inline.toml',import.meta.url),'utf8');

test('Workers Builds racine et déploiement manuel ciblent le même Worker existant',()=>{
  for(const config of [root,inline]){
    assert.match(config,/^name\s*=\s*"ma-collection"\s*$/m);
    assert.match(config,/^workers_dev\s*=\s*true\s*$/m);
    assert.doesNotMatch(config,/^\[assets\]$/m);
    assert.doesNotMatch(config,/^name\s*=\s*"ma-collection-catalogues"$/m);
  }
  assert.match(root,/^main\s*=\s*"\.\/services\/catalogue-recovery-cloudflare\/worker-inline\.mjs"\s*$/m);
  assert.match(inline,/^main\s*=\s*"\.\/worker-inline\.mjs"\s*$/m);
  assert.match(root,/^command\s*=\s*"node services\/catalogue-recovery-cloudflare\/prepare-inline\.mjs"\s*$/m);
});

test('wrangler preview isole son compteur sans relâcher la limite de production',()=>{
  const [prod,preview]=root.split('[[previews.ratelimits]]');
  assert.ok(preview,'Bloc de prévisualisation requis par Workers Builds');
  for(const block of [prod.split('[[ratelimits]]')[1],preview]){
    assert.match(block,/^name\s*=\s*"CATALOGUE_READ_LIMIT"$/m);
    assert.match(block,/^simple\s*=\s*\{\s*limit\s*=\s*600,\s*period\s*=\s*60\s*\}$/m);
  }
  const namespace=block=>block.match(/^namespace_id\s*=\s*"(\d+)"$/m)?.[1];
  assert.equal(namespace(prod),'7638901');
  assert.ok(namespace(preview));
  assert.notEqual(namespace(prod),namespace(preview));
});
