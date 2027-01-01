/* Normalized centroid tracking with short-gap recovery and line hysteresis. */
class CycleTracker {
 constructor(){this.tracks=[];this.next=1;this.visible=[];}
 clear(){this.tracks=[];this.visible=[];}
 update(dets,now,line){
  this.tracks=this.tracks.filter(t=>now-t.time<=1400);
  const pairs=[];const side=x=>x<line-.018?-1:x>line+.018?1:0;
  this.tracks.forEach((t,i)=>dets.forEach((d,j)=>{
   const dt=(now-t.time)/1000,px=t.x+Math.max(-.40,Math.min(.40,t.vx*dt));
   const dx=d.x-px,dy=d.y-t.y,gate=Math.min(.34,.16+.13*dt);
   if(Math.abs(dy)<.13&&Math.abs(dx)<gate){const size=t.w&&d.w?Math.abs(Math.log(d.w/t.w)):0;if(size<1.05)pairs.push({i,j,cost:Math.hypot(dx,dy*2)+.035*size});}
  }));
  pairs.sort((a,b)=>a.cost-b.cost);const usedT=new Set(),usedD=new Set(),events=[];this.visible=[];
  for(const p of pairs){if(usedT.has(p.i)||usedD.has(p.j))continue;usedT.add(p.i);usedD.add(p.j);const t=this.tracks[p.i],d=dets[p.j],dt=Math.max(.05,(now-t.time)/1000);const vx=(d.x-t.x)/dt;t.vx=t.hits===1?vx:.65*t.vx+.35*vx;t.x=d.x;t.y=d.y;t.w=d.w;t.time=now;t.hits++;const s=side(d.x);if(s){if(t.side&&s!==t.side&&!t.counted){events.push(s===1?'right':'left');t.counted=true;}t.side=s;}this.visible.push({d,id:t.id,counted:t.counted});}
  dets.forEach((d,j)=>{if(!usedD.has(j)){const t={id:this.next++,x:d.x,y:d.y,w:d.w,vx:0,time:now,hits:1,side:side(d.x),counted:false};this.tracks.push(t);this.visible.push({d,id:t.id,counted:false});}});return events;
 }
}
if(typeof module!=='undefined')module.exports=CycleTracker;
