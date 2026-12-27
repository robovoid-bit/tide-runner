const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),TAU=Math.PI*2,rnd=(a=1)=>(Math.random()-.5)*2*a,cl=(v,a=-1,b=1)=>Math.max(a,Math.min(b,v));
const R=new T.WebGLRenderer();R.setPixelRatio(1);R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const S=new T.Scene(),C=new T.PerspectiveCamera(65,1,.2,1500),MC=C.clone();S.fog=new T.Fog(0xa9d3ea,160,600);
const skyM=new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 p;float H(float n){return fract(sin(n)*43758.5);}void main(){vec3 d=normalize(p);float y=clamp(d.y,.001,1.);vec3 c=mix(vec3(.75,.87,.95),vec3(.06,.26,.68),pow(y,.6));
vec2 u=d.xz/(y+.12)*2.;float n=0.,a=.5;for(int i=0;i<5;i++){vec2 q=floor(u),r=fract(u);r=r*r*(3.-2.*r);float h=dot(q,vec2(1.,57.));n+=a*mix(mix(H(h),H(h+1.),r.x),mix(H(h+57.),H(h+58.),r.x),r.y);u*=2.1;a*=.5;}c=mix(c,vec3(1.),smoothstep(.5,.8,n)*smoothstep(.02,.2,y));
c+=pow(clamp(dot(d,normalize(vec3(.4,.5,.6))),.001,1.),500.)*3.;if(d.y<0.)c=vec3(.03,.13,.18);gl_FragColor=vec4(c,1.);}`});
const sky=new T.Mesh(new T.SphereGeometry(900,48,32),skyM);S.add(sky);
const cubeRT=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});cubeRT.texture.encoding=T.sRGBEncoding;const es=new T.Scene();es.add(new T.Mesh(new T.SphereGeometry(100,48,32),skyM));new T.CubeCamera(1,500,cubeRT).update(R,es);const env=cubeRT.texture;
const sun=new T.DirectionalLight(0xfff0d8,.9);sun.position.set(4,5,6);S.add(sun,new T.HemisphereLight(0xcfe8ff,0x335566,.6));
const mat=(c,r=.2,m=.35)=>new T.MeshPhongMaterial({color:new T.Color(c).convertSRGBToLinear(),shininess:(1-r)*90,specular:r>.6?0x111111:0x666666,envMap:env,reflectivity:m*.5,combine:T.MixOperation});
function mesh(g,m,p,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),ball=r=>new T.SphereGeometry(r,48,32),up=V(0,1,0);
function place(o,a,b){o.position.copy(a).add(b).multiplyScalar(.5);const d=b.clone().sub(a);o.scale.y=d.length();o.quaternion.setFromUnitVectors(up,d.normalize())}
function tube(p,a,b,r,m,r2=r){const o=mesh(new T.CylinderGeometry(r2,r,1,32),m,p);place(o,a,b);return o}
const bin=(k,A)=>new A(Uint8Array.from(atob(SKI[k]),c=>c.charCodeAt(0)).buffer);
const geo=new T.BufferGeometry(),sp=bin('p',Float32Array),sn=bin('n',Int8Array),V3=new Float32Array(sp.length),N3=new Float32Array(sp.length);
for(let i=0;i<sp.length;i+=3)[1,2,0].forEach((a,k)=>{V3[i+k]=sp[i+a]*.16;N3[i+k]=sn[i+a]/127});
geo.setAttribute('position',new T.BufferAttribute(V3,3));geo.setAttribute('normal',new T.BufferAttribute(N3,3));geo.setAttribute('uv',new T.BufferAttribute(bin('u',Float32Array),2));geo.setIndex(new T.BufferAttribute(bin('i',Uint16Array),1));
const tex=k=>{const x=new T.TextureLoader().load(SKI[k]);x.flipY=false;x.anisotropy=8;return x};
const base=tex('c');base.encoding=T.sRGBEncoding;const mr=tex('m'),bump=tex('b');

{const P=geo.attributes.position;geo.computeBoundingBox();const{min:a,max:b}=geo.boundingBox,col=[],c=new T.Color();for(let i=0;i<P.count;i++){const u=(P.getX(i)-(a.x+b.x)/2)/(b.x-a.x)*2,v=(P.getY(i)-a.y)/(b.y-a.y),w=(P.getZ(i)-a.z)/(b.z-a.z),au=Math.abs(u);
c.set(v<.2?'#15171a':v<.27?'#d8f02a':v<.46?'#eef0f2':w<.55?(au<.4?'#e4f52c':'#eef0f2'):w>.68?(au<.3?'#e4f52c':au<.65?'#15171a':'#eef0f2'):'#15171a').convertSRGBToLinear();col.push(c.r,c.g,c.b)}geo.setAttribute('color',new T.Float32BufferAttribute(col,3))}
function makeSki(c){const g=new T.Group();mesh(geo,new T.MeshPhongMaterial({vertexColors:true,normalMap:bump,specular:0x999999,shininess:90,envMap:env,reflectivity:.28,combine:T.MixOperation,side:T.DoubleSide}),g).layers.enable(1);S.add(g);return g}
function makeRider(vc,det){const g=new T.Group(),skin=mat('#c08a68',.75,0),suit=mat('#141c26',.6,.15),trim=mat(vc,.55,0),vest=mat(vc,.7,0),hair=mat('#2e1d12',.55,0),white=mat('#e8e4de',.3,0),iris=mat('#3a2414',.2,0),lip=mat('#9c5a50',.5,0),boot=mat('#0d0f12',.4,.2);
/* unit-height body shape from a radius profile */
const shape=(prof,m,sx=1,sz=1)=>{const o=mesh(new T.LatheGeometry(prof.map(([r,y])=>new T.Vector2(r,y-.5)),32),m,g);o.scale.set(sx,1,sz);return o};
const P={torso:shape([[0,0],[.15,.02],[.135,.3],[.175,.62],[.2,.82],[.15,.97],[.06,1.05],[0,1.07]],suit,1.15,.72),
vest:shape([[.15,0],[.17,.08],[.2,.5],[.215,.75],[.17,.92],[.09,.98]],vest,1.17,.8),hips:mesh(ball(.15),suit,g),head:new T.Group(),limbs:[]};
P.hips.scale.set(1.15,.85,.9);g.add(P.head);
const part=(geo,m,x,y,z,sx=1,sy=1,sz=1,p=P.head)=>{const o=mesh(geo,m,p,x,y,z);o.scale.set(sx,sy,sz);return o};
/* skull with a narrowed jaw and chin */
const hg=new T.SphereGeometry(.14,64,48),q=hg.attributes.position;for(let n=0;n<q.count;n++){let x=q.getX(n),y=q.getY(n),z=q.getZ(n);if(y<0){const k=-y/.14;x*=1-.38*k*k;if(z<0)z*=1-.45*k;else z+=.012*k*k}q.setXYZ(n,x*.9,y*1.18,z)}hg.computeVertexNormals();part(hg,skin,0,0,0);
part(new T.CylinderGeometry(.06,.072,.17,24),skin,0,-.17,-.015);
for(const x of[-1,1]){part(ball(.022),white,x*.045,.022,.116,1.15,.7,.7);part(ball(.01),iris,x*.045,.022,.132,1,1,.5);part(ball(.024),skin,x*.045,.038,.117,1.25,.28,.75);part(ball(.025),hair,x*.048,.058,.122,1.3,.2,.5);part(ball(.034),skin,x*.127,.005,-.005,.35,1,.7)}
part(new T.CylinderGeometry(.008,.02,.07,16),skin,0,-.012,.135).rotation.x=-.28;part(ball(.02),skin,0,-.042,.14,1.2,.75,.9);
part(ball(.035),lip,0,-.082,.12,1,.2,.45);part(ball(.031),lip,0,-.095,.117,1,.24,.45);
part(new T.SphereGeometry(.146,48,32,0,TAU,0,1.45),hair,0,.014,-.012,.94,1.18,1.03).rotation.x=-.5;
for(let n=0;n<(det?90:0);n++){const a=n*2.4,r=Math.sqrt(n/90)*.1,x=Math.cos(a)*r,z=Math.sin(a)*r*1.05-.02;part(ball(.026),hair,x,.17-r*r*5,z,.7,.55,1.7).rotation.y=.3*Math.sin(n)}
for(let i=0;i<4;i++){const arm=i<2,x=i%2?1:-1;
const u=shape(arm?[[.06,0],[.078,.25],[.066,.65],[.048,1]]:[[.11,0],[.108,.3],[.082,.75],[.068,1]],suit);
const l=shape(arm?[[.048,0],[.058,.25],[.038,.75],[.028,1]]:[[.068,0],[.078,.3],[.05,.75],[.042,1]],arm?skin:suit);
const joint=mesh(ball(arm?.049:.069),arm?skin:suit,g),end=new T.Group();g.add(end);
if(arm){part(ball(.045),skin,0,0,0,1,.55,1.1,end);for(let n=0;n<4;n++){const fx=(n-1.5)*.021;part(new T.CylinderGeometry(.01,.011,.05,10),skin,fx,.008,.052,1,1,1,end).rotation.x=1.6;part(new T.CylinderGeometry(.009,.01,.042,10),skin,fx,-.013,.074,1,1,1,end).rotation.x=2.9}part(new T.CylinderGeometry(.011,.015,.055,10),skin,-x*.048,-.012,.022,1,1,1,end).rotation.set(1.1,0,x*.5);part(new T.TorusGeometry(.031,.01,8,24),trim,0,0,-.04,1,1,1,end)}
else{part(ball(.075),boot,0,-.01,.05,.85,.65,1.7,end);part(ball(.058),boot,0,.03,-.005,1,1,1,end);part(box(.12,.025,.25),trim,0,-.055,.05,1,1,1,end)}
P.limbs.push([u,l,joint,end])}
for(const y of[.3,.55]){const strap=mesh(new T.TorusGeometry(.205,.014,8,48),boot,P.vest,0,y-.5,0);strap.rotation.x=Math.PI/2;strap.scale.y=1}
g.P=P;g.traverse(o=>o.layers.enable(1));S.add(g);return g}
const H=[.42,.99,.35],POSE={sit:[[0,.86,-.15],[0,1.4,.03],H,[.48,.33,.15]],
air:[[0,1.15,-.15],[0,1.66,.14],H,[.48,.33,0]],
super:[[0,1.35,-1],[0,1.45,-.25],H,[.2,1.4,-2.1]],
free:[[0,1.05,-.15],[0,1.7,-.1],[.95,2.05,0],[.48,.33,.1]],
stand:[[0,.95,0],[0,1.55,0],[.38,.9,0],[.17,.08,0]]};
const cur=new WeakMap();
function pose(g,name,k){const t=POSE[name].map(a=>V(...a)),c=cur.get(g)||t.map(a=>a.clone());cur.set(g,c);c.forEach((a,i)=>a.lerp(t[i],k));
const[h,ch,hand,foot]=c,P=g.P,dir=ch.clone().sub(h).normalize();P.hips.position.copy(h);place(P.torso,h,ch);
place(P.vest,h.clone().lerp(ch,.35),h.clone().lerp(ch,1.02));P.head.position.copy(ch).addScaledVector(dir,.19).add(V(0,.06,0));
P.limbs.forEach(([u,l,j,e],i)=>{const arm=i<2,s=i%2?1:-1,a=(arm?ch:h).clone().add(V(s*(arm?.25:.11),arm?-.06:0,0)),to=arm?hand:foot,b=V(s*to.x,to.y,to.z),
m=a.clone().add(b).multiplyScalar(.5).add(arm?V(s*.1,-.1,-.05):V(s*.1,.06,name=='stand'?.04:.34));place(u,a,m);place(l,m,b);j.position.copy(m);e.position.copy(b)})}
const wave=(x,z,t)=>.45*Math.sin(x*.11+t*1.3)+.35*Math.sin(z*.16+t*1.7)+.18*Math.sin((x+z)*.3+t*2.3);
/* land: seeded so every player would get the same map */
let seed=7;const rr=(a=1)=>(seed=seed*16807%2147483647,(seed/2147483647-.5)*2*a);
const isles=[[60,75,30,9],[-70,90,36,11],[-90,-55,28,7]];
for(let i=0;i<9;i++){const a=i/9*TAU+rr(.2),d=200+rr(35);isles.push([Math.cos(a)*d,Math.sin(a)*d,34+rr(16),10+rr(5)])}
for(let i=0;i<22;i++){const a=i/22*TAU;isles.push([Math.cos(a)*345,Math.sin(a)*345,62,13+rr(5)])}
const hill=(x,z)=>{let h=-9;for(const[a,b,r,p]of isles){const q=((x-a)**2+(z-b)**2)/(r*r);if(q<1.3){const d=1-q+.04*Math.sin(x*.31+z*.17)*Math.sin(z*.27),k=Math.min(1,Math.max(0,(d-.17)/.1));h=Math.max(h,d<.17?-1.2+d*10:.5+k*k*(3-2*k)*5+(d-.17)*p*2.4+k*(.8*Math.sin(x*.23)*Math.sin(z*.19)+.35*Math.sin(x*.9+z*.4)*Math.sin(z*.7)))}}return h};
for(const[a,b,r]of isles){const g=new T.PlaneGeometry(r*2.4,r*2.4,120,120);g.rotateX(-Math.PI/2);const P=g.attributes.position,col=[],c=new T.Color();
for(let i=0;i<P.count;i++){const x=P.getX(i)+a,z=P.getZ(i)+b;const h=hill(x,z),k=h>.6?Math.min(1,(h-.6)/2):0,n=(u,v)=>1-Math.abs(Math.sin(x*u+Math.sin(z*v)*1.7)*Math.cos(z*u*.8+Math.sin(x*v)));P.setXYZ(i,x+k*Math.sin(z*.9+h)*.5,h+k*(n(.29,.21)*1.3+n(.83,.67)*.55-1),z+k*Math.sin(x*.8+h)*.5)}g.computeVertexNormals();const N=g.attributes.normal;
for(let i=0;i<P.count;i++){const x=P.getX(i),h=P.getY(i),z=P.getZ(i),w=Math.sin(x*.4+Math.sin(z*.3)*2)*Math.sin(z*.35);
const band=Math.sin(h*2.3+w*2.5+Math.sin(x*.13)*2);
if(h<1)c.set(h<.1?'#5d5a50':'#b7b0a0');else if(h>9&&N.getY(i)>.82&&w>-.2)c.set(w>.3?'#77843f':'#56702e');else c.set(band>.55?'#b9a488':band>-.1?'#948a7a':band>-.6?'#7d6a55':'#a8a294');
c.offsetHSL(0,0,rr(.07)).convertSRGBToLinear();col.push(c.r,c.g,c.b)}
g.setAttribute('color',new T.Float32BufferAttribute(col,3));mesh(g,new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:4}),S)}
/* trees */
const leafTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');x.lineCap='round';
for(let i=8;i<250;i+=5){const l=46*Math.sin(Math.PI*(i+10)/270);x.strokeStyle=`hsl(${95+rr(15)},55%,${24+rr(8)}%)`;x.lineWidth=4;for(const d of[-1,1]){x.beginPath();x.moveTo(i,48);x.quadraticCurveTo(i+10,48+d*l*.6,i+24,48+d*l);x.stroke()}}
x.strokeStyle='#7c8a3a';x.lineWidth=3;x.beginPath();x.moveTo(0,48);x.lineTo(250,48);x.stroke();const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t})();
const frondG=new T.PlaneGeometry(5,1.9,14,2);frondG.translate(2.5,0,0);frondG.rotateX(-Math.PI/2);{const P=frondG.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i);P.setY(i,x*.55-x*x*.16-Math.abs(P.getZ(i))*.35)}frondG.computeVertexNormals()}
const trunkG=new T.TubeGeometry(new T.CatmullRomCurve3([V(0,0,0),V(.2,2,0),V(.65,4,0),V(1.2,6,0)]),24,.24,10);{const P=trunkG.attributes.position,c=[];for(let i=0;i<P.count;i++){const k=Math.floor(i/11)%2?.55:1;c.push(.23*k,.15*k,.08*k)}trunkG.setAttribute('color',new T.Float32BufferAttribute(c,3))}
const pineG=new T.ConeGeometry(1,1,18,5,true);{const P=pineG.attributes.position;for(let i=0;i<P.count;i++)if(P.getY(i)<.45){const k=1+rr(.28);P.setXYZ(i,P.getX(i)*k,P.getY(i)+rr(.07),P.getZ(i)*k)}pineG.computeVertexNormals()}
const L={trunk:[],frond:[],pine:[],stem:[],rock:[]},trees=[],D=new T.Object3D();D.rotation.order='YXZ';
const put=(k,x,y,z,ry=0,sx=1,sy=sx,sz=sx,rz=0)=>{D.position.set(x,y,z);D.rotation.set(0,ry,rz);D.scale.set(sx,sy,sz);D.updateMatrix();L[k].push(D.matrix.clone())};
{const bush=new T.IcosahedronGeometry(1,1),P=bush.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=1+.35*Math.sin(x*7+y*5)*Math.sin(z*6+y*3);P.setXYZ(i,x*k,y*k,z*k)}bush.computeVertexNormals();
const scatter=(geo,count,pick)=>{const o=new T.InstancedMesh(geo,geo.attributes.color?new T.MeshPhongMaterial({vertexColors:true,flatShading:true,shininess:6}):new T.MeshLambertMaterial(),count),c=new T.Color();let n=0;for(let t=0;t<count*12&&n<count;t++){const[a,b,r]=isles[t%isles.length],x=a+(Math.random()*2-1)*r,z=b+(Math.random()*2-1)*r,h=hill(x,z),q=pick(x,z,h);if(!q)continue;D.position.set(x,h+q[1],z);D.rotation.set(q[4]?rr(.6):0,Math.random()*TAU,q[4]?rr(.6):0);D.scale.set(q[0],q[0]*q[2],q[0]);D.updateMatrix();o.setMatrixAt(n,D.matrix);o.setColorAt(n,c.set(q[3]).offsetHSL(rr(.02),0,rr(.05)).convertSRGBToLinear());n++}o.count=n;o.frustumCulled=false;S.add(o)};
const steep=(x,z,h)=>Math.abs(hill(x+1,z)-h)+Math.abs(hill(x,z+1)-h)>1.5;
scatter(bush,1400,(x,z,h)=>{if(h<7||steep(x,z,h)&&Math.random()<.93)return;const big=Math.random()<.07,k=big?1.5+Math.random():.35+Math.random()*.6;return[k,k*(big?.9:.4),.8,['#3f6b24','#57802c','#6f9136','#2f561f'][Math.random()*4|0]]});
scatter(new T.DodecahedronGeometry(1,0),1500,(x,z,h)=>h>-.4&&h<1&&[.15+Math.random()**3*.8,0,.6,['#b8b4a8','#8f8b80','#d6d1c3'][Math.random()*3|0]])}
{const C_=window.CLIFF,buf=k=>Uint8Array.from(atob(C_[k]),c=>c.charCodeAt(0)).buffer,g=new T.BufferGeometry(),p=new Int16Array(buf('p'));
g.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,v=>v/500),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(buf('n')),3,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(buf('u')),2));g.setIndex(new T.BufferAttribute(new Uint16Array(buf('i')),1));
const tex=src=>{const t=new T.TextureLoader().load(src);t.anisotropy=4;return t},map=tex(C_.d);map.encoding=T.sRGBEncoding;
const each=8,o=new T.InstancedMesh(g,new T.MeshPhongMaterial({map,normalMap:tex(C_.m),color:new T.Color(1.5,1.42,1.3),shininess:8,specular:0x111111,side:T.DoubleSide}),isles.length*each),D2=new T.Object3D();
isles.forEach(([a,b,r],j)=>{for(let i=0;i<each;i++){const q=(i+.3*Math.sin(i*5+j))/each*TAU,k=r*.84,s=TAU*k/each/41*1.3;D2.position.set(a+Math.sin(q)*k,-.8,b+Math.cos(q)*k);D2.rotation.y=q;D2.scale.set(s,s*(1+.35*Math.sin(i*2.7+j*4)),s);D2.updateMatrix();o.setMatrixAt(j*each+i,D2.matrix)}});o.frustumCulled=false;S.add(o)}
const ramps=[[0,30,0],[-35,-20,4],[45,-45,2.2],[-20,140,1],[120,20,-1.6],[-140,20,1.7],[30,-140,3.3],[100,130,.6]].map(([x,z,h])=>{const p=V(x,0,z),g=new T.Group();g.position.copy(p);g.rotation.y=h;S.add(g);
const sh=new T.Shape([new T.Vector2(-8,-1),new T.Vector2(8,-1),new T.Vector2(8,4),new T.Vector2(-8,0)]);const w=new T.ExtrudeGeometry(sh,{depth:8,bevelEnabled:true,bevelSize:.15,bevelThickness:.15});w.rotateY(-Math.PI/2);w.translate(4,0,0);mesh(w,mat('#39424e',.25,.7),g);
for(const q of[-3.9,3.9])tube(g,V(q,.12,-8),V(q,4.12,8),.14,new T.MeshBasicMaterial({color:0x19f0ff}));return{p,h}});
function solid(x,z){let h=hill(x,z);for(const r of ramps){const dx=x-r.p.x,dz=z-r.p.z,f=dx*Math.sin(r.h)+dz*Math.cos(r.h),q=dx*Math.cos(r.h)-dz*Math.sin(r.h);if(Math.abs(f)<8&&Math.abs(q)<4.1)h=Math.max(h,(f+8)/4)}return h}
const toys=[...Array(14)].map((_,i)=>{const r=i%3?.7:1.1,o=mesh(ball(r),mat(['#ff3b30','#ffd21f','#19c3ff','#fff'][i%4],.08,.5),S);o.layers.enable(1);return{o,r,v:V(),h:V(rr(90),0,rr(90))}});
/* particles */
const N=7000,pa=new Float32Array(N*3),pd=new Float32Array(N*2),pc=new Float32Array(N*3),pt=[...Array(N)].map(()=>({v:V(),l:0,m:1}));let pi=0;
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pa,3));pg.setAttribute('d',new T.BufferAttribute(pd,2));pg.setAttribute('c',new T.BufferAttribute(pc,3));
const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{H:{value:500}},vertexShader:'attribute vec2 d;attribute vec3 c;uniform float H;varying float a;varying vec3 k;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(d.x*H/-q.z,160.);a=d.y;k=c;}',
fragmentShader:'varying float a;varying vec3 k;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(k,a*smoothstep(1.,.2,r));}'});
const pts=new T.Points(pg,pm);pts.frustumCulled=false;S.add(pts);
function emit(p,v,j,n,life,size,c=[.93,.98,1],grav=12){if(paused&&!net)return;while(n--){const i=pi++%N,o=pt[i];o.l=o.m=life*(.6+Math.random()*.6);o.s=size;o.g=grav;o.v.set(v.x+rnd(j),v.y+rnd(j),v.z+rnd(j));pa.set([p.x+rnd(.2),p.y+rnd(.1),p.z+rnd(.2)],i*3);pc.set(c,i*3)}}
function sys(n,add,col,size,alpha,rise){const P=new Float32Array(n*3),D=new Float32Array(n*2),Q=new Float32Array(n*3),o=[...Array(n)].map(()=>({v:V(),l:0,m:1}));let k=0;const g=new T.BufferGeometry();[['position',P,3],['d',D,2],['c',Q,3]].forEach(([a,b,m])=>g.setAttribute(a,new T.BufferAttribute(b,m)));const m=pm.clone();m.uniforms=pm.uniforms;if(add)m.blending=T.AdditiveBlending;const q=new T.Points(g,m);q.frustumCulled=false;S.add(q);
return{emit(p,v,j,c,life){while(c--){const i=k++%n,u=o[i];u.l=u.m=life*(.6+Math.random()*.6);u.v.set(v.x+rnd(j),v.y+rnd(j),v.z+rnd(j));P.set([p.x+rnd(.15),p.y+rnd(.1),p.z+rnd(.15)],i*3)}},tick(dt){o.forEach((u,i)=>{if(u.l<=0){D[i*2+1]=0;return}u.l-=dt;const a=1-Math.max(0,u.l/u.m);u.v.multiplyScalar(Math.exp(-dt*2));u.v.y+=rise*dt;const j=i*3;P[j]+=u.v.x*dt;P[j+1]+=u.v.y*dt;P[j+2]+=u.v.z*dt;D[i*2]=size(a);D[i*2+1]=alpha(a);Q.set(col(a),j)});for(const a in g.attributes)g.attributes[a].needsUpdate=true}}}
const smoke=sys(1500,false,a=>{const v=.16+a*.5;return[v,v,v*1.04]},a=>.35+a*2.6,a=>.42*(1-a)*Math.min(1,a*8),2.6);
const fire=sys(2000,true,a=>a<.2?[1,.95,.75]:a<.5?[1,.62-(a-.2),.08]:[.9-(a-.5),.16,.02],a=>.75*(1-a*.7),a=>.85*(1-a),3);
/* rigid bodies */
const HP=[[.5,-.15,-1.4],[-.5,-.15,-1.4],[.55,-.18,0],[-.55,-.18,0],[.4,-.1,1.4],[-.4,-.1,1.4],[0,1,-.6],[0,.9,1]].map(a=>V(...a));
const body=(c,v,name,det)=>({name,g:makeSki(c),p:V(),v:V(),w:V(),q:new T.Quaternion(),r:makeRider('#d5161c',det),c:{thr:0,turn:0,pit:0,rol:0},net:null,boost:100,air:0,a:V(),wet:0,it:false,safe:0,score:0,stuck:0,back:0,goal:V()});
const me=body(0xffffff,'#ff7a00','You',1),all=[me,...[['Kai',0x7fb0ff,'#ffe100'],['Mia',0x8dff9a,'#e43f9a'],['Zed',0xff9a9a,'#19c3ff'],['Nova',0xd9a0ff,'#7ddc3a'],['Rex',0xffe08a,'#c22']].map(([n,c,v])=>body(c,v,n))];
function step(b,c,dt,t){const s0=b.c;for(const k of['thr','turn','pit','rol'])s0[k]+=(c[k]-s0[k])*Math.min(1,dt*5);const bst=c.boost,dr=c.drift;c={...s0,boost:bst,drift:dr};const F=V(0,-14,0),M=V(),f=V(0,0,1).applyQuaternion(b.q),rt=V(1,0,0).applyQuaternion(b.q),u=V(0,1,0).applyQuaternion(b.q);let wet=0,hit=0;
HP.forEach((l,i)=>{const r=l.clone().applyQuaternion(b.q),x=b.p.clone().add(r),vp=b.w.clone().cross(r).add(b.v),P=V(),d=wave(x.x,x.z,t)-x.y,s=solid(x.x,x.z)-x.y;
if(i<6&&d>0){wet++;P.y+=Math.min(d,.6)*13-vp.y*.5*Math.min(d*5,1);const lat=vp.dot(rt),fw=vp.dot(f);P.addScaledVector(rt,-lat*(c.drift?.15:.6)).addScaledVector(f,-fw*(.06+Math.abs(fw)*.002))}
if(s>0){hit++;if(s>1){b.v.x*=-.4;b.v.z*=-.4;b.p.x+=b.v.x*.05-f.x*.05;b.p.z+=b.v.z*.05-f.z*.05}else{const n=V(solid(x.x-.3,x.z)-solid(x.x+.3,x.z),.6,solid(x.x,x.z-.3)-solid(x.x,x.z+.3)).normalize(),vn=vp.dot(n);
P.addScaledVector(n,Math.max(0,s*60-vn*4));const tan=vp.clone().addScaledVector(n,-vn);P.addScaledVector(tan,-.08).addScaledVector(rt,-tan.dot(rt)*.5)}}
F.add(P);M.add(r.cross(P))});
const ground=wet>1||hit>1,fw=b.v.dot(f),bo=c.boost?1:0;
if(ground){if(wet>1||hit)F.addScaledVector(f,c.thr>0?c.thr*(16+bo*14):c.thr*6);if(bo&&!wet)F.addScaledVector(f,8);
const auth=(.25+.75*Math.abs(c.thr))*cl(fw/7);M.addScaledVector(u,c.turn*(c.drift?8:5.5)*auth);
M.addScaledVector(f,(-c.turn*2.2+c.rol*4)*cl(Math.abs(fw)/12));M.addScaledVector(rt,-c.pit*5-(c.thr>0?1.2:0));M.add(u.clone().cross(up).multiplyScalar(7))}
else{const lw=b.w.clone().applyQuaternion(b.q.clone().invert()),e=Math.min(1,dt*3.5);if(Math.abs(c.pit)>.1)lw.x+=(-c.pit*6.8-lw.x)*Math.min(1,dt*7);if(Math.abs(c.rol)>.1)lw.z+=(c.rol*5-lw.z)*e;if(Math.abs(c.turn)>.1)lw.y+=(c.turn*3.8-lw.y)*e;b.w.copy(lw.applyQuaternion(b.q));
if(Math.abs(c.pit)<.1&&Math.abs(c.rol)<.1)M.add(u.clone().cross(up).multiplyScalar(4));if(bo)F.addScaledVector(f,9).y+=5}
b.v.addScaledVector(F,dt);b.p.addScaledVector(b.v,dt);
const ml=M.applyQuaternion(b.q.clone().invert());ml.x/=1.3;ml.y/=1.5;ml.z/=.9;b.w.addScaledVector(ml.applyQuaternion(b.q),dt).multiplyScalar(Math.exp(-dt*(ground?3.6:.35)));
const wl=b.w.length();if(wl>1e-4)b.q.premultiply(new T.Quaternion().setFromAxisAngle(b.w.clone().divideScalar(wl),wl*dt)).normalize();
if(!wet&&!hit){b.air+=dt;b.a.addScaledVector(b.w.clone().applyQuaternion(b.q.clone().invert()),dt)}b.wet=wet;b.hit=hit;
if((wet||hit)&&u.y<.55){const y=Math.atan2(f.x,f.z)+(f.y&&u.y<0?Math.PI:0);b.q.slerp(new T.Quaternion().setFromAxisAngle(up,y),Math.min(1,dt*7));b.w.multiplyScalar(.9)}
for(const[x,z]of trees){const dx=b.p.x-x,dz=b.p.z-z,d=dx*dx+dz*dz;if(d<2.2&&d>0){const l=Math.sqrt(d),k=(1.48-l)/l;b.p.x+=dx*k;b.p.z+=dz*k;b.v.multiplyScalar(.9)}}
const R0=Math.hypot(b.p.x,b.p.z);if(R0>320){b.v.x-=b.p.x/R0*40*dt;b.v.z-=b.p.z/R0*40*dt}}
let mode='Free ride',time=0,over=false,msgT=0,shake=0,t=0,held=[],trick='',jumpQ=false;
function say(x,d=2){if(typeof blip=='function'&&mode!='Free ride')blip(660,.18,'square',880);msg.textContent=x;msgT=d}
function start(m){mode=m;over=false;time=m=='Free ride'?0:120;all.forEach((b,i)=>{const a=i*TAU/6;b.p.set(Math.sin(a)*(i?22:0),.2,Math.cos(a)*(i?22:0)-(i?0:8));b.v.set(0,0,0);b.w.set(0,0,0);b.q.identity();b.g.add(b.r);b.it=false;b.safe=3;b.score=0;b.boost=100;b.air=0;b.a.set(0,0,0)});
toys.forEach(o=>{o.o.position.copy(o.h);o.v.set(0,0,0)});const x=all[net?Math.random()*all.length|0:1+(Math.random()*5|0)];if(net&&net.host)net.send({t:'start',mode:m});if(m!='Free ride')x.it=true;
say({'Free ride':'Explore, jump and flip',Tag:x.name+' is it. Don’t get tagged',Infection:x.name+' is infected. Survive',Crown:x.name+' has the crown. Ram them to take it'}[m],4)}
function touch(a,b){if(net&&!net.host)return;for(const[x,y]of[[a,b],[b,a]]){if(!x.it||y.it||y.safe>0||over)continue;if(mode=='Infection'){y.it=true;say(y.name+' got infected')}else if(x.safe<=0){y.it=true;x.it=false;x.safe=y.safe=3;say(mode=='Tag'?y.name+' is it':y.name+' took the crown')}return}}
function rules(dt){if(mode=='Free ride'){time+=dt;return}if(over||net&&!net.host)return;time-=dt;
all.forEach(b=>{b.safe-=dt;if(mode=='Tag'&&!b.it||mode=='Crown'&&b.it||mode=='Infection'&&!b.it)b.score+=dt});
const best=[...all].sort((a,b)=>b.score-a.score)[0],wiped=mode=='Infection'&&all.every(b=>b.it);
if(time<=0||wiped||mode=='Crown'&&best.score>=45){over=true;say(mode=='Infection'?(wiped?'Everyone is infected':'Survivors win'+(me.it?'':', and that includes you')):(best==me&&!net?'You win!':best.name+' wins!'),12)}}
function ai(b){const c={thr:1,turn:0,pit:0,rol:0,boost:false,drift:false};let tx=b.goal.x,tz=b.goal.z,near=null,nd=1e9;
for(const o of all){if(o==b)continue;const hunt=mode=='Crown'?(b.it?!o.it:o.it):mode!='Free ride'&&o.it!=b.it;if(!hunt)continue;const d=o.p.distanceTo(b.p);if(d<nd){nd=d;near=o}}
if(near){const chase=mode=='Crown'?!b.it:b.it;if(chase){tx=near.p.x+near.v.x*.5;tz=near.p.z+near.v.z*.5;c.boost=nd<40&&b.boost>30}else if(nd<70){c.thr=.85;tx=b.p.x*2-near.p.x-b.p.x*.35;tz=b.p.z*2-near.p.z-b.p.z*.35;c.boost=nd<18&&b.boost>30}}
if(Math.hypot(b.goal.x-b.p.x,b.goal.z-b.p.z)<15||Math.random()<.002)b.goal.set(rnd(150),0,rnd(150));
const f=V(0,0,1).applyQuaternion(b.q),h=Math.atan2(f.x,f.z),clear=a=>[8,16,26].every(d=>solid(b.p.x+Math.sin(h+a)*d,b.p.z+Math.cos(h+a)*d)<-.3);
let e=Math.atan2(tx-b.p.x,tz-b.p.z)-h;e=Math.atan2(Math.sin(e),Math.cos(e));if(!clear(0))e=clear(.9)?1:-1;c.turn=cl(e*1.6);
if(b.v.length()<2)b.stuck+=1/60;else b.stuck=0;if(b.stuck>2){b.back=1.5;b.stuck=0}if(b.back>0){b.back-=1/60;c.thr=-1;c.turn=1}return c}
const K={},stick=[[0,0],[0,0]];
let paused=true,A,snd={};
function press(c){if(c=='Escape'||c=='KeyM')return openMenu(!paused);if(paused)return;if(c=='KeyR')unstick();if(c=='KeyF'){jumpQ=true;if(me.wet||me.hit)blip(180,.25,'triangle',520)}}
function unstick(){for(let r=0;r<300;r+=4)for(let i=0;i<24;i++){const a=i*TAU/24,x=me.p.x+Math.sin(a)*r,z=me.p.z+Math.cos(a)*r;if(![[0,0],[3,0],[-3,0],[0,3],[0,-3]].every(([u,w])=>solid(x+u,z+w)<-1.2))continue;
const f=V(0,0,1).applyQuaternion(me.q),h=r>1?a:Math.atan2(f.x,f.z);me.p.set(x,wave(x,z,t)+.3,z);me.q.setFromAxisAngle(up,h);me.v.set(0,0,0);me.w.set(0,0,0);me.a.set(0,0,0);me.air=0;trick='';say('Back on the water',1.5);return}}
function audio(){if(A)return A.resume();try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
snd.out=A.createGain();snd.out.connect(A.destination);const n=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;snd.n=n;
const chain=(src,type,fr)=>{const f=A.createBiquadFilter(),g=A.createGain();f.type=type;f.frequency.value=fr;g.gain.value=0;src.connect(f);f.connect(g);g.connect(snd.out);src.start();return{f,g,src}};
const osc=(type,fr)=>{const o=A.createOscillator();o.type=type;o.frequency.value=fr;return o},noise=()=>{const b=A.createBufferSource();b.buffer=n;b.loop=true;return b};
snd.e=chain(osc('sawtooth',50),'lowpass',400);snd.s=chain(osc('square',25),'lowpass',220);snd.w=chain(noise(),'bandpass',900);snd.b=chain(noise(),'lowpass',600);snd.sea=chain(noise(),'lowpass',320)}
function blip(f,d,type='sine',to=f){if(!A||paused&&d>.1)return;const o=A.createOscillator(),g=A.createGain(),n=A.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(.18,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(snd.out);o.start();o.stop(n+d)}
function splash(k){if(!A)return;const b=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),n=A.currentTime;b.buffer=snd.n;f.frequency.setValueAtTime(3500,n);f.frequency.exponentialRampToValueAtTime(300,n+.7);g.gain.setValueAtTime(.6*k,n);g.gain.exponentialRampToValueAtTime(.001,n+.8);b.connect(f);f.connect(g);g.connect(snd.out);b.start();b.stop(n+.8)}
function engine(c){if(!A)return;const n=A.currentTime,set=(p,v)=>p.setTargetAtTime(v,n,.08),sp=me.v.length(),th=Math.abs(c.thr),rev=55+sp*3.2+th*25+(me.wet?0:35),on=paused?0:1;
set(snd.e.src.frequency,rev);set(snd.s.src.frequency,rev*.5);set(snd.e.f.frequency,300+rev*5+th*400);set(snd.e.g.gain,on*(.07+th*.07));set(snd.s.g.gain,on*.08);set(snd.w.g.gain,on*(me.wet?Math.min(.3,sp*.01):0));set(snd.b.g.gain,on*(c.boost?.55:0));set(snd.sea.g.gain,.08)}
onkeydown=e=>{if(e.target.tagName=='INPUT')return;if(!e.repeat)press(e.code);K[e.code]=1;if(e.code=='Space'||e.code.startsWith('Arrow'))e.preventDefault()};onkeyup=e=>K[e.code]=0;onblur=()=>{for(const k in K)K[k]=0};
const el=(tag,css,par=document.body)=>{const o=document.createElement(tag);o.style.cssText=css;par.append(o);return o};
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem('tide-'+k);localStorage.setItem('tide-'+k,v)}catch(e){}};let gfx=+(store('gfx')??1);
const menu=el('div','position:fixed;inset:0;z-index:9;display:flex;flex-direction:column;justify-content:flex-start;gap:8px;padding:24px max(24px,7vw);overflow:auto;background:linear-gradient(90deg,#021c2cf2 0,#021c2ccc 45%,#021c2c22)');
el('div','position:static;font-size:clamp(52px,11vw,104px);font-weight:800;line-height:.9',menu).textContent='Tide Runner';
const btn=(label,fn,main)=>{const b=el('button','width:min(360px,100%);text-align:left;font-size:24px;padding:10px 18px;cursor:pointer;flex:none'+(main?';background:#ff7a00;border-color:#ff7a00':''),menu);b.innerHTML=label;b.onclick=()=>{b.blur();audio();fn(b);blip(520,.08,'triangle',780)};return b};
const resume=btn('Resume',()=>openMenu(false),1);resume.style.display='none';
for(const[m,d]of[['Free ride','explore and do tricks'],['Tag','don’t be it'],['Infection','survive the spread'],['Crown','ram to steal it']])btn(m+' <small style="opacity:.7">'+d+'</small>',()=>{if(net&&!net.host)return netSay('Only the host can change the game');start(m);openMenu(false,1)});
btn('Sound: on',b=>{const on=b.textContent.endsWith('off');if(A)snd.out.gain.value=on?1:0;b.textContent='Sound: '+(on?'on':'off')});
const field=(ph,val,max)=>{const i=el('input','width:min(360px,100%);box-sizing:border-box;font:inherit;padding:8px 14px;border-radius:10px;border:2px solid #fff8;background:#04364f;color:#fff;flex:none;user-select:text',menu);i.placeholder=ph;i.value=val;i.maxLength=max;return i};
const nameIn=field('Your name',store('name')||'Rider'+(100+Math.random()*900|0),14);nameIn.oninput=()=>{me.name=nameIn.value.trim()||'Rider';store('name',me.name)};nameIn.oninput();
const codeIn=field('Room code','',8);
btn('Join or make room',()=>{const c=codeIn.value.toUpperCase().replace(/[^A-Z0-9]/g,'');c?join(c):netSay('Type a room code first')});
btn('Join public room',()=>join('PUBLIC'));btn('Leave room',()=>leave());
const GN=['Low','Medium','High'];btn('Graphics: '+GN[gfx],b=>{gfx=(gfx+1)%3;store('gfx',gfx);b.textContent='Graphics: '+GN[gfx];applyGfx()});
const stat=el('div','position:static;font-size:18px',menu);stat.textContent='Offline, playing with bots';
el('div','position:static;font-size:16px;opacity:.85;max-width:520px',menu).textContent='WASD drive, arrows lean and flip, F jump, Shift boost, Space drift, 1 2 tricks, R back to water, Esc menu. Cliff scan: Poly Haven (CC0). Jet ski model: “Jet-ski” by COCO-3001, CC BY 4.0.';
const gear=el('button','position:fixed;left:10px;top:calc(8px + env(safe-area-inset-top,0px));min-width:0;padding:6px 14px');gear.textContent='Menu';gear.onclick=()=>{gear.blur();openMenu(true)};
function openMenu(o,fresh){paused=o;menu.style.display=o?'flex':'none';if(!o){audio();resume.style.display=''}for(const k in K)K[k]=0}
const map=el('canvas','position:fixed;right:8px;top:calc(50px + env(safe-area-inset-top,0px));width:min(230px,38vw);aspect-ratio:1');map.width=map.height=400;
const tags=all.map(()=>el('div','position:fixed;transform:translate(-50%,-100%);white-space:nowrap;pointer-events:none'));
if(matchMedia('(pointer:coarse)').matches||'ontouchstart'in window){help.remove();
stick.forEach((v,i)=>{const base=el('div',`position:fixed;${i?'right':'left'}:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));width:130px;height:130px;border-radius:50%;background:#0006;border:2px solid #fff8;touch-action:none`),nub=el('div','position:absolute;left:40px;top:40px;width:50px;height:50px;border-radius:50%;background:#fffc',base);let id=null;
const move=e=>{if(e.pointerId!==id)return;const r=base.getBoundingClientRect();let x=(e.clientX-r.x-65)/50,y=(e.clientY-r.y-65)/50;const l=Math.max(1,Math.hypot(x,y));v[0]=x/l;v[1]=y/l;nub.style.transform=`translate(${v[0]*40}px,${v[1]*40}px)`};
const end=e=>{if(e.pointerId!==id)return;id=null;v[0]=v[1]=0;nub.style.transform=''};base.onpointerdown=e=>{id=e.pointerId;base.setPointerCapture(id);move(e)};base.onpointermove=move;base.onpointerup=base.onpointercancel=end});
const row=el('div','position:fixed;left:150px;right:150px;bottom:calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;gap:4px;justify-content:center');
for(const[l,c]of[['Boost','ShiftLeft'],['Jump','KeyF'],['Drift','Space'],['Trick','Digit1'],['Reset','KeyR']]){const b=el('button','min-width:0;touch-action:none',row);b.textContent=l;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(c);K[c]=1};b.onpointerup=b.onpointercancel=()=>K[c]=0}}
/* water with planar reflection */
const MS=T.WebGLMultisampleRenderTarget,sceneRT=new MS(2,2),refRT=new T.WebGLRenderTarget(2,2),velRT=new T.WebGLRenderTarget(2,2);sceneRT.texture.encoding=refRT.texture.encoding=T.sRGBEncoding;
const wg=new T.PlaneGeometry(700,700,240,240);wg.rotateX(-Math.PI/2);
const wm=new T.ShaderMaterial({uniforms:{t:{value:0},rf:{value:refRT.texture},M:{value:new T.Matrix4()}},vertexShader:`uniform float t;varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);q.y=.45*sin(q.x*.11+t*1.3)+.35*sin(q.z*.16+t*1.7)+.18*sin((q.x+q.z)*.3+t*2.3);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
fragmentShader:`uniform float t;uniform sampler2D rf,H;uniform mat4 M;varying vec3 w;
void main(){vec2 p=w.xz;float d=length(cameraPosition-w);float c=.054*cos((p.x+p.y)*.3+t*2.3);vec2 g=vec2(.0495*cos(p.x*.11+t*1.3)+c,.056*cos(p.y*.16+t*1.7)+c);
float a=.09,k=.6;vec2 D=vec2(1.,.3);for(int i=0;i<10;i++){g+=D*a*cos(dot(D,p)*k+t*sqrt(9.8*k)+2.*sin(dot(D.yx,p)*k*.31))*exp(-d*k*.006);D=mat2(-.54,.84,-.84,-.54)*D;k*=1.35;a*=.86;}
vec3 n=normalize(vec3(-g.x,1.,-g.y)),v=normalize(cameraPosition-w);vec4 q=M*vec4(w.x,0.,w.z,1.);vec3 r=texture2D(rf,q.xy/q.w+n.xz*.06).rgb;
float F=.05+.95*pow(1.-clamp(dot(n,v),0.,1.),4.);vec3 col=mix(vec3(.0,.47,.45)+vec3(.04,.2,.14)*clamp(w.y*.7+.3+g.x*1.5,0.,1.),r,clamp(F*.55,0.,.65));
col+=vec3(1.,.92,.75)*pow(clamp(dot(reflect(-v,n),normalize(vec3(.4,.5,.6))),.001,1.),300.)*2.;float s=texture2D(H,p/400.+.5).r*step(max(abs(p.x),abs(p.y)),200.);col=mix(col,vec3(.25,.75,.62),s*s*.6);
float fm=smoothstep(.45,.85,s)*smoothstep(.1,.9,sin(s*26.-t*2.2+sin(p.x*.9)*sin(p.y*.8)*2.)*.5+.5);col=mix(col,vec3(.93,.97,.98),fm*.85);gl_FragColor=vec4(mix(col,vec3(.72,.84,.93),smoothstep(160.,340.,d)),1.);}`});
{const n=512,d=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){d[(j*n+i)*4]=cl((hill(((i+.5)/n-.5)*400,((j+.5)/n-.5)*400)+3)/3,0,1)*255}const h=new T.DataTexture(d,n,n);h.magFilter=h.minFilter=T.LinearFilter;h.needsUpdate=true;wm.uniforms.H={value:h}}
const water=mesh(wg,wm,S);water.frustumCulled=false;
/* per object motion blur */
const vm=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{P:{value:new T.Matrix4()}},vertexShader:'uniform mat4 P;varying vec4 a,b;void main(){a=projectionMatrix*modelViewMatrix*vec4(position,1.);b=P*vec4(position,1.);gl_Position=a;}',
fragmentShader:'varying vec4 a,b;void main(){vec2 v=clamp((a.xy/a.w-b.xy/b.w)*.5,-.06,.06);gl_FragColor=vec4(v*4.+128./255.,0.,1.);}'});
const VP=new T.Matrix4(),dyn=[];S.traverse(o=>{if(o.isMesh&&(o.layers.mask&2))dyn.push(o)});
dyn.forEach(o=>o.onBeforeRender=(r,s,c,g,m)=>{if(m!==vm)return;const cur=VP.clone().multiply(o.matrixWorld);vm.uniforms.P.value.copy(o.userData.p||cur);vm.uniformsNeedUpdate=true;o.userData.p=cur});
const fs=new T.Scene(),fc=new T.OrthographicCamera(-1,1,1,-1,0,1);fs.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{a:{value:sceneRT.texture},b:{value:velRT.texture}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position,1.);}',
fragmentShader:'uniform sampler2D a,b;varying vec2 u;void main(){vec2 v=(texture2D(b,u).rg-128./255.)*.25;vec3 c=vec3(0.);for(int i=0;i<9;i++)c+=texture2D(a,u-v*(float(i)/8.-.5)).rgb;gl_FragColor=vec4(c/9.,1.);}'})));
function size(){const w=innerWidth,h=innerHeight,q=[.55,.8,1][gfx];R.setPixelRatio(q);R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix();sceneRT.setSize(w*q|0,h*q|0);velRT.setSize(w*q|0,h*q|0);refRT.setSize(w*q/2|0,h*q/2|0);pm.uniforms.H.value=h*q*.8}onresize=size;size();
C.position.set(0,4,-9);const look=V(0,1,10);let last=0;
function frame(now){requestAnimationFrame(frame);const dt=paused&&!net?0:Math.min((now-last)/1000||.016,.04);last=now;
let G;try{G=[...navigator.getGamepads()].find(x=>x)}catch(e){}
const ax=i=>G&&Math.abs(G.axes[i]||0)>.15?G.axes[i]:0,bt=i=>!!(G&&G.buttons[i]&&G.buttons[i].pressed),k=c=>K[c]?1:0,[L0,R0]=stick;
for(const[i,c]of[[0,'KeyF'],[3,'KeyR'],[9,'Escape']]){if(bt(i)&&!held[i])press(c);held[i]=bt(i)}
const mine={turn:cl(k('KeyA')-k('KeyD')-ax(0)-L0[0]),thr:cl(k('KeyW')-k('KeyS')-ax(1)-L0[1]),pit:cl(k('ArrowDown')-k('ArrowUp')+ax(3)+R0[1]),rol:cl(k('ArrowRight')-k('ArrowLeft')+ax(2)+R0[0]),drift:!!(K.Space||bt(5)),boost:!!(K.ShiftLeft||K.ShiftRight||bt(7))};
rules(dt);const was=me.air,vy=me.v.y;
for(const b of all){const c=b==me?mine:b.net||ai(b);c.boost=c.boost&&b.boost>1;b.boost=cl(b.boost+dt*(c.boost?-28:c.drift&&b.wet?25:14),0,100);b.in=c}
if(jumpQ&&(me.wet||me.hit)){me.v.y=Math.max(me.v.y,0)+10;me.p.y+=.5;emit(me.p,V(0,4,0),4,60,.8,.2)}jumpQ=false;
for(let n=0;n<2;n++){t+=dt/2;for(const b of all)step(b,b.in,dt/2,t)}
if(was>.4&&(me.wet||me.hit)){shake=Math.min(.4,-vy*.03);emit(me.p,V(0,5,0),6,220,1,.3);splash(Math.min(1,-vy*.08));const n=[me.a.x,me.a.y,me.a.z].map(v=>Math.round(Math.abs(v)/TAU)),p=[];
if(n[0])p.push((n[0]>1?n[0]+'x ':'')+(me.a.x<0?'Backflip':'Front flip'));if(n[1])p.push(n[1]*360+' spin');if(n[2])p.push('Barrel roll');if(trick)p.push(trick);if(p.length){say(p.join(' + '));me.boost=100}}
if(me.wet||me.hit){me.air=0;me.a.set(0,0,0);trick=''}
const t1=K.Digit1||bt(2),t2=K.Digit2||bt(1);if(me.air>.2){if(t1)trick='Superman';else if(t2)trick='No hander'}
for(const b of all)if(b!=me&&b.tp){const k=1-Math.exp(-dt*12);b.tp.addScaledVector(b.v,dt);b.p.lerp(b.tp,k);b.q.slerp(b.tq,k)}
tags.forEach((d,i)=>{if(i>=all.length)d.style.display='none'});
all.forEach((b,i)=>{b.g.position.copy(b.p);b.g.quaternion.copy(b.q);pose(b.r,!i&&me.air>.25?(t1?'super':t2?'free':'air'):'sit',Math.min(1,dt*7));
for(const o of all.slice(i+1)){const d=o.p.clone().sub(b.p),l=d.length();if(l<2.6)touch(b,o);if(l<1.9){d.multiplyScalar((1.9-l)/(l||1)*.5);b.p.sub(d);o.p.add(d);b.v.addScaledVector(d,-5);o.v.addScaledVector(d,5)}}
const sp=b.v.length(),f=V(0,0,1).applyQuaternion(b.q),st=V(0,.05,-1.8).applyQuaternion(b.q).add(b.p);
if(b.wet&&sp>4){emit(st,f.clone().multiplyScalar(-6).setY(3+sp*.16),1.2,i?1:4,.7,.12);emit(V(st.x,wave(st.x,st.z,t)+.05,st.z),V(),.9,1,1.8,.7,[.8,.92,.95],0)}
if(!dt)return;const back=f.clone().multiplyScalar(-9).add(b.v);if(b.in.boost){for(let n=0;n<(i?2:5);n++)fire.emit(st.clone().addScaledVector(back,dt*n/5),back,1.3,i?2:4,.28);smoke.emit(st,f.clone().multiplyScalar(-3),.9,i?1:2,1.3)}else if(b.in.thr>.3&&Math.random()<.35)smoke.emit(st,f.clone().multiplyScalar(-2),.5,1,.9)});
toys.forEach(o=>{const p=o.o.position,h=Math.max(wave(p.x,p.z,t),solid(p.x,p.z)+o.r);o.v.y-=14*dt;if(p.y<h){o.v.y+=(h-p.y)*60*dt;o.v.multiplyScalar(1-dt*1.5)}p.addScaledVector(o.v,dt);
for(const b of all){const d=p.clone().sub(b.p),l=d.length();if(l<o.r+1.2){d.divideScalar(l||1);p.addScaledVector(d,o.r+1.2-l);o.v.addScaledVector(d,Math.max(0,b.v.dot(d))*1.3+1);o.v.y+=2}}});
smoke.tick(dt);fire.tick(dt);engine(mine);
pt.forEach((o,i)=>{if(o.l>0){o.l-=dt;o.v.y-=o.g*dt;const j=i*3;pa[j]+=o.v.x*dt;pa[j+1]+=o.v.y*dt;pa[j+2]+=o.v.z*dt;pd[i*2]=o.s*(3-2*o.l/o.m);pd[i*2+1]=cl(o.l/o.m,0,1)*(o.g?.55:.3)}else pd[i*2+1]=0});
for(const n of['position','d','c'])pg.attributes[n].needsUpdate=true;
const fp=me.p,f=V(0,0,1).applyQuaternion(me.q);if(me.air>.15)f.copy(me.v);f.setY(0).normalize();if(f.lengthSq()<.5)f.set(0,0,1);
const want=fp.clone().addScaledVector(f,-8);want.y=Math.max(fp.y+3.2,solid(want.x,want.z)+2,1.8);C.position.lerp(want,1-Math.exp(-dt*4.5));look.lerp(fp.clone().addScaledVector(f,4).add(V(0,.8,0)),1-Math.exp(-dt*9));
C.lookAt(look);C.position.y+=rnd(shake);shake*=.9;C.fov+=(65+Math.min(18,me.v.length()*.4)+(mine.boost?6:0)-C.fov)*dt*3;C.updateProjectionMatrix();C.updateMatrixWorld();sky.position.copy(C.position);
water.position.set(Math.round(fp.x/2.9)*2.9,0,Math.round(fp.z/2.9)*2.9);wm.uniforms.t.value=t;
all.forEach((b,i)=>{const q=b.p.clone().add(V(0,2.9,0)),far=q.distanceTo(C.position)>170;q.project(C);const d=tags[i];d.style.display=q.z<1&&!far?'':'none';d.style.left=(q.x+1)/2*innerWidth+'px';d.style.top=(1-q.y)/2*innerHeight+'px';
d.textContent=(b.it?{Tag:'IT: ',Infection:'INFECTED: ',Crown:'👑 '}[mode]||'':'')+b.name;d.style.color=b.it&&mode!='Free ride'?(mode=='Infection'?'#8f4':'#ff5a4a'):'#fff'});
{const x=map.getContext('2d'),k=1.5,h=V(0,0,1).applyQuaternion(me.q),ang=Math.atan2(h.x,h.z),circ=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,TAU);x.fill()};
x.clearRect(0,0,400,400);x.save();circ(200,200,196,'#0a3f5c');x.clip();x.translate(200,200);x.rotate(ang+Math.PI);x.scale(k,k);x.translate(-me.p.x,-me.p.z);
for(const[a,b,r]of isles){circ(a,b,r*1.02,'#2a8c93');circ(a,b,r*.85,'#d8c08a');circ(a,b,r*.66,'#3f7f39');circ(a,b,r*.22,'#77746c')}
x.strokeStyle='#ffffff22';x.lineWidth=1;for(const r of[100,200,320]){x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()}
for(const r of ramps){x.save();x.translate(r.p.x,r.p.z);x.rotate(-r.h);x.fillStyle='#19f0ff';x.fillRect(-4,-8,8,16);x.fillStyle='#053';x.beginPath();x.moveTo(0,7);x.lineTo(-4,0);x.lineTo(4,0);x.fill();x.restore()}
all.forEach((b,i)=>{if(i){const it=b.it&&mode!='Free ride';circ(b.p.x,b.p.z,it?7:5,'#000a');circ(b.p.x,b.p.z,it?5:3.5,it?'#ff4030':'#fff')}});x.restore();
x.fillStyle=me.it&&mode!='Free ride'?'#ff4030':'#ffb000';x.strokeStyle='#000';x.lineWidth=3;x.beginPath();x.moveTo(200,180);x.lineTo(214,216);x.lineTo(200,207);x.lineTo(186,216);x.closePath();x.stroke();x.fill();
x.strokeStyle='#fffc';x.lineWidth=6;x.beginPath();x.arc(200,200,196,0,TAU);x.stroke();circ(200-Math.sin(ang)*176,200-Math.cos(ang)*176,17,'#000b');x.fillStyle='#fff';x.font='800 24px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('N',200-Math.sin(ang)*176,200-Math.cos(ang)*176)}
if((msgT-=dt)<0)msg.textContent='';hud.innerHTML=`${mode}<br>${Math.max(0,time).toFixed(0)} s${mode=='Free ride'?'':`<br>Points ${me.score.toFixed(0)}`}<br>${Math.round(me.v.length()*3.6)} km/h<br>Boost ${me.boost.toFixed(0)}%`;
MC.fov=C.fov;MC.aspect=C.aspect;MC.updateProjectionMatrix();MC.position.copy(C.position).y*=-1;MC.lookAt(look.x,-look.y,look.z);MC.updateMatrixWorld();
wm.uniforms.M.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(MC.projectionMatrix).multiply(MC.matrixWorldInverse);
if(!gfx){R.setRenderTarget(refRT);R.setClearColor(0x9fc8e8);R.clear();R.setClearColor(0)}else{water.visible=pts.visible=false;R.clippingPlanes=[new T.Plane(up,.1)];R.setRenderTarget(refRT);R.render(S,MC);R.clippingPlanes=[];water.visible=pts.visible=true}
if(gfx<2){R.setRenderTarget(null);R.render(S,C);return}
R.setRenderTarget(sceneRT);R.render(S,C);
VP.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);const bg=S.fog;sky.visible=false;S.overrideMaterial=vm;C.layers.set(1);R.setClearColor(0x808000);R.setRenderTarget(velRT);R.render(S,C);
S.overrideMaterial=null;C.layers.set(0);R.setClearColor(0);sky.visible=true;R.setRenderTarget(null);R.render(fs,fc)}
function applyGfx(){S.children.forEach(o=>{if(o.isInstancedMesh&&!o.material.map){o.userData.n??=o.count;o.count=o.userData.n*[.25,.6,1][gfx]|0}});const n=[90,160,240][gfx];water.geometry.dispose();water.geometry=new T.PlaneGeometry(700,700,n,n).rotateX(-Math.PI/2);size()}
let net=null,peer=null,gen=0;const pool=all.slice(1),bots=pool.map(b=>b.name),idle={thr:0,turn:0,pit:0,rol:0,boost:false,drift:false};
function netSay(x){stat.textContent=x;say(x,3)}
function drop(){gen++;if(peer)peer.destroy();peer=net=null;all.length=1}
function leave(){drop();pool.forEach((b,i)=>{b.id=b.tp=b.net=null;b.name=bots[i];b.g.visible=true;all.push(b)});start('Free ride');netSay('Offline, playing with bots')}
function empty(){pool.forEach(b=>{b.id=b.tp=null;b.g.visible=false;b.it=false})}
function remove(id){const i=all.findIndex(b=>b.id==id);if(i>0){all[i].g.visible=false;all[i].id=null;all.splice(i,1)}}
function state(d){let b=all.find(b=>b.id==d.id);if(!b){b=pool.find(b=>!b.id);if(!b)return;b.id=d.id;b.g.visible=true;b.it=false;b.score=0;b.p.fromArray(d.s);all.push(b)}
b.name=String(d.n).slice(0,14);b.tp=V().fromArray(d.s);b.tq=new T.Quaternion().fromArray(d.s,3);b.v.fromArray(d.s,7);b.net=d.c}
const packet=()=>({t:'s',id:net.id,n:me.name,s:[...me.p.toArray(),...me.q.toArray(),...me.v.toArray()],c:me.in||idle});
function join(code){if(!window.Peer)return netSay('Online needs an internet connection');drop();const g=gen;netSay('Joining '+code+'…');const room='tiderunner1-'+code;peer=new Peer();
peer.on('error',e=>{if(g!=gen)return;if(e.type=='peer-unavailable')host(code,room);else{leave();netSay('Could not connect ('+e.type+')')}});
peer.on('open',id=>{if(g!=gen)return;const c=peer.connect(room);c.on('open',()=>{if(g!=gen)return;empty();net={id,host:false,send:d=>c.open&&c.send(d)};start('Free ride');netSay('In room '+code)});
c.on('data',d=>{if(g!=gen||!net)return;if(d.t=='s')state(d);else if(d.t=='bye')remove(d.id);else if(d.t=='full'){leave();netSay('Room is full')}else if(d.t=='start'){start(d.mode)}else if(d.t=='game'){const was=me.it;mode=d.mode;time=d.time;for(const b of all){const p=d.p[b==me?net.id:b.id];if(p){b.it=p[0];b.score=p[1]}}if(me.it!=was&&mode!='Free ride')say(me.it?'You are it':'You’re free');if(d.over&&!over)say(d.msg,12);over=d.over}});
c.on('close',()=>{if(g!=gen||!net)return;drop();netSay('Host left, rejoining…');setTimeout(()=>join(code),500+Math.random()*2000)})})}
function host(code,room){drop();const g=gen;peer=new Peer(room);const conns=new Set(),all_=(d,not)=>conns.forEach(c=>c!==not&&c.open&&c.send(d));
peer.on('error',e=>{if(g!=gen)return;if(e.type=='unavailable-id')join(code);else if(!net){leave();netSay('Could not connect ('+e.type+')')}});
peer.on('open',id=>{if(g!=gen)return;empty();net={id,host:true,send:all_};start('Free ride');netSay('Hosting room '+code)});
peer.on('connection',c=>{c.on('open',()=>{if(conns.size>=5){c.send({t:'full'});setTimeout(()=>c.close(),500);return}conns.add(c)});
c.on('data',d=>{if(g!=gen||!conns.has(c)||d.t!='s')return;d.id=c.peer;state(d);all_(d,c)});
c.on('close',()=>{if(g!=gen)return;conns.delete(c);remove(c.peer);all_({t:'bye',id:c.peer})})})}
setInterval(()=>{if(!net)return;net.send(packet());if(net.host)net.send({t:'game',mode,time,over,msg:msg.textContent,p:Object.fromEntries(all.map(b=>[b==me?net.id:b.id,[b.it,b.score]]))})},66);
applyGfx();start('Free ride');openMenu(true);requestAnimationFrame(frame);
