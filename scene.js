// 왼쪽 화면 그리기: 던전 단면(home), 병영(army), 층 지도(foes). 전투 배경도 여기 있습니다.
const Scene=(()=>{
const C=Core,cv=document.getElementById('cv'),c=cv.getContext('2d'),W=960,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const IM={};const img=n=>{if(!IM[n]){const i=new Image();i.src='img/'+n;IM[n]=i}return IM[n]};
const ok=i=>i.complete&&i.naturalWidth>0;
const SPR={spear:'spear',shield:'shield',venom:'venom',witch:'shaman',shadow:'shadow',healer:'healer',guard:'guard',kobold:'kobold',bone:'bone',dwarf:'dwarf',orc:'orc',harpy:'harpy',human:'human',smith:'smith',envoy:'envoy',worker:'worker',elite:'elite',chief:'chief',pale:'pale',thrall:'thrall',weaver:'weaver',mino:'mino',golem:'golem',ghost:'ghost',imp:'imp',drake:'drake',moth:'moth',valet:'valet',shade:'shade',lord:'lord'};
const MS=['maid','butler','strat','chanc'];
const spr=(k,t)=>img((t===4?'supreme':t===3?'general':t===2&&C.LAMIA.includes(k)?'hero':SPR[k])+'.png');
for(const k of[...Object.values(SPR),'hero','general','supreme',...MS])img(k+'.png');
const COL={me:'#7d63c9',kob:'#7f9a3e',und:'#b9b7c4',dwa:'#c4843a',orc:'#b23a34',har:'#4b3a86',pal:'#c9d2e6',vam:'#a02a44',spi:'#7a4f9e',min:'#a8713f',gol:'#5f8296',bel:'#6d68a8',gra:'#c0563a',iol:'#b3ad86',nok:'#c23a68'};
function put(x,i,cx,by,s,flip,white){if(!ok(i))return;const w=i.naturalWidth*s,h=i.naturalHeight*s;x.imageSmoothingEnabled=false;x.save();x.translate(Math.round(cx),Math.round(by));if(flip)x.scale(-1,1);if(white)x.filter='brightness(2.2)';x.drawImage(i,Math.round(-w/2),Math.round(-h),w,h);x.restore()}
let view='home',H=620,K=1.6,N={},sig='',back=null,front=null,sel=null,men=[],mapSig='',own=[];
const font=(p,b)=>{c.font=`${b?700:600} ${Math.round(p*K)}px "IBM Plex Sans KR",sans-serif`};
function text(x,s,px,py,p,col='#f4ece6',al='center'){font(p);x.font=c.font;x.textAlign=al;x.lineWidth=4*K/1.6;x.strokeStyle='#150f1acc';x.lineJoin='round';x.strokeText(s,px,py);x.fillStyle=col;x.fillText(s,px,py)}
function size(){const w=cv.clientWidth||600;K=Math.max(1.1,W/w);H=view==='home'?(K>2?780:640):540;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}sig='';}
// 돌벽: 2픽셀 단위 도트 벽돌
let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function wall(x,X,Y,w,h,base){const u=2;seed=Math.round(X*7+Y*13)+5;x.fillStyle=base;x.fillRect(X,Y,w,h);for(let r=0;r<h/18;r++){const o=r%2?22:0;for(let q=-1;q<w/44+1;q++){const a=X+q*44+o,b=Y+r*18,l=Math.max(X,a),e=Math.min(X+w,a+42),t=Math.min(Y+h,b+16);if(e<=l||t<=b)continue;x.fillStyle=`rgba(${rnd()<.5?'255,220,200':'10,0,20'},${rnd()*.09})`;x.fillRect(l,b,e-l,t-b)}x.fillStyle='rgba(8,0,14,.35)';x.fillRect(X,Math.min(Y+h-u,Y+r*18+16),w,u)}}
const px=(x,col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(Math.round(a/2)*2,Math.round(b/2)*2,Math.round(w/2)*2||2,Math.round(h/2)*2||2)};
// 시설마다 레벨이 오르면 물건이 늘어납니다
const PROP={
 mine(x,r,l){for(let i=0;i<3+l;i++){const a=r.x+12+i*(r.w-40)/(3+l),h=16+(i*37%22)+l*2,b=r.f-h;px(x,'#2b6f9e',a,b,14,h);px(x,'#6fc6ee',a+2,b+4,6,h-6);px(x,'#d6f6ff',a+4,b+4,2,8)}},
 haul(x,r,l){px(x,'#6b5a52',r.x+6,r.f-4,r.w-12,4);for(let i=0;i<r.w/18-1;i++)px(x,'#4a3328',r.x+10+i*18,r.f-2,8,6);for(let i=0;i<Math.min(3,1+l/3);i++){const a=r.x+16+i*54;px(x,'#7a4f2e',a,r.f-26,38,18);px(x,'#9c6b3f',a,r.f-26,38,4);px(x,'#7fd0f0',a+6,r.f-32,10,6);px(x,'#7fd0f0',a+20,r.f-34,10,8);px(x,'#2a2026',a+4,r.f-8,8,8);px(x,'#2a2026',a+26,r.f-8,8,8)}},
 smelt(x,r,l){if(!l)return px(x,'#4a3c46',r.x+r.w/2-26,r.f-20,52,20);const a=r.x+r.w/2-30;px(x,'#594852',a,r.f-64-l*2,60,64+l*2);px(x,'#75606c',a,r.f-64-l*2,60,6);px(x,'#ffb04a',a+16,r.f-30,28,24);px(x,'#fff0a8',a+22,r.f-20,16,14);px(x,'#3c3038',a+20,r.f-84-l*2,20,20)},
 store(x,r,l){for(let i=0;i<2+l;i++){const a=r.x+10+(i%4)*34,b=r.f-28-Math.floor(i/4)*28;px(x,'#8a5a32',a,b,30,26);px(x,'#b27d48',a,b,30,4);px(x,'#5c3a20',a+12,b,4,26)}},
 well(x,r,l){const w=Math.min(r.w-24,60+l*10),a=r.x+(r.w-w)/2;px(x,'#6d5c72',a,r.f-18,w,18);px(x,'#b06be0',a+6,r.f-16,w-12,8);px(x,'#e6bcff',a+16,r.f-14,w/3,2);for(let i=0;i<l;i++)px(x,'#d9a3f5',a+12+i*(w-24)/l,r.f-34-(i*29%26),4,4)},
 farm(x,r,l){for(let i=0;i<3+l;i++){const a=r.x+8+i*(r.w-26)/(3+l),h=14+(i*23%16);px(x,'#e8dcc4',a+6,r.f-h,6,h);px(x,i%2?'#c9843e':'#b8505e',a,r.f-h-10,18,10);px(x,'#f6e0c0',a+4,r.f-h-8,4,2)}},
 dorm(x,r,l){for(let i=0;i<Math.min(3,1+Math.ceil(l/2));i++){const a=r.x+10+i*50;px(x,'#7a4f2e',a,r.f-18,44,14);px(x,'#a8283f',a+14,r.f-24,30,8);px(x,'#f0e6da',a+2,r.f-24,12,8)}},
 nest(x,r,l){const n=2+Math.min(5,l),w=n*22,a=r.x+(r.w-w)/2;px(x,'#a07a3c',a-6,r.f-10,w+12,10);for(let i=0;i<n;i++){px(x,'#b9d0b0',a+i*22+2,r.f-30,16,22);px(x,'#e6f2da',a+i*22+4,r.f-32,10,8)}},
 train(x,r,l){if(!l)return px(x,'#4a3c46',r.x+r.w/2-16,r.f-6,32,6);for(let i=0;i<Math.min(3,1+Math.floor(l/2));i++){const a=r.x+24+i*52;px(x,'#7a4f2e',a+8,r.f-44,6,44);px(x,'#c9a468',a-2,r.f-42,26,18);px(x,'#d8b87e',a+4,r.f-56,14,14)}}};
const TINT={mine:'#3a3a52',haul:'#43363e',smelt:'#4a3236',store:'#46382f',well:'#3e3052',farm:'#3c3a34',dorm:'#4a3440',nest:'#3a4640',train:'#463432'};
function layout(){const g=10,ty=Math.round(H*.05),th=Math.round(H*.2),r1=['mine','haul','smelt','store'],r2=['well','farm','dorm','nest','train'],y1=ty+th+g*2,rh=(H-y1-g*2)/2;N={};
 const cw=(W-g*7)/6;['in','s0','s1','s2','s3','core'].forEach((k,i)=>N[k]={x:g+i*(cw+g),y:ty,w:cw,h:th});r1.forEach((k,i)=>{const w=(W-g*5)/4;N[k]={x:g+i*(w+g),y:y1,w,h:rh}});r2.forEach((k,i)=>{const w=(W-g*6)/5;N[k]={x:g+i*(w+g),y:y1+rh+g,w,h:rh}});for(const k in N)N[k].f=N[k].y+N[k].h-14}
function home(t){const S=C.S,s=JSON.stringify([S.rm,S.slot,S.core,S.raid&&S.raid.day,S.job,S.wk,S.spec.length,C.armyMax(),C.armyN(),H,K]);
 if(s!==sig){sig=s;layout();back=document.createElement('canvas');back.width=W;back.height=H;const x=back.getContext('2d');x.fillStyle='#120d17';x.fillRect(0,0,W,H);
  wall(x,N.in.x,N.in.y,W-20,N.in.h,S.raid?'#4e2a30':'#3d2f42');px(x,'#5a4a58',N.in.x,N.in.f,W-20,14);
  ['in','s0','s1','s2','s3'].forEach((k,i)=>{if(i)px(x,'#241a2a',N[k].x-10,N[k].y,8,24)});
  S.slot.forEach((o,i)=>{const n=N['s'+i];if(o&&o.t==='spike')for(let q=0;q<4+o.l;q++){const a=n.x+16+q*14;for(let v=0;v<4;v++)px(x,v?'#b9c0c8':'#eef4f6',a+v,n.f-14+v*4,8-v*2>2?2+v*2:8,4)}if(o&&o.t==='fog')for(let q=0;q<5+o.l;q++){x.fillStyle='rgba(134,214,120,.22)';x.beginPath();x.arc(n.x+16+q*20,n.f-14-(q*17%30),18,0,7);x.fill()}if(o&&o.t==='post'){px(x,'#7a4f2e',n.x+n.w/2-22,n.f-52,44,8);px(x,'#7a4f2e',n.x+n.w/2-18,n.f-44,6,44);px(x,'#7a4f2e',n.x+n.w/2+12,n.f-44,6,44);px(x,'#ffc45a',n.x+n.w/2-4,n.f-66,8,12)}});
  const q=N.core;px(x,'#2a1420',q.x+q.w/2-30,q.f-70,60,70);px(x,'#c22f45',q.x+q.w/2-16,q.f-62,32,44);px(x,'#ff8d86',q.x+q.w/2-8,q.f-54,12,20);
  for(const k in TINT){const n=N[k];wall(x,n.x,n.y,n.w,n.h,TINT[k]);px(x,'#5e4c56',n.x,n.f,n.w,14);px(x,'#786270',n.x,n.f,n.w,2);if(S.rm[k]!==undefined)PROP[k](x,n,S.rm[k]);if(!S.rm[k]){x.fillStyle='rgba(12,6,16,.45)';x.fillRect(n.x,n.y,n.w,n.h)}}
  front=document.createElement('canvas');front.width=W;front.height=H;const y=front.getContext('2d');const lab=(k,a,b)=>{const n=N[k];text(y,a,n.x+n.w/2,n.y+14*K,12.5);if(b)text(y,b,n.x+n.w/2,n.y+28*K,11.5,'#d9c9b4')};
  lab('in','입구',S.raid?`침입 ${Math.max(0,S.raid.day-S.day)}일 뒤`:'');S.slot.forEach((o,i)=>lab('s'+i,o?C.TRAP[o.t].n.split(' ').pop():'빈 길목',o?'Lv.'+o.l:''));lab('core','핵',S.core+'%');
  for(const k in TINT)lab(k,C.ROOM[k].n,S.rm[k]?`Lv.${S.rm[k]}${S.job[k]!==undefined?` · ${S.job[k]}명`:k==='nest'?` · ${C.armyN()}/${C.armyMax()}`:k==='dorm'?` · ${C.wkAll()}/${C.wkMax()}`:k==='smelt'&&C.smiths()?` · 대장장이 ${C.smiths()}`:''}`:'아직 없음')}
 c.drawImage(back,0,0);const q=reduce?0:t/1000,sc=K>2?3:2;
 const PA={mine:['mine','haul','smelt','store'],well:['well','store'],farm:['farm','store']},mid=(k)=>[N[k].x+N[k].w/2,N[k].f+4];
 const draw=[];for(const k in PA){const JW=S.ws.filter(w=>w.job===k);for(let i=0;i<JW.length;i++){const P=PA[k].map(mid),L=P.length-1;let u=((q*.07*(1+S.rm.haul*.1)+i/S.job[k]+(k==='farm'?.3:0))%1);let x,y,f=0,car=0,bob=0;
  if(u<.34){x=N[k].x+26+((i*47)%(N[k].w-52));y=N[k].f+4;bob=Math.abs(Math.sin(q*6+i))*4;f=i%2}else{let v=(u-.34)/.66*2;const bk=v>1;if(bk)v=2-v;const z=v*L,a=Math.min(L-1,Math.floor(z)),m=z-a;x=P[a][0]+(P[a+1][0]-P[a][0])*m;y=P[a][1]+(P[a+1][1]-P[a][1])*m;f=(P[a+1][0]<P[a][0])!==bk;car=!bk;bob=Math.abs(Math.sin(q*9+i))*2}
  draw.push([y,()=>{put(c,spr(C.WR[JW[i].r].k),x,y-bob,sc,f);if(car){px(c,{mine:'#6fc6ee',well:'#c98bee',farm:'#e0a85a'}[k],x-7,y-bob-34*sc-8,14,12)}}])}}
 S.ws.filter(w=>!w.job).slice(0,6).forEach((w,i)=>put(c,spr(C.WR[w.r].k),N.dorm.x+30+i*28,N.dorm.f+4,sc,i%2));
 S.spec.forEach((s,i)=>{const n=s.k==='smith'?N.smelt:N.core;if(s.at)return;put(c,spr(s.k),n.x+30+(i%3)*30,n.f+4-(s.k==='smith'?Math.abs(Math.sin(q*5+i))*4:0),sc)});
 draw.sort((a,b)=>a[0]-b[0]).forEach(d=>d[1]());
 const A=C.fit().slice().sort((a,b)=>a.t-b.t).slice(-16);A.forEach((m,i)=>{const x0=N.s0.x+20,x1=N.core.x-30,ph=q*.05+i*.618,d=Math.floor(ph)%2,u=ph%1,x=x0+(d?1-u:u)*(x1-x0);put(c,spr(m.k,m.t),x,N.in.f+6,m.t===4?1:sc>2?2:1.5,d)});
 const z=N.core;if(!S.lord.out)put(c,spr('lord'),z.x+z.w*.72,z.f+10,sc>2?1.5:1);put(c,img(MS[S.sec.lv-1]+'.png'),z.x+z.w*.26,z.f+10,sc>2?2:1.5);c.drawImage(front,0,0)}
// 병영
function army(t){const S=C.S,b=img('barracks.webp');if(ok(b)){c.imageSmoothingEnabled=true;c.drawImage(b,0,0)}else{c.fillStyle='#3d2f42';c.fillRect(0,0,W,H)}const q=reduce?0:t/1000;
 const L=S.men.slice().sort((a,b)=>a.t-b.t||a.id-b.id),bed=L.filter(m=>m.hurt),A=L.filter(m=>!m.hurt),lo=A.filter(m=>m.t<2),hi=A.filter(m=>m.t>1);men=[];const s=K>2?3:2,cols=K>2?9:12,rows=Math.max(1,Math.ceil(lo.length/cols)),gy=Math.min(46,(K>2?130:130)/rows);
 lo.forEach((m,i)=>{const r=Math.floor(i/cols),n=Math.min(cols,lo.length-r*cols),x=W/2+((i%cols)-(n-1)/2)*(W-120)/cols+(r%2)*18,y=318+r*gy;men.push([m,x,y,s])});
 hi.forEach((m,i)=>men.push([m,300+i*(W-420)/Math.max(3,hi.length),492,m.t===4?2:3]));bed.forEach((m,i)=>men.push([m,70+(i%4)*62,268+Math.floor(i/4)*40,2]));
 if(!S.lord.out)put(c,spr('lord'),150,520,2);put(c,img(MS[S.sec.lv-1]+'.png'),56,512,2);
 men.sort((a,b)=>a[2]-b[2]);for(const[m,x,y,z]of men){const v=m.hurt?0:Math.abs(Math.sin(q*2.2+m.id*1.7))*3;c.fillStyle='rgba(10,2,14,.35)';c.beginPath();c.ellipse(x,y-3,15*z,4*z,0,0,7);c.fill();if(sel===m.id){c.strokeStyle='#ffd36a';c.lineWidth=5;c.beginPath();c.ellipse(x,y-4,18*z,5.5*z,0,0,7);c.stroke()}if(m.hurt)c.globalAlpha=.6;put(c,spr(m.k,m.t),x,y-v,z,(m.id*7)%5<2&&m.t<2);c.globalAlpha=1;
  const h=(m.t===4?66:m.k==='guard'&&m.t<2?40:32)*z;if(m.t===1)for(let i=0;i<2;i++)px(c,'#ffd36a',x-6+i*8,y-h-6,6,6);if(C.ready(m)){const o=Math.sin(q*5)*4;c.fillStyle='#ffd36a';c.strokeStyle='#2a1420';c.lineWidth=4;c.beginPath();c.moveTo(x,y-h-34+o);c.lineTo(x+15,y-h-16+o);c.lineTo(x+6,y-h-16+o);c.lineTo(x+6,y-h-4+o);c.lineTo(x-6,y-h-4+o);c.lineTo(x-6,y-h-16+o);c.lineTo(x-15,y-h-16+o);c.closePath();c.stroke();c.fill()}
  if(sel===m.id||m.t>1)text(c,m.n,x,y+13*K*.9,12,m.loy<30?'#ff9d8f':'#ffe9c4')}
 if(!S.men.length)text(c,'병영이 비어 있습니다',W/2,380,15)}
// 층 지도: 세력이 클수록 땅이 넓어집니다
const CAP={me:[430,430],kob:[170,400],und:[150,150],dwa:[430,120],orc:[740,400],har:[770,140]},GX=48,GY=27,CS=20;let press=null;
function terr(){const S=C.S,P=[['me',C.might()]];for(const f of S.foe)if(f.st!=='gone'&&f.st!=='absorb')P.push([f.id,C.fm(f)]);const s=JSON.stringify([P,S.foe.map(f=>f.st)]);if(s===mapSig)return;mapSig=s;own=[];const pt=[];for(const[p,m]of P)pt.push([p,...CAP[p],Math.pow(Math.max(40,m),.62)]);for(const f of S.foe)if(f.st==='absorb')pt.push(['me',...CAP[f.id],Math.pow(120,.62)]);
 for(let y=0;y<GY;y++)for(let x=0;x<GX;x++){const X=x*CS+10,Y=y*CS+10;let b=null,bd=1e9;for(const[p,cx,cy,w]of pt){const d=Math.hypot((X-cx),(Y-cy)*1.15)/w+Math.sin(x*1.7+y*.9)*.12;if(d<bd){bd=d;b=p}}own.push(X<36||X>924||Y<34||Y>506||bd>6.4?null:b)}}
// 2막 지도: 구역마다 주인의 색으로 칠합니다
let rsel=null,sig2='',own2=[];const VR=()=>{if(own2.length)return;const R=Object.values(C.REG);for(let y=0;y<GY;y++)for(let x=0;x<GX;x++){const X=x*CS+10,Y=y*CS+10;let b=null,bd=1e9;for(const r of R){const d=Math.hypot(X-r.x,(Y-r.y)*1.2)*(r.t==='cap'?.86:1)+Math.sin(x*1.9+y*1.3)*7;if(d<bd){bd=d;b=r.id}}own2.push(X<30||X>930||Y<30||Y>512?null:b)}};
const RI=(x,y,t)=>{const p=(...a)=>px(c,...a);c.fillStyle='rgba(12,6,16,.55)';c.fillRect(x-13,y-13,26,26);if(t==='gem'){p('#6fc6ee',x-6,y-7,5,14);p('#bfeaff',x-1,y-10,5,17);p('#4a93c4',x+4,y-3,4,10)}else if(t==='mana'){p('#8a55c0',x-9,y+2,18,6);p('#d9a6ff',x-2,y-9,4,13)}else if(t==='food'){p('#e8dcc4',x-2,y,4,8);p('#d06a5a',x-8,y-7,16,7)}else if(t==='gate'){p('#a9a0a8',x-9,y-8,5,17);p('#a9a0a8',x+4,y-8,5,17);p('#7c7280',x-9,y-10,18,5)}else if(t==='ruin'){p('#eec46a',x-7,y-7,14,14);p('#5a3a20',x-4,y-4,8,2);p('#5a3a20',x-4,y,8,2)}};
function city(t){const S=C.S,b=ART.includes('map2')?img('map2.webp'):null;VR();if(b&&ok(b)){c.imageSmoothingEnabled=true;c.drawImage(b,0,0)}else{c.fillStyle='#16303a';c.fillRect(0,0,W,H);c.fillStyle='rgba(120,190,210,.07)';for(let i=0;i<40;i++)c.fillRect((i*197)%W,(i*83)%H+Math.sin(t/900+i)*3,60,3)}
 const q=reduce?0:t/1000,O=(x,y)=>x<0||y<0||x>=GX||y>=GY?null:own2[y*GX+x],o=k=>S.reg[k],s=K>2?3:2;
 for(let y=0;y<GY;y++)for(let x=0;x<GX;x++){const k=O(x,y);if(!k)continue;const w=o(k),X=x*CS,Y=y*CS;c.globalAlpha=rsel===k?.88:.58;c.fillStyle=w?COL[w]:'#4c5a60';c.fillRect(X,Y,CS,CS);if(w&&w!=='me'&&C.foe(w).st==='vassal'&&(x+y)%3===0){c.globalAlpha=.8;c.fillStyle=COL.me;c.fillRect(X,Y,CS,CS)}c.globalAlpha=1;
  const e=(a,b,X1,Y1,w1,h1)=>{const n=O(a,b);if(n===k)return;const big=!n||o(n)!==w;c.fillStyle=big?'#140c18':'rgba(20,12,24,.4)';c.fillRect(X1,Y1,w1,h1)};e(x-1,y,X,Y,3,CS);e(x+1,y,X+CS-3,Y,3,CS);e(x,y-1,X,Y,CS,3);e(x,y+1,X,Y+CS-3,CS,3)}
 const L=(a,b,col,w,d,off=0)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(d||[]);c.lineDashOffset=off;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.setLineDash([])},G=C.REG;
 for(const f of S.foe)if(f.st==='free'&&f.al){if(f.al==='me')L(G[f.id],G.home,'#9fe3b4',5,[14,8],-q*20);else if(f.id<f.al)L(G[f.id],G[f.al],'#ff9d8f',5,[4,8])}
 for(const k in G)if(S.act===2&&!['me'].includes(o(k))&&C.near(k)&&!(o(k)&&C.foe(o(k)).st==='vassal')){const r=G[k];c.strokeStyle=`rgba(255,226,150,${.45+Math.sin(q*3)*.25})`;c.lineWidth=3;c.beginPath();c.ellipse(r.x,r.y+4,30,16,0,0,7);c.stroke()}
 if(S.raid&&S.raid.id!=='hum'&&G[S.raid.id]){const a=G[S.raid.id],z=G[S.raid.reg||'home'];L(a,z,'#ff5a4e',9,[22,12],-q*60)}
 for(const k in G){const r=G[k],w=o(k),f=w&&w!=='me'&&C.foe(w);if(rsel===k){c.strokeStyle='#ffd36a';c.lineWidth=5;c.beginPath();c.ellipse(r.x,r.y+6,40,18,0,0,7);c.stroke()}
  if(r.t==='home'){put(c,spr('lord'),r.x,r.y+16,s-.8);text(c,'흑린 교두보',r.x,r.y+16+14*K,13,'#ffe08a')}
  else if(r.t==='cap'){const F=C.foe(k);if(F.st==='free'||F.st==='vassal'){put(c,spr(C.FD[k].u),r.x,r.y+16,s+(K>2?0:.5),r.x>480);text(c,r.n,r.x,r.y+16+14*K,13);text(c,F.st==='vassal'?'봉신':C.fm(F)+'',r.x,r.y+16+28*K,12,'#f0d6a4')}else text(c,r.n+(F.st==='absorb'?' (흡수)':' (폐허)'),r.x,r.y+8,12.5,F.st==='absorb'?'#ffe08a':'#a99aa2')}
  else{RI(r.x,r.y,r.t);if(K<2||rsel===k||C.near(k))text(c,r.n,r.x,r.y+15+11*K,11.5,w==='me'?'#ffe9c4':'#f3e9f2')}}}
// 3막: 회의장. 가문을 누르면 이야기를 나눌 수 있습니다
const SEAT={bel:[170,330],iol:[330,300],gra:[630,300],nok:[790,330]};
function hall(t){const S=C.S,q=reduce?0:t/1000,b=ART.includes('hall')?img('hall.webp'):img('court.webp'),s=K>2?3:2.6;if(ok(b)){c.imageSmoothingEnabled=false;c.drawImage(b,0,0,W,H)}else{c.fillStyle='#1a1428';c.fillRect(0,0,W,H)}
 const T=C.tally('path');for(const f of S.foe){const[x,y]=SEAT[f.id],D=C.FD[f.id],v=!S.ct.crown&&C.vote(f.id,'path');c.fillStyle=COL[f.id];c.globalAlpha=.9;c.fillRect(x-34,y-168,68,64);c.beginPath();c.moveTo(x-34,y-105);c.lineTo(x,y-86);c.lineTo(x+34,y-105);c.fill();c.globalAlpha=1;c.strokeStyle='#e0b45c';c.lineWidth=3;c.strokeRect(x-34,y-168,68,64);text(c,''+C.house(f.id),x,y-124,22,'#fff0d0');
  if(press===f.id){c.strokeStyle='#ffd36a';c.lineWidth=5;c.beginPath();c.ellipse(x,y+2,50,15,0,0,7);c.stroke()}c.fillStyle='rgba(8,2,14,.5)';c.beginPath();c.ellipse(x,y,38,10,0,0,7);c.fill();put(c,spr(D.u),x,y-(Math.abs(Math.sin(q*1.6+x))*3),s,x>480);text(c,D.l,x,y+14*K,13);if(!S.ct.crown)text(c,v?'찬성':'반대',x,y+28*K,12,v?'#9fe3b4':'#ff9d8f')}
 if(S.ct.wed===1){c.strokeStyle='#ff5a86';c.lineWidth=4;c.setLineDash([10,8]);c.lineDashOffset=-q*20;c.beginPath();c.moveTo(790,330);c.lineTo(500,470);c.stroke();c.setLineDash([])}
 put(c,spr('lord'),480,505,s-.9);put(c,img(MS[S.sec.lv-1]+'.png'),410,510,s-.3);text(c,S.ct.wed===1?'부군 카엔':'흑린궁주 카엔',480,505+13*K,13,'#ffe08a')}
function foes(t){if(C.S.act===3)return hall(t);if(C.S.act===2)return city(t);const S=C.S,b=img('map.webp');if(ok(b)){c.imageSmoothingEnabled=true;c.drawImage(b,0,0)}else{c.fillStyle='#24403c';c.fillRect(0,0,W,H)}terr();const q=reduce?0:t/1000,O=(x,y)=>x<0||y<0||x>=GX||y>=GY?null:own[y*GX+x],st=id=>id==='me'?'':C.foe(id).st;
 for(let y=0;y<GY;y++)for(let x=0;x<GX;x++){const p=O(x,y);if(!p)continue;c.globalAlpha=press===p?.82:.62;c.fillStyle=COL[p];c.fillRect(x*CS,y*CS,CS,CS);if(st(p)==='vassal'&&(x+y)%3===0){c.globalAlpha=.8;c.fillStyle=COL.me;c.fillRect(x*CS,y*CS,CS,CS)}c.globalAlpha=1;c.fillStyle='#140c18';const e=(a,b)=>O(a,b)!==p;if(e(x-1,y))c.fillRect(x*CS,y*CS,3,CS);if(e(x+1,y))c.fillRect(x*CS+CS-3,y*CS,3,CS);if(e(x,y-1))c.fillRect(x*CS,y*CS,CS,3);if(e(x,y+1))c.fillRect(x*CS,y*CS+CS-3,CS,3)}
 const M=CAP.me,line=(a,b,col,w,dash,off=0)=>{c.strokeStyle=col;c.lineWidth=w;c.setLineDash(dash||[]);c.lineDashOffset=off;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.setLineDash([])};
 for(const f of S.foe)if(f.st==='free'||f.st==='vassal'){const T=CAP[f.id];if(f.trade||f.st==='vassal'||f.trib)line(T,M,'#ffcf6b',6,[14,10],-q*30);if(f.pact>=S.day)line(T,M,'#ffffff',3,[4,8])}
 if(S.raid&&S.raid.id!=='hum'){for(const id of S.raid.id==='all'?S.raid.ids:[S.raid.id])if(C.foe(id).st==='free'){const T=CAP[id];line(T,M,'#ff5a4e',9,[22,12],-q*60);const u=(q*.4)%1;c.fillStyle='#ff5a4e';c.beginPath();c.arc(T[0]+(M[0]-T[0])*u,T[1]+(M[1]-T[1])*u,11,0,7);c.fill()}}
 const s=K>2?3:2;for(const f of S.foe){const[x,y]=CAP[f.id],D=C.FD[f.id];if(f.st==='gone'){text(c,'폐허',x,y,13,'#a99aa2');continue}if(f.st==='absorb'){put(c,spr(D.u),x,y+18,s);text(c,`${D.n} (흡수)`,x,y+18+15*K,12.5);continue}if(press===f.id){c.strokeStyle='#ffd36a';c.lineWidth=5;c.beginPath();c.ellipse(x,y+16,44,14,0,0,7);c.stroke()}put(c,spr(D.u),x,y+18,s+1,x>430);text(c,D.n,x,y+18+15*K,13);text(c,`${C.fm(f)}${f.st==='vassal'?' · 봉신':''}`,x,y+18+30*K,12,'#f0d6a4')}
 put(c,spr('lord'),M[0],M[1]+22,s-.5);text(c,'흑린궁',M[0],M[1]+22+15*K,14,'#ffe08a');text(c,`${C.might()} · ${C.myRank()}위`,M[0],M[1]+22+30*K,12,'#ffe9c4')}
const loop=t=>{if(C.S&&!Scene.pause){if(cv.clientWidth&&Math.abs(K-Math.max(1.1,W/cv.clientWidth))>.02)size();({home,army,foes,log:army})[view](t)}requestAnimationFrame(loop)};
cv.addEventListener('click',e=>{const b=cv.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,y=(e.clientY-b.top)*H/b.height;let hit=null;
 if(view==='home'){for(const k in N){const n=N[k];if(x>=n.x&&x<=n.x+n.w&&y>=n.y&&y<=n.y+n.h)hit={room:k}}}
 else if(view==='foes'&&C.S.act===2){let k=null,bd=46;for(const r of Object.values(C.REG)){const d=Math.hypot(x-r.x,y-r.y);if(d<bd){bd=d;k=r.id}}hit={reg:k||own2[Math.floor(y/CS)*GX+Math.floor(x/CS)]||null}}
 else if(view==='foes'&&C.S.act===3){let k=null,bd=95;for(const i in SEAT){const d=Math.hypot(x-SEAT[i][0],y-SEAT[i][1]+50);if(d<bd){bd=d;k=i}}hit={foe:k}}
 else if(view==='foes'){const p=own[Math.floor(y/CS)*GX+Math.floor(x/CS)];hit={foe:p&&p!=='me'&&C.foe(p).st==='free'?p:null}}
 else{let bd=1e9;for(const[m,mx,my,z]of men){const d=Math.hypot(x-mx,(y-(my-16*z)));if(d<24*z&&d<bd){bd=d;hit={man:m.id}}}if(!hit)hit={man:null}}
 if(hit&&Scene.on)Scene.on(hit)});
// 나중에 받은 그림을 여기에 적으면 쓰입니다: 전투 배경 'bg_home','bg_kob'…(img/이름.webp), 이야기 장면 'cg_prologue','cg_bond2'…,'cg_end'
const ART=['bg_home','bg_kob','bg_und','bg_dwa','bg_orc','bg_har','cg_prologue','cg_bond2','cg_bond3','cg_bond4','cg_end'];
// 병사 대화 그림: d_병종(여성), d_병종_m(남성). 없는 것은 도트로 대신합니다.
const DP=['spear','shield','witch','venom','shadow','healer','guard','hero','general','supreme'].flatMap(k=>[k,k+'_m']);
const face=m=>{if(!C.LAMIA.includes(m.k))return null;const k=(m.t===4?'supreme':m.t===3?'general':m.t===2?'hero':m.k)+(m.g==='m'?'_m':'');return DP.includes(k)?`img/d_${k}.webp`:null};
const BG={};function bg(k){if(ART.includes('bg_'+k)&&ok(img('bg_'+k+'.webp')))return img('bg_'+k+'.webp');if(BG[k])return BG[k];const o=document.createElement('canvas');o.width=W;o.height=540;const x=o.getContext('2d'),T={home:'#3d2f42',kob:'#3a4630',und:'#33364c',dwa:'#4c3528',orc:'#4a2826',har:'#30284a',pal:'#4a5270',vam:'#4a1c2a',spi:'#362650',min:'#4c3828',gol:'#33424e',wild:'#2c4048',bel:'#2e2a48',gra:'#4a2620',iol:'#3c3a30',nok:'#4a1830',court:'#2c2240',throne:'#241a38'}[k]||'#3d2f42';wall(x,0,0,W,210,T);for(let y=210;y<540;y+=30)for(let i=-1;i<9;i++){seed=y*31+i*7+3;x.fillStyle=T;x.fillRect(i*124+(y/30%2)*60,y,122,28);x.fillStyle=`rgba(255,225,210,${.05+rnd()*.07})`;x.fillRect(i*124+(y/30%2)*60,y,122,28)}for(let i=0;i<5;i++){const a=90+i*196;px(x,'#241a2a',a-12,0,24,206);px(x,'#ffb04a',a-6,92,12,16);px(x,'#fff0a8',a-2,98,4,8);const g=x.createRadialGradient(a,100,4,a,100,110);g.addColorStop(0,'rgba(255,180,90,.35)');g.addColorStop(1,'rgba(255,180,90,0)');x.fillStyle=g;x.fillRect(a-110,0,220,220)}return BG[k]=o}
requestAnimationFrame(loop);addEventListener('resize',size);
for(const a of ART)img(a+'.webp');
return{ART,face,pause:0,on:null,img,ok,spr,put,bg,text,MS,COL,SPR,W,set view(v){if(v!==view){view=v;size()}},get view(){return view},set sel(v){sel=v},get sel(){return sel},set press(v){press=v},get press(){return press},set reg(v){rsel=v},get reg(){return rsel},size}})();
