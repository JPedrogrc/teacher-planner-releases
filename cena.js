(()=>{
const R=document.documentElement,MOV=R.classList.contains('mov'),$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,seg=(p,a,b)=>lim((p-a)/(b-a));
const sua=x=>x*x*(3-2*x),sai=x=>1-Math.pow(1-x,4),vai=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const TX=LirioTextos[R.lang.slice(0,2)]||LirioTextos.pt;
let VW=R.clientWidth,VH=innerHeight,cel=VW<800,mx=0,my=0,MX=0,MY=0,t0=performance.now();

/* ---------- abertura: cada papel vira a peca do app que ele representa ---------- */
const jan=$('.janela'),base=$('.base'),txt=$('.abre-txt'),junta=$('.junta'),palco=$('.abre .palco');
// x e y em fracao de meia tela; o destino de todos e zero
const PC={turmas:{x:-.86,y:.02,z:-60,rx:6,ry:26,rz:-9,s:.62},aula:{x:-.66,y:.74,z:90,rx:18,ry:16,rz:7,s:.62},tarefas:{x:.80,y:-.42,z:40,rx:-10,ry:-24,rz:8,s:.66},semana:{x:.60,y:.80,z:-20,rx:24,ry:-14,rz:-7,s:.50},
 s1:{x:-.76,y:-.68,z:-240,rx:-8,ry:20,rz:-12,s:.9},s2:{x:.92,y:.34,z:-160,rx:4,ry:-26,rz:12,s:.8},s3:{x:.76,y:.06,z:-320,rx:-6,ry:-14,rz:-6,s:.85}};
const CL={turmas:{x:-.92,y:1.10,z:-60,rx:6,ry:26,rz:-10,s:.62},aula:{x:-.38,y:1.12,z:60,rx:16,ry:14,rz:8,s:.95},tarefas:{x:.60,y:-.62,z:20,rx:-10,ry:-22,rz:9,s:.50},semana:{x:.60,y:1.02,z:-60,rx:22,ry:-14,rz:-8,s:.72},
 s1:{x:-.70,y:-.66,z:-200,rx:-8,ry:20,rz:-12,s:1.0},s2:{x:.7,y:.86,z:-260,rx:4,ry:-26,rz:12,s:1.1},s3:{x:.55,y:-.92,z:-320,rx:-12,ry:-8,rz:5,s:.9}};
const pecas=$$('.peca,.solto').map((e,i)=>{const n=e.dataset.p,solto=e.classList.contains('solto');return{e,n,i,solto,papel:e.querySelector('.papel'),app:e.querySelector('.app'),cx:solto?640:e.offsetLeft+e.offsetWidth/2,cy:solto?360:e.offsetTop+e.offsetHeight/2}});
let S=.8,desce=0;
function abertura(p,t){
  const entra=sai(seg(t,.1,1.9)),cor=sua(seg(p,.40,.66)),c=(a,b)=>Math.round(mix(a,b,cor));
  palco.style.backgroundColor=`rgb(${c(109,247)},${c(40,246)},${c(217,250)})`;
  const s=sua(seg(p,.06,.30));txt.style.opacity=1-s;txt.style.transform=`translate3d(0,${-90*s}px,0) scale(${1-.08*s})`;txt.style.visibility=s>=1?'hidden':'';
  const j=sai(seg(p,.70,.82));junta.style.opacity=j;junta.style.transform=`translate3d(0,${30*(1-j)}px,0)`;
  const g=vai(seg(p,.12,.72)),fim=sua(seg(p,.72,.76));
  jan.style.transform=`translate3d(0,${desce*g}px,0) scale(${S}) rotateX(${(mix(0,16,Math.sin(g*Math.PI))-my*mix(5,1.5,g)).toFixed(3)}deg) rotateY(${(mx*mix(7,2.5,g)).toFixed(3)}deg)`;
  base.style.opacity=sua(seg(p,.64,.71));
  const D=cel?CL:PC;
  for(const o of pecas){
    const d=D[o.n],at=o.i*.022,k=vai(seg(p,.10+at,.60+at)),q=1-k,b=Math.sin(t*.7+o.i*1.9)*q*entra,arco=Math.sin(k*Math.PI);
    const x=(d.x*VW/2/S-(o.cx-640)),y=(d.y*VH/2/S-(o.cy-360)),lon=mix(2.1,1,entra);
    const X=x*q*lon,Y=y*q*lon+b*14,Z=mix(d.z+arco*0,0,k)+arco*(cel?120:260)-(1-entra)*900;
    const flip=o.solto?0:180*sua(seg(k,.22,.86));
    o.e.style.transform=`translate3d(${X.toFixed(2)}px,${Y.toFixed(2)}px,${Z.toFixed(2)}px) rotateZ(${(d.rz*q+b*1.3).toFixed(3)}deg) rotateX(${(d.rx*q+b*2+(1-entra)*50).toFixed(3)}deg) rotateY(${(d.ry*q+flip-b*2).toFixed(3)}deg) scale(${mix(d.s/(S/.8),1,k).toFixed(4)})`;
    // Transparencia na propria peca achataria o 3D e mostraria o papel espelhado; por isso ela vai so na face do app.
    if(o.solto)o.e.style.opacity=1-seg(k,.62,.92);
    else{const virou=flip>120;o.papel.style.visibility=virou?'hidden':'visible';o.app.style.opacity=1-fim}
    o.e.style.visibility=entra<.02||fim>=1&&!o.solto?'hidden':'visible';
  }
}

/* ---------- aula anterior: as linhas atravessam de uma folha para a outra ---------- */
const mesa=$('.mesa'),LIN=[...TX.aula.map((l,i)=>[i?'':'t',...l]),...[['PDF','#B91C1C'],['W','#2563EB'],['P','#C2410C']].map(([n,cor],i)=>['f',n,TX.arquivos[i],cor])],YS=[98,136,184,216,248,280,336,392,448];
const conteudo=l=>l[0]==='f'?`<u style="background:${l[3]}">${l[1]}</u>${l[2]}`:`<span class="velho">${l[1]}</span>${l[2]?`<span class="novo">${l[2]}</span>`:''}`;
mesa.innerHTML=`<div class="fo a"><b>${TX.antes}</b><small>${TX.turma}</small></div><div class="fo b"><b>${TX.depois}</b><small>${TX.turma}</small><span class="us">${TX.usar}</span></div>`+LIN.map(l=>`<div class="it ${l[0]} fixo">${conteudo(l).replace(/<span class="novo">.*?<\/span>/,'')}</div>`).join('')+LIN.map(l=>`<div class="it ${l[0]} voa">${conteudo(l)}</div>`).join('');
const fa=$('.fo.a'),fb=$('.fo.b'),us=$('.us'),fixos=$$('.it.fixo'),voa=$$('.it.voa'),mw=$('.mesa-w');let M=1;
function reuso(p,t){
  const ab=sai(seg(p,0,.16)),bo=Math.sin(t*.6)*3;
  const A=cel?{x:-78,y:-96,z:-200,r:20}:{x:mix(-60,-212,ab),y:-6,z:mix(-60,-230,ab),r:mix(8,27,ab)},B=cel?{x:62,y:92,z:20,r:-9}:{x:mix(60,196,ab),y:10,z:40,r:mix(-4,-13,ab)};
  mesa.style.transform=`scale(${M}) rotateX(${(3-my*3).toFixed(2)}deg) rotateY(${(mx*6).toFixed(2)}deg)`;
  const T=o=>`translate3d(${o.x}px,${o.y+bo}px,${o.z}px) rotateY(${o.r}deg)`;fa.style.transform=T(A);fb.style.transform=T(B);
  const ap=seg(p,.18,.22)-seg(p,.22,.26);us.style.transform=`scale(${1-.1*ap})`;us.style.opacity=1-seg(p,.26,.31);
  fixos.forEach((e,i)=>e.style.transform=`${T(A)} translate3d(-170px,${YS[i]-270}px,1px)`);
  voa.forEach((e,i)=>{const k=vai(seg(p,.27+i*.028,.50+i*.028)),h=Math.sin(k*Math.PI),o={x:mix(A.x,B.x,k),y:mix(A.y,B.y,k)-h*46,z:mix(A.z,B.z,k)+h*240,r:mix(A.r,B.r,k)};
    e.style.transform=`${T(o)} rotateX(${(-28*h).toFixed(2)}deg) translate3d(-170px,${YS[i]-270}px,2px)`;e.style.opacity=k>0?1:0;e.style.setProperty('--h',h.toFixed(3));
    const n=e.querySelector('.novo');if(n){const m=sua(seg(p,.80+i*.05,.88+i*.05));n.style.opacity=m;n.previousSibling.style.opacity=1-seg(m,0,.6)}});
}

/* ---------- versoes: a pilha se abre em leque ---------- */
const fl=$$('.fl'),pil=$('.pilha');
function versoes(p){const k=sai(seg(p,.16,.52));pil.style.transform=`rotateX(${(mix(2,12,k)-my*4).toFixed(2)}deg) rotateY(${(mix(-6,-32,k)+mx*8).toFixed(2)}deg)`;
  [2,1,0].forEach((n,i)=>fl[i].style.transform=`translate3d(${15*n*k}%,${-3.5*n*k}%,${-(8+95*k)*n}px)`)}

/* ---------- busca: as aulas flutuam; as certas vem para a frente ---------- */
const CA=TX.aulas.map(([ok,n,d,x])=>[ok,TX.turmas[n],d,x]);
$('.nuvem').innerHTML=CA.map(c=>`<div class="ca"><b>${c[1]} <i>· ${c[2]}</i></b><span>${c[3]}</span></div>`).join('');
const cas=$$('.ca'),nuv=$('.nuvem'),dig=$('.dig'),campo=$('.campo'),fun=$('.fundo'),leg=$('.busca p'),PO=[[-.42,.30,-420],[.40,-.10,-620],[.05,.52,-300],[-.62,-.12,-200],[.60,.40,-160],[-.18,-.34,-760],[.30,.18,-900],[-.85,.52,-620],[.88,-.20,-420],[-.30,.10,-1000],[.10,-.02,-1200],[-.95,.14,-900],[.95,.16,-1000],[.55,-.42,-1100]];
function busca(p,t){
  const pal=TX.busca,n=Math.round(seg(p,.16,.46)*pal.length);if(dig.textContent.length!==n)dig.textContent=pal.slice(0,n);
  leg.style.opacity=sua(seg(p,.62,.76));const c=sai(seg(p,.02,.14));campo.style.opacity=c;campo.style.transform=`translate3d(0,${(1-c)*40}px,0)`;fun.classList.toggle('achou',p>.58);
  nuv.style.transform=`rotateY(${(mx*7).toFixed(2)}deg) rotateX(${(-my*5).toFixed(2)}deg)`;
  cas.forEach((e,i)=>{const a=PO[i],ok=CA[i][0],k=vai(seg(p,.44+i*.012,.64+i*.012)),bx=Math.sin(t*.35+i*2.3)*16*(1-k),by=Math.cos(t*.42+i*1.7)*13*(1-k),per=(1100-a[2])/1100,x=a[0]*VW/2*per*(cel?.9:.8),y=a[1]*VH/2*per;
    const av=seg(p,0,.45)*160;
    if(ok){e.style.transform=`translate3d(${mix(x,0,k)+bx}px,${mix(y,-22+i*108,k)+by}px,${mix(a[2]+av,0,k)+Math.sin(k*Math.PI)*120}px) rotateY(${mix(a[0]*-22,0,k)}deg)`;e.style.opacity=mix(lim(1.05+a[2]/1500,.3),1,k);e.style.zIndex=k>.4?2:0}
    else{e.style.transform=`translate3d(${x*(1+k*.5)+bx}px,${y*(1+k*.3)+by}px,${a[2]+av-k*900}px) rotateY(${a[0]*-22}deg)`;e.style.opacity=mix(lim(1.05+a[2]/1500,.22),0,sua(k))}});
}

/* ---------- final: o lirio abre ---------- */
const cv=$('.fim canvas'),flor=window.Lirio3D&&Lirio3D(cv);
function final(p,t){if(flor)flor({abre:sua(seg(p,.12,.86)),giro:t*.10+mx*.35+p*1.3,incl:mix(.30,.62,sua(p))-my*.10,cx:cel?0:.44,cy:cel?.34:.0,dist:cel?mix(8.2,7,p):mix(5.3,4.15,sua(p))})}

/* ---------- laco: o progresso persegue a rolagem para o movimento ficar macio ---------- */
const topo=$('.topo'),secs=$$('main>section');
const CEN=[[$('.abre'),abertura,0],[$('.reuso'),reuso,0],[$('.versoes'),versoes,1],[$('.busca'),busca,0],[$('.fim'),final,2]].map(([e,f,m])=>({e,f,m,p:null}));
function medir(){VW=R.clientWidth;VH=innerHeight;cel=VW<800;{const cima=88+junta.offsetHeight+34;S=Math.min(VW*(cel?.94:.84)/1280,(VH-cima-36)/720);desce=cel?VH*.02:cima+360*S-VH/2}M=Math.min(1,mw.clientWidth/(cel?540:830),(VH-(cel?300:120))/(cel?780:640));mw.style.setProperty('--m',M);
  if(!MOV)R.style.setProperty('--s',Math.min(.86,VW*.92/1280));for(const c of CEN){c.y=c.e.offsetTop;c.h=c.e.offsetHeight}}
const alvo=c=>c.m===1?lim((scrollY+VH-c.y)/(c.h+VH)):c.m===2?lim((scrollY+VH*.35-c.y)/(c.h-VH*.65)):lim((scrollY-c.y)/(c.h-VH));
let ant=0;
function quadro(agora){
  const dt=Math.min(.05,(agora-ant)/1000);ant=agora;const t=(agora-t0)/1000,k=1-Math.exp(-dt*9);mx+=(MX-mx)*(1-Math.exp(-dt*5));my+=(MY-my)*(1-Math.exp(-dt*5));
  for(const c of CEN){if(scrollY+VH<c.y-60||scrollY>c.y+c.h+60)continue;const a=alvo(c);c.p=c.p===null?a:Math.abs(a-c.p)<.0004?a:c.p+(a-c.p)*k;c.f(c.p,t)}
  requestAnimationFrame(quadro);
}
function tom(){const y=scrollY+36;let s=secs[0];for(const e of secs)if(e.offsetTop<=y)s=e;let v=s.dataset.tom;if(MOV&&s===secs[0]&&alvo(CEN[0])>.55)v='claro';topo.dataset.tom=v;topo.classList.toggle('passou',scrollY>VH*.7&&scrollY<CEN[4].y-VH*.3)}
addEventListener('scroll',tom,{passive:true});addEventListener('resize',()=>{medir();tom();if(!MOV)parado()});
function parado(){reuso(1,0);versoes(1);busca(1,0);final(1,0)}
medir();tom();
if(MOV){addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){MX=e.clientX/VW*2-1;MY=e.clientY/VH*2-1}},{passive:true});addEventListener('load',medir);document.fonts&&document.fonts.ready.then(medir);requestAnimationFrame(a=>{ant=a;t0=a;quadro(a)})}else{parado();addEventListener('load',()=>{medir();parado()})}
})();
