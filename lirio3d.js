// Lirio em 3D desenhado direto em WebGL, sem biblioteca. "abre" vai de 0 (botao) a 1 (flor aberta).
window.Lirio3D=function(canvas){
  const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true}); if(!gl)return null;
  const VS=`
  attribute vec2 a; uniform mat4 mvp; uniform float giro,abre,tipo,tam,fase; varying vec3 n,q; varying vec2 uv;
  float larg(float u){ return tipo<1.5 ? tam*(.055*(1.-u)+.40*pow(sin(3.14159*pow(clamp(u*.985+.008,0.,1.),.86)),1.12)) : (u>.90? .034*sqrt(max(0.,1.-pow((u-.95)/.05,2.)))+.004 : .0085); }
  vec3 ponto(vec2 p){
    float u=p.x,L=tipo<1.5?1.72:1.28,r=.045,y=0.,du=u/28.,x=0.,th=0.;
    for(int i=0;i<28;i++){ x+=du; float o=abre;
      th = tipo<.5 ? mix(.03+.42*sin(x*3.1)*(1.-x*.9)-.10*x, .30+.32*x+2.05*x*x*x, o)
         : tipo<1.5 ? mix(.03+.34*sin(x*3.1)*(1.-x*.9)-.12*x, .22+.24*x+1.75*x*x*x, o)
         : mix(.0,.16+.26*x,o);
      r+=sin(th)*du*L; y+=cos(th)*du*L; }
    float w=larg(u), v=p.y; float c=tipo<1.5?mix(.62,.30,abre)*w:0.;
    float onda=tipo<1.5?.022*abre*sin(u*13.+fase+v*1.5)*v*v*smoothstep(.2,.8,u):0.;
    float sulco=tipo<1.5?-.028*exp(-v*v*26.)*smoothstep(0.,.25,u)*(1.-u):0.;
    float d=c*v*v+onda+sulco;
    r-=cos(th)*d; y+=sin(th)*d; float z=v*w;
    float s=sin(giro),k=cos(giro); return vec3(r*k-z*s,y,r*s+z*k);
  }
  void main(){ vec3 p=ponto(a); float e=.012; vec2 pu=vec2(min(a.x+e,1.),a.y),mu=vec2(max(a.x-e,0.),a.y);
    vec3 tu=ponto(pu)-ponto(mu), tv=ponto(a+vec2(0.,.06))-ponto(a-vec2(0.,.06));
    n=normalize(cross(tv,tu)+vec3(1e-6)); q=p; uv=a; gl_Position=mvp*vec4(p,1.); }`;
  const FS=`precision highp float; varying vec3 n,q; varying vec2 uv; uniform float tipo,abre; uniform vec3 olho;
  void main(){ vec3 N=normalize(n),V=normalize(olho-q); if(dot(N,V)<0.)N=-N;
    vec3 L=normalize(vec3(-.45,.95,.55)); float d=dot(N,L); float luz=smoothstep(-.55,.95,d);
    vec3 som=vec3(.50,.35,.88), cla=vec3(1.,.995,1.);
    vec3 cor=mix(som,cla,luz);
    float base=smoothstep(.46,.0,uv.x); cor=mix(cor,vec3(.60,.44,.95)*(.62+.45*luz),base*.78);
    cor=mix(cor,vec3(.74,.63,.98),exp(-uv.y*uv.y*70.)*(1.-uv.x)*.42);
    float veio=.5+.5*cos(uv.y*46.); cor-=vec3(.045,.06,.012)*veio*(1.-uv.x*.7)*(1.-uv.y*uv.y);
    float ri=pow(1.-max(dot(N,V),0.),3.); cor+=vec3(.22,.17,.30)*ri*luz;
    if(tipo>1.5) cor = uv.x>.895 ? mix(vec3(.17,.05,.42),vec3(.36,.16,.72),luz) : mix(vec3(.62,.50,.95),vec3(.93,.89,1.),luz);
    gl_FragColor=vec4(cor,1.); }`;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const P=gl.createProgram();
  try{gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P))}catch(e){console.warn(e.message);return null}
  gl.useProgram(P);
  const U=72,W=22,v=[],ix=[]; for(let i=0;i<=U;i++)for(let j=0;j<=W;j++)v.push(i/U,j/W*2-1);
  for(let i=0;i<U;i++)for(let j=0;j<W;j++){const k=i*(W+1)+j;ix.push(k,k+1,k+W+1,k+1,k+W+2,k+W+1)}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
  const la=gl.getAttribLocation(P,'a');gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
  const u={};['mvp','giro','abre','tipo','tam','fase','olho'].forEach(k=>u[k]=gl.getUniformLocation(P,k));
  gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
  const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};
  // cx, cy: centro da flor na tela (-1 a 1); dist: distancia da camera
  return function({abre,giro,incl,cx,cy,dist}){
    const dpr=Math.min(devicePixelRatio||1,2),w=canvas.clientWidth*dpr|0,h=canvas.clientHeight*dpr|0;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h} gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const f=2.6,ar=w/h,n=.1,z=40,alvo=.72,ce=Math.cos(incl),se=Math.sin(incl),olho=[0,alvo+dist*se,dist*ce];
    const pr=new Float32Array([f/ar,0,0,0, 0,f,0,0, -cx,-cy,(z+n)/(n-z),-1, 0,0,2*z*n/(n-z),0]);
    const vi=new Float32Array([1,0,0,0, 0,ce,se,0, 0,-se,ce,0, 0,-(ce*olho[1]-se*olho[2]),-(se*olho[1]+ce*olho[2]),1]);
    gl.uniformMatrix4fv(u.mvp,false,mul(pr,vi));gl.uniform3fv(u.olho,olho);
    const peca=(t,g,tam,fase,a)=>{gl.uniform1f(u.tipo,t);gl.uniform1f(u.giro,g+giro);gl.uniform1f(u.tam,tam);gl.uniform1f(u.fase,fase);gl.uniform1f(u.abre,a);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0)};
    const c=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
    for(let i=0;i<3;i++)peca(0,i*2.0944,.86,i*2.1,c(abre*1.25));
    for(let i=0;i<3;i++)peca(1,i*2.0944+1.0472,1.12,i*1.7+1,c(abre*1.25-.2));
    for(let i=0;i<6;i++)peca(2,i*1.0472+.5,1,0,c(abre*1.4-.4));
  };
};
