import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const manifest=fs.readFileSync(path.join(root,'rig-assets-hq-20261122-v2.mjs'),'utf8');
const urls=[...new Set(manifest.match(/\/assets\/[^'"\s]+\.webp/g))];
assert.ok(urls.length>=25);
for(const url of urls){const data=fs.readFileSync(path.join(root,url));assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');assert.ok(data.length>100);}
const renderer=fs.readFileSync(path.join(root,'character-rig.js'),'utf8');
assert.doesNotMatch(renderer,/hq-20261122-v1/);
for(const prop of ['coffee-cup-detailed-20261122.webp','desk-accessories-20261122.webp'])assert.ok(fs.existsSync(path.join(root,'assets/character-rig',prop)));
console.log(`Character assets: ${urls.length} active WebP layers and both props exist; no unused v1 bank loaded PASS`);
