/* 폴리ON 엔진 — 시험 폴더(t/<id>/)의 exam.js, qNN.js 를 불러와 판서 해설을 재생 */
const $=id=>document.getElementById(id);
const QS=new URLSearchParams(location.search);
const TID=QS.get('t')||'';
let BASE=TID?`t/${TID}/`:'';   /* 시험지 파일을 다른 저장소에 두면 서버가 알려 준 주소로 바뀜(setBase) */
const LS={get:k=>{try{return JSON.parse(localStorage.getItem('pon4-'+TID+'-'+k))}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem('pon4-'+TID+'-'+k,JSON.stringify(v))}catch(e){}}};
const LSG={get:k=>{try{return JSON.parse(localStorage.getItem('pon4-'+k))}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem('pon4-'+k,JSON.stringify(v))}catch(e){}}};
const C={pur:'#a78bfa',tea:'#34d399',ora:'#ff9f5a',pin:'#f472b6',blu:'#60a5fa',yel:'#ffd66b',red:'#ff6b6b',sky:'#7dd3fc'};
const PON={EX:null,Q:{},exam(o){this.EX=o},q(n,o){this.Q[n]=o;const w=W[n];if(w){delete W[n];w.forEach(f=>f(o))}},list(a){this.L=a}};
const W={};
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function loadQ(n){if(PON.Q[n])return Promise.resolve(PON.Q[n]);return new Promise((ok,no)=>{(W[n]=W[n]||[]).push(ok);loadEnc(BASE+'q'+String(n).padStart(2,'0')+'.js').catch(()=>no(n))})}

/* ── 수식 표기 ── */
const MF=s=>{let p;do{p=s;s=s.replace(/lim_\{([^{}]+)\}/g,'<span class="sg lm"><span class="lmw">lim</span><span class="sgb">$1</span></span>').replace(/∑_\{([^{}]+)\}\^\{([^{}]+)\}/g,'<span class="sg"><span class="sgt">$2</span><span class="sgm">∑</span><span class="sgb">$1</span></span>').replace(/\^\{([^{}]+)\}/g,'<sup>$1</sup>').replace(/_\{([^{}]+)\}/g,'<sub>$1</sub>').replace(/√\[([0-9a-z]+)\]\{([^{}|]+)\}/g,'<span class="rt rn"><span class="ri">$1</span><svg class="rs" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 12.5L3 11L6.2 19.3L10 0.7"/></svg><span class="rad">$2</span></span>').replace(/√\{([^{}|]+)\}/g,'<span class="rt"><svg class="rs" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 12.5L3 11L6.2 19.3L10 0.7"/></svg><span class="rad">$1</span></span>').replace(/\{([^{}|]+)\|([^{}|]+)\}/g,'<span class="fr"><span class="nu">$1</span><span class="de">$2</span></span>')}while(s!==p);
 return s.replace(/⟦([^⟦⟧]*)⟧/g,(m,c)=>`<span class="cs"><svg viewBox="0 0 10 100" preserveAspectRatio="none" aria-hidden="true"><path d="M9 1Q5 1 5 9V41Q5 50 1 50Q5 50 5 59V91Q5 99 9 99"/></svg><span class="csr">${c.split('¦').map(x=>`<span>${x.trim()}</span>`).join('')}</span></span>`).replace(/′/g,'<span class="pm">′</span>').replace(/∣/g,'|').replace(/⦃/g,'{').replace(/⦄/g,'}')};
const NOIT=new Set(['cm','km','mm','cos','sin','tan','kg','mL','log','lim','max','min']);
const ITV=(t,cls)=>t.replace(/(^|[^A-Za-z])([a-z]{1,3})(?![A-Za-z])/g,(m,a,w)=>NOIT.has(w)?m:a+(cls?`<span class="v">${w}</span>`:`<i>${w}</i>`));
const OUT=(s,f)=>s.split(/(<\/?[a-zA-Z][^>]*>)/).map((p,i)=>i%2?p:f(p)).join('');
const OV=s=>OUT(s,t=>t.replace(/(^|[^A-Za-z△∠□])([A-Z]{2})(?![A-Za-z(])/g,'$1<span class="ov2">$2</span>'));
function fmt(s,HL){s=MF(s);const toks=[];s=s.replace(/\[([^\]]+)\]/g,(m,k)=>{toks.push(k);return '\u0001'+(toks.length-1)+'\u0002'});
 s=OUT(s,t=>ITV(t,1));
 s=OUT(s,t=>t.replace(/([가-힣][가-힣 ,·]*[가-힣]|[가-힣])/g,'<span class="k">$1</span>'));
 s=OV(s);
 return s.replace(/\u0001(\d+)\u0002/g,(m,i)=>{const k=toks[+i],h=HL&&HL[k],show=k.replace(/#\d*$/,'');const ov=/^[A-Z]{2}$/.test(show);const inner=OUT(MF(show),t=>ITV(t,1));return h?`<span class="sym ${ov?'ov':''}" data-k="${k}" style="--c:${C[h[1]]||h[1]}">${inner}</span>`:(ov?`<span class="ov2">${inner}</span>`:inner)})}
const CHO=s=>s.replace(/<span class="ch">(.*?)<\/span>/,(m,c)=>'<span class="ch">'+c.split(/(?=[①②③④⑤])/).map(x=>`<span class="c1">${x.trim()}</span>`).join(' ')+'</span>');
const LMQ=s=>{let o='',i=0;for(;;){const m=/lim_\{[^{}]+\} \{/.exec(s.slice(i));if(!m)return o+s.slice(i);let j=i+m.index+m[0].length,d=1;while(j<s.length&&d>0){if(s[j]==='{')d++;if(s[j]==='}')d--;j++}o+=s.slice(i,i+m.index)+'<span class="c1">'+s.slice(i+m.index,j)+'</span>';i=j}};
const fmtQ=s=>OUT(MF(CHO(LMQ(s))+(s.includes('class="ch"')?'':'<span class="qsp"></span>')).replace(/~([A-Z]{2})/g,'<span class="ov2">$1</span>'),t=>ITV(t,0));

/* ── 그림 도구: 수학 좌표(위가 +y) → SVG ── */
function mkG(){const g={pts:{},s:'',bb:[1e9,1e9,-1e9,-1e9],rot:0,sc:40,ox:0,oy:0};
 const add=(x,y,m=0)=>{g.bb[0]=Math.min(g.bb[0],x-m);g.bb[1]=Math.min(g.bb[1],y-m);g.bb[2]=Math.max(g.bb[2],x+m);g.bb[3]=Math.max(g.bb[3],y+m)};
 const P=a=>{const q=typeof a==='string'?g.pts[a]:a;const t=g.rot*Math.PI/180;return[g.ox+(q[0]*Math.cos(t)-q[1]*Math.sin(t))*g.sc,g.oy-(q[0]*Math.sin(t)+q[1]*Math.cos(t))*g.sc]};
 const mk=o=>o&&o.m?` class="mk" data-m="${o.m}"`:'';
 const f2=v=>Math.round(v*100)/100;
 const G={
  setup(pts,o={}){g.pts=Object.assign({},pts);g.rot=o.rot||0;const ks=Object.values(g.pts).concat(o.ext||[]);const t=g.rot*Math.PI/180;const r=ks.map(q=>[q[0]*Math.cos(t)-q[1]*Math.sin(t),q[0]*Math.sin(t)+q[1]*Math.cos(t)]);const w=Math.max(...r.map(q=>q[0]))-Math.min(...r.map(q=>q[0])),h=Math.max(...r.map(q=>q[1]))-Math.min(...r.map(q=>q[1]));g.sc=o.sc||Math.min(300/(w||1),250/(h||1));g.ox=0;g.oy=0;return G},
  pt(n,q){g.pts[n]=q;return G},P,
  raw(s){g.s+=s;return G},
  line(a,b,o={}){const p=P(a),q=P(b);add(...p);add(...q);g.s+=`<line${mk(o)} x1="${f2(p[0])}" y1="${f2(p[1])}" x2="${f2(q[0])}" y2="${f2(q[1])}" stroke="${o.col||'#e6e9ff'}" stroke-width="${o.w||1.4}"${o.dash?` stroke-dasharray="${o.dash===1?'5 4':o.dash}"`:''}${o.op?` opacity="${o.op}"`:''}${o.arrow?' marker-end="url(#ar)"':''}/>`;return G},
  lines(list,o){list.forEach(([a,b])=>G.line(a,b,o));return G},
  poly(ps,o={}){const q=ps.map(P);q.forEach(p=>add(...p));g.s+=`<polygon${mk(o)} points="${q.map(p=>f2(p[0])+','+f2(p[1])).join(' ')}" fill="${o.fill||'none'}" ${o.fop!=null?`fill-opacity="${o.fop}"`:''} stroke="${o.col||'#e6e9ff'}" stroke-width="${o.w==null?1.4:o.w}"${o.dash?' stroke-dasharray="5 4"':''}/>`;return G},
  pl(ps,o={}){const q=ps.map(P);q.forEach(p=>add(...p));g.s+=`<polyline${mk(o)} points="${q.map(p=>f2(p[0])+','+f2(p[1])).join(' ')}" fill="none" stroke="${o.col||'#e6e9ff'}" stroke-width="${o.w||1.4}"${o.dash?' stroke-dasharray="5 4"':''}/>`;return G},
  circ(c,r,o={}){const p=P(c),R=r*g.sc;add(p[0],p[1],R);g.s+=`<circle${mk(o)} cx="${f2(p[0])}" cy="${f2(p[1])}" r="${f2(R)}" fill="${o.fill||'none'}" stroke="${o.col||'#7f8bc4'}" stroke-width="${o.w||1.2}"${o.dash?' stroke-dasharray="5 4"':''}/>`;return G},
  arc(c,r,a0,a1,o={}){const pc=typeof c==='string'?g.pts[c]:c;const N=40,ps=[];for(let i=0;i<=N;i++){const a=(a0+(a1-a0)*i/N)*Math.PI/180;ps.push([pc[0]+r*Math.cos(a),pc[1]+r*Math.sin(a)])}return G.pl(ps,Object.assign({col:'#7f8bc4',w:1.2},o))},
  fn(f,x0,x1,o={}){const N=o.n||120,segs=[];let cur=[];for(let i=0;i<=N;i++){const x=x0+(x1-x0)*i/N,y=f(x);if(!isFinite(y)||(o.y0!=null&&y<o.y0)||(o.y1!=null&&y>o.y1)){if(cur.length>1)segs.push(cur);cur=[];continue}cur.push([x,y])}if(cur.length>1)segs.push(cur);segs.forEach(s=>G.pl(s,Object.assign({col:'#e6e9ff',w:1.6},o)));return G},
  axes(x0,x1,y0,y1,o={}){G.line([x0,0],[x1,0],{col:'#8a94c8',w:1.1,arrow:1});G.line([0,y0],[0,y1],{col:'#8a94c8',w:1.1,arrow:1});const px=P([x1,0]),py=P([0,y1]),po=P([0,0]);G.text(px[0]-2,px[1]+16,'x',{it:1,col:'#aab3e6'});G.text(py[0]+10,py[1]+6,'y',{it:1,col:'#aab3e6'});if(o.O!==0)G.text(po[0]-9,po[1]+15,'O',{col:'#aab3e6'});return G},
  lead(a,b,o={}){return G.leadPx(P(a),P(b),o)},
  leadPx(p,q,o={}){const dx=q[0]-p[0],dy=q[1]-p[1],n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,e=[q[0]-ux*(o.gap||5),q[1]-uy*(o.gap||5)],h=6,c=o.col||'#60a5fa';add(...p);
   g.s+=`<g${mk(o)} opacity="${o.op||.85}"><line x1="${f2(p[0])}" y1="${f2(p[1])}" x2="${f2(e[0]-ux*h*.6)}" y2="${f2(e[1]-uy*h*.6)}" stroke="${c}" stroke-width="${o.w||1}"/><path d="M${f2(e[0])} ${f2(e[1])}L${f2(e[0]-ux*h-uy*h*.45)} ${f2(e[1]-uy*h+ux*h*.45)}L${f2(e[0]-ux*h+uy*h*.45)} ${f2(e[1]-uy*h-ux*h*.45)}Z" fill="${c}"/></g>`;return G},
  itx(t){if(/[가-힣<&]/.test(t))return t;t=t.replace(/[a-z]+/g,w=>/^(cm|km|mm|kg|mL|cos|sin|tan|log)$/.test(w)?w:`<tspan font-family="KaTeX_Math,serif" font-style="italic">${w}</tspan>`);return t.replace(/\^\{([^{}]+)\}/g,'<tspan dy="-.45em" font-size="70%">$1</tspan><tspan dy=".45em"> </tspan>').replace(/_\{([^{}]+)\}/g,'<tspan dy=".3em" font-size="70%">$1</tspan><tspan dy="-.3em"> </tspan>')},
  mt(x,y,t,o={}){const fs=o.fs||15,col=o.col||'#fff',bw=o.b?' font-weight="700"':'';t=t.replace(/⅓/g,'1/3').replace(/⅔/g,'2/3');
   const cw=c=>/[0-9]/.test(c)?.52:/[=+−]/.test(c)?.78:/[a-z]/.test(c)?.5:.6,sw=s=>[...s].reduce((a,c)=>a+cw(c),0);
   const tx=(x0,bl,s,f)=>{const it=/^[a-z]+$/.test(s);return `<text x="${f2(x0)}" y="${f2(bl)}" fill="${col}" font-size="${f2(f)}" font-family="${it?'KaTeX_Math':'KaTeX_Main'},serif"${it?' font-style="italic"':''}${bw} text-anchor="start">${it?s:G.itx(s)}</text>`};
   const atom=(s,f)=>{const ps=[];let w=0,m;const re=/√(\d+|[a-z])|([^√]+)/g;while((m=re.exec(s))){if(m[1]){const rw=sw(m[1])*f;ps.push({r:m[1],x:w,rw});w+=.6*f+rw+.1*f}else{ps.push({s:m[2],x:w});w+=sw(m[2])*f}}
    return{w,draw:(x0,bl)=>ps.map(p=>{if(p.s!=null)return tx(x0+p.x,bl,p.s,f);const rx=x0+p.x,top=bl-.84*f;return `<path d="M${f2(rx+.02*f)} ${f2(bl-.36*f)}L${f2(rx+.15*f)} ${f2(bl-.44*f)}L${f2(rx+.3*f)} ${f2(bl+.1*f)}L${f2(rx+.52*f)} ${f2(top)}H${f2(rx+.66*f+p.rw)}" fill="none" stroke="${col}" stroke-width="${f2(Math.max(1,f/11))}" stroke-linejoin="round" stroke-linecap="round"/>`+tx(rx+.6*f,bl,p.r,f)}).join('')}};
   const items=t.split(' ').filter(Boolean).map(pc=>{const k=pc.indexOf('/');if(k>0&&k<pc.length-1){const f=fs*.84,A=atom(pc.slice(0,k),f),B=atom(pc.slice(k+1),f),w=Math.max(A.w,B.w)+.3*fs;
     return{w,fr:1,draw:(x0)=>{const by=y-.3*fs;return A.draw(x0+(w-A.w)/2,by-.2*fs)+`<line x1="${f2(x0)}" y1="${f2(by)}" x2="${f2(x0+w)}" y2="${f2(by)}" stroke="${col}" stroke-width="${f2(Math.max(1,fs/12))}"/>`+B.draw(x0+(w-B.w)/2,by+.2*fs+.74*f)}}}
     const A=atom(pc,fs);return{w:A.w,draw:x0=>A.draw(x0,y)}});
   const gap=.28*fs,W=items.reduce((a,i)=>a+i.w,0)+gap*(items.length-1),fr=items.some(i=>i.fr);let x0=o.anc==='start'?x:o.anc==='end'?x-W:x-W/2;
   add(x0,y-(fr?1.25:.9)*fs,2);add(x0+W,y+(fr?.85:.3)*fs,2);let s='';items.forEach(i=>{s+=i.draw(x0);x0+=i.w+gap});g.s+=`<g${mk(o)} data-mt="1">${s}</g>`;return G},
  text(x,y,t,o={}){if(!o.plain&&/[√⅓⅔]|[0-9a-z]\/[0-9a-z√]/.test(t))return G.mt(x,y,t,o);add(x,y-8,6);g.s+=`<text${mk(o)} x="${f2(x)}" y="${f2(y)}" fill="${o.col||'#fff'}" font-size="${o.fs||15}" font-family="${o.it?'KaTeX_Math':'KaTeX_Main'},serif"${o.it?' font-style="italic"':''}${o.b?' font-weight="700"':''} text-anchor="${o.anc||'middle'}">${o.it||o.plain?t:G.itx(t)}</text>`;return G},
  tm(q,t,o={}){const p=P(q);return G.text(p[0]+(o.dx||0),p[1]+(o.dy||0)+5,t,o)},
  dot(list,o={}){(typeof list==='string'?list.split(''):list).forEach(n=>{const p=P(n);add(...p);g.s+=`<circle${mk(o)} cx="${f2(p[0])}" cy="${f2(p[1])}" r="${o.r||2.6}" fill="${o.col||'#fff'}"/>`});return G},
  lab(map,o={}){for(const n in map){const p=P(n),d=map[n];G.text(p[0]+d[0],p[1]+d[1]+5,d[2]||n,Object.assign({},o,{it:d[3]||o.it}))}return G},
  labA(names,cen,o={}){const c=P(cen);(typeof names==='string'?names.split(''):names).forEach(n=>{const p=P(n);let dx=p[0]-c[0],dy=p[1]-c[1];const l=Math.hypot(dx,dy)||1;G.text(p[0]+dx/l*(o.d||13),p[1]+dy/l*(o.d||13)+5,n,o)});return G},
  seg(id,a,b){const p=P(a),q=P(b);g.s+=`<line id="${id}" x1="${f2(p[0])}" y1="${f2(p[1])}" x2="${f2(q[0])}" y2="${f2(q[1])}" stroke="#fff" stroke-width="5.5" stroke-linecap="round" opacity="0" style="transition:opacity .35s"/>`;return G},
  hp(id,ps){const q=ps.map(P);g.s+=`<polyline id="${id}" points="${q.map(p=>f2(p[0])+','+f2(p[1])).join(' ')}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0" style="transition:opacity .35s"/>`;return G},
  hfn(id,f,x0,x1,n=80){const ps=[];for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;ps.push([x,f(x)])}return G.hp(id,ps)},
  fill(id,ps){const q=ps.map(P);g.s+=`<polygon id="${id}" points="${q.map(p=>f2(p[0])+','+f2(p[1])).join(' ')}" fill="#fff" fill-opacity="0" style="transition:fill-opacity .35s,fill .35s"/>`;return G},
  hdot(id,list){g.s+=`<g id="${id}" opacity="0" style="transition:opacity .35s">`;(typeof list==='string'?list.split(''):list).forEach(n=>{const p=P(n);g.s+=`<circle cx="${f2(p[0])}" cy="${f2(p[1])}" r="6" fill="currentColor" fill-opacity=".35" stroke="currentColor" stroke-width="2"/>`});g.s+='</g>';return G},
  ang(id,v,a,b,r=14,o={}){const pv=P(v),pa=P(a),pb=P(b);const a1=Math.atan2(pa[1]-pv[1],pa[0]-pv[0]),a2=Math.atan2(pb[1]-pv[1],pb[0]-pv[0]);let d=a2-a1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;const e=a1+d;const path=`M${f2(pv[0]+r*Math.cos(a1))} ${f2(pv[1]+r*Math.sin(a1))} A${r} ${r} 0 0 ${d>0?1:0} ${f2(pv[0]+r*Math.cos(e))} ${f2(pv[1]+r*Math.sin(e))}`;
   if(id)g.s+=`<path id="${id}" d="${path}" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity="0" style="transition:opacity .35s"/>`;else g.s+=`<path${mk(o)} d="${path}" fill="none" stroke="${o.col||'#e6e9ff'}" stroke-width="${o.w||1.1}"/>`;
   if(o.t&&o.at){const mid=a1+d/2,pl=P(o.at);G.text(pl[0],pl[1]+5,o.t,{m:o.m,col:o.tcol||o.col||'#ffd66b',fs:o.fs||12,b:1});if(o.lead){const q=[pv[0]+r*Math.cos(mid),pv[1]+r*Math.sin(mid)],dx=q[0]-pl[0],dy=q[1]-pl[1],n=Math.hypot(dx,dy);const k=Math.min(1,(o.lg||14)/n);G.leadPx([pl[0]+dx*k,pl[1]+dy*k],q,{m:o.m,col:o.tcol||o.col||'#ffd66b',gap:2})}}else if(o.t){const mid=a1+d/2,rr=r+(o.tr||11);G.text(pv[0]+rr*Math.cos(mid),pv[1]+rr*Math.sin(mid)+5,o.t,{m:o.m,col:o.tcol||o.col||'#ffd66b',fs:o.fs||12,b:1})}return G},
  right(v,a,b,o={}){const pv=P(v),pa=P(a),pb=P(b);const u=[pa[0]-pv[0],pa[1]-pv[1]],w=[pb[0]-pv[0],pb[1]-pv[1]],nu=Math.hypot(...u),nw=Math.hypot(...w),q=o.q||7;g.s+=`<path${mk(o)} d="M${f2(pv[0]+u[0]/nu*q)} ${f2(pv[1]+u[1]/nu*q)} l${f2(w[0]/nw*q)} ${f2(w[1]/nw*q)} l${f2(-u[0]/nu*q)} ${f2(-u[1]/nu*q)}" fill="none" stroke="${o.col||'#e6e9ff'}" stroke-width="1"/>`;return G},
  len(a,b,away,t,o={}){const p=P(a),q=P(b),m=[(p[0]+q[0])/2,(p[1]+q[1])/2],dx=q[0]-p[0],dy=q[1]-p[1],n=Math.hypot(dx,dy);let nx=-dy/n,ny=dx/n;if(away){const w=P(away);if((w[0]-m[0])*nx+(w[1]-m[1])*ny>0){nx=-nx;ny=-ny}}const d=o.d||13;return G.text(m[0]+nx*d+(o.dx||0),m[1]+ny*d+5+(o.dy||0),t,{m:o.m,col:o.col||'#ffd66b',fs:o.fs||14,b:1,it:/^[a-z]$/.test(t)})},
  tick(a,b,k,o={}){const p=P(a),q=P(b),pp=o.p==null?.5:o.p,m=[p[0]+(q[0]-p[0])*pp,p[1]+(q[1]-p[1])*pp],dx=q[0]-p[0],dy=q[1]-p[1],n=Math.hypot(dx,dy),ux=dx/n,uy=dy/n,nx=-uy,ny=ux;let d='';for(let i=0;i<k;i++){const of=(i-(k-1)/2)*3.6;d+=`M${f2(m[0]+ux*of+nx*5)} ${f2(m[1]+uy*of+ny*5)}L${f2(m[0]+ux*of-nx*5)} ${f2(m[1]+uy*of-ny*5)}`}g.s+=`<path${mk(o)} d="${d}" stroke="${o.col||'#ffd66b'}" stroke-width="1.6" fill="none"/>`;return G},
  grp(o,fn){g.s+=`<g${mk(o)}${o.id?` id="${o.id}" opacity="0" style="transition:opacity .35s"`:''}>`;fn();g.s+='</g>';return G},
  done(){const m=18;return{svg:g.s,vb:[g.bb[0]-m,g.bb[1]-m,g.bb[2]-g.bb[0]+2*m,g.bb[3]-g.bb[1]+2*m]}}
 };return G}

/* ── 화면 ── */
let Q=null,QN=0,STEPS=[],FLAT=[],HL={},MK={},MKO={};
let wrong=new Set(),heard=new Set();
/* 짧은 이름: '지수·로그함수 실력 01' → '실력 01' */
const LBS=n=>String(LB(n)).split(' ').slice(-2).join(' ');
const LB=n=>{const E=PON.EX;return E&&E.lab2?E.lab2[n-1]:n},LS1=n=>{const E=PON.EX;return E&&E.lab?E.lab[n-1]:n};
function grid(){const EX=PON.EX;const ch=EX.choice||21;[['g1',1,ch],['g2',ch+1,EX.n]].forEach(([id,a,b])=>{let h='';for(let i=a;i<=b;i++)h+=`<button class="q ${wrong.has(i)?'x':''} ${heard.has(i)?'done':''}" data-i="${i}"><small>${i}</small><b>${EX.ans[i-1]}</b>${(EX.hard||[]).includes(i)?'<span class="lv" style="background:#ffb547"></span>':''}</button>`;$(id).innerHTML=h});
 if(EX.secs){$('s1').textContent='틀린 번호를 눌러 주세요';$('s2').parentNode.classList.add('hide');$('g2').innerHTML='';let h='';EX.secs.forEach(c=>{h+=`<div class="gh">${c.t}</div>`;for(let i=c.a;i<=c.b;i++)h+=`<button class="q ${wrong.has(i)?'x':''} ${heard.has(i)?'done':''}" data-i="${i}"><small>${LS1(i)}</small><b>${EX.ans[i-1]}</b>${(EX.hard||[]).includes(i)?'<span class="lv" style="background:#ffb547"></span>':''}</button>`});$('g1').innerHTML=h}
 document.querySelectorAll('.q').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;wrong.has(i)?wrong.delete(i):wrong.add(i);LS.set('wrong',[...wrong]);grid()});
 $('cnt').textContent=`틀린 문제 ${wrong.size}개`;$('start').textContent=wrong.size?`틀린 문제 ${wrong.size}개 해설 시작`:'틀린 번호를 먼저 눌러 주세요';$('start').classList.toggle('dim',!wrong.size)}
function show(v){['home','pick','pv'].forEach(x=>$(x).classList.toggle('hide',x!==v));if(v==='pick')grid();scrollTo(0,0)}
function wlist(){return[...wrong].sort((a,b)=>a-b)}
async function openQ(n){pause();$('pv').classList.remove('ended');hideSum();show('pv');$('board').classList.add('loading');
 let o;try{o=await loadQ(n)}catch(e){toast(LB(n)+'번 해설을 불러오지 못했어요');return}
 Q=o;QN=n;STEPS=o.steps;FLAT=[];STEPS.forEach((st,si)=>st.beats.forEach((b,bi)=>FLAT.push(Object.assign({si,bi,k:[],on:[]},b))));HL=o.hl||{};
 const lst=wlist();$('wq').innerHTML=(lst.includes(n)?lst:lst.concat([n]).sort((a,b)=>a-b)).map(x=>`<button class="${x===n?'on':''}" data-n="${x}">${LS1(x)}</button>`).join('');$('wq').querySelectorAll('button').forEach(b=>b.onclick=()=>openQ(+b.dataset.n));
 $('pno').textContent=LS1(n);$('pttl').textContent=o.ttl;const i=lst.indexOf(n);$('pcount').textContent=(i>=0?`틀린 문제 ${i+1} / ${lst.length} · `:'')+(typeof o.pts==='string'?`${o.pts} · ${o.lv}`:`${o.pts}점 · ${o.lv}`);
 $('qbox').innerHTML=fmtQ(o.q);$('qbox').classList.add('op');{const ls=matchMedia('(orientation:landscape) and (max-height:600px)').matches;$('pv').classList.remove('focus');$('pv').classList.toggle('peek',ls);$('qpeek').textContent=ls?'문제 ▴':'문제 ▾'}
 // 그림
 const pv=$('pv');if(o.fig){pv.classList.remove('nofig');const G=mkG();o.fig(G);const r=G.done();$('fg').innerHTML=r.svg;$('fsvg').setAttribute('viewBox',r.vb.join(' '))}else{pv.classList.add('nofig');$('fg').innerHTML=''}
 MK={};MKO={};FLAT.forEach((b,i)=>{(b.on||[]).forEach(m=>{if(MK[m]==null)MK[m]=i});(b.off||[]).forEach(m=>{if(MKO[m]==null)MKO[m]=i})});
 $('fig').classList.remove('big');$('zbtn').textContent='⤢ 크게';
 build();lastBeat=-1;cur=0;tIn=0;$('board').classList.remove('loading');
 $('endbar').querySelector('b').textContent=LBS(n)+'번 해설 끝';
 const nx=lst.find(x=>x>n);$('nextq2').textContent=nx?(PON.EX.lab2?`다음 ${LBS(nx)}번 →`:`다음 틀린 문제 ${nx}번 →`):'문제 고르기로 →';$('nextq').textContent=$('nextq2').textContent;
 seek(0);if(QS.get('auto'))play();
 // 다음 문제 미리 불러오기
 if(nx)loadQ(nx).catch(()=>{})}
function goNext(){const nx=wlist().find(x=>x>QN);if(nx)openQ(nx);else{pause();show('pick')}}

/* ── 판서 ── */
function splitTop(L){const out=[];let c='',d=0;for(const ch of L){if('[{⟦'.includes(ch))d++;if(']}⟧'.includes(ch))d--;if(ch===' '&&d===0&&!/(lim_\{[^{}]+\}|^∴)$/.test(c)){if(c)out.push(c);c='';continue}c+=ch}if(c)out.push(c);return out}
function build(){let h='';STEPS.forEach((st,si)=>{h+=`<div class="sth" id="h${si}"><i>${si+1}</i>${st.t}</div>`;st.beats.forEach((b,bi)=>{const n=FLAT.findIndex(f=>f.si===si&&f.bi===bi);h+=`<div class="ln ${b.r?'r':''}" id="l${n}">${splitTop(b.L).map(t=>`<span class="tk">${fmt(t,HL)}</span>`).join(' ')}</div>`})});$('bs').innerHTML=h;$('bs').scrollTop=0;
 $('bs').querySelectorAll('.sym').forEach(e=>e.onclick=()=>{hl([e.dataset.k]);document.querySelectorAll('.sym').forEach(z=>z.classList.toggle('on',z.dataset.k===e.dataset.k))});
 $('prog').querySelectorAll('.dot').forEach(d=>d.remove());let p='';const tot=FLAT.length;STEPS.forEach((st,si)=>{const n=FLAT.findIndex(f=>f.si===si);p+=`<button class="dot" data-s="${si}" style="left:${(n/tot*100)+1.5}%">${si+1}</button>`});$('prog').insertAdjacentHTML('beforeend',p);
 $('prog').querySelectorAll('.dot').forEach(d=>d.onclick=()=>jumpStep(+d.dataset.s))}
function hl(keys){document.querySelectorAll('#fg [id]').forEach(e=>{if(e.tagName==='polygon')e.style.fillOpacity=0;else e.style.opacity=0});
 keys.forEach(k=>{const h=HL[k];if(!h)return;const e=$(h[0]);if(!e)return;const c=C[h[1]]||h[1];if(e.tagName==='polygon'){e.style.fill=c;e.style.fillOpacity=.32}else{if(e.tagName==='g')e.style.color=c;else e.setAttribute('stroke',c);e.style.opacity=1}});
 document.querySelectorAll('#fg .mk').forEach(e=>{const i=MK[e.dataset.m],j=MKO[e.dataset.m];e.style.opacity=(i!=null&&cur>=i&&(j==null||cur<j))?1:0})}

/* ── 재생 ── */
const SPS=[0.5,0.75,1,1.25,1.5,2];let spd=LSG.get('spd')||1,cur=0,tIn=0,playing=false,last=0,boardLight=LSG.get('light')||false,lastBeat=-1,userScroll=0;
const AU=new Audio();AU.preload='auto';try{AU.preservesPitch=true;AU.webkitPreservesPitch=true}catch(e){}
const hasAU=i=>Q&&Q.au&&Q.au[i]>0;
/* 음성도 해설과 같은 열쇠로 잠겨 있음(a/qNN_MM.enc). 받아서 푼 뒤 재생하고, 그동안은 판서도 기다림 */
const AB={};let AUW=0;
const SIL=(()=>{const n=400,h=[0x52,0x49,0x46,0x46,(36+n)&255,(36+n)>>8,0,0,0x57,0x41,0x56,0x45,0x66,0x6d,0x74,0x20,16,0,0,0,1,0,1,0,0x40,0x1f,0,0,0x40,0x1f,0,0,1,0,8,0,0x64,0x61,0x74,0x61,n&255,n>>8,0,0].concat(Array(n).fill(128));return 'data:audio/wav;base64,'+btoa(String.fromCharCode(...h))})();
function auGet(i){const k='q'+String(QN).padStart(2,'0')+'_'+String(i).padStart(2,'0');if(AB[k])return AB[k];const e=AB[k]={u:''};
 e.p=(async()=>{const r=await fetch(BASE+'a/'+k+'.enc');if(!r.ok)throw 'nf';const u=new Uint8Array(await r.arrayBuffer());e.u=URL.createObjectURL(new Blob([await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},EXKEY,u.slice(12))],{type:'audio/mpeg'}))})();
 e.p.catch(()=>{delete AB[k]});return e}
function auSet(i){const e=auGet(i),qn=QN;if(!e.u){AUW=Date.now();e.p.then(()=>{if(QN===qn&&lastBeat===i){AUW=0;auSet(i)}},()=>{if(QN===qn&&lastBeat===i)AUW=0});return}
 AU.src=e.u;AU.playbackRate=spd;const t0=Math.min(tIn,Q.au[i]);if(t0>0)AU.addEventListener('loadedmetadata',()=>{try{AU.currentTime=t0}catch(e){}},{once:true});if(playing)AU.play().catch(()=>{})}
const dur=b=>{const i=FLAT.indexOf(b);return hasAU(i)?Q.au[i]+0.45:Math.max(2.4,b.s.length*0.12)};
function render(){if(!FLAT.length)return;const b=FLAT[cur];const d=dur(b);
 STEPS.forEach((st,si)=>{$('h'+si).style.opacity=si<=b.si?1:0});
 const f=Math.min(1,tIn/(d*.82));
 FLAT.forEach((x,i)=>{const tks=$('l'+i).querySelectorAll('.tk');if(i!==cur){tks.forEach(t=>t.classList.toggle('on',i<cur));return}let tot=0;const w=[...tks].map(t=>{const n=Math.max(1,t.textContent.length);tot+=n;return n});let acc=0;tks.forEach((t,j)=>{t.classList.toggle('on',f>=acc/tot*0.98);acc+=w[j]})});
 $('pfl').style.width=((cur+Math.min(1,tIn/d))/FLAT.length*100)+'%';
 $('prog').querySelectorAll('.dot').forEach(dd=>{const s=+dd.dataset.s;dd.classList.toggle('on',s===b.si);dd.classList.toggle('pass',s<b.si)});
 const bs=$('bs'),el=$('l'+cur);let want=el.offsetTop+el.offsetHeight-bs.clientHeight*0.62;if(want<=0)want=0;else{const ls=[...bs.querySelectorAll('.sth,.ln')];const k=ls.filter(x=>x.offsetTop<=want).length-1;const pr=ls[k-1];want=pr?pr.offsetTop+pr.offsetHeight+1:0}want=Math.max(want,Math.min(el.offsetTop-4,el.offsetTop+el.offsetHeight+10-bs.clientHeight));if(Math.abs(bs.scrollTop-want)>4&&!userScroll)bs.scrollTop=want;
 const mm=$('mm');mm.style.top=(bs.scrollTop/bs.scrollHeight*100)+'%';mm.style.height=Math.max(8,bs.clientHeight/bs.scrollHeight*100)+'%'}
function pinsHTML(p){return OUT(OV(MF(p)),t=>ITV(t,0))}
function enter(){const b=FLAT[cur];if(lastBeat===cur)return;lastBeat=cur;try{AU.pause();AUW=0;if(hasAU(cur))auSet(cur)}catch(e){}hl(b.k);$('cap').innerHTML=pinsHTML(b.s).replace(/<span class="ov2">([A-Z]{2})<\/span>/g,'$1');
 document.querySelectorAll('.sym').forEach(z=>z.classList.toggle('on',b.k.includes(z.dataset.k)));
 const pins=[];STEPS.forEach((st,si)=>{if(!st.pin)return;const lastI=FLAT.findIndex(f=>f.si===si&&f.bi===st.beats.length-1);if(lastI<cur||(lastI===cur&&tIn>0))pins.push(st.pin)});$('pins').innerHTML=pins.slice(-2).map(p=>`<span class="pin">${pinsHTML(p)}</span>`).join('');$('fig').classList.toggle('has',pins.length>0);
 [1,2].forEach(j=>{if(hasAU(cur+j))auGet(cur+j)})}
function loop(ts){if(!playing){last=0;return}if(!last)last=ts;const dt=(ts-last)/1000;last=ts;if(AUW&&Date.now()-AUW<8000){requestAnimationFrame(loop);return}if(!AUW&&hasAU(cur)&&!AU.paused&&!AU.ended&&AU.currentTime>0)tIn=AU.currentTime;else tIn+=dt*spd;
 const d=dur(FLAT[cur]);if(tIn>=d){if(cur<FLAT.length-1){cur++;tIn=0;enter()}else{tIn=d;render();finish();return}}
 render();requestAnimationFrame(loop)}
function play(){if(playing||!FLAT.length)return;$('pv').classList.add('focus');$('pv').classList.remove('peek');$('qpeek').textContent='문제 ▾';if(cur===FLAT.length-1&&tIn>=dur(FLAT[cur])-0.01)seek(0);$('pv').classList.remove('ended');playing=true;if(!window._snd){window._snd=1;toast('소리가 안 들리면 무음 모드와 볼륨을 확인해 주세요')}try{if(hasAU(cur)&&lastBeat===cur&&tIn<Q.au[cur]){if(AUW)AU.src=SIL;AU.playbackRate=spd;AU.play().catch(()=>{})}}catch(e){}$('play').textContent='❚❚';$('pon').classList.add('talk');try{pvv()&&pvv().play()}catch(e){}enter();requestAnimationFrame(loop)}
function pause(){playing=false;try{AU.pause()}catch(e){}$('play').textContent='▶';$('pon').classList.remove('talk');try{pvv()&&pvv().pause()}catch(e){}}
function seek(i){$('pv').classList.remove('ended');cur=Math.max(0,Math.min(FLAT.length-1,i));tIn=0;lastBeat=-1;userScroll=0;enter();render()}
function jumpStep(si){seek(FLAT.findIndex(f=>f.si===si));if(!playing)play()}
function finish(){pause();heard.add(QN);LS.set('heard',[...heard]);
 $('fkey').innerHTML=(Q.key?`핵심: <b style="color:#f472b6">${pinsHTML(Q.key)}</b><br>`:'')+STEPS.filter(s=>s.pin).map((s,i)=>`${i+1}. ${pinsHTML(s.pin)}`).join('<br>')+`<br><b style="color:#ffd66b">정답: ${PON.EX.ans[QN-1]}</b>`;
 $('finh').textContent=LBS(QN)+'번 해설 끝!';FLAT.forEach((x,i)=>$('l'+i).querySelectorAll('.tk').forEach(t=>t.classList.add('on')));userScroll=Date.now()+1e9;$('pv').classList.add('ended');const qn=QN,go=()=>{if(QN!==qn||!$('pv').classList.contains('ended'))return;const bs=$('bs'),el=$('l'+(FLAT.length-1));if(el)bs.scrollTop=Math.max(0,el.offsetTop+el.offsetHeight+12-bs.clientHeight)};go();setTimeout(go,400)}
function showSum(){$('fin').classList.remove('hide');try{$('finVid')&&$('finVid').play()}catch(e){}}
function hideSum(){$('fin').classList.add('hide')}
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;$('pv').appendChild(e);setTimeout(()=>e.remove(),1500)}
function spdUI(){$('spd').textContent=spd+'×';$('spdm').innerHTML=SPS.slice().reverse().map(v=>`<button class="${v===spd?'on':''}" data-v="${v}">${v}×</button>`).join('');$('spdm').querySelectorAll('button').forEach(b=>b.onclick=()=>{spd=+b.dataset.v;LSG.set('spd',spd);try{AU.playbackRate=spd}catch(e){}spdUI();$('spdm').classList.add('hide')})}
const pvv=()=>$('ponVid');

function wire(){
 $('go').onclick=()=>{if(!PON.EX)return;LS.set('ok',1);show('pick')};
 $('pwi').addEventListener('keydown',e=>{if(e.key==='Enter')$('go').click()});
 $('back1').onclick=()=>show('home');$('start').onclick=()=>{const l=wlist();if(l.length)openQ(l[0])};$('close').onclick=()=>{pause();show('pick')};
 $('play').onclick=()=>playing?pause():play();
 $('again').onclick=()=>{seek(cur);toast('이 부분 다시 들어요');if(!playing)play()};
 $('prev').onclick=()=>{const si=FLAT[cur].si;const st=FLAT.findIndex(f=>f.si===si);jumpStep(tIn<1&&cur===st?Math.max(0,si-1):si)};
 $('next').onclick=()=>{const si=FLAT[cur].si;if(si<STEPS.length-1)jumpStep(si+1)};
 $('spd').onclick=()=>$('spdm').classList.toggle('hide');
 $('bdmode').onclick=()=>{boardLight=!boardLight;LSG.set('light',boardLight);$('board').classList.toggle('light',boardLight)};
 $('zbtn').onclick=e=>{e.stopPropagation();const f=$('fig');f.classList.toggle('big');$('zbtn').textContent=f.classList.contains('big')?'✕ 닫기':'⤢ 크게'};
 $('qbox').onclick=()=>{$('qbox').classList.toggle('op');if($('pv').classList.contains('peek')&&!$('qbox').classList.contains('op')){$('pv').classList.remove('peek');$('qpeek').textContent='문제 ▾'}render()};
 $('qpeek').onclick=e=>{e.stopPropagation();const on=$('pv').classList.toggle('peek');$('qbox').classList.toggle('op',on);$('qpeek').textContent=on?'문제 ▴':'문제 ▾';render()};
 $('rew').onclick=()=>{hideSum();seek(0);play()};
 $('sumbtn').onclick=showSum;$('finx').onclick=hideSum;$('fin').onclick=e=>{if(e.target.id==='fin')hideSum()};
 $('nextq2').onclick=goNext;$('nextq').onclick=()=>{hideSum();goNext()};
 $('bs').addEventListener('wheel',()=>{userScroll=Date.now()},{passive:true});$('bs').addEventListener('touchmove',()=>{userScroll=Date.now()},{passive:true});
 setInterval(()=>{if(userScroll&&Date.now()-userScroll>2500)userScroll=0},500);
 if(window.ResizeObserver)new ResizeObserver(()=>{if(FLAT.length&&!$('pv').classList.contains('hide'))render()}).observe($('bs'));
 $('bs').addEventListener('scroll',()=>{const bs=$('bs'),mm=$('mm');bs.classList.toggle('fadetop',bs.scrollTop>6);mm.style.top=(bs.scrollTop/bs.scrollHeight*100)+'%'});
 // 설정
 const pv=$('pv'),m=$('setm');let fz=+(LSG.get('fz')||.85),cap=LSG.get('cap');if(cap===null)cap=1;
 const ap=()=>{pv.style.setProperty('--fz',fz);pv.classList.toggle('nocap',!cap);$('board').classList.toggle('light',boardLight);m.querySelectorAll('[data-fz]').forEach(b=>b.classList.toggle('on',+b.dataset.fz===fz));m.querySelectorAll('[data-cap]').forEach(b=>b.classList.toggle('on',+b.dataset.cap===+cap));m.querySelectorAll('[data-bd]').forEach(b=>b.classList.toggle('on',+b.dataset.bd===+(!!boardLight)))};
 $('setb').onclick=e=>{e.stopPropagation();m.classList.toggle('hide');ap()};
 m.onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;if(b.dataset.fz){fz=+b.dataset.fz;LSG.set('fz',fz);userScroll=0;setTimeout(render,50)}if(b.dataset.cap){cap=+b.dataset.cap;LSG.set('cap',cap)}if(b.dataset.bd&&(+b.dataset.bd)!==+(!!boardLight))$('bdmode').click();ap()};
 document.addEventListener('click',()=>m.classList.add('hide'));ap();spdUI();
 // 크리스마스 비니
 const d=new Date(),mo=d.getMonth()+1,dd=d.getDate();if(mo===12||(mo===1&&dd<=15)){$('heroImg').src='polly/beanie_1.webp';const V=$('heroVid');V.dataset.webm='polly/beanie.webm';V.dataset.mp4='polly/beanie.mp4'}
 [['heroVid','heroImg'],['ponVid','pon'],['finVid','finImg']].forEach(([v,i])=>{const V=$(v);const mp=V.dataset.mp4,wb=V.dataset.webm;const src=(wb&&V.canPlayType('video/webm; codecs="vp9"'))?wb:(mp&&V.canPlayType('video/mp4; codecs="avc1.42E01E"'))?mp:'';if(!src){V.remove();return}V.src=src;V.classList.add('hide');V.addEventListener('loadeddata',()=>{V.classList.remove('hide');$(i).classList.add('hide')},{once:true});V.addEventListener('error',()=>V.remove(),{once:true});V.load();if(v==='heroVid')V.play().catch(()=>{})});
}
async function boot(){wire();
 if(!(await moveOld())){$('pwbox').innerHTML='<p class="muted">인터넷에 연결한 뒤 다시 열어 주세요.</p>';return}
 if(!ACC.get('br')||!ACC.get('me')){gateUI();return}
 refreshMe();
 if(!TID){showList();return}
 const me=ACC.get('me'),k=(me.keys||{})[TID];
 if(!k){location.replace('./');return}
 setBase();try{EXKEY=await aesKey(k);await loadEnc(BASE+'exam.js')}catch(e){
  try{await refreshMe();setBase();EXKEY=await aesKey(ACC.get('me').keys[TID]);await loadEnc(BASE+'exam.js')}catch(e2){}}
 if(!PON.EX){$('pwbox').innerHTML='<p class="muted">이 시험지를 열 수 없어요. 목록으로 돌아가 주세요.</p><a class="exa glass" href="./"><b>← 시험지 목록</b></a>';return}
 const EX=PON.EX;document.title='폴리ON · '+EX.title;$('extt').textContent=EX.title;$('exsub').textContent=EX.sub||'';$('htitle').textContent=EX.title;
 $('pwrow').classList.add('hide');$('pwlab').textContent=(me.own?'원장님 모드':me.n+' 학생')+' · 시험지를 채점한 뒤 시작해 주세요';$('go').textContent='시작';
 wrong=new Set(LS.get('wrong')||[]);heard=new Set(LS.get('heard')||[]);
 const sw=(me.wrong||{})[TID];if(!wrong.size&&sw&&sw.length)wrong=new Set(sw);
 if(QS.get('w'))wrong=new Set(QS.get('w').split(',').map(Number).filter(Boolean));
 if(QS.get('q')){const n=+QS.get('q');if(!wrong.has(n))wrong.add(n);await openQ(n);if(QS.get('at')){seek(+QS.get('at'));tIn=+(QS.get('tt')||9);render()}if(QS.get('fin')){seek(FLAT.length-1);tIn=99;render();finish()}return}
 if(QS.get('v')==='pick')show('pick')}
/* ── 폴리ON 입장(지점 비밀번호 · 학생 확인)과 들은 기록 ── */
const ACC={get:k=>{try{return JSON.parse(localStorage.getItem('ponacc-'+k))}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem('ponacc-'+k,JSON.stringify(v))}catch(e){}},del:k=>{try{localStorage.removeItem('ponacc-'+k)}catch(e){}}};
const B64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
/* 비밀번호는 이 파일에 없음. 서버에서만 확인하고 5번 틀리면 10분 잠김 */
const API='https://script.google.com/macros/s/AKfycbwukbVculTSgKeZLT5ywfU6JSwKrCEPkAdB-VgDcBOu9yYgh3sctJn0ShndnXDM0Xfx/exec';
const GRADES=['중1','중2','중3','고1','고2','고3'];
let EXKEY=null;
function setBase(){const i=((ACC.get('me')||{}).info||{})[TID];if(i&&i.u&&/^\/pon\d{4}\/$/.test(i.u))BASE=i.u+TID+'/'}
function devId(){let d=ACC.get('dev');if(!d){d='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);ACC.set('dev',d)}return d}
async function aesKey(raw){return crypto.subtle.importKey('raw',B64(raw),'AES-GCM',false,['decrypt'])}
async function decBuf(key,buf){const u=new Uint8Array(buf);return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12)))}
async function loadEnc(path){if(!EXKEY)throw 'nokey';const r=await fetch(path.replace(/\.js$/,'.enc'));if(!r.ok)throw 'nf';const t=await decBuf(EXKEY,await r.arrayBuffer());const s=document.createElement('script');s.textContent=t;document.head.appendChild(s);s.remove()}
async function api(o){const br=ACC.get('br')||{};const r=await fetch(API,{method:'POST',body:JSON.stringify(Object.assign({k:br.k||'',dev:devId()},o))});return r.json()}
const lockMsg=r=>`5번 틀려서 잠시 잠겼어요. ${r.min||10}분 뒤에 다시 해 주세요`;
const leftMsg=r=>r.left>0&&r.left<=3?` (${r.left}번 더 틀리면 10분 잠겨요)`:'';
function saveMe(r){ACC.set('me',{id:r.id,n:r.n,g:r.g,tok:r.tok,keys:r.keys||{},wait:r.wait||{},info:r.info||{},wrong:r.wrong||{}})}
const when=t=>{const d=new Date(t),h=d.getHours(),m=d.getMinutes();return `${d.getMonth()+1}월 ${d.getDate()}일 ${h<12?'오전':'오후'} ${h%12||12}시${m?' '+m+'분':''}`};
async function refreshMe(){const me=ACC.get('me'),br=ACC.get('br');if(!me)return;try{
 if(me.own){const r=await api({a:'okeys',vt:br.vt});if(r.ok){me.keys=r.keys;me.info=r.info||{};ACC.set('me',me);if(!TID)showList()}else if(r.err==='vt'){ACC.del('me');ACC.del('br');location.replace('./')}return}
 const r=await api({a:'me',id:me.id,tok:me.tok});
 if(r.ok){const was=JSON.stringify([me.keys,me.wait,me.info]);saveMe(r);const now=ACC.get('me');if(TID){if(!(now.keys||{})[TID])location.replace('./')}else if(was!==JSON.stringify([now.keys,now.wait,now.info]))showList()}else if(r.err==='key'){ACC.del('br');location.replace('./')}else if(r.err==='auth'||r.err==='blocked'||r.err==='left'){ACC.del('me');location.replace('./')}}catch(e){}}
/* 예전 방식으로 들어와 있던 폰: 같은 폰이면 다시 넣지 않고 이어 줌 */
async function moveOld(){const br=ACC.get('br'),me=ACC.get('me');if(!br||br.v===3)return true;
 if(!me||me.own||br.own){ACC.del('br');ACC.del('me');return true}
 try{const r=await api({a:'me',old:1,id:me.id,tok:me.tok});if(r.ok){ACC.set('br',{v:3,b:r.b,k:r.k});saveMe(r)}else if(r.err!=='server'){ACC.del('br');ACC.del('me')}return true}catch(e){return false}}
function esc(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function meBar(){const me=ACC.get('me');if(me.own)return `<div class="mebar"><span>🔑 <b>원장님 모드</b> · 모든 시험지 · 기록 안 남음</span><button id="logout">나가기</button></div>`;return `<div class="mebar"><span>👤 <b>${esc(me.n)}</b> · ${esc(me.g)}</span><button id="logout">다른 학생으로</button></div>`}
function bindLogout(){const b=$('logout');if(b)b.onclick=()=>{const own=(ACC.get('me')||{}).own;if(confirm(own?'원장님 모드에서 나갈까요?':'다른 학생으로 들어갈까요? (지금 기록은 그대로 남아요)')){ACC.del('me');if(own)ACC.del('br');location.replace('./')}}}
/* 처음 올린 날 'YYYY-MM-DD HH:mm' → 12월 26일 올림 (지난해 것은 연도까지) */
const upD=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)/.exec(d||'');return m?(+m[1]===new Date().getFullYear()?'':m[1]+'년 ')+(+m[2])+'월 '+(+m[3])+'일 올림':''};
async function showList(){
 try{await loadScript('exams.js')}catch(e){}
 const me=ACC.get('me'),keys=me.keys||{};const wait=me.wait||{},P0=PON.L||[],INF=me.info||{},L=P0.concat(Object.keys(INF).filter(i=>!P0.some(x=>x.id===i)).map(i=>({id:i,title:INF[i].t,sub:INF[i].s}))).filter(x=>keys[x.id]||x.id in wait).map((x,i)=>({x,i,d:(INF[x.id]||{}).d||''})).sort((a,b)=>b.d.localeCompare(a.d)||b.i-a.i).map(o=>Object.assign({},o.x,{up:upD(o.d)}));
 $('pwbox').innerHTML=meBar();bindLogout();
 if(me.own)$('pwbox').insertAdjacentHTML('beforeend','<p class="muted"><a href="report/" style="color:#9fb4ff;font-weight:800">← 학생 기록 화면으로</a></p>');
 const MX=10,LV=showList.all?L:L.slice(0,MX);$('exlist').innerHTML=(LV.map(x=>!keys[x.id]?`<div class="exa glass lk"><b>${esc(x.title)}</b><span>${wait[x.id]>Date.now()?when(wait[x.id])+'에 열려요':'시험이 끝나면 열려요'}</span>${x.up?`<small class="up">${x.up}</small>`:''}</div>`:`<a class="exa glass" href="?t=${encodeURIComponent(x.id)}"><b>${esc(x.title)}</b><span>${esc(x.sub||'')}</span>${x.up?`<small class="up">${x.up}</small>`:''}</a>`).join('')+(L.length>LV.length?`<button class="exmore" id="exmore">지난 시험지 더 보기 ${L.length-LV.length}개</button>`:''))||`<p class="muted">${esc(me.g)} 학생이 볼 수 있는 해설이 아직 없어요.<br>선생님께 말씀해 주세요.</p>`;if($('exmore'))$('exmore').onclick=()=>{showList.all=1;showList()}}

/* 입장 화면 */
function gateUI(){
 const box=$('pwbox');$('exlist').innerHTML='';
 if(!ACC.get('br')){
  box.innerHTML=`<label>지점 비밀번호</label><div class="pwr"><input id="bpw" type="text" maxlength="20" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="선생님께 받은 비밀번호" style="letter-spacing:.04em;font-size:18px"><button class="btnP" id="bgo">확인</button></div><div id="pwmsg"></div>`;
  const go=async()=>{const v=$('bpw').value.trim();if(!v)return;$('pwmsg').textContent='확인 중…';$('bgo').disabled=true;let r;
   try{r=await api({a:'branch',pw:v})}catch(e){$('bgo').disabled=false;$('pwmsg').textContent='연결이 안 돼요. 잠시 후 다시 눌러 주세요';return}
   $('bgo').disabled=false;if(!r.ok){$('pwmsg').textContent=r.err==='locked'?lockMsg(r):r.err==='pw'?'비밀번호가 맞지 않아요'+leftMsg(r):'잠시 후 다시 눌러 주세요';return}
   ACC.set('br',{v:3,b:r.b,k:r.k});gateUI()};
  $('bgo').onclick=go;$('bpw').addEventListener('keydown',e=>{if(e.key==='Enter')go()});return}
 const br=ACC.get('br');let G=ACC.get('lastg')||'',mode='login';
 box.innerHTML=`<label>폴리아 ${esc(br.b)} · 학생 확인</label>
  <div class="gbtns">${GRADES.map(g=>`<button data-g="${g}">${g}</button>`).join('')}</div>
  <input id="sname" class="sin" maxlength="12" placeholder="이름 (예: 홍길동)" autocomplete="off">
  <input id="sschool" class="sin hide" maxlength="12" placeholder="학교 이름 (예: 칠성고)" autocomplete="off">
  <input id="spin" class="sin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="번호 4자리" autocomplete="off">
  <button class="btnP sgo" id="sgo">들어가기</button>
  <div id="pwmsg"></div><div id="sopt"></div>
  <p class="shint">처음이면 지금 넣는 4자리 번호가 내 번호가 돼요. 꼭 기억해 두세요.</p>`;
 const setG=g=>{G=g;box.querySelectorAll('.gbtns button').forEach(b=>b.classList.toggle('on',b.dataset.g===g))};setG(G);
 box.querySelectorAll('.gbtns button').forEach(b=>b.onclick=()=>setG(b.dataset.g));
 const msg=(t,opt)=>{$('pwmsg').textContent=t||'';$('sopt').innerHTML=opt||''};
 const val=()=>({n:$('sname').value.replace(/\s+/g,''),p:$('spin').value.trim(),sc:$('sschool').value.replace(/\s+/g,'')});
 const good=()=>{const {n,p,sc}=val();if(!G)msg('학년을 먼저 눌러 주세요');else if(!n)msg('이름을 적어 주세요');else if(!/^\d{4}$/.test(p))msg('번호는 숫자 4자리예요');else if(mode==='school'&&!sc)msg('학교 이름을 적어 주세요');else return true;return false};
 /* 처음 등록: 번호를 한 번 더 넣어 같을 때만 등록 */
 const ask=()=>{if(!good())return;const {n,sc}=val();
  msg('',`<div class="sask"><b>${esc(G)} ${esc(n)}</b>${mode==='school'?` (${esc(sc)})`:''} 학생은 처음이네요.<br>내 번호로 쓸 4자리를 <b>한 번 더</b> 넣어 주세요.<input id="spin2" class="sin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="번호 4자리 다시" aria-label="번호 4자리 다시" autocomplete="off"><div class="s2m" id="s2m" role="alert"></div><p class="s2t">탭이나 다른 폰에서도 이 번호로 들어와요.<br>꼭 기억해 두세요.</p><div class="row"><button class="btnP" id="yreg">이 번호로 등록할게요</button></div></div>`);
  const go=()=>{const b=$('spin2').value.trim();if(!/^\d{4}$/.test(b)){$('s2m').textContent='번호 4자리를 한 번 더 넣어 주세요';$('spin2').focus();return}
   if(b!==$('spin').value.trim()){$('s2m').textContent='두 번호가 달라요. 위 칸부터 다시 넣어 주세요';$('spin').value='';$('spin2').value='';$('spin').focus();return}send(true)};
  $('yreg').onclick=go;$('spin2').addEventListener('keydown',e=>{if(e.key==='Enter')go()});$('spin2').focus({preventScroll:true});$('sopt').scrollIntoView({block:'center'})};
 const done=r=>{const p=val().p;box.innerHTML=`<div class="sdone"><label>${esc(r.n)} 학생, 등록됐어요!</label><p>내 번호</p><div class="big">${esc(p)}</div><p>탭이나 다른 폰에서도 이 번호로 들어와요.<br>화면을 캡처해 두면 좋아요.</p><button class="btnP sgo" id="sok">기억했어요</button></div>`;$('sok').onclick=()=>location.replace('./')};
 const send=async(reg)=>{if(!good())return;const {n,p,sc}=val();
  msg('확인 중…');$('sgo').disabled=true;let r;
  try{r=await api({a:'login',g:G,n:n,p:p,reg:reg?1:0,school:mode==='school'?sc:''})}catch(e){$('sgo').disabled=false;msg('연결이 안 돼요. 잠시 후 다시 눌러 주세요');return}
  $('sgo').disabled=false;
  if(r.ok){ACC.set('lastg',G);saveMe(r);if(r.first)done(r);else location.replace('./');return}
  const e=r.err;
  if(e==='locked'){msg(lockMsg(r));return}
  if(e==='key'){ACC.del('br');gateUI();$('pwmsg').textContent='지점 비밀번호가 바뀌었어요. 새 비밀번호를 넣어 주세요';return}
  if(e==='notfound'){ask();return}
  if(e==='pin'){msg('번호가 맞지 않아요.'+leftMsg(r),`<button class="lnk" id="dup">저는 처음이에요 (이름만 같은 친구가 있어요)</button>`);$('dup').onclick=()=>{mode='school';$('sschool').classList.remove('hide');$('sgo').textContent='등록하기';$('sgo').onclick=ask;msg('학교 이름을 적고 새 번호 4자리를 정해 주세요')};return}
  if(e==='exists'){mode='school';$('sschool').classList.remove('hide');$('sgo').textContent='등록하기';$('sgo').onclick=ask;msg(mode==='school'&&sc?'같은 학교·같은 이름이 이미 있어요. 선생님께 말씀해 주세요':'같은 이름이 이미 있어요. 학교 이름을 함께 적어 주세요');return}
  if(e==='samepin'){msg('같은 이름 친구와 번호가 겹쳐요. 다른 번호를 정해 주세요');return}
  if(e==='devused'){msg('이 폰은 이미 '+(r.who||'다른 이름')+' 이름으로 등록되어 있어요. 선생님께 말씀해 주세요');return}
  if(e==='blocked'){msg('이용이 막혀 있어요. 선생님께 말씀해 주세요');return}
  if(e==='left'){msg('지금은 들어올 수 없어요. 선생님께 말씀해 주세요');return}
  msg('잠시 후 다시 눌러 주세요 ('+e+')')};
 $('sgo').onclick=()=>send(false);
 /* 확인 칸이 떠 있을 때 이름·학년·학교를 바꾸면 처음부터 다시 */
 const back=()=>{if($('spin2'))msg('')};['sname','sschool'].forEach(k=>$(k).addEventListener('input',back));box.querySelectorAll('.gbtns button').forEach(b=>b.addEventListener('click',back));
 $('spin').addEventListener('keydown',e=>{if(e.key==='Enter')$('sgo').click()});
 box.insertAdjacentHTML('beforeend',`<button class="lnk" id="brreset">지점을 잘못 골랐어요</button>`);$('brreset').onclick=()=>{ACC.del('br');gateUI()}}

/* 들은 기록 보내기 */
const LG={q:0,sec:0,t:0,mx:0,open:0,done:0};
function logSend(o){const br=ACC.get('br'),me=ACC.get('me');if(!br||!me||!TID||me.own)return;
 try{fetch(API,{method:'POST',mode:'no-cors',keepalive:true,body:JSON.stringify(Object.assign({k:br.k,a:'log',id:me.id,tok:me.tok,dev:devId(),ex:TID},o))})}catch(e){}}
function lgStop(){if(LG.t){LG.sec+=(Date.now()-LG.t)/1000;LG.t=0}}
function lgFlush(){lgStop();if(!LG.q)return;if(FLAT[cur])LG.mx=Math.max(LG.mx,FLAT[cur].si+1);
 if(LG.open||LG.sec>=2||LG.done)logSend({q:LG.q,sec:Math.round(LG.sec),st:LG.mx,sts:STEPS.length,done:LG.done?1:0,open:LG.open});LG.sec=0;LG.open=0;LG.done=0}
{const _o=openQ;openQ=async function(n){lgFlush();LG.q=0;const r=await _o(n);if(QN===n&&FLAT.length){LG.q=n;LG.mx=1;LG.open=1;LG.done=0}return r}}
{const _p=play;play=function(){_p();if(playing&&!LG.t)LG.t=Date.now()}}
{const _pa=pause;pause=function(){_pa();lgFlush()}}
{const _f=finish;finish=function(){LG.done=1;_f()}}
{const _e=enter;enter=function(){_e();if(FLAT[cur])LG.mx=Math.max(LG.mx,FLAT[cur].si+1)}}
{const _s=show;show=function(v){if(v!=='pv')lgFlush();_s(v)}}
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')lgFlush()});addEventListener('pagehide',lgFlush);

boot();
