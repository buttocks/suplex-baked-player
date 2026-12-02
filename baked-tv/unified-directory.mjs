// Unified directory. Feed IDs and original embed URLs are stable; provider dials are not.
export const NETWORK_ROOT='https://raw.githubusercontent.com/buttocks/bakednetwork/main/tubes/feeds/';
const PAGES='https://buttocks.github.io';
const REPO=PAGES+'/suplex-baked-player/';
const own=/^[a-z0-9][a-z0-9-]*$/;
export function allowedPlayer(value,source){
 try{
  const u=new URL(value,REPO+'baked-tv/');
  if(u.origin!==PAGES||u.username||u.password||u.hash)return false;
  if(source==='network')return /^\/bakednetwork\/tubes\/(?:[A-Za-z0-9_-]+\/)+feed\.html$/.test(u.pathname);
  return /^\/suplex-baked-player\/[a-z0-9-]+\.html$/.test(u.pathname);
 }catch{return false}
}
export function networkRows(registry){
 const rows=(registry?.managed||[]).filter(x=>x&&typeof x.title==='string'&&typeof x.tube==='string'&&allowedPlayer(x.url,'network'));
 const mxc='https://buttocks.github.io/bakednetwork/tubes/MXC/feed.html?channel=mxc&embed=standard';
 if(!rows.some(x=>x.url===mxc||x.tube.toLowerCase()==='mxc'))rows.push({id:'mxc',title:'MXC — Most Extreme Elimination Challenge',tube:'MXC',url:mxc});
 return rows;
}
export function sourceProfiles(discovery){
 const profiles=new Map();
 for(const c of discovery?.channels||[])for(const p of c.dailymotion_channels||[])if(p.username&&p.name)profiles.set(p.username,p.name);
 return [...profiles].sort((a,b)=>a[1].localeCompare(b[1]));
}
export function mergeDirectory(base,sv,registry){
 const out=[],ids=new Set(),urls=new Set();
 const push=ch=>{if(ids.has(ch.id)||!allowedPlayer(ch.player,ch.source))return false;ids.add(ch.id);urls.add(new URL(ch.player,REPO+'baked-tv/').href);out.push(ch);return true};
 const upstream=new Map((sv?.channels||[]).map(x=>[x.id,x]));
 for(const ch of base?.channels||[]){
  if(!own.test(ch.id))continue;
  const match=ch.type==='slamvision'?upstream.get(ch.id):null;
  if(match&&allowedPlayer(match.embed_url,'slamvision')){
   push({...ch,source:'slamvision',tube:match.tube,feedId:match.id,upstreamNumber:match.number,availability:match.availability||'available',playerType:match.player_type,player:match.embed_url,embedHtml:match.embed_html,description:match.tagline||ch.description,guide:{type:'slamvision',id:match.id}});
   upstream.delete(ch.id);
  }else push({...ch,source:'baked',tube:'Original channels',availability:'available'});
 }
 for(const x of sv?.channels||[]){
  if(!upstream.has(x.id)||!own.test(x.id)||!allowedPlayer(x.embed_url,'slamvision'))continue;
  const id='sv-'+x.id;
  if(urls.has(new URL(x.embed_url).href))continue;
  push({id,number:'SV '+String(x.number??'—'),name:x.name||x.id,category:'Wrestling',source:'slamvision',tube:x.tube||'Needs Review',feedId:x.id,upstreamNumber:x.number,description:x.tagline||'SlamVision wrestling feed',accent:'#8cafe6',player:x.embed_url,embedHtml:x.embed_html,playerType:x.player_type,availability:x.availability||'available',recentlyAdded:(sv.change_report?.added||[]).includes(x.id),guide:{type:'slamvision',id:x.id}});
 }
 for(const x of networkRows(registry)){
  const u=new URL(x.url),key=String(x.id||x.tube+'-'+(u.searchParams.get('channel')||'main')).toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'');
  if(!key||urls.has(u.href))continue;
  push({id:'bn-'+key,number:'BN',name:x.title,category:x.tube.toLowerCase()==='mxc'?'Comedy':'Wrestling',source:'network',tube:x.tube,description:x.source||'Rotating Baked Network stream',accent:'#eab37d',player:x.url,availability:'available',guide:{type:'player'}});
 }
 return out;
}
export function matches(ch,{q='',category='All',source='',tube='',availability='',playerType=''}={}){
 return (category==='All'||ch.category===category)&&(!source||ch.source===source)&&(!tube||ch.tube===tube)&&(!availability||ch.availability===availability)&&(!playerType||ch.playerType===playerType)&&(!q||[ch.name,ch.id,ch.feedId,ch.description,ch.category,ch.tube,ch.number,ch.upstreamNumber].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
}
export function iframeFor(ch){
 if(!allowedPlayer(ch.player,ch.source))throw Error('Invalid player URL');
 const u=new URL(ch.player,REPO+'baked-tv/').href;
 return '<iframe src="'+u.replaceAll('&','&amp;').replaceAll('"','&quot;')+'" width="1280" height="720" frameborder="0" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
}
export function cachedSlamvisionPath(id){
 if(new Set(['njpw-destructi','njpw-g1climax','njpw-wp','njpw-wk','njpw-wrestling','njpw-starrcade','ain']).has(id))return '../slamvision/njpw-live.json';
 if(new Set(['battlarts','big-japan','kaientai-dojo','michinoku-pro','osaka-pro','muta','fmw']).has(id))return '../slamvision/puro-live.json';
 return '../slamvision/shared-live.json';
}
