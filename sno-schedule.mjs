export function validateCatalog(c){
 if(c?.schema!==1||!Number.isFinite(Date.parse(c.epoch))||!Array.isArray(c.episodes)||!c.episodes.length)throw Error('Invalid SnO catalog');
 const keys=new Set(),ids=new Set();
 let previous=-1,total=0;
 for(const e of c.episodes){
  const k=e.season*1000+e.episode;
  if(!Number.isInteger(e.season)||e.season<1||!Number.isInteger(e.episode)||e.episode<0||k<=previous||keys.has(k)||ids.has(e.id)||typeof e.title!=='string'||!Number.isInteger(e.seconds)||e.seconds<30||e.seconds>14400||!(e.type==='yt'&&/^[A-Za-z0-9_-]{11}$/.test(e.id)||e.type==='dm'&&/^[A-Za-z0-9]{4,40}$/.test(e.id)))throw Error('Invalid or duplicate SnO episode');
  previous=k;keys.add(k);ids.add(e.id);total+=e.seconds;
 }
 return {...c,total};
}
export function at(c,now=Date.now()){
 const epoch=Date.parse(c.epoch),length=c.total*1000;
 const phase=((now-epoch)%length+length)%length;
 let start=now-phase;
 for(let index=0;index<c.episodes.length;index++){
  const e=c.episodes[index],end=start+e.seconds*1000;
  if(now<end)return {episode:e,index,start,end,offset:Math.max(0,(now-start)/1000)};
  start=end;
 }
 throw Error('No active slot');
}
export function guide(c,now=Date.now(),count=10){
 const first=at(c,now),out=[first];
 for(let i=1;i<count;i++){
  const prev=out[i-1],index=(prev.index+1)%c.episodes.length,episode=c.episodes[index];
  out.push({index,episode,start:prev.end,end:prev.end+episode.seconds*1000,offset:0});
 }
 return out;
}
export function embedUrl(slot,origin,muted=true){
 const {episode:e,offset}=slot;
 const t=Math.floor(offset);
 if(e.type==='yt'){
  const u=new URL('https://www.youtube.com/embed/'+e.id);
  for(const [k,v] of Object.entries({autoplay:'1',mute:muted?'1':'0',playsinline:'1',enablejsapi:'1',origin,rel:'0',start:String(t)}))u.searchParams.set(k,v);
  return u.href;
 }
 const u=new URL('https://www.dailymotion.com/embed/video/'+e.id);
 u.searchParams.set('startTime',String(t));u.searchParams.set('mute',String(muted));u.searchParams.set('autoplay','1');
 return u.href;
}
