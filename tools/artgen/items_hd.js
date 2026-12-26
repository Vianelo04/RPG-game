const S = 64;

const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
function board() {
  const g = Array.from({ length: S }, () => Array(S).fill(null));
  const part = (f, ink) => {
    const l = Array.from({ length: S }, (_, y) => Array.from({ length: S }, (_, x) => f(x + 63 - y, x - 63 + y, x, y) || null));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (l[y][x]) { g[y][x] = l[y][x]; continue; }
      if (ink && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => l[y + j] && l[y + j][x + i])) g[y][x] = ink;
    }
  };
  return { g, part };
}

function vigil(L) {
  const awake = L === 7;
  const { g, part } = board();
const gold=['#5a2a26','#94502a','#cc8630','#f0b844','#ffdf7c','#fff6cc'];
const ivory=['#8a5a3c','#c99a5c','#f0d794','#fff3c8','#ffffff'];
const navy=['#1c1c3c','#2c3468','#44549a','#7488c8'];
const gem=awake?['#1f6a80','#3cc0b8','#8cf4dc','#ffffff']:['#5a1c30','#a03038','#e0603c','#ffd09a'];
const gem2=['#1f6a80','#3cc0b8','#a4f6e2'];
const old=['#3e2828','#64443a','#8a6844','#ae8c58','#cdb27c','#e6d6a8'];
const rust=['#4e2222','#7c3a26','#a8562e'];
const K=[0,0,0.12,0.3,0.45,0.6,0.8,1][L];
const met=old.map((c,i)=>mix(c,gold[i],K));
const stone=L<2?['#3e3850','#5c5468','#7c7280']:['#3e3850','#5c5468','#7c7280'].map((c,i)=>mix(c,gem2[i],Math.min(1,(L-1)/4)));
const INK='#33142a';
const bgc=awake?['#8a5a4c','#6a4252','#4c3250','#362846']:['#585a68','#484a5a','#3a3c4c','#30313f'].map((c,i)=>mix(c,['#6e5a5c','#584858','#443a50','#342e44'][i],(L-1)/5));
const G=43;
part((a,s,x,y)=>{
  const d=Math.hypot(x-31.5,y-31.5);
  return bgc[d<17?0:d<27?1:d<37?2:3];
});
if(awake){
  part((a,s)=>{
    if(a<50||a>125)return;
    const w=7.5*Math.min(1,(125-a)/20);
    if(Math.abs(s)<=w)return '#e8a850';
  });
}
part((a,s)=>{
  const e=awake?123:120; if(a<46||a>e)return;
  let w=a<60?5-(a-46)*0.1:3.6;
  if(a>e-14)w=3.6*(e-a)/14+0.3;
  if(Math.abs(s)>w)return;
  if(!awake){
    if(L===1&&s>w-1.7&&((a>76&&a<80)||(a>99&&a<102)))return;
    if(L===1&&s<-w+1.2&&a>88&&a<91)return;
    const p=(ca,cs,ra,rs)=>((a-ca)/ra)**2+((s-cs)/rs)**2;
    const z=L===1?Math.min(p(56,2.5,6,2.6),p(72,-2.4,5,2),p(87,2.4,7,2.2),p(103,-1.4,5,2),p(64,3,3,1.5)):L===2?Math.min(p(56,2.8,5,2),p(85,2.6,4,1.3)):9;
    if(z<0.35)return rust[1];
    if(z<1)return rust[2];
    if(L===4){
      const q=[[66,'#5ac8ff'],[80,'#6cd05a'],[94,'#ff7a3a']].find(([c])=>Math.abs(a-c)+Math.abs(s)<=4.6);
      if(q)return Math.abs(a-q[0])+Math.abs(s)>2.6?old[0]:q[1];
    }
    if(L===5&&Math.abs(s)<=1.5&&a<108){
      if([60,70,79,90,100].some(c=>Math.abs(a-c)<1))return '#e8f0ff';
      return s<0?navy[2]:navy[1];
    }
    if(L===6&&Math.abs(s)<1)return a%8<4?gem2[2]:gem2[1];
    if(L===3){
      if(Math.abs(s)<1)return '#7ab8c0';
      const c=['#5a8494','#86b4b8','#b4dcd4','#eafaf0'];
      if(a>58)return s<0?(s<-w+1.5?c[3]:c[2]):(s>w-1.5?c[0]:c[1]);
    }
    if(Math.abs(s)<1)return met[1];
    if(s<0)return s<-w+1.5?met[5]:met[4];
    return s>w-1.5?met[2]:met[3];
  }
  if(Math.abs(s)<1)return a<62?gold[1]:awake?ivory[4]:gold[2];
  if(s<0)return s<-w+1.5?ivory[awake?4:3]:awake?ivory[3]:gold[4];
  return s>w-1.5?gold[awake?3:2]:awake?ivory[2]:gold[3];
},INK);
part((a,s)=>{
  if(a<12||a>38||Math.abs(s)>2.2)return;
  const k=((a+s)%5+5)%5;
  if(!awake)return k<1.5?(L<4?rust[0]:met[2]):s<0?mix('#6e5a50',navy[2],K):mix('#4c3c3c',navy[1],K);
  if(k<1.5)return gold[3];
  return s<0?navy[2]:navy[1];
},INK);
part((a,s)=>{
  const d=Math.abs(a-10)+Math.abs(s)*1.2; if(d>5)return;
  if(!awake)return s<0?(a>9?met[4]:met[3]):(a>9?met[2]:L<3?rust[1]:met[1]);
  return s<0?(a>9?gold[5]:gold[4]):(a>9?gold[3]:gold[2]);
},INK);
const feather=(a0,q0,am,qm,a1,q1,h0,b)=>part((a,s)=>{
  const q=Math.abs(s); let best=1e9,bt=0,sd=0;
  for(let i=0;i<=40;i++){
    const t=i/40,u=1-t,pa=u*u*a0+2*u*t*am+t*t*a1,pq=u*u*q0+2*u*t*qm+t*t*q1;
    const d=Math.hypot(a-pa,q-pq);
    if(d<best){best=d;bt=t;sd=a-pa;}
  }
  const h=h0*Math.pow(1-bt,0.6)+0.5;
  if(best>h)return;
  const i=(sd>h*0.2?4:sd>-h*0.45?3:2)-(s>0?1:0)+b;
  return met[Math.max(0,Math.min(5,i))];
},INK);
if(awake){
  feather(G-2,3,G-6,14,G+2,25,3.2,-1);
  feather(G,3,G,16,G+14,27,3.4,0);
  feather(G+2,3,G+6,15,G+27,22,3.6,1);
}else if(L===6){
  feather(G-1,3,G-3,14,G+8,24,3,-1);
  feather(G+1,3,G+3,15,G+20,22,3.4,0);
}else if(L===5){
  feather(G-1,3,G-2,13,G+4,21,2.8,-1);
  feather(G+1,3,G+2,14,G+15,19,3.2,0);
}else part((a,s)=>{
  const q=Math.abs(s); if(q>(L>2?18:17)||q<2)return;
  const c=G+(L===3?Math.max(0,q-11)*0.45:L===4?Math.pow(q/18,2)*8:0);
  const h=L>2?(q>16?1.4:2.8-(L===4?q*0.05:0)):q>14?3.4:2.4; if(Math.abs(a-c)>h)return;
  const d=a-c;
  if(L===1&&q>=8&&q<=10&&d<0&&s>0)return rust[1];
  if(L===1&&q>=5&&q<=6&&s<0)return rust[2];
  return d>0.8?(s<0?met[4]:met[3]):d<-0.8?met[1]:(s<0?met[3]:met[2]);
},INK);
part((a,s)=>{
  const d=Math.hypot(a-G,s)/1.414; if(d>5)return;
  if(!awake){if(d>(L>4?4.6:4))return;if(d>(L>4?3:2.6))return s<0?(a>=G?met[4]:met[3]):(a>=G?met[2]:L<3?rust[1]:met[1]);return s<0&&a>=G?stone[2]:s<1?stone[1]:stone[0];}
  if(d>3.3)return s<0?(a>=G?gold[5]:gold[4]):(a>=G?gold[3]:gold[2]);
  if(d<1.9&&s<=-1&&a>=G)return gem[3];
  return s<1?gem[2]:s<3?gem[1]:gem[0];
},INK);
const spark=(x,y,r)=>{for(let i=-r;i<=r;i++){const c=Math.abs(i)===r?gold[4]:'#ffffff';if(g[y][x+i])g[y][x+i]=c;if(g[y+i])g[y+i][x]=c;}};
if(awake){spark(34,9,2);spark(56,29,2);}
  return g;
}

const DRAW = {
  vigilia_1: () => vigil(1),
  vigilia_2: () => vigil(2),
  vigilia_3: () => vigil(3),
  vigilia_4: () => vigil(4),
  vigilia_5: () => vigil(5),
  vigilia_6: () => vigil(6),
  espada_alvorada: () => vigil(7)
};

module.exports = { size: S, ids: Object.keys(DRAW), draw: (id) => DRAW[id]() };
