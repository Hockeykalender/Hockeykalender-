/* Puck Trainer – 2D-Modi: Quick Hands, Reaktion, Achter, Strecke, Zieltest */
(function(){
'use strict';
const PT=window.PT,clamp=PT.clamp;
const dist=(u1,v1,u2,v2)=>Math.hypot((u1-u2)*1.5,v1-v2); // "echte" Entfernung (Feld 3:2)
const fmtT=s=>Math.max(0,Math.ceil(s))+' s';

// ---------- gemeinsame Zeichenhilfen ----------
function layout(W,H){const top=Math.max(58,H*0.12),m=12;let w=W-2*m,h=H-top-m;if(w/h>1.5)w=h*1.5;else h=w/1.5;return {x:(W-w)/2,y:top+(H-top-m-h)/2,w,h}}
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function drawRink(c,R,lines){
 const g=c.createLinearGradient(0,R.y,0,R.y+R.h);g.addColorStop(0,'#e3eef4');g.addColorStop(1,'#f8fcfe');
 rr(c,R.x,R.y,R.w,R.h,R.h*0.14);c.fillStyle=g;c.fill();
 if(lines!==false){c.save();c.clip();
  c.strokeStyle='rgba(214,40,57,.35)';c.lineWidth=Math.max(2,R.h*0.008);c.beginPath();c.moveTo(R.x,R.y+R.h/2);c.lineTo(R.x+R.w,R.y+R.h/2);c.stroke();
  c.strokeStyle='rgba(59,130,246,.3)';c.beginPath();c.moveTo(R.x,R.y+R.h*0.25);c.lineTo(R.x+R.w,R.y+R.h*0.25);c.moveTo(R.x,R.y+R.h*0.75);c.lineTo(R.x+R.w,R.y+R.h*0.75);c.stroke();
  c.beginPath();c.arc(R.x+R.w/2,R.y+R.h/2,R.h*0.15,0,7);c.stroke();c.restore()}
 rr(c,R.x,R.y,R.w,R.h,R.h*0.14);c.strokeStyle='#3b82f6';c.lineWidth=Math.max(4,R.h*0.014);c.stroke();
}
function drawPuck(c,x,y,r,ghost){
 c.save();if(ghost)c.globalAlpha=0.35;
 c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(x+r*0.2,y+r*0.35,r*1.1,r*0.8,0,0,7);c.fill();
 c.fillStyle='#111';c.beginPath();c.ellipse(x,y,r*1.1,r*0.85,0,0,7);c.fill();
 c.fillStyle='#3a3a3a';c.beginPath();c.ellipse(x,y-r*0.18,r*1.1,r*0.65,0,0,7);c.fill();
 c.strokeStyle='#2bd96b';c.lineWidth=Math.max(3,r*0.22);c.beginPath();c.arc(x,y,r*1.75,0,7);c.stroke();c.restore();
}
function drawTrail(c,R,trail,w){if(trail.length<2)return;c.beginPath();trail.forEach((p,i)=>{const x=R.x+clamp(p[0],0,1)*R.w,y=R.y+clamp(p[1],0,1)*R.h;i?c.lineTo(x,y):c.moveTo(x,y)});
 c.strokeStyle='rgba(43,217,107,.35)';c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
function puckAt(c,R,api){const p=api.puck;if(!p.pos)return;drawTrail(c,R,p.trail,R.h*0.025);drawPuck(c,R.x+clamp(p.pos[0],0,1)*R.w,R.y+clamp(p.pos[1],0,1)*R.h,R.h*0.03)}
function coin(c,x,y,r,a,alpha){const sx=Math.max(0.2,Math.abs(Math.cos(a)));c.save();c.globalAlpha=alpha==null?1:alpha;c.translate(x,y);c.scale(sx,1);
 c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(2,r*0.9,r*0.9,r*0.25,0,0,7);c.fill();
 const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#fff1a8');g.addColorStop(0.5,'#ffcc22');g.addColorStop(1,'#d99a00');
 c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.lineWidth=r*0.14;c.strokeStyle='#b07800';c.stroke();
 c.beginPath();c.arc(0,0,r*0.62,0,7);c.strokeStyle='rgba(176,120,0,.6)';c.lineWidth=r*0.1;c.stroke();c.restore()}
function cone(c,x,y,r){c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(x+3,y+r*0.15,r,r*0.3,0,0,7);c.fill();
 c.fillStyle='#c94f00';c.fillRect(x-r,y-r*0.12,r*2,r*0.24);
 c.fillStyle='#ff7a1a';c.beginPath();c.moveTo(x-r*0.75,y);c.lineTo(x-r*0.12,y-r*1.9);c.lineTo(x+r*0.12,y-r*1.9);c.lineTo(x+r*0.75,y);c.closePath();c.fill();
 c.fillStyle='#fff';c.beginPath();c.moveTo(x-r*0.5,y-r*0.65);c.lineTo(x-r*0.33,y-r*1.15);c.lineTo(x+r*0.33,y-r*1.15);c.lineTo(x+r*0.5,y-r*0.65);c.closePath();c.fill()}
function skater(c,x,y,r,ph,flip,col){c.save();c.translate(x,y);if(flip)c.scale(-1,1);const b=Math.sin(ph)*r*0.06,st=Math.sin(ph)*r*0.12;col=col||'#d62839';
 c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(0,0,r*0.9,r*0.22,0,0,7);c.fill();
 c.strokeStyle='#c8a46a';c.lineWidth=r*0.12;c.lineCap='round';c.beginPath();c.moveTo(r*0.45,-r*1.25+b);c.lineTo(r*0.95,-r*0.05);c.stroke();
 c.fillStyle='#222';c.fillRect(r*0.8,-r*0.12,r*0.5,r*0.14);
 c.fillStyle='#1d2a44';c.fillRect(-r*0.32,-r*0.75,r*0.26,r*0.6+st);c.fillRect(r*0.06,-r*0.75,r*0.26,r*0.6-st);
 c.fillStyle='#111';c.fillRect(-r*0.4,-r*0.17+st,r*0.38,r*0.14);c.fillRect(r*0.02,-r*0.17-st,r*0.38,r*0.14);
 c.fillStyle='#cfd8dc';c.fillRect(-r*0.42,-r*0.04+st,r*0.42,r*0.04);c.fillRect(0,-r*0.04-st,r*0.42,r*0.04);
 c.fillStyle=col;c.beginPath();c.moveTo(-r*0.5,-r*0.72+b);c.lineTo(-r*0.42,-r*1.45+b);c.lineTo(r*0.42,-r*1.45+b);c.lineTo(r*0.5,-r*0.72+b);c.closePath();c.fill();
 c.fillStyle='#fff';c.fillRect(-r*0.48,-r*0.92+b,r*0.96,r*0.09);
 c.save();if(flip)c.scale(-1,1);c.font='700 '+Math.round(r*0.42)+'px Fredoka,-apple-system,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('9',0,-r*1.18+b);c.restore();
 c.fillStyle=col;c.fillRect(-r*0.66,-r*1.4+b,r*0.22,r*0.5);c.fillRect(r*0.44,-r*1.4+b,r*0.22,r*0.32);
 c.fillStyle='#1d2a44';c.beginPath();c.arc(-r*0.55,-r*0.86+b,r*0.13,0,7);c.arc(r*0.5,-r*1.12+b,r*0.13,0,7);c.fill();
 c.fillStyle='#f2c9a0';c.beginPath();c.arc(0,-r*1.66+b,r*0.24,0,7);c.fill();
 c.fillStyle='#1d2a44';c.beginPath();c.arc(0,-r*1.7+b,r*0.27,Math.PI*1.05,Math.PI*1.95);c.lineTo(r*0.27,-r*1.62+b);c.lineTo(-r*0.27,-r*1.62+b);c.fill();
 c.strokeStyle='rgba(200,230,255,.9)';c.lineWidth=r*0.06;c.beginPath();c.moveTo(-r*0.2,-r*1.58+b);c.lineTo(r*0.2,-r*1.58+b);c.stroke();c.restore()}
function arrow(c,x1,y1,x2,y2,w,col){const a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);c.save();c.translate(x1,y1);c.rotate(a);c.fillStyle=col;c.beginPath();
 c.moveTo(0,-w*0.35);c.lineTo(L-w*1.2,-w*0.35);c.lineTo(L-w*1.2,-w);c.lineTo(L,0);c.lineTo(L-w*1.2,w);c.lineTo(L-w*1.2,w*0.35);c.lineTo(0,w*0.35);c.closePath();c.fill();c.restore()}
// Partikel/Texte im Spielfeld
function fxSys(){const list=[];return{
 text(u,v,t,col){list.push({k:'t',u,v,t,col,life:1})},
 burst(u,v,cols,n){for(let i=0;i<n;i++){const a=Math.random()*7,sp=0.15+Math.random()*0.35;list.push({k:'p',u,v,vu:Math.cos(a)*sp,vv:Math.sin(a)*sp,col:cols[i%cols.length],life:0.6+Math.random()*0.5,sz:3+Math.random()*6})}},
 update(dt){for(const f of list){f.life-=dt;if(f.k==='p'){f.u+=f.vu*dt;f.v+=f.vv*dt;f.vv+=0.4*dt}else f.v-=0.12*dt}for(let i=list.length-1;i>=0;i--)if(list[i].life<=0)list.splice(i,1)},
 draw(c,R){for(const f of list){c.globalAlpha=Math.min(1,f.life*1.5);const x=R.x+f.u*R.w,y=R.y+f.v*R.h;
  if(f.k==='p'){c.fillStyle=f.col;c.fillRect(x-f.sz/2,y-f.sz/2,f.sz,f.sz)}
  else{c.font='700 '+Math.round(R.h*0.075)+'px Fredoka,-apple-system,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=5;c.strokeStyle='#0d1720';c.strokeText(f.t,x,y);c.fillStyle=f.col;c.fillText(f.t,x,y)}}c.globalAlpha=1}}}

// ======================================================
// QUICK HANDS
// ======================================================
const QW={eng:[0.42,0.58],normal:[0.32,0.68],weit:[0.2,0.8]};
const QSTARS={eng:[30,50,70],normal:[20,35,50],weit:[12,22,32]};
PT.register({
 id:'quick',group:'drill',title:'Quick Hands',skill:'Schnelles Dribbling von Zone zu Zone. 30 Sekunden.',
 howto:'Puck schnell zwischen den Zonen hin und her ziehen!',
 options:[{key:'w',choices:[['eng','Eng'],['normal','Normal'],['weit','Weit']],def:'normal'},{key:'ax',choices:[['x','Seitlich'],['y','Vor–Zurück']],def:'x'}],
 keyFor:o=>'_'+o.w+'_'+o.ax,fmt:v=>v+' Wechsel',
 art:'<svg viewBox="0 0 300 110" preserveAspectRatio="xMidYMid slice"><rect width="300" height="110" fill="#e6f1f6"/><rect x="0" y="0" width="95" height="110" fill="#ffd23f" opacity=".55"/><rect x="205" y="0" width="95" height="110" fill="#2bd96b" opacity=".45"/><path d="M110 55h80" stroke="#0d1720" stroke-width="8" stroke-linecap="round"/><path d="M180 40l18 15-18 15M120 40l-18 15 18 15" fill="none" stroke="#0d1720" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="150" cy="80" rx="14" ry="9" fill="#111"/></svg>',
 start(api){this.api=api;this.o=api.opts;this.z=QW[this.o.w]||QW.normal;this.t=30;this.n=0;this.side=null;this.times=[];this.pulse=0;this.fx=fxSys();api.hud('0 Wechsel','30 s','')},
 fieldRect(){return this.R},
 sideOf(p){const a=this.o.ax==='y'?p[1]:p[0];return a<this.z[0]?'a':a>this.z[1]?'b':null},
 update(dt){
  this.t-=dt;this.pulse=Math.max(0,this.pulse-dt*3);this.fx.update(dt);const p=this.api.puck.pos;
  if(p){const s=this.sideOf(p);if(s&&s!==this.side){if(this.side){this.n++;this.times.push(performance.now());this.pulse=1;this.api.sfx.tick();
     if(this.n%10===0){this.api.flash(this.n+'!','#ffd23f');this.api.sfx.coin()}}this.side=s}}
  const now=performance.now(),rec=this.times.filter(x=>now-x<3000).length/3;
  this.api.hud(this.n+' Wechsel',fmtT(this.t),rec.toFixed(1)+' /s');
  if(this.t<=0)this.end();
 },
 end(){let best5=0;for(let i=0;i<this.times.length;i++){let k=i;while(k<this.times.length&&this.times[k]-this.times[i]<=5000)k++;best5=Math.max(best5,(k-i)/5)}
  const th=QSTARS[this.o.w]||QSTARS.normal,st=th.filter(x=>this.n>=x).length;
  this.api.finish({value:this.n,score:this.n+' Wechsel',stars:st,fmt:v=>v+' Wechsel',lines:['Ø '+(this.n/30).toFixed(1)+' Wechsel pro Sekunde','Schnellste 5 Sekunden: '+best5.toFixed(1)+' /s']})},
 draw(W,H){const c=this.api.ctx,R=this.R=layout(W,H);drawRink(c,R,false);
  const y=this.o.ax==='y',next=this.side==='a'?'b':this.side==='b'?'a':null,t=performance.now()/1000;
  c.save();rr(c,R.x,R.y,R.w,R.h,R.h*0.14);c.clip();
  [['a',0,this.z[0]],['b',this.z[1],1]].forEach(([k,a,b])=>{const on=!next||next===k,al=on?0.45+0.15*Math.sin(t*8):0.12;
   c.fillStyle=k==='a'?'rgba(255,210,63,'+al+')':'rgba(43,217,107,'+al+')';
   if(y)c.fillRect(R.x,R.y+a*R.h,R.w,(b-a)*R.h);else c.fillRect(R.x+a*R.w,R.y,(b-a)*R.w,R.h);
   if(on&&next){const cx=y?R.x+R.w/2:R.x+(a+b)/2*R.w,cy=y?R.y+(a+b)/2*R.h:R.y+R.h/2;c.fillStyle='rgba(13,23,32,.55)';c.font='700 '+Math.round(R.h*0.09)+'px Fredoka,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('HIER',cx,cy)}});
  if(this.pulse>0){c.fillStyle='rgba(255,255,255,'+(this.pulse*0.35)+')';c.fillRect(R.x,R.y,R.w,R.h)}
  c.fillStyle='rgba(13,23,32,.12)';c.font='700 '+Math.round(R.h*0.4)+'px Fredoka,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(this.n),R.x+R.w/2,R.y+R.h/2);
  c.restore();rr(c,R.x,R.y,R.w,R.h,R.h*0.14);c.strokeStyle='#3b82f6';c.lineWidth=Math.max(4,R.h*0.014);c.stroke();
  puckAt(c,R,this.api);this.fx.draw(c,R)}
});

// ======================================================
// REAKTION
// ======================================================
const RZ4=[[0.12,0.5,'#ffd23f'],[0.88,0.5,'#2bd96b'],[0.5,0.15,'#5ec8ff'],[0.5,0.85,'#ff6fa8']];
const RZ8=RZ4.concat([[0.15,0.18,'#c792ff'],[0.85,0.18,'#ff7a59'],[0.15,0.82,'#7ee0c3'],[0.85,0.82,'#ffa94d']]);
PT.register({
 id:'react',group:'drill',title:'Reaktion',skill:'Kopf hoch! Pfeil erscheint – Puck sofort in das Feld. 10 Runden.',
 howto:'Puck in die Mitte – warte auf den Pfeil!',
 options:[{key:'d',choices:[['4','4 Richtungen'],['8','8 Richtungen']],def:'4'}],
 keyFor:o=>'_'+o.d,fmt:v=>v+' ms',
 art:'<svg viewBox="0 0 300 110" preserveAspectRatio="xMidYMid slice"><rect width="300" height="110" fill="#e6f1f6"/><circle cx="150" cy="55" r="22" fill="none" stroke="#0d1720" stroke-width="4" stroke-dasharray="6 6"/><circle cx="60" cy="55" r="18" fill="#ffd23f"/><circle cx="240" cy="55" r="18" fill="#2bd96b" opacity=".4"/><path d="M128 55H86" stroke="#ff4d4d" stroke-width="10" stroke-linecap="round"/><path d="M98 40L80 55l18 15" fill="none" stroke="#ff4d4d" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 start(api){this.api=api;this.Z=api.opts.d==='8'?RZ8:RZ4;this.round=0;this.N=10;this.st='center';this.times=[];this.miss=0;this.last=null;this.fx=fxSys();api.hud('Runde 1/10','','')},
 fieldRect(){return this.R},
 inZone(p,z,s){return dist(p[0],p[1],z[0],z[1])<(s||0.17)},
 update(dt){
  const a=this.api,p=a.puck.pos;this.fx.update(dt);
  if(this.st==='center'){if(p&&this.inZone(p,[0.5,0.5],0.16)){this.st='wait';this.wait=0.7+Math.random()*1.2}}
  else if(this.st==='wait'){if(!p||!this.inZone(p,[0.5,0.5],0.2)){this.st='center';a.flash('Zu früh!','#ff7a59');a.sfx.miss()}else{this.wait-=dt;if(this.wait<=0){let k;do{k=Math.random()*this.Z.length|0}while(k===this.tk&&this.Z.length>1);this.tk=k;this.st='go';this.t0=performance.now();a.sfx.go()}}}
  else if(this.st==='go'){const z=this.Z[this.tk],el=performance.now()-this.t0;
   if(p&&this.inZone(p,z)){const ms=Math.round(el);this.times.push(ms);this.last=ms;a.sfx.point();this.fx.text(z[0],z[1],ms+' ms',ms<600?'#2bd96b':ms<900?'#ffd23f':'#ff7a59');this.fx.burst(z[0],z[1],[z[2],'#fff'],14);
    if(ms<500)a.flash('Blitzschnell!','#2bd96b');this.next()}
   else if(el>3000){this.miss++;this.last=null;a.flash('Zu langsam','#ff7a59');a.sfx.miss();this.next()}}
  const avg=this.times.length?Math.round(this.times.reduce((x,y)=>x+y,0)/this.times.length):null;
  a.hud('Runde '+Math.min(this.N,this.round+1)+'/'+this.N,this.last!=null?this.last+' ms':'',avg!=null?'Ø '+avg+' ms':'');
 },
 next(){this.round++;this.st='center';if(this.round>=this.N)this.end()},
 end(){const t=this.times,avg=t.length?Math.round(t.reduce((x,y)=>x+y,0)/t.length):3000,best=t.length?Math.min(...t):null;
  let st=avg<600?3:avg<850?2:avg<1200?1:0;if(this.miss>=3)st=Math.max(0,st-1);
  this.api.finish({value:avg,lowerBetter:true,score:'Ø '+avg+' ms',stars:st,fmt:v=>v+' ms',lines:[(best?'Schnellste Reaktion: '+best+' ms':''),this.miss?this.miss+'× zu langsam':'Keine verpasst!'].filter(Boolean)})},
 draw(W,H){const c=this.api.ctx,R=this.R=layout(W,H);drawRink(c,R,false);const X=u=>R.x+u*R.w,Y=v=>R.y+v*R.h,rz=R.h*0.17,t=performance.now()/1000;
  this.Z.forEach((z,i)=>{const on=this.st==='go'&&i===this.tk;c.beginPath();c.arc(X(z[0]),Y(z[1]),on?rz*(1+0.06*Math.sin(t*14)):rz*0.8,0,7);
   c.fillStyle=on?z[2]:'rgba(13,23,32,.06)';c.fill();c.lineWidth=on?6:2;c.strokeStyle=on?'#0d1720':'rgba(13,23,32,.15)';c.stroke()});
  c.beginPath();c.arc(X(0.5),Y(0.5),R.h*0.16,0,7);c.setLineDash([10,10]);c.lineWidth=4;c.strokeStyle=this.st==='center'?'#ff4d4d':'rgba(13,23,32,.4)';c.stroke();c.setLineDash([]);
  if(this.st==='center'){c.fillStyle='#ff4d4d';c.font='700 '+Math.round(R.h*0.06)+'px Fredoka,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('Puck hierher',X(0.5),Y(0.5)-R.h*0.22)}
  if(this.st==='wait'){c.fillStyle='rgba(13,23,32,.5)';c.font='700 '+Math.round(R.h*0.06)+'px Fredoka,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('Achtung …',X(0.5),Y(0.5)-R.h*0.22)}
  if(this.st==='go'){const z=this.Z[this.tk],a=Math.atan2(Y(z[1])-Y(0.5),X(z[0])-X(0.5)),r0=R.h*0.17,L=Math.hypot(X(z[0])-X(0.5),Y(z[1])-Y(0.5))-rz*1.05;
   arrow(c,X(0.5)+Math.cos(a)*r0*0.3,Y(0.5)+Math.sin(a)*r0*0.3,X(0.5)+Math.cos(a)*L,Y(0.5)+Math.sin(a)*L,R.h*0.06,z[2]);}
  puckAt(c,R,this.api);this.fx.draw(c,R)}
});

// ======================================================
// ACHTER
// ======================================================
const NCP=16;
PT.register({
 id:'eight',group:'drill',title:'Achter',skill:'Münzen auf der Acht der Reihe nach einsammeln. 45 Sekunden.',
 howto:'Folge der Acht und sammle die Münzen!',
 options:[{key:'s',choices:[['klein','Klein'],['gross','Groß']],def:'gross'}],
 keyFor:o=>'_'+o.s,fmt:v=>(v/NCP).toFixed(1)+' Runden',
 art:'<svg viewBox="0 0 300 110" preserveAspectRatio="xMidYMid slice"><rect width="300" height="110" fill="#e6f1f6"/><path d="M150 55C120 15 60 15 60 55s60 40 90 0 90-40 90 0-60 40-90 0" fill="none" stroke="#3b82f6" stroke-width="10" stroke-dasharray="2 14" stroke-linecap="round"/><circle cx="60" cy="55" r="11" fill="#ffcc22" stroke="#b07800" stroke-width="3"/><circle cx="240" cy="55" r="11" fill="#ffcc22" stroke="#b07800" stroke-width="3"/><circle cx="105" cy="28" r="11" fill="#ffcc22" stroke="#b07800" stroke-width="3"/><ellipse cx="190" cy="85" rx="13" ry="9" fill="#111"/></svg>',
 pt(t){const A=this.A,s=Math.sin(t),d=1+s*s;return [0.5+A*Math.cos(t)/d,0.5+A*2.1*s*Math.cos(t)/d]},
 start(api){this.api=api;this.A=api.opts.s==='klein'?0.28:0.38;this.t=45;this.k=0;this.total=0;this.ok=0;this.samples=0;this.fx=fxSys();
  this.cps=[];for(let i=0;i<NCP;i++)this.cps.push(this.pt(i/NCP*Math.PI*2));this.curve=[];for(let i=0;i<240;i++)this.curve.push(this.pt(i/240*Math.PI*2));api.hud('0 Runden','45 s','')},
 fieldRect(){return this.R},
 update(dt){const a=this.api,p=a.puck.pos;this.t-=dt;this.fx.update(dt);
  if(p){let md=9;for(const q of this.curve)md=Math.min(md,dist(p[0],p[1],q[0],q[1]));this.samples++;if(md<0.07)this.ok++;
   const cp=this.cps[this.k];if(dist(p[0],p[1],cp[0],cp[1])<0.075){this.total++;this.k=(this.k+1)%NCP;a.sfx.coin();this.fx.burst(cp[0],cp[1],['#ffd23f','#fff3b0'],8);
    if(this.k===0){a.flash('Runde '+Math.floor(this.total/NCP)+'!','#ffd23f');a.sfx.point()}}}
  const acc=this.samples?Math.round(this.ok/this.samples*100):0;
  a.hud((this.total/NCP).toFixed(1)+' Runden',fmtT(this.t),'Genau '+acc+'%');
  if(this.t<=0)this.end()},
 end(){const laps=this.total/NCP,acc=this.samples?Math.round(this.ok/this.samples*100):0,th=this.api.opts.s==='klein'?[2,4,6]:[1.5,3,5],st=th.filter(x=>laps>=x).length;
  this.api.finish({value:this.total,score:laps.toFixed(1)+' Runden',stars:st,fmt:v=>(v/NCP).toFixed(1)+' Runden',lines:['Genauigkeit auf der Linie: '+acc+'%',this.total+' Münzen gesammelt']})},
 draw(W,H){const c=this.api.ctx,R=this.R=layout(W,H);drawRink(c,R);const X=u=>R.x+u*R.w,Y=v=>R.y+v*R.h;
  c.beginPath();this.curve.forEach((q,i)=>i?c.lineTo(X(q[0]),Y(q[1])):c.moveTo(X(q[0]),Y(q[1])));c.closePath();
  c.strokeStyle='rgba(59,130,246,.18)';c.lineWidth=R.h*0.12;c.lineJoin='round';c.stroke();c.strokeStyle='rgba(59,130,246,.6)';c.lineWidth=3;c.setLineDash([8,10]);c.stroke();c.setLineDash([]);
  const t=performance.now()/300;
  for(let j=3;j>=0;j--){const i=(this.k+j)%NCP,q=this.cps[i];coin(c,X(q[0]),Y(q[1]),R.h*(j?0.03:0.045),t+i,j?0.55:1)}
  const q0=this.cps[this.k],q1=this.cps[(this.k+1)%NCP];
  c.beginPath();c.arc(X(q0[0]),Y(q0[1]),R.h*0.075,0,7);c.strokeStyle='rgba(255,204,34,'+(0.5+0.3*Math.sin(t*3))+')';c.lineWidth=4;c.stroke();
  arrow(c,X(q0[0]),Y(q0[1]),X(q0[0])+(X(q1[0])-X(q0[0]))*1.6,Y(q0[1])+(Y(q1[1])-Y(q0[1]))*1.6,R.h*0.022,'rgba(13,23,32,.35)');
  puckAt(c,R,this.api);this.fx.draw(c,R)}
});

// ======================================================
// STRECKE
// ======================================================
const cxW=w=>0.5+0.24*Math.sin(w*1.25)+0.09*Math.sin(w*3.3+1);
const hwW=w=>Math.max(0.13,0.21-w*0.002);
PT.register({
 id:'track',group:'game',title:'Strecke',skill:'Puck über die Eisbahn führen, Münzen sammeln, Gegnern und Pylonen ausweichen.',
 howto:'Münzen +1 · Gegner berühren −1 · Pylonen kosten ein Leben',
 options:[{key:'sp',choices:[['ruhig','Ruhig'],['normal','Normal'],['schnell','Schnell']],def:'normal'}],
 keyFor:o=>'_'+o.sp,fmt:v=>v+' Punkte',
 art:'<svg viewBox="0 0 300 110" preserveAspectRatio="xMidYMid slice"><rect width="300" height="110" fill="#1c3142"/><path d="M90 0c-30 40 50 60 20 110h90c30-50-50-70-20-110z" fill="#eef5f9" stroke="#3b82f6" stroke-width="5"/><circle cx="150" cy="30" r="10" fill="#ffcc22" stroke="#b07800" stroke-width="3"/><path d="M118 80l8-22 8 22z" fill="#ff7a1a"/><ellipse cx="165" cy="92" rx="12" ry="8" fill="#111"/></svg>',
 start(api){this.api=api;const sp={ruhig:0.7,normal:1,schnell:1.3}[api.opts.sp]||1;this.sf=sp;
  this.T={t:0,s:0,spd:0.16,score:0,coins:0,hitsP:0,lives:3,inv:0,outT:0,objs:[],nextW:1.25,nextPlayer:5,shake:0};this.fx=fxSys();api.hud('0 Punkte','','Leben 3')},
 fieldRect(){return this.R},
 spawn(T){while(T.nextW<T.s+1.3){const w=T.nextW,c=cxW(w),hw=hwW(w);
  if(Math.random()<0.55){const n=3+(Math.random()*3|0),off=(Math.random()-0.5)*hw;for(let i=0;i<n;i++){const wi=w+i*0.08;T.objs.push({k:'coin',w:wi,x:cxW(wi)+off*0.8,a:i})}T.nextW+=n*0.08+0.25}
  else{const side=Math.random()<0.5?-1:1;T.objs.push({k:'cone',w,x:c+side*hw*(0.25+Math.random()*0.45)});if(T.t>20&&Math.random()<0.4)T.objs.push({k:'cone',w:w+0.04,x:c-side*hw*0.6});T.nextW+=0.35+Math.random()*0.25}}},
 update(dt){const T=this.T,a=this.api,p=a.puck.pos;if(!p)return;this.fx.update(dt);
  T.t+=dt;T.spd=Math.min(0.45,0.16+0.006*T.t)*this.sf;T.s+=T.spd*dt;T.inv=Math.max(0,T.inv-dt);T.shake=Math.max(0,T.shake-dt);
  this.spawn(T);T.nextPlayer-=dt;
  if(T.nextPlayer<=0){const w=T.s+1.15,side=Math.random()<0.5?-1:1;T.objs.push({k:'player',w,x:cxW(w)+side*hwW(w)*0.7,ph:Math.random()*6});T.nextPlayer=6+Math.random()*6}
  const pu=clamp(p[0],0,1),pv=clamp(p[1],0,1);
  for(const o of T.objs){const v=1-(o.w-T.s);
   if(o.k==='player'){o.ph+=dt*8;o.w-=0.06*dt;if(v<0.8)o.x+=clamp((pu-o.x)*1.4,-0.22,0.22)*dt}
   if(o.dead||v<-0.1||v>1.1)continue;const d=Math.hypot((o.x-pu)*1.5,v-pv);
   if(o.k==='coin'&&d<0.075){o.dead=true;T.score++;T.coins++;a.sfx.coin();this.fx.text(o.x,v,'+1','#ffd23f');this.fx.burst(o.x,v,['#ffd23f','#fff3b0'],8)}
   else if(o.k==='cone'&&d<0.065&&T.inv<=0){o.dead=true;T.lives--;T.inv=1.2;T.shake=0.35;a.sfx.hit();this.fx.text(o.x,v,'Pylone!','#ff7a1a');this.fx.burst(o.x,v,['#ff7a1a','#fff'],10)}
   else if(o.k==='player'&&d<0.08){o.dead=true;T.score--;T.hitsP++;a.sfx.hit();this.fx.text(o.x,v-0.05,'−1','#ff4d4d');this.fx.burst(o.x,v-0.04,['#d62839','#ffffff','#1d2a44'],34)}}
  const w=T.s+(1-pv),inside=Math.abs(pu-cxW(w))<hwW(w);
  if(inside)T.outT=0;else{T.outT+=dt;if(T.outT>1.2&&T.inv<=0){T.lives--;T.inv=1.2;T.outT=0;T.shake=0.35;a.sfx.miss();this.fx.text(pu,pv-0.06,'Zurück auf die Bahn!','#ff4d4d')}}
  T.objs=T.objs.filter(o=>!o.dead&&1-(o.w-T.s)<1.2);
  a.hud(T.score+' Punkte',Math.round(T.s*10)+' m','Leben '+Math.max(0,T.lives));
  if(T.lives<=0){const st=[10,25,45].filter(x=>T.score>=x).length;
   a.finish({value:T.score,score:T.score+' Punkte',stars:st,fmt:v=>v+' Punkte',lines:[T.coins+' Münzen gesammelt',T.hitsP+'× Gegner erwischt',Math.round(T.s*10)+' m weit gekommen']})}},
 draw(W,H){const c=this.api.ctx,R=this.R=layout(W,H),T=this.T,S=R.h;
  c.save();if(T.shake>0)c.translate((Math.random()-0.5)*10*T.shake/0.35,(Math.random()-0.5)*6*T.shake/0.35);
  rr(c,R.x,R.y,R.w,R.h,S*0.06);c.fillStyle='#1c3142';c.fill();c.save();c.clip();
  c.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<70;i++){const wy=((i*0.137+T.s)%1),xx=(i*0.618)%1;c.fillRect(R.x+xx*R.w,R.y+wy*R.h,3,3)}
  const X=u=>R.x+u*R.w,Y=v=>R.y+v*R.h,L=[],Rr=[];
  for(let v=-0.04;v<=1.05;v+=0.02){const w=T.s+(1-v),cc=cxW(w),hw=hwW(w);L.push([X(cc-hw),Y(v)]);Rr.push([X(cc+hw),Y(v)])}
  c.beginPath();L.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));for(let i=Rr.length-1;i>=0;i--)c.lineTo(Rr[i][0],Rr[i][1]);c.closePath();
  const ig=c.createLinearGradient(0,R.y,0,R.y+R.h);ig.addColorStop(0,'#dbe9f1');ig.addColorStop(1,'#f6fbfd');c.fillStyle=ig;c.fill();
  c.strokeStyle='rgba(214,40,57,.45)';c.lineWidth=2;for(let k=Math.ceil(T.s/0.5)*0.5;k<T.s+1.05;k+=0.5){const v=1-(k-T.s),cc=cxW(k),hw=hwW(k);c.beginPath();c.moveTo(X(cc-hw),Y(v));c.lineTo(X(cc+hw),Y(v));c.stroke()}
  c.lineWidth=6;c.strokeStyle=T.outT>0?'#ff4d4d':'#3b82f6';[L,Rr].forEach(side=>{c.beginPath();side.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()});
  const pp=this.api.puck.pos;
  T.objs.slice().sort((a,b)=>b.w-a.w).forEach(o=>{const v=1-(o.w-T.s);if(v<-0.15||v>1.15)return;const x=X(o.x),y=Y(v);
   if(o.k==='coin')coin(c,x,y,S*0.035,performance.now()/300+o.a);else if(o.k==='cone')cone(c,x,y+S*0.03,S*0.035);else skater(c,x,y+S*0.04,S*0.085,o.ph,pp&&o.x>pp[0])});
  if(pp&&!(T.inv>0&&Math.floor(T.inv*10)%2))puckAt(c,R,this.api);
  this.fx.draw(c,R);c.restore();c.restore()}
});

// ======================================================
// ZIELTEST
// ======================================================
PT.register({
 id:'targets',group:'game',title:'Zielscheiben',skill:'So viele Ziele wie möglich anfahren. 30 Sekunden.',
 howto:'Fahr mit dem Puck in die rote Zielscheibe!',
 options:[],fmt:v=>v+' Treffer',
 art:'<svg viewBox="0 0 300 110" preserveAspectRatio="xMidYMid slice"><rect width="300" height="110" fill="#e6f1f6"/><circle cx="190" cy="50" r="34" fill="#ff4d4d"/><circle cx="190" cy="50" r="22" fill="#fff"/><circle cx="190" cy="50" r="11" fill="#ff4d4d"/><ellipse cx="95" cy="72" rx="15" ry="10" fill="#111"/><path d="M112 66l40-10" stroke="#2bd96b" stroke-width="5" stroke-dasharray="6 6"/></svg>',
 start(api){this.api=api;this.t=30;this.n=0;this.fx=fxSys();this.newT();api.hud('0 Treffer','30 s','')},
 fieldRect(){return this.R},
 newT(){const p=this.api.puck.pos;let u,v,k=0;do{u=0.12+Math.random()*0.76;v=0.15+Math.random()*0.7;k++}while(k<30&&p&&dist(u,v,p[0],p[1])<0.45);this.tg=[u,v];this.age=0},
 update(dt){const a=this.api,p=a.puck.pos;this.t-=dt;this.age+=dt;this.fx.update(dt);
  if(p&&dist(p[0],p[1],this.tg[0],this.tg[1])<0.12){this.n++;a.sfx.point();this.fx.burst(this.tg[0],this.tg[1],['#ff4d4d','#fff'],16);this.fx.text(this.tg[0],this.tg[1],'+1','#ff4d4d');this.newT()}
  a.hud(this.n+' Treffer',fmtT(this.t),'');if(this.t<=0){const st=[8,14,20].filter(x=>this.n>=x).length;a.finish({value:this.n,score:this.n+' Treffer',stars:st,fmt:v=>v+' Treffer',lines:['Ø '+(30/Math.max(1,this.n)).toFixed(1)+' s pro Ziel']})}},
 draw(W,H){const c=this.api.ctx,R=this.R=layout(W,H);drawRink(c,R);const x=R.x+this.tg[0]*R.w,y=R.y+this.tg[1]*R.h,r=R.h*0.12*Math.min(1,0.4+this.age*4);
  [[1,'#ff4d4d'],[0.66,'#fff'],[0.33,'#ff4d4d']].forEach(([f,col])=>{c.beginPath();c.arc(x,y,r*f,0,7);c.fillStyle=col;c.fill()});
  puckAt(c,R,this.api);this.fx.draw(c,R)}
});
})();
