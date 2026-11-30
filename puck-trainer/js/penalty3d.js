/* Puck Trainer – Penaltyschießen in 3D (Three.js) */
(function(){
'use strict';
const PT=window.PT,clamp=PT.clamp;
if(!window.THREE){return}
const T3=window.THREE;
const LEVEL={leicht:{gs:1.0,react:0.3,dive:1.6,reach:0.15,err:0.15,cover:0.33,name:'Torwart: Leicht'},mittel:{gs:1.6,react:0.2,dive:2.4,reach:0.3,err:0.08,cover:0.4,name:'Torwart: Mittel'},profi:{gs:2.2,react:0.12,dive:3.2,reach:0.5,err:0.03,cover:0.47,name:'Torwart: Profi'}};
const SHOTS=5,GOAL_W=1.83,GOAL_H=1.22;

let R=null; // three state (einmalig gebaut)
function mat(c,o){return new T3.MeshStandardMaterial(Object.assign({color:c,roughness:0.6,metalness:0.05},o||{}))}
function box(w,h,d,m){return new T3.Mesh(new T3.BoxGeometry(w,h,d),m)}
function adTexture(){const c=document.createElement('canvas');c.width=1024;c.height=128;const x=c.getContext('2d');
 const ads=[['PUCK TRAINER','#ffd23f','#0d1720'],['QUICK HANDS','#2bd96b','#06210f'],['KOPF HOCH!','#ff4d4d','#fff'],['TOR!','#3b82f6','#fff']];
 ads.forEach((a,i)=>{x.fillStyle=a[1];x.fillRect(i*256,0,256,128);x.fillStyle=a[2];x.font='bold 46px Fredoka, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(a[0],i*256+128,66)});
 const t=new T3.CanvasTexture(c);t.wrapS=T3.RepeatWrapping;t.repeat.set(3,1);return t}
function iceTexture(){const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');
 x.fillStyle='#eef6fa';x.fillRect(0,0,512,1024);
 // Linien: Torlinie bei z=0 -> Textur-y; Fläche 26 x 40 m, z von -8 bis 32
 const zy=z=>(z+8)/40*1024,xx=v=>(v+13)/26*512;
 x.fillStyle='#d62839';x.fillRect(0,zy(0)-3,512,6);x.fillStyle='#2f6fd6';x.fillRect(0,zy(7.5)-10,512,20);x.fillStyle='#d62839';x.fillRect(0,zy(17.5)-6,512,12);
 x.fillStyle='rgba(120,190,255,.55)';x.beginPath();x.arc(xx(0),zy(0),1.8/26*512,0,Math.PI);x.fill();x.strokeStyle='#d62839';x.lineWidth=3;x.stroke();
 x.strokeStyle='#d62839';x.lineWidth=4;[-6.7,6.7].forEach(v=>{x.beginPath();x.arc(xx(v),zy(5),4.5/26*512,0,7);x.stroke();x.fillStyle='#d62839';x.beginPath();x.arc(xx(v),zy(5),6,0,7);x.fill()});
 x.fillStyle='rgba(180,200,215,.25)';for(let i=0;i<500;i++)x.fillRect(Math.random()*512,Math.random()*1024,Math.random()*40,1);
 return new T3.CanvasTexture(c)}

function build(canvas){
 const renderer=new T3.WebGLRenderer({canvas,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
 if('outputEncoding' in renderer)renderer.outputEncoding=T3.sRGBEncoding;
 const scene=new T3.Scene();scene.background=new T3.Color('#0b1520');scene.fog=new T3.Fog('#0b1520',22,48);
 const camera=new T3.PerspectiveCamera(50,1,0.05,120);
 scene.add(new T3.HemisphereLight(0xffffff,0x3a4b5c,0.85));
 const sun=new T3.DirectionalLight(0xffffff,0.85);sun.position.set(3,12,8);scene.add(sun);
 // Eis
 const ice=new T3.Mesh(new T3.PlaneGeometry(26,40),new T3.MeshStandardMaterial({map:iceTexture(),roughness:0.18,metalness:0.05}));ice.rotation.x=-Math.PI/2;ice.position.z=12;scene.add(ice);
 // Banden
 const white=mat('#f4f6f8',{roughness:0.4}),yellow=mat('#ffd23f'),adm=new T3.MeshBasicMaterial({map:adTexture()});
 const back=box(26,1.1,0.2,white);back.position.set(0,0.55,-8);scene.add(back);
 const backAd=new T3.Mesh(new T3.PlaneGeometry(25,0.7),adm);backAd.position.set(0,0.6,-7.88);scene.add(backAd);
 [-13,13].forEach(sx=>{const b=box(0.2,1.1,40,white);b.position.set(sx,0.55,12);scene.add(b);const k=box(0.22,0.18,40,yellow);k.position.set(sx,0.09,12);scene.add(k);
  const ad=new T3.Mesh(new T3.PlaneGeometry(40,0.7),adm);ad.position.set(sx-Math.sign(sx)*0.12,0.6,12);ad.rotation.y=-Math.sign(sx)*Math.PI/2;scene.add(ad)});
 // Glas
 const glass=new T3.Mesh(new T3.PlaneGeometry(26,1.8),new T3.MeshStandardMaterial({color:'#bfe3ff',transparent:true,opacity:0.12}));glass.position.set(0,2,-8);scene.add(glass);
 // Tribüne + Publikum
 const stand=mat('#18242f');const st=box(30,6,10,stand);st.position.set(0,2.2,-13.5);scene.add(st);
 [-1,1].forEach(s=>{const sd=box(8,6,40,stand);sd.position.set(s*18,2.2,12);scene.add(sd)});
 const N=900,fan=new T3.InstancedMesh(new T3.BoxGeometry(0.38,0.5,0.3),new T3.MeshStandardMaterial({roughness:0.9}),N),dm=new T3.Object3D(),cols=['#d62839','#ffffff','#1d4ed8','#ffd23f','#2bd96b','#f2c9a0','#22313f'];
 const fans=[];
 for(let i=0;i<N;i++){let x,y,z;if(i<480){const row=i%8,col=(i/8|0);x=-14+col*0.47;y=1.6+row*0.55;z=-9+-(row*0.6)}else{const j=i-480,side=j%2?1:-1,row=(j>>1)%6,col=(j>>1)/6|0;x=side*(14.2+row*0.6);y=1.6+row*0.55;z=-6+col*0.95}
  dm.position.set(x,y,z);dm.updateMatrix();fan.setMatrixAt(i,dm.matrix);fan.setColorAt(i,new T3.Color(cols[(Math.random()*cols.length)|0]));fans.push([x,y,z,Math.random()*6])}
 scene.add(fan);
 // Tor
 const goal=new T3.Group(),red=mat('#e11d2e',{roughness:0.35,metalness:0.3}),r=0.03;
 const post=()=>new T3.Mesh(new T3.CylinderGeometry(r,r,GOAL_H,12),red);
 const pL=post();pL.position.set(-GOAL_W/2,GOAL_H/2,0);const pR=post();pR.position.set(GOAL_W/2,GOAL_H/2,0);
 const bar=new T3.Mesh(new T3.CylinderGeometry(r,r,GOAL_W,12),red);bar.rotation.z=Math.PI/2;bar.position.set(0,GOAL_H,0);goal.add(pL,pR,bar);
 const netM=new T3.MeshBasicMaterial({color:'#ffffff',wireframe:true,transparent:true,opacity:0.55});
 const netBack=new T3.Mesh(new T3.PlaneGeometry(GOAL_W,GOAL_H,14,9),netM);netBack.position.set(0,GOAL_H/2,-0.95);goal.add(netBack);
 const netTop=new T3.Mesh(new T3.PlaneGeometry(GOAL_W,0.95,14,6),netM);netTop.rotation.x=Math.PI/2;netTop.position.set(0,GOAL_H,-0.475);goal.add(netTop);
 [-1,1].forEach(s=>{const n=new T3.Mesh(new T3.PlaneGeometry(0.95,GOAL_H,6,9),netM);n.rotation.y=Math.PI/2;n.position.set(s*GOAL_W/2,GOAL_H/2,-0.475);goal.add(n)});
 const lamp=new T3.Mesh(new T3.SphereGeometry(0.16,16,12),new T3.MeshBasicMaterial({color:'#550000'}));lamp.position.set(0,2.6,-8.2);scene.add(lamp);
 scene.add(goal);
 // Torwart
 const gk=new T3.Group(),jersey=mat('#1d4ed8'),pad=mat('#ffffff',{roughness:0.5}),dark=mat('#0f1b2d');
 const padL=box(0.28,0.72,0.2,pad),padR=box(0.28,0.72,0.2,pad);padL.position.set(-0.17,0.36,0);padR.position.set(0.17,0.36,0);
 [padL,padR].forEach(p=>{const s=box(0.29,0.06,0.21,jersey);s.position.y=0.12;p.add(s)});
 const body=new T3.Group();const torso=box(0.66,0.62,0.38,jersey);torso.position.y=0;const stripe=box(0.67,0.08,0.39,mat('#ffffff'));stripe.position.y=-0.15;body.add(torso,stripe);
 const head=new T3.Mesh(new T3.SphereGeometry(0.17,20,16),mat('#ffffff',{roughness:0.3}));head.position.y=0.46;const cage=box(0.22,0.14,0.04,dark);cage.position.set(0,0.43,0.15);body.add(head,cage);
 const armL=box(0.14,0.42,0.16,jersey),armR=box(0.14,0.42,0.16,jersey);armL.position.set(-0.4,-0.05,0.05);armR.position.set(0.4,-0.05,0.05);body.add(armL,armR);
 const glove=new T3.Mesh(new T3.CylinderGeometry(0.16,0.16,0.09,20),mat('#ffd23f'));glove.rotation.x=Math.PI/2;glove.position.set(-0.5,-0.18,0.18);
 const blocker=box(0.08,0.38,0.27,mat('#ffffff'));blocker.position.set(0.5,-0.2,0.15);body.add(glove,blocker);
 body.position.y=0.98;
 const stick=new T3.Group(),wood=mat('#c8a46a');const paddle=box(0.07,0.55,0.03,wood);paddle.position.set(0.25,0.3,0.22);const blade=box(0.45,0.08,0.03,wood);blade.position.set(0.05,0.05,0.25);stick.add(paddle,blade);
 const shadow=new T3.Mesh(new T3.CircleGeometry(0.55,24),new T3.MeshBasicMaterial({color:'#000',transparent:true,opacity:0.18}));shadow.rotation.x=-Math.PI/2;shadow.position.y=0.005;
 gk.add(padL,padR,body,stick,shadow);gk.position.set(0,0,0.45);scene.add(gk);
 // Puck + Schläger des Spielers
 const puck=new T3.Mesh(new T3.CylinderGeometry(0.038,0.038,0.026,24),mat('#111111',{roughness:0.5}));puck.position.y=0.013;scene.add(puck);
 const myStick=new T3.Group();const myBlade=box(0.32,0.07,0.025,mat('#1b1b1b'));const tape=box(0.2,0.072,0.027,mat('#ffffff'));tape.position.x=0.03;myBlade.add(tape);myBlade.position.set(0.06,0.035,0.11);
 const shaft=box(0.03,0.5,0.03,mat('#ff4d4d'));shaft.position.set(0.2,0.2,0.2);shaft.rotation.x=-0.9;shaft.rotation.z=-0.3;myStick.add(myBlade,shaft);scene.add(myStick);
 // Zielring
 const aim=new T3.Mesh(new T3.RingGeometry(0.1,0.17,28),new T3.MeshBasicMaterial({color:'#2bd96b',transparent:true,opacity:0.9,depthTest:false}));aim.renderOrder=5;aim.position.set(0,0.35,0.03);scene.add(aim);
 // Konfetti
 const conf=[];const cg=new T3.PlaneGeometry(0.06,0.04);const ccols=['#ffd23f','#ff4d4d','#2bd96b','#5ec8ff','#ffffff'];
 for(let i=0;i<120;i++){const m=new T3.Mesh(cg,new T3.MeshBasicMaterial({color:ccols[i%5],side:T3.DoubleSide}));m.visible=false;scene.add(m);conf.push({m,v:new T3.Vector3(),life:0})}
 return {aim,renderer,scene,camera,gk,body,padL,padR,glove,blocker,head,puck,myStick,netBack,lamp,conf,fan,fans,dm,w:0,h:0};
}

PT.register({
 id:'penalty',group:'game',is3d:true,noPause:true,title:'Penaltyschießen 3D',skill:'Täusche den Torwart mit schnellem Dribbling, dann schnell nach vorne ziehen = Schuss!',
 howto:'Links–rechts täuschen, dann Puck schnell nach vorne ziehen!',
 options:[{key:'lv',choices:[['leicht','Leicht'],['mittel','Mittel'],['profi','Profi']],def:'leicht'}],
 keyFor:o=>'_'+o.lv,fmt:v=>v+' Tore',
 art:'<svg viewBox="0 0 300 110" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1520"/><stop offset=".55" stop-color="#22313f"/><stop offset=".56" stop-color="#e6f1f6"/></linearGradient></defs><rect width="300" height="110" fill="url(#pa)"/><path d="M95 62V22h110v40" fill="none" stroke="#e11d2e" stroke-width="6"/><path d="M100 26h100M100 36h100M100 46h100M100 56h100M115 24v38M135 24v38M155 24v38M175 24v38M195 24v38" stroke="#fff" stroke-width="1" opacity=".5"/><rect x="138" y="38" width="26" height="24" rx="4" fill="#1d4ed8"/><circle cx="151" cy="31" r="8" fill="#fff"/><rect x="128" y="50" width="12" height="16" fill="#fff"/><rect x="162" y="50" width="12" height="16" fill="#fff"/><ellipse cx="190" cy="92" rx="14" ry="6" fill="#111"/></svg>',
 start(api){
  this.api=api;this.L=LEVEL[api.opts.lv]||LEVEL.leicht;
  if(!R){try{R=build(api.gl)}catch(e){R=null}}
  if(!R){api.finish({value:null,score:'3D wird auf diesem Gerät nicht unterstützt',stars:0});return}
  this.shots=0;this.goals=0;this.log=[];this.newAttempt();
 },
 stop(){},
 newAttempt(){
  this.st='approach';this.pz=12.5;this.px=0;this.gx=0;this.gtx=0;this.bf=0;this.lean=0;this.hist=[];this.t=0;this.res=null;this.resT=0;this.shot=null;this.armT=0;
  R.netBack.position.z=-0.95;R.netBack.scale.set(1,1,1);R.conf.forEach(c=>{c.m.visible=false;c.life=0});
  this.hudUpd();
 },
 hudUpd(){this.api.hud('Tore '+this.goals,'Schuss '+Math.min(SHOTS,this.shots+1)+'/'+SHOTS,this.L.name.replace('Torwart: ',''))},
 update(dt){
  const a=this.api,p=a.puck.pos,L=this.L;this.t+=dt;
  if(this.st==='approach'){
   if(!p){this.wait=true;return}this.wait=false;
   const tgt=(clamp(p[0],0,1)-0.5)*3.4;this.px+=(tgt-this.px)*Math.min(1,dt*14);
   this.pz-=1.9*dt;this.armT+=dt;
   this.hist.push([this.t,this.px]);while(this.hist.length&&this.t-this.hist[0][0]>0.6)this.hist.shift();
   const lagged=(this.hist.find(h=>this.t-h[0]<=L.react)||this.hist[this.hist.length-1])[1];
   this.gtx=clamp(lagged*0.42,-0.6,0.6);
   const dv=clamp(this.gtx-this.gx,-L.gs*dt,L.gs*dt);this.gx+=dv;this.lean+=((dv/dt)*0.12-this.lean)*Math.min(1,dt*8);
   if(this.pz<10.8&&this.armT>0.5&&a.puck.vel[1]<-1.0)this.shoot(-a.puck.vel[1],a.puck.vel[0]);
   else if(this.pz<=3.0){this.result('poke')}
  }else if(this.st==='shot'){
   const s=this.shot;s.t+=dt;const k=clamp(s.t/s.dur,0,1);
   R.puck.position.set(s.x0+(s.tx-s.x0)*k,0.013+(s.ty-0.013)*k+Math.sin(k*Math.PI)*s.arc,s.z0*(1-k));
   if(s.t>L.react){const want=clamp(clamp(s.tx+s.err,-0.95,0.95),s.g0-L.reach,s.g0+L.reach),dv=clamp(want-this.gx,-L.dive*dt,L.dive*dt);this.gx+=dv;this.lean+=(clamp((want-this.gx)*2.2,-0.6,0.6)-this.lean)*Math.min(1,dt*10);if(s.ty<0.55)this.bf=Math.min(1,this.bf+dt*6)}
   if(k>=1)this.decide();
  }else if(this.st==='result'){
   this.resT+=dt;
   for(const c of R.conf){if(c.life<=0)continue;c.life-=dt;c.v.y-=6*dt;c.m.position.addScaledVector(c.v,dt);c.m.rotation.x+=dt*8;c.m.rotation.y+=dt*5;if(c.life<=0)c.m.visible=false}
   if(this.res==='goal'){const f=Math.max(0,1-this.resT*1.5);R.netBack.position.z=-0.95-0.25*f;R.lamp.material.color.set(Math.floor(this.resT*6)%2?'#550000':'#ff2a2a')}
   if(this.resT>2.2){this.shots++;if(this.shots>=SHOTS)this.end();else this.newAttempt()}
  }
 },
 shoot(fs,ls){
  const power=clamp(fs,1,4),tx=clamp(this.px*0.75+clamp(ls*3.4,-3,3)*0.03,-1.25,1.25),ty=clamp(0.08+(power-1.0)*0.42,0.05,1.15);
  const z0=this.pz-0.55,dur=clamp(z0/(17+power*4),0.25,0.6);
  this.shot={t:0,dur,x0:this.px+0.05,z0,tx,ty,arc:0.08+ty*0.15,err:(Math.random()*2-1)*this.L.err,g0:this.gx};
  this.st='shot';this.api.sfx.shot();
 },
 decide(){
  const s=this.shot,ax=Math.abs(s.tx),half=GOAL_W/2;
  if(ax>half+0.02){this.result(ax<half+0.09?'post':'wide');return}
  const cover=this.L.cover*(s.ty<0.55?1.1:0.9)*(0.85+0.3*this.bf);
  this.result(Math.abs(s.tx-this.gx)<cover?'save':'goal');
 },
 result(r){
  const a=this.api;this.st='result';this.res=r;this.resT=0;this.log.push(r);
  if(r==='goal'){this.goals++;a.flash('TOR!','#ffd23f');a.sfx.goal();
   R.conf.forEach(c=>{c.m.visible=true;c.life=1.6+Math.random()*0.8;c.m.position.set((Math.random()-0.5)*2,1.6+Math.random(),-0.5);c.v.set((Math.random()-0.5)*5,2+Math.random()*4,1+Math.random()*4)})}
  else if(r==='save'){a.flash('Gehalten!','#5ec8ff');a.sfx.save()}
  else if(r==='post'){a.flash('Pfosten!','#ff7a59');a.sfx.hit()}
  else if(r==='wide'){a.flash('Daneben!','#ff7a59');a.sfx.miss()}
  else {a.flash('Zu spät!','#ff7a59');a.sfx.miss()}
  this.hudUpd();a.hud('Tore '+this.goals,'Schuss '+Math.min(SHOTS,this.shots+1)+'/'+SHOTS,this.L.name.replace('Torwart: ',''));
 },
 end(){
  const g=this.goals,st=[1,3,5].filter(x=>g>=x).length,cnt=k=>this.log.filter(x=>x===k).length;
  const lines=[cnt('save')+'× gehalten',cnt('post')+cnt('wide')?(cnt('post')+cnt('wide'))+'× daneben/Pfosten':'',cnt('poke')?cnt('poke')+'× zu spät geschossen':''].filter(Boolean);
  if(g===SHOTS)lines.unshift('Alle Schüsse drin – probier die nächste Torwart-Stufe!');
  this.api.finish({value:g,score:g+' von '+SHOTS+' Toren',stars:st,fmt:v=>v+' Tore',lines});
 },
 draw(W,H){
  if(!R)return;const r=R,a=this.api;
  const cw=a.gl.clientWidth,ch=a.gl.clientHeight;
  if(cw!==r.w||ch!==r.h){r.w=cw;r.h=ch;r.renderer.setSize(cw,ch,false);r.camera.aspect=cw/Math.max(1,ch);r.camera.updateProjectionMatrix()}
  const t=performance.now()/1000;
  // Torwart
  const bf=this.st==='shot'||this.st==='result'?this.bf:Math.max(0,(this.bf||0)-0.05);if(this.st==='approach')this.bf=0;
  r.gk.position.x=this.gx;r.gk.rotation.z=-(this.lean||0)*0.5;
  r.padL.rotation.z=bf*1.25;r.padR.rotation.z=-bf*1.25;r.padL.position.set(-0.17-bf*0.32,0.36-bf*0.22,0);r.padR.position.set(0.17+bf*0.32,0.36-bf*0.22,0);
  r.body.position.y=0.98-bf*0.42+Math.sin(t*3)*0.01;
  const reach=this.st==='shot'&&this.shot?clamp(this.shot.ty,0,1.1):0;r.glove.position.y=-0.18+reach*0.35;r.blocker.position.y=-0.2+reach*0.2;
  // Puck + eigener Schläger
  if(this.st==='approach'){r.puck.position.set(this.px,0.013,this.pz)}
  r.myStick.position.set(this.st==='approach'?this.px-0.12+Math.sin(t*9)*0.04:this.px-0.12,0,this.st==='approach'?this.pz:this.pz-0.1);
  // Zielring
  if(this.st==='approach'){const ax=clamp(this.px*0.75,-1.25,1.25),open=Math.abs(ax)<GOAL_W/2-0.02&&Math.abs(ax-this.gx)>=this.L.cover+this.L.reach;r.aim.visible=true;r.aim.position.x=ax;r.aim.scale.setScalar(1+0.08*Math.sin(t*8));
   r.aim.material.color.set(Math.abs(ax)>=GOAL_W/2-0.02?'#ff7a59':open?'#2bd96b':'#ff4d4d');this.aimOpen=open}else r.aim.visible=false;
  // Kamera
  const bob=this.st==='approach'?Math.sin(t*7)*0.025:0;
  r.camera.position.set(this.px*0.6,1.25+bob,this.pz+1.9);r.camera.lookAt(this.px*0.3,0.12,this.pz-4.5);
  // Publikum hüpft beim Tor
  if(this.st==='result'&&this.res==='goal'){r.fans.forEach((f,i)=>{if(i%3)return;r.dm.position.set(f[0],f[1]+Math.abs(Math.sin(t*9+f[3]))*0.18,f[2]);r.dm.updateMatrix();r.fan.setMatrixAt(i,r.dm.matrix)});r.fan.instanceMatrix.needsUpdate=true}
  else if(this.st!=='result')r.lamp.material.color.set('#550000');
  r.renderer.render(r.scene,r.camera);
  // 2D-Hinweise
  const c=a.ctx;c.textAlign='center';c.textBaseline='middle';
  if(this.st==='approach'){
   const ready=this.pz<10.8,txt=this.wait?'Puck nicht erkannt':ready?(this.aimOpen?'Frei! Puck schnell nach vorne = Schuss':'Zielring rot – erst täuschen!'):'Täuschen: Puck links–rechts bewegen';
   c.font='700 '+Math.round(Math.max(18,H*0.045))+'px Fredoka,sans-serif';const w=c.measureText(txt).width+40,y=Math.max(100,H*0.2);
   c.fillStyle=ready?'rgba(255,77,77,'+(0.75+0.2*Math.sin(t*10))+')':'rgba(13,23,32,.75)';c.beginPath();c.roundRect?c.roundRect(W/2-w/2,y-H*0.035-8,w,H*0.07+16,14):c.rect(W/2-w/2,y-H*0.035-8,w,H*0.07+16);c.fill();
   c.fillStyle='#fff';c.fillText(txt,W/2,y);
   const bw=Math.min(W*0.4,360),bx=W/2-bw/2,by=y+H*0.035+16,k=clamp((12.5-this.pz)/9.5,0,1);
   c.fillStyle='rgba(255,255,255,.2)';c.fillRect(bx,by,bw,6);c.fillStyle='#ffd23f';c.fillRect(bx,by,bw*k,6);c.fillStyle='#ff4d4d';c.fillRect(bx+bw*((12.5-10.8)/9.5),by-4,3,14);
  }
 }
});
})();
