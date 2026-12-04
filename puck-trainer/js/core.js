/* Puck Trainer – Kern: Erkennung, Einrichtung, Profile, Sound, Spielablauf */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const store={get(k,d){try{const v=localStorage.getItem('pt_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('pt_'+k,JSON.stringify(v))}catch(e){}}};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const PT=window.PT={$,store,clamp,modes:[],register(m){PT.modes.push(m)}};

// ================= Homographie =================
function sq2quad(p){
 const [x0,y0]=p[0],[x1,y1]=p[1],[x2,y2]=p[2],[x3,y3]=p[3];
 const dx1=x1-x2,dx2=x3-x2,dy1=y1-y2,dy2=y3-y2,sx=x0-x1+x2-x3,sy=y0-y1+y2-y3;
 let g=0,h=0;
 if(Math.abs(sx)>1e-9||Math.abs(sy)>1e-9){const den=dx1*dy2-dx2*dy1;g=(sx*dy2-dx2*sy)/den;h=(dx1*sy-sx*dy1)/den}
 return [x1-x0+g*x1,x3-x0+h*x3,x0,y1-y0+g*y1,y3-y0+h*y3,y0,g,h,1];
}
function inv3(m){
 const [a,b,c,d,e,f,g,h,i]=m;const A=e*i-f*h,B=-(d*i-f*g),C=d*h-e*g;const det=a*A+b*B+c*C;
 return [A/det,-(b*i-c*h)/det,(b*f-c*e)/det,B/det,(a*i-c*g)/det,-(a*f-c*d)/det,C/det,-(a*h-b*g)/det,(a*e-b*d)/det];
}
function apply(m,x,y){const w=m[6]*x+m[7]*y+m[8];return [(m[0]*x+m[1]*y+m[2])/w,(m[3]*x+m[4]*y+m[5])/w]}

// ================= Zustand =================
const DEF=[[0.2,0.28],[0.8,0.28],[0.93,0.88],[0.07,0.88]];
let quad=store.get('quad',DEF.map(p=>p.slice()));
let H=sq2quad(quad),Hi=inv3(H);
let source='demo',colMode=store.get('col','green'),learned=store.get('learn',null),sens=store.get('sens',0.5),showMask=false,stream=null;
let flipX=store.get('flipX',true),flipY=store.get('flipY',true);
function quadChanged(){H=sq2quad(quad);Hi=inv3(H);store.set('quad',quad)}
// Spielkoordinaten (0..1, oben = vorne/Richtung TV) <-> Feldkoordinaten
const toGame=(u,v)=>[flipX?1-u:u,flipY?1-v:v];
const fromGame=toGame;

const vid=$('vid');
const demo=document.createElement('canvas');demo.width=640;demo.height=480;const dctx=demo.getContext('2d');
const proc=document.createElement('canvas');const pctx=proc.getContext('2d',{willReadFrequently:true});
const maskC=document.createElement('canvas');const mctx=maskC.getContext('2d');
let mask=null,maskKey='',bbox=null,bin=null,lab=null;

function srcSize(){if(source==='demo')return [demo.width,demo.height];return [vid.videoWidth||0,vid.videoHeight||0]}
function srcEl(){return source==='demo'?demo:vid}
PT.srcSize=srcSize;PT.srcEl=srcEl;

// Puck-Zustand (Spielkoordinaten)
const puck=PT.puck={pos:null,raw:null,seen:false,vel:[0,0],speed:0,lastSeen:0,trail:[]};
const hist=[];

// ================= Quelle =================
function showMsg(t){const m=$('msg');m.textContent=t||'';m.hidden=!t}
function stopStream(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}vid.srcObject=null}
function markSeg(id,attr,val){document.querySelectorAll('#'+id+' button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[attr]===val)))}
async function setSource(s){
 showMsg('');
 if(s==='camera'){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){showMsg('Kamera nicht verfügbar. Die App muss über https geöffnet werden (nicht in der Claude-Vorschau).');return}
  try{
   stopStream();
   stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:60}}});
   vid.removeAttribute('src');vid.srcObject=stream;await vid.play().catch(()=>{});
  }catch(e){showMsg('Kamera wurde nicht freigegeben ('+(e.name||'Fehler')+'). In der Claude-Vorschau ist die Kamera gesperrt – öffne die App über ihre eigene https-Adresse.');return}
 }else if(s==='video'){$('file').click();return}
 else stopStream();
 source=s;markSeg('srcSeg','src',s);store.set('src',s==='video'?'demo':s);
}
$('file').addEventListener('change',e=>{
 const f=e.target.files&&e.target.files[0];if(!f)return;
 stopStream();vid.src=URL.createObjectURL(f);vid.play().catch(()=>{});
 source='video';markSeg('srcSeg','src','video');showMsg('');
});
document.querySelectorAll('#srcSeg button').forEach(b=>b.onclick=()=>setSource(b.dataset.src));
PT.setSource=setSource;PT.getSource=()=>source;
document.querySelectorAll('#colSeg button').forEach(b=>b.onclick=()=>{colMode=b.dataset.col;store.set('col',colMode);markSeg('colSeg','col',colMode);
 $('hint').textContent=colMode==='learn'?'Tippe im Bild auf den Puck, um seine Farbe einzulernen.':'Ziehe die 4 gelben Punkte auf die Ecken deiner Spielfläche.';$('hint').hidden=false});
markSeg('colSeg','col',colMode);
function swatch(){if(learned)$('learnSw').style.background='hsl('+learned.h+','+Math.round(learned.s*100)+'%,'+Math.round(learned.v*50)+'%)'}swatch();
$('sens').value=sens;$('sens').oninput=e=>{sens=+e.target.value;store.set('sens',sens)};
$('resetQuad').onclick=()=>{quad=DEF.map(p=>p.slice());quadChanged()};
$('maskBtn').onclick=e=>{showMask=!showMask;e.currentTarget.setAttribute('aria-pressed',String(showMask))};
function flipUI(){$('flipX').setAttribute('aria-pressed',String(flipX));$('flipY').setAttribute('aria-pressed',String(flipY))}flipUI();
$('flipX').onclick=()=>{flipX=!flipX;store.set('flipX',flipX);flipUI()};
$('flipY').onclick=()=>{flipY=!flipY;store.set('flipY',flipY);flipUI()};

// ================= Ecken ziehen / Farbe einlernen =================
const view=$('view'),vctx=view.getContext('2d');
let drag=-1,dragPt=null;
function fit(c){const [sw,sh]=srcSize();const W=c.clientWidth,Hh=c.clientHeight;if(!sw)return {x:0,y:0,w:W,h:Hh};const s=Math.min(W/sw,Hh/sh);return {x:(W-sw*s)/2,y:(Hh-sh*s)/2,w:sw*s,h:sh*s}}
function toNorm(ev){const r=view.getBoundingClientRect(),f=fit(view);return [(ev.clientX-r.left-f.x)/f.w,(ev.clientY-r.top-f.y)/f.h,ev.clientX-r.left,ev.clientY-r.top]}
view.addEventListener('pointerdown',ev=>{
 const [nx,ny,cx,cy]=toNorm(ev),f=fit(view);let best=-1,bd=40;
 quad.forEach((p,i)=>{const d=Math.hypot(f.x+p[0]*f.w-cx,f.y+p[1]*f.h-cy);if(d<bd){bd=d;best=i}});
 if(best>=0){drag=best;dragPt=[cx,cy];view.setPointerCapture(ev.pointerId);$('hint').hidden=true;ev.preventDefault();return}
 if(colMode==='learn')learnAt(nx,ny);
});
view.addEventListener('pointermove',ev=>{if(drag<0)return;const [nx,ny,cx,cy]=toNorm(ev);quad[drag]=[clamp(nx,0,1),clamp(ny,0,1)];dragPt=[cx,cy];quadChanged()});
const endDrag=()=>{drag=-1;dragPt=null};
view.addEventListener('pointerup',endDrag);view.addEventListener('pointercancel',endDrag);

function rgb2hsv(r,g,b){const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;
 if(d){if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;if(h<0)h+=360}
 return [h,mx?d/mx:0,mx/255]}
function learnAt(nx,ny){
 const [sw,sh]=srcSize();if(!sw)return;const c=document.createElement('canvas');c.width=c.height=7;const x=c.getContext('2d');
 x.drawImage(srcEl(),nx*sw-3,ny*sh-3,7,7,0,0,7,7);const d=x.getImageData(0,0,7,7).data;const hs=[],ss=[],vs=[];
 for(let i=0;i<d.length;i+=4){const [h,s,v]=rgb2hsv(d[i],d[i+1],d[i+2]);hs.push(h);ss.push(s);vs.push(v)}
 const med=a=>a.slice().sort((p,q)=>p-q)[a.length>>1];
 learned={h:med(hs),s:med(ss),v:med(vs)};store.set('learn',learned);swatch();
 $('hint').textContent='Farbe gespeichert. Tippe erneut, um sie zu ändern.';
}

// ================= Erkennung =================
let floorV=0.85;
function pip(x,y,q){let ins=false;for(let i=0,j=3;i<4;j=i++){const [xi,yi]=q[i],[xj,yj]=q[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins}return ins}
function buildMask(sw,sh){
 const xs=quad.map(p=>p[0]),ys=quad.map(p=>p[1]);
 const bx=Math.max(0,Math.min(...xs)),by=Math.max(0,Math.min(...ys)),bw=Math.min(1,Math.max(...xs))-bx,bh=Math.min(1,Math.max(...ys))-by;
 const pxW=bw*sw,pxH=bh*sh,sc=Math.min(1,256/Math.max(pxW,pxH,1));
 proc.width=Math.max(8,Math.round(pxW*sc));proc.height=Math.max(8,Math.round(pxH*sc));
 const pw=proc.width,ph=proc.height;mask=new Uint8Array(pw*ph);bin=new Uint8Array(pw*ph);lab=new Int32Array(pw*ph);
 for(let y=0;y<ph;y++)for(let x=0;x<pw;x++)mask[y*pw+x]=pip(bx+(x+.5)/pw*bw,by+(y+.5)/ph*bh,quad)?1:0;
 bbox={bx,by,bw,bh};maskC.width=pw;maskC.height=ph;
}
function classify(h,s,v){
 const k=sens;
 switch(colMode){
  case 'green':return h>=75&&h<=170&&s>0.42-0.25*k&&v>0.18;
  case 'yellow':return h>=38&&h<=74&&s>0.45-0.25*k&&v>0.35;
  case 'black':return v<floorV*(0.32+0.3*k)&&s<0.55;
  case 'learn':{if(!learned)return false;
   if(learned.s<0.25)return Math.abs(v-learned.v)<0.12+0.2*k&&s<0.35+0.2*k;
   const dh=Math.min(Math.abs(h-learned.h),360-Math.abs(h-learned.h));
   return dh<10+22*k&&s>learned.s*(0.6-0.3*k)&&Math.abs(v-learned.v)<0.3+0.3*k}
 }return false;
}
function detect(){
 const [sw,sh]=srcSize();if(!sw)return null;
 const key=quad.flat().map(n=>n.toFixed(4)).join()+sw+'x'+sh;
 if(key!==maskKey){buildMask(sw,sh);maskKey=key}
 const pw=proc.width,ph=proc.height,{bx,by,bw,bh}=bbox;
 pctx.drawImage(srcEl(),bx*sw,by*sh,bw*sw,bh*sh,0,0,pw,ph);
 const d=pctx.getImageData(0,0,pw,ph).data;let vsum=0,vn=0,inside=0;
 for(let i=0,p=0;i<mask.length;i++,p+=4){
  if(!mask[i]){bin[i]=0;continue}inside++;
  const [h,s,v]=rgb2hsv(d[p],d[p+1],d[p+2]);if(s<0.3){vsum+=v;vn++}
  bin[i]=classify(h,s,v)?1:0;
 }
 if(vn>20)floorV=floorV*0.9+(vsum/vn)*0.1;
 if(showMask&&!$('setup').hidden){const md=mctx.createImageData(pw,ph);for(let i=0;i<bin.length;i++){if(bin[i]){md.data[i*4]=255;md.data[i*4+1]=40;md.data[i*4+2]=220;md.data[i*4+3]=200}}mctx.putImageData(md,0,0)}
 lab.fill(0);let next=1,best=null,bestScore=0;const stack=[];const maxA=inside*0.2,minA=Math.max(3,pw*ph/6000);
 const recent=puck.raw&&performance.now()-puck.lastSeen<400;
 for(let i=0;i<bin.length;i++){if(!bin[i]||lab[i])continue;
  let a=0,sx=0,sy=0;stack.push(i);lab[i]=next;
  while(stack.length){const j=stack.pop(),x=j%pw,y=(j/pw)|0;a++;sx+=x;sy+=y;
   if(x>0&&bin[j-1]&&!lab[j-1]){lab[j-1]=next;stack.push(j-1)}
   if(x<pw-1&&bin[j+1]&&!lab[j+1]){lab[j+1]=next;stack.push(j+1)}
   if(y>0&&bin[j-pw]&&!lab[j-pw]){lab[j-pw]=next;stack.push(j-pw)}
   if(y<ph-1&&bin[j+pw]&&!lab[j+pw]){lab[j+pw]=next;stack.push(j+pw)}}
  next++;if(a<minA||a>maxA)continue;
  const nx=bx+(sx/a+.5)/pw*bw,ny=by+(sy/a+.5)/ph*bh;
  let score=a;if(recent){const dist=Math.hypot(nx-puck.raw[0],ny-puck.raw[1]);score=a/(1+dist*12)}
  if(score>bestScore){bestScore=score;best=[nx,ny]}
 }
 return best;
}
function track(){
 const now=performance.now(),hit=detect();
 if(hit){
  const f=apply(Hi,hit[0],hit[1]),g=toGame(f[0],f[1]);
  puck.pos=puck.pos&&now-puck.lastSeen<400?[puck.pos[0]+(g[0]-puck.pos[0])*0.6,puck.pos[1]+(g[1]-puck.pos[1])*0.6]:g;
  puck.raw=hit;puck.lastSeen=now;puck.seen=true;
  puck.trail.push(puck.pos.slice());if(puck.trail.length>40)puck.trail.shift();
  hist.push({t:now,u:puck.pos[0],v:puck.pos[1]});
 }else if(now-puck.lastSeen>400){puck.pos=null;puck.seen=false;puck.trail.length=0;hist.length=0}
 while(hist.length&&now-hist[0].t>250)hist.shift();
 if(hist.length>1){let o=hist[0];for(const h of hist)if(now-h.t>=90)o=h;const l=hist[hist.length-1],dt=Math.max(0.016,(l.t-o.t)/1000);
  puck.vel=[(l.u-o.u)/dt,(l.v-o.v)/dt];puck.speed=Math.hypot(puck.vel[0]*1.5,puck.vel[1])}else{puck.vel=[0,0];puck.speed=0}
}

// ================= Demo-Szene =================
let demoCtrl=null;
PT.setDemoCtrl=(u,v)=>{demoCtrl={u:clamp(u,0,1),v:clamp(v,0,1),t:performance.now()}};
function drawDemo(t){
 const W=demo.width,Hh=demo.height,g=dctx.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'#dfe4e7');g.addColorStop(1,'#f7f9fa');
 dctx.fillStyle=g;dctx.fillRect(0,0,W,Hh);
 dctx.strokeStyle='#2f55a8';dctx.lineWidth=4;dctx.beginPath();
 DEF.forEach((p,i)=>{const x=p[0]*W,y=p[1]*Hh;i?dctx.lineTo(x,y):dctx.moveTo(x,y)});dctx.closePath();dctx.stroke();
 let u,v,M;
 if(demoCtrl&&performance.now()-demoCtrl.t<2500){[u,v]=fromGame(demoCtrl.u,demoCtrl.v);M=H}
 else{u=0.5+0.38*Math.sin(t*0.0011)*Math.cos(t*0.00037);v=0.5+0.38*Math.sin(t*0.0017+1);M=sq2quad(DEF)}
 const [px,py]=apply(M,u,v),X=px*W,Y=py*Hh,r=8+10*py;
 dctx.fillStyle='rgba(0,0,0,.12)';dctx.beginPath();dctx.ellipse(X+3,Y+4,r*1.05,r*0.5,0,0,7);dctx.fill();
 dctx.fillStyle={green:'#1fbf4a',yellow:'#f2d21b',black:'#141414',learn:'#1fbf4a'}[colMode];
 dctx.beginPath();dctx.ellipse(X,Y,r,r*0.55,0,0,7);dctx.fill();
 dctx.fillStyle='rgba(255,255,255,.25)';dctx.beginPath();dctx.ellipse(X-r*0.25,Y-r*0.15,r*0.45,r*0.18,0,0,7);dctx.fill();
 const a=t*0.004;dctx.save();dctx.translate(X-r*2.2+Math.cos(a)*r*0.6,Y+r*0.2);dctx.rotate(-0.2);
 dctx.fillStyle='#8a7a66';dctx.fillRect(-r*1.6,-r*0.35,r*2.2,r*0.7);dctx.fillRect(-r*0.2,-r*0.2,r*0.5,-Hh);dctx.restore();
}

// ================= Zeichnen: Einrichtung =================
function sizeCanvas(c,ctx){const dpr=Math.min(2,window.devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;
 if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr)}if(ctx)ctx.setTransform(dpr,0,0,dpr,0,0);return [w,h]}
PT.sizeCanvas=sizeCanvas;
function drawSetup(){
 const [W,Hh]=sizeCanvas(view,vctx),f=fit(view),[sw,sh]=srcSize();
 vctx.fillStyle='#000';vctx.fillRect(0,0,W,Hh);
 if(!sw)return;
 vctx.drawImage(srcEl(),f.x,f.y,f.w,f.h);
 if(showMask&&maskC.width&&bbox){vctx.imageSmoothingEnabled=false;vctx.drawImage(maskC,f.x+bbox.bx*f.w,f.y+bbox.by*f.h,bbox.bw*f.w,bbox.bh*f.h);vctx.imageSmoothingEnabled=true}
 const P=p=>[f.x+p[0]*f.w,f.y+p[1]*f.h];
 vctx.lineWidth=3;vctx.strokeStyle='#ffd23f';vctx.fillStyle='rgba(255,210,63,.08)';vctx.beginPath();quad.forEach((p,i)=>{const [x,y]=P(p);i?vctx.lineTo(x,y):vctx.moveTo(x,y)});vctx.closePath();vctx.fill();vctx.stroke();
 quad.forEach((p,i)=>{const [x,y]=P(p);vctx.beginPath();vctx.arc(x,y,drag===i?16:12,0,7);vctx.fillStyle='#ffd23f';vctx.fill();vctx.lineWidth=3;vctx.strokeStyle='#0d1720';vctx.stroke();
  vctx.fillStyle='#0d1720';vctx.font='700 12px -apple-system,sans-serif';vctx.textAlign='center';vctx.textBaseline='middle';vctx.fillText(i+1,x,y+0.5)});
 if(puck.seen&&puck.raw){const [x,y]=P(puck.raw);vctx.beginPath();vctx.arc(x,y,16,0,7);vctx.strokeStyle='#2bd96b';vctx.lineWidth=3;vctx.stroke()}
 if(drag>=0&&dragPt){const R=52,z=2.5,[cx,cy]=dragPt,ly=cy>R*2+20?cy-R-40:cy+R+40,q=quad[drag],srcR=R/z/f.w*sw;
  vctx.save();vctx.beginPath();vctx.arc(cx,ly,R,0,7);vctx.clip();vctx.drawImage(srcEl(),q[0]*sw-srcR,q[1]*sh-srcR,srcR*2,srcR*2,cx-R,ly-R,R*2,R*2);
  vctx.strokeStyle='#ffd23f';vctx.lineWidth=1.5;vctx.beginPath();vctx.moveTo(cx-R,ly);vctx.lineTo(cx+R,ly);vctx.moveTo(cx,ly-R);vctx.lineTo(cx,ly+R);vctx.stroke();vctx.restore();
  vctx.beginPath();vctx.arc(cx,ly,R,0,7);vctx.strokeStyle='#fff';vctx.lineWidth=3;vctx.stroke()}
 // Feld von oben
 const fc=$('field'),fx=fc.getContext('2d'),[FW,FH]=sizeCanvas(fc,fx),m=6,w=FW-2*m,h=FH-2*m;
 fx.clearRect(0,0,FW,FH);fx.fillStyle='#f4f8fa';fx.strokeStyle='#3b82f6';fx.lineWidth=3;fx.beginPath();fx.roundRect?fx.roundRect(m,m,w,h,14):fx.rect(m,m,w,h);fx.fill();fx.stroke();
 fx.fillStyle='#3b82f6';fx.font='600 13px -apple-system,sans-serif';fx.textAlign='center';fx.textBaseline='top';fx.fillText('vorne (TV)',FW/2,m+4);fx.textBaseline='bottom';fx.fillText('hinten (du)',FW/2,FH-m-4);
 if(puck.trail.length>1){fx.beginPath();puck.trail.forEach((p,i)=>{const x=m+p[0]*w,y=m+p[1]*h;i?fx.lineTo(x,y):fx.moveTo(x,y)});fx.strokeStyle='rgba(13,23,32,.25)';fx.lineWidth=3;fx.stroke()}
 if(puck.pos){fx.beginPath();fx.arc(m+clamp(puck.pos[0],0,1)*w,m+clamp(puck.pos[1],0,1)*h,8,0,7);fx.fillStyle='#0d1720';fx.fill();fx.lineWidth=3;fx.strokeStyle='#2bd96b';fx.stroke()}
}
PT.drawInset=function(ctx,x,y,w){
 const [sw,sh]=srcSize();if(!sw)return;const h=w*sh/sw;
 ctx.save();ctx.globalAlpha=0.9;ctx.drawImage(srcEl(),x,y,w,h);ctx.globalAlpha=1;
 ctx.strokeStyle='#ffd23f';ctx.lineWidth=1.5;ctx.beginPath();quad.forEach((p,i)=>{const px=x+p[0]*w,py=y+p[1]*h;i?ctx.lineTo(px,py):ctx.moveTo(px,py)});ctx.closePath();ctx.stroke();
 if(puck.seen&&puck.raw){ctx.strokeStyle='#2bd96b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x+puck.raw[0]*w,y+puck.raw[1]*h,6,0,7);ctx.stroke()}
 ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);ctx.restore();return h;
};

// ================= Sound =================
let actx=null,muted=store.get('mute',false);
function audio(){if(!actx){try{actx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(actx&&actx.state==='suspended')actx.resume().catch(()=>{});return actx}
function tone(f,d,type,vol,when,slide){const a=audio();if(!a||muted)return;const t=a.currentTime+(when||0),o=a.createOscillator(),g=a.createGain();
 o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||0.2,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+0.02)}
function noise(d,vol){const a=audio();if(!a||muted)return;const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);
 const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=vol||0.3;s.connect(g);g.connect(a.destination);s.start()}
PT.sfx={
 tick(){tone(660,0.12,'square',0.12)},go(){tone(990,0.35,'square',0.15)},
 coin(){tone(988,0.08,'square',0.12);tone(1319,0.18,'square',0.12,0.07)},
 point(){tone(784,0.1,'triangle',0.2);tone(1175,0.14,'triangle',0.2,0.06)},
 hit(){noise(0.25,0.35);tone(140,0.25,'sawtooth',0.2,0,70)},
 miss(){tone(330,0.18,'triangle',0.2);tone(247,0.3,'triangle',0.2,0.15)},
 goal(){[0,0.02].forEach(w=>{tone(233,1.1,'sawtooth',0.12,w);tone(294,1.1,'sawtooth',0.1,w);tone(349,1.1,'sawtooth',0.08,w)});noise(1.2,0.12)},
 save(){noise(0.15,0.4);tone(200,0.2,'square',0.12,0,120)},
 shot(){noise(0.12,0.3);tone(500,0.12,'triangle',0.15,0,1200)},
 win(){[523,659,784,1047].forEach((f,i)=>tone(f,0.25,'triangle',0.18,i*0.12))}
};
function muteUI(){$('muteBtn').textContent=muted?'Ton aus':'Ton an'}muteUI();
$('muteBtn').onclick=()=>{muted=!muted;store.set('mute',muted);muteUI();audio()};

// ================= Profile =================
const PCOL=['#ffd23f','#2bd96b','#ff7a59','#5ec8ff','#c792ff','#ff6fa8'];
let profiles=store.get('profiles',[{id:'p1',name:'Spieler 1',c:0}]),active=store.get('active','p1');
if(!profiles.find(p=>p.id===active))active=profiles[0].id;
PT.profile=()=>profiles.find(p=>p.id===active)||profiles[0];
PT.getBest=key=>store.get('best_'+active+'_'+key,null);
let adding=false,confirmDel=false;
function renderProfiles(){
 const box=$('profiles');box.textContent='';
 profiles.forEach(p=>{const b=document.createElement('button');b.className='prof';b.setAttribute('aria-pressed',String(p.id===active));
  const i=document.createElement('i');i.style.background=PCOL[p.c%PCOL.length];i.textContent=(p.name.trim()[0]||'?').toUpperCase();
  const s=document.createElement('span');s.textContent=p.name;b.append(i,s);b.onclick=()=>{active=p.id;store.set('active',active);confirmDel=false;renderProfiles();PT.renderMenu&&PT.renderMenu()};box.append(b)});
 if(adding){const f=document.createElement('form');f.className='newp';const inp=document.createElement('input');inp.id='newName';inp.maxLength=16;inp.placeholder='Name';
  const ok=document.createElement('button');ok.className='go';ok.textContent='Anlegen';const no=document.createElement('button');no.type='button';no.textContent='Abbrechen';
  no.onclick=()=>{adding=false;renderProfiles()};
  f.onsubmit=e=>{e.preventDefault();const n=inp.value.trim();if(!n)return;const id='p'+Date.now();profiles.push({id,name:n,c:profiles.length});active=id;store.set('profiles',profiles);store.set('active',active);adding=false;renderProfiles();PT.renderMenu&&PT.renderMenu()};
  f.append(inp,ok,no);box.append(f);setTimeout(()=>inp.focus(),0)}
 else{const add=document.createElement('button');add.textContent='+ Spieler';add.onclick=()=>{adding=true;renderProfiles()};box.append(add);
  if(profiles.length>1){const del=document.createElement('button');del.textContent=confirmDel?('„'+PT.profile().name+'“ wirklich löschen?'):'Spieler löschen';
   if(confirmDel)del.style.borderColor='#ff4d4d';
   del.onclick=()=>{if(!confirmDel){confirmDel=true;renderProfiles();return}profiles=profiles.filter(p=>p.id!==active);active=profiles[0].id;store.set('profiles',profiles);store.set('active',active);confirmDel=false;renderProfiles();PT.renderMenu&&PT.renderMenu()};box.append(del)}}
}
PT.renderProfiles=renderProfiles;

// ================= Bildschirme =================
function show(id){['menu','setup','play'].forEach(s=>$(s).hidden=s!==id);if(id==='menu'&&PT.renderMenu)PT.renderMenu()}
PT.show=show;
$('toSetup').onclick=()=>show('setup');
$('toMenu').onclick=()=>show('menu');

// ================= Spielablauf =================
const pv=$('pv'),pctx2=pv.getContext('2d'),glc=$('gl');
let run=null,wake=null;
const STAR='<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="F" stroke="#0d1720" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const PRAISE=[['Nicht aufgeben!','Das wird!','Weiter üben!'],['Gut gemacht!','Weiter so!','Schön!'],['Stark!','Super gemacht!','Klasse!'],['Wahnsinn!','Weltklasse!','Unglaublich!']];
function setHud(l,c,r){$('hudL').textContent=l==null?'':l;$('hudC').textContent=c==null?'':c;$('hudR').textContent=r==null?'':r}
function banner(b,s){const el=$('banner');if(b==null){el.hidden=true;return}$('banB').textContent=b;$('banS').textContent=s||'';el.hidden=false}
function flash(text,color){const d=document.createElement('div');d.className='flash';d.textContent=text;d.style.color=color||'#fff';$('flashes').append(d);setTimeout(()=>d.remove(),950)}
function startMode(mode,opts){
 audio();
 $('result').hidden=true;$('flashes').textContent='';show('play');
 if(navigator.wakeLock&&!wake)navigator.wakeLock.request('screen').then(w=>{wake=w;w.addEventListener('release',()=>wake=null)}).catch(()=>{});
 const api={opts,sfx:PT.sfx,puck,hud:setHud,flash,banner,ctx:pctx2,canvas:pv,gl:glc,
  finish:res=>finish(res)};
 run={mode,opts,api,phase:'count',cd:3,lastTick:4,missing:0,paused:false};
 glc.style.display=mode.is3d?'block':'none';
 setHud('','','');
 mode.start(api);
}
PT.startMode=startMode;
function stopRun(){if(run&&run.mode.stop)run.mode.stop();run=null;banner(null);if(wake){wake.release().catch(()=>{});wake=null}}
$('quitBtn').onclick=()=>{stopRun();show('menu')};
$('rMenu').onclick=()=>{stopRun();show('menu')};
$('rAgain').onclick=()=>{const m=run.mode,o=run.opts;stopRun();startMode(m,o)};
function finish(res){
 if(!run||run.phase==='done')return;run.phase='done';banner(null);
 const key=run.mode.id+(run.mode.keyFor?run.mode.keyFor(run.opts):''),bk='best_'+active+'_'+key,old=store.get(bk,null);
 const better=old==null||(res.lowerBetter?res.value<old:res.value>old);
 const rec=res.value!=null&&better&&(old!=null||res.value>0);
 if(res.value!=null&&better)store.set(bk,res.value);
 const h=store.get('hist_'+active,[]);h.push({m:key,v:res.value,s:res.stars,d:Date.now()});store.set('hist_'+active,h.slice(-300));
 const st=clamp(res.stars|0,0,3),pr=PRAISE[st];
 $('rTitle').textContent=(rec?'Neuer Rekord!':pr[Math.random()*pr.length|0]);
 $('rStars').innerHTML=[0,1,2].map(i=>STAR.replace('F',i<st?'#ffd23f':'#2a3c4b')).join('');
 $('rScore').textContent=res.score;
 const L=$('rLines');L.textContent='';(res.lines||[]).forEach(t=>{const p=document.createElement('p');p.textContent=t;L.append(p)});
 const R=$('rRec');R.textContent='';
 if(rec){const s=document.createElement('span');s.className='rec';s.textContent=old==null?'Erster Rekord für '+PT.profile().name:'Vorher: '+(res.fmt?res.fmt(old):old);R.append(s)}
 else if(old!=null){const p=document.createElement('p');p.textContent='Rekord von '+PT.profile().name+': '+(res.fmt?res.fmt(old):old);R.append(p)}
 setTimeout(()=>{$('result').hidden=false;st>=2||rec?PT.sfx.win():PT.sfx.point()},500);
}
// Demo-Steuerung im Spiel: Finger = Puck
pv.addEventListener('pointerdown',ev=>{demoPointer(ev)});
pv.addEventListener('pointermove',ev=>{if(ev.pointerType==='mouse'||ev.buttons||ev.pressure>0)demoPointer(ev)});
function demoPointer(ev){if(!run||source!=='demo')return;const r=pv.getBoundingClientRect();const fr=run.mode.fieldRect?run.mode.fieldRect():null;
 if(fr)PT.setDemoCtrl((ev.clientX-r.left-fr.x)/fr.w,(ev.clientY-r.top-fr.y)/fr.h);else PT.setDemoCtrl((ev.clientX-r.left)/r.width,(ev.clientY-r.top)/r.height)}

function playFrame(dt){
 const [W,Hh]=sizeCanvas(pv,pctx2);pctx2.clearRect(0,0,W,Hh);
 const R=run;
 if(R.phase==='count'){
  R.cd-=dt;const n=Math.ceil(R.cd);if(n<R.lastTick&&n>0){R.lastTick=n;PT.sfx.tick()}
  banner(n>0?String(n):'Los!',R.mode.howto||'');
  if(R.cd<=0){R.phase='run';banner(null);PT.sfx.go();flash('Los!','#2bd96b')}
 }else if(R.phase==='run'){
  if(!puck.seen&&!R.mode.noPause){R.missing+=dt;if(R.missing>0.6){R.paused=true;banner('Pause','Kein Puck im Feld erkannt')}}
  else{R.missing=0;if(R.paused){R.paused=false;banner(null)}}
  if(!R.paused)R.mode.update(dt);
 }
 R.mode.draw(W,Hh,dt,R.phase);
 if(run){const iw=Math.min(W*0.18,170);PT.drawInset(pctx2,Math.max(10,(W-pv.clientWidth)+10),Hh-iw*0.75-12,iw)}
}

// ================= Hauptschleife =================
let lastT=0,frames=0,fpsT=0;
function frame(t){
 const dt=lastT?Math.min(0.05,(t-lastT)/1000):0;lastT=t;
 if(source==='demo')drawDemo(t);
 track();
 if(run&&!$('play').hidden)playFrame(dt);
 else if(!$('setup').hidden)drawSetup();
 frames++;if(t-fpsT>1000){$('cFps').textContent=Math.round(frames*1000/(t-fpsT))+' fps';frames=0;fpsT=t}
 for(const id of ['cPuck','mPuck']){const c=$(id);c.textContent=puck.seen?'Puck erkannt':'Kein Puck';c.className='chip'+(puck.seen?' ok':'')}
 requestAnimationFrame(frame);
}
PT.begin=()=>{renderProfiles();requestAnimationFrame(frame)};
})();
