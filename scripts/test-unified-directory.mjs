import assert from 'node:assert/strict';
import fs from 'node:fs';
import {mergeDirectory,matches,iframeFor,allowedPlayer,networkRows,sourceProfiles} from '../baked-tv/unified-directory.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));
const base=read('baked-tv/channels.json'),sv=read('research/slamvision-current.json'),net=read('baked-tv/network-fallback.json');
const c=mergeDirectory(base,sv,net);
assert.equal(new Set(c.map(x=>x.id)).size,c.length);
assert.equal(c.filter(x=>x.source==='slamvision').length,sv.channels.length);
assert.equal(c.filter(x=>x.source==='network').length,networkRows(net).length);
for(const x of net.managed){assert.ok(allowedPlayer(x.url,'network'),x.id+' registered URL rejected');assert.ok(c.some(y=>y.source==='network'&&y.player===x.url),x.id+' missing from directory');}
assert.ok(c.some(x=>x.id==='bn-mxc'),'MXC missing');
assert.equal(allowedPlayer('https://buttocks.github.io/bakednetwork/tubes/NJPW/secondary/NJPWALT/feed.html?channel=njpwalt','network'),true);
assert.equal(allowedPlayer('https://buttocks.github.io/bakednetwork/tubes/NJPW/secondary/NJPWALT/private.html','network'),false);
for(const ch of base.channels)assert.ok(c.some(x=>x.id===ch.id));
for(const x of sv.channels){const ch=c.find(y=>y.source==='slamvision'&&y.feedId===x.id);assert.ok(ch,x.id);assert.equal(ch.player,x.embed_url);assert.equal(ch.availability,x.availability||'available');assert.equal(ch.tube,x.tube)}
assert.equal(c.filter(x=>x.feedId==='njpw').length,1);assert.equal(c.filter(x=>x.feedId==='wcw').length,1);
assert.equal(c.find(x=>x.id==='njpw').guide.id,'njpw');assert.ok(c.find(x=>x.id==='sno'));
assert.ok(c.filter(x=>matches(x,{tube:'NJPW Tube',source:'slamvision'})).length>1);
assert.equal(c.filter(x=>matches(x,{source:'slamvision',availability:'unavailable'})).length,sv.channels.filter(x=>x.availability==='unavailable').length);
for(const ch of c){assert.ok(allowedPlayer(ch.player,ch.source));assert.ok(iframeFor(ch).includes('<iframe src="https://buttocks.github.io/'))}
assert.equal(allowedPlayer('https://evil.example/a.html','network'),false);
assert.equal(allowedPlayer('javascript:alert(1)','slamvision'),false);
assert.ok(mergeDirectory(base,null,null).some(x=>x.id==='sno'));
console.log('UNIFIED_DIRECTORY_PASS',JSON.stringify({total:c.length,original:c.filter(x=>x.source==='baked').length,slamvision:c.filter(x=>x.source==='slamvision').length,network:c.filter(x=>x.source==='network').length,available:c.filter(x=>x.availability==='available').length,unavailable:c.filter(x=>x.availability!=='available').length,profiles:sourceProfiles(read('baked-tv/network-sources-fallback.json')).length}));
