/* Lightweight centroid association, normalized coordinates. */
class CycleTracker {
 constructor(){this.tracks=[];this.next=1;}
 clear(){this.tracks=[];}
 update(dets,now,line){
  this.tracks=this.tracks.filter(t=>now-t.time<850);
  const pairs=[]; this.tracks.forEach((t,i)=>dets.forEach((d,j)=>{const dt=Math.min(0.5,(now-t.time)/1000);const dx=d.x-(t.x+t.vx*dt),dy=d.y-t.y;const cost=Math.hypot(dx,dy*1.5);if(cost<0.23 && Math.abs(dy)<0.17)pairs.push({i,j,cost});}));
  pairs.sort((a,b)=>a.cost-b.cost); const usedT=new Set(),usedD=new Set(),events=[];
  const side=x=>x<line-0.035?-1:x>line+0.035?1:0;
  for(const p of pairs){if(usedT.has(p.i)||usedD.has(p.j))continue;usedT.add(p.i);usedD.add(p.j);const t=this.tracks[p.i],d=dets[p.j];const dt=Math.max(.05,(now-t.time)/1000);t.vx=.5*t.vx+.5*(d.x-t.x)/dt;t.x=d.x;t.y=d.y;t.time=now;t.hits++;const s=side(d.x);if(s){if(t.side && s!==t.side && !t.counted && t.hits>=2){events.push(s===1?'right':'left');t.counted=true;}t.side=s;}}
  dets.forEach((d,j)=>{if(!usedD.has(j))this.tracks.push({id:this.next++,x:d.x,y:d.y,vx:0,time:now,hits:1,side:side(d.x),counted:false});});return events;
 }
}
if(typeof module!=='undefined')module.exports=CycleTracker;
