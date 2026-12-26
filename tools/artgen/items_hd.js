const S = 64;

const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hx(a).map((v, i) => Math.round(v + (hx(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const WINE = '#33142a';
const TIER = {
  common: ['#5b6078', '#4c5069', '#40435c', '#363850'],
  rare: ['#4c6488', '#3f5276', '#354464', '#2c3854'],
  superrare: ['#6c5486', '#584672', '#473a60', '#3a3050'],
  legendary: ['#806250', '#664e4c', '#503e48', '#3e3240']
};

function board() {
  const g = Array.from({ length: S }, () => Array(S).fill(null));
  const part = (f, ink) => {
    const l = Array.from({ length: S }, (_, y) => Array.from({ length: S }, (_, x) => f(x + 63 - y, x - 63 + y, x, y) || null));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (l[y][x]) { g[y][x] = l[y][x]; continue; }
      if (ink && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => l[y + j] && l[y + j][x + i])) g[y][x] = ink;
    }
  };
  const back = (c) => part((a, s, x, y) => {
    const d = Math.hypot(x - 31.5, y - 31.5);
    return c[d < 17 ? 0 : d < 27 ? 1 : d < 37 ? 2 : 3];
  });
  return { g, part, back };
}

function arc(p) {
  const n = 80, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]]);
  }
  return (x, y) => {
    let best = 1e9, k = 0;
    for (let i = 0; i <= n; i++) { const d = Math.hypot(x - pts[i][0], y - pts[i][1]); if (d < best) { best = d; k = i; } }
    const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n, k + 1)];
    const cr = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    return { t: k / n, s: cr < 0 ? -best : best };
  };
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

function worn() {
  const { g, part, back } = board();
  back(TIER.rare);
const steel=['#2f2a44','#4c4f6e','#6d7892','#97a6b8','#c3d0d6','#eef3ec'];
const bronze=['#4a2430','#7a4030','#a8683a','#d09a50','#f0cf86'];
const cloth=['#4a1428','#7c2230','#a8332f','#cc4c3c'];
const leather=['#3a1f28','#5a3430','#7c4c38','#a06a48'];
const gem=['#1f3a4c','#2f6a74','#58a8a0','#b8ecd4'];
part((a,s,x,y)=>{
  const t=(y-45)/15; if(t<0||t>1)return;
  const one=(x0,k,sw,len)=>{
    if(t>len)return;
    const c=x0+t*k+Math.sin(t*6)*sw, d=x-c;
    if(d<-1.6||d>1.6)return;
    if(t>len-0.08&&d>0.4)return;
    return d<-0.6?cloth[3]:d>0.6?cloth[1]:cloth[2];
  };
  return one(21,6,1.2,1)||one(20,1,-0.8,0.72);
},'#3a0f22');
part((a,s)=>{
  if(a<50||a>120)return;
  let w=a<56?7.5-(a-50)*0.25:a<98?6+(a-56)*0.045:7.9*(120-a)/22;
  w=Math.max(w,0.6);
  if(Math.abs(s)>w)return;
  if(s>w-3.2&&a>=74&&a<=79)return;
  if(s>w-1.8&&a>=72&&a<=81)return;
  if(s<-w+2.2&&a>=90&&a<=93)return;
  if(Math.abs(s)<=1&&a<100){
    if(a>58&&a<96&&(a-58)%10<3)return gem[2];
    return steel[1];
  }
  if(s<0){
    if(s<-w+1.6)return steel[5];
    if((a>62&&a<68)||(a>82&&a<87))return steel[3];
    return steel[4];
  }
  if(s>w-1.6)return steel[3];
  if(a>84&&a<90)return steel[1];
  return steel[2];
},'#241a34');
part((a,s)=>{
  if(a<20||a>46||Math.abs(s)>3)return;
  const k=((a+s*1.0)%6+6)%6;
  if(k<2)return leather[0];
  return s<-1?leather[3]:s>1?leather[1]:leather[2];
},'#2a1220');
part((a,s)=>{
  const d=Math.hypot(a-15,s)/1.414;
  if(d>3.9)return;
  const l=(-s+(a-15)*0.4);
  return l>2.4?bronze[4]:l>0?bronze[3]:l>-3?bronze[2]:bronze[1];
},'#321428');
part((a,s)=>{
  const q=Math.abs(s); if(q>20)return;
  const c=47+Math.pow(q/20,2)*8, h=q>17?3.6:q>14?2.4:4-q*0.1;
  if(Math.abs(a-c)>h)return;
  const d=a-c;
  if(q>16.5)return s<0?(d>0?bronze[4]:bronze[3]):(d>0?bronze[3]:bronze[2]);
  return d>1.4?(s<0?bronze[4]:bronze[3]):d<-1.6?bronze[1]:(s<0?bronze[3]:bronze[2]);
},'#321428');
part((a,s)=>{
  if(Math.hypot(a-48,s)>5.8)return;
  if(s<=-1&&s>=-4&&a>=48&&a<=51)return gem[3];
  return s<1?gem[2]:s<4?gem[1]:gem[0];
},'#1c1630');
  return g;
}

function hilt(part, o) {
  const { grip, metal, a0, a1, w, pommel, wrap } = o;
  part((a, s) => {
    if (a < a0 || a > a1 || Math.abs(s) > (w || 2.6)) return;
    if ((((a + s) % wrap) + wrap) % wrap < 1.6) return grip[0];
    return s < 0 ? grip[2] : grip[1];
  }, WINE);
  if (pommel) part((a, s) => {
    const d = Math.hypot(a - a0 + 1, s) / 1.414;
    if (d > pommel) return;
    const l = -s + (a - a0 + 1) * 0.4;
    return metal[l > 2.2 ? 4 : l > 0 ? 3 : l > -2.4 ? 2 : 1];
  }, WINE);
}

function training() {
  const { g, part, back } = board();
  const wood = ['#5a3024', '#85502e', '#ad743e', '#cc9a58', '#e6c284'];
  const rope = ['#6a5a48', '#a8967a', '#d6c8a4'];
  back(TIER.common);
  part((a, s) => {
    if (a < 42 || a > 112) return;
    const w = a > 104 ? Math.sqrt(Math.max(0, 1 - ((a - 104) / 8) ** 2)) * 6.4 : 6.4;
    if (Math.abs(s) > w) return;
    if (s > 3.6 && a > 82 && a < 87) return;
    const k = ((a * 0.5 + Math.abs(s) * 2.4) % 17 + 17) % 17;
    if (Math.hypot((a - 70) / 1.6, s - 1) < 2) return wood[0];
    if (k < 1.2 && Math.abs(s) < 5) return wood[1];
    return s < -w + 1.6 ? wood[4] : s < 0 ? wood[3] : s > w - 2 ? wood[1] : wood[2];
  }, WINE);
  hilt(part, { grip: rope, metal: wood, a0: 14, a1: 42, w: 3.2, pommel: 0, wrap: 4 });
  part((a, s) => {
    if (Math.abs(a - 43) > 3 || Math.abs(s) > 13) return;
    return a > 44 ? (s < 0 ? wood[4] : wood[3]) : a < 42 ? wood[1] : (s < 0 ? wood[3] : wood[2]);
  }, WINE);
  part((a, s) => {
    if (Math.abs(a - 43) > 4.4 || Math.abs(s) > 4) return;
    return ((a + s) % 4 + 4) % 4 < 1.6 ? rope[0] : s < 0 ? rope[2] : rope[1];
  }, WINE);
  return g;
}

function iron() {
  const { g, part, back } = board();
  const m = ['#2c2c3e', '#4e5266', '#747a8c', '#9ca2b0', '#c6cad2', '#e8eaec'];
  const lea = ['#38201e', '#6a4030', '#966244'];
  back(TIER.common);
  part((a, s) => {
    if (a < 46 || a > 108) return;
    let w = 8.4 - Math.sin((a - 46) / 40 * Math.PI) * 1.6;
    if (a > 88) w = 8.4 * (108 - a) / 20 + 0.4;
    if (Math.abs(s) > w) return;
    if (a < 86 && Math.abs(Math.abs(s) - 2.5) < 0.6) return m[2];
    if (a < 86 && Math.abs(s) < 2) return m[3];
    return s < -w + 1.6 ? m[5] : s < 0 ? m[4] : s > w - 1.6 ? m[1] : m[2];
  }, WINE);
  hilt(part, { grip: lea, metal: m, a0: 17, a1: 42, w: 3, pommel: 4.6, wrap: 6 });
  part((a, s) => {
    const q = Math.abs(s);
    if (Math.abs(a - 44) > 3 || q > 12) return;
    return a > 45 ? (s < 0 ? m[5] : m[4]) : a < 43 ? m[1] : (s < 0 ? m[3] : m[2]);
  }, WINE);
  return g;
}

function crimson() {
  const { g, part, back } = board();
  const m = ['#4a1024', '#8a1c30', '#c43238', '#e8604c', '#ffb48c'];
  const dark = ['#201828', '#3a3044', '#5c5068', '#8a7c90', '#c0b4bc'];
  back(TIER.superrare);
  const f = arc([20, 43, 50, 36, 56, 5]);
  part((a, s, x, y) => {
    const p = f(x + 0.5, y + 0.5);
    let up = 3, dn = 3 + Math.sin(p.t * Math.PI) * 2.4 + p.t * 1.2;
    if (p.t > 0.8) { dn *= (1 - p.t) / 0.2; up *= 0.3 + (1 - p.t) / 0.2 * 0.7; }
    if (p.t <= 0.01 || p.t >= 0.995 || p.s < -up || p.s > dn) return;
    if (p.s > dn - 1.3) return m[4];
    if (p.s > 0.8) return m[3];
    if (p.s > -1) return m[2];
    return p.s < -up + 1.2 ? m[0] : m[1];
  }, '#2a0c1e');
  part((a, s, x, y) => {
    const p = arc([7, 57, 14, 53, 21, 43])(x + 0.5, y + 0.5);
    if (Math.abs(p.s) > 2.3 || p.t <= 0 || p.t >= 1) return;
    return (p.t * 9) % 1 < 0.3 ? m[1] : p.s < 0 ? dark[2] : dark[1];
  }, '#2a0c1e');
  part((a, s, x, y) => {
    const p = arc([25, 45, 26, 60, 10, 59])(x + 0.5, y + 0.5);
    if (Math.abs(p.s) > 1.4 || p.t <= 0 || p.t >= 1) return;
    return p.s < 0 ? dark[4] : dark[3];
  }, '#2a0c1e');
  part((a, s, x, y) => {
    const p = arc([15, 37, 22, 41, 27, 48])(x + 0.5, y + 0.5);
    if (Math.abs(p.s) > 2 || p.t <= 0 || p.t >= 1) return;
    return p.s < -0.4 ? dark[4] : p.s < 0.8 ? dark[3] : dark[2];
  }, '#2a0c1e');
  return g;
}

function crystal() {
  const { g, part, back } = board();
  const c = ['#2a4a7c', '#3c7cb4', '#64b4dc', '#a4e2f0', '#ecffff'];
  const v = ['#3a2a60', '#6448a0', '#9a78d0', '#d0b4f4'];
  const silver = ['#34304a', '#5e5c7c', '#8c90ac', '#bcc4d6', '#eef2fa'];
  back(TIER.superrare);
  const shard = (a0, s0, a1, s1, w, pal) => part((a, s) => {
    const dx = a1 - a0, dy = s1 - s0, n = Math.hypot(dx, dy);
    const t = ((a - a0) * dx + (s - s0) * dy) / n / n, q = ((s - s0) * dx - (a - a0) * dy) / n;
    if (t < 0 || t > 1) return;
    const k = w * (t < 0.62 ? 0.72 + t * 0.45 : (1 - t) / 0.38);
    if (Math.abs(q) > k) return;
    if (t > 0.62) return q < -0.6 ? pal[pal.length - 1] : pal[1];
    if (q < -k * 0.35) return pal[3];
    if (q < k * 0.3) return pal[2];
    return pal[q > k - 1.4 ? 0 : 1];
  }, '#1e1a3c');
  shard(52, -4, 82, -15, 4.4, v);
  shard(52, 4, 76, 16, 4.2, v);
  shard(46, 0, 121, 0, 8.4, c);
  part((a, s) => {
    if (a > 60 && a < 92 && Math.abs(s + 3 - (a % 14) * 0.25) < 0.7) return c[4];
  });
  hilt(part, { grip: ['#2c2450', '#4a3c78', '#7460a4'], metal: silver, a0: 14, a1: 42, w: 2.4, pommel: 0, wrap: 7 });
  part((a, s) => {
    const d = Math.abs(a - 12) * 0.8 + Math.abs(s);
    if (d > 5.6) return;
    return s < 0 ? (a > 12 ? c[4] : c[3]) : (a > 12 ? c[2] : c[1]);
  }, '#1e1a3c');
  part((a, s) => {
    const q = Math.abs(s), h = 4.6 - q * 0.26;
    if (q > 13 || Math.abs(a - 44 - q * 0.35) > h) return;
    return a - 44 - q * 0.35 > 0 ? (s < 0 ? silver[4] : silver[3]) : (s < 0 ? silver[2] : silver[1]);
  }, '#1e1a3c');
  return g;
}

function aurora() {
  const { g, part, back } = board();
  const band = [['#1c6a6c', '#38c0a0', '#8cf4c4'], ['#24608e', '#3ca4d8', '#94e4fa'], ['#4a3c98', '#8068dc', '#c0b0ff'], ['#80347c', '#cc60b8', '#ffb4e4']];
  const pale = ['#34405a', '#647892', '#9cb4c4', '#d0e4e4', '#f6fffa'];
  back(TIER.legendary);
  part((a, s) => {
    if (a < 48 || a > 121) return;
    const c = Math.sin((a - 48) * 0.17) * 3.2 * Math.min(1, (121 - a) / 24);
    const w = a > 100 ? 5.6 * (121 - a) / 21 + 0.3 : 5.6, q = s - c;
    if (Math.abs(q) > w) return;
    const b = band[Math.min(3, Math.floor((a - 48 + q) / 18.5 + 0.1) < 0 ? 0 : Math.floor((a - 48 + q) / 18.5 + 0.1))];
    if (q < -w + 1.7) return '#f6fffa';
    return q < -0.4 ? b[2] : q < w - 1.8 ? b[1] : b[0];
  }, '#201a3a');
  hilt(part, { grip: ['#243048', '#3e5470', '#64809a'], metal: pale, a0: 16, a1: 42, w: 2.4, pommel: 3.8, wrap: 5 });
  part((a, s) => {
    const d = Math.hypot(a - 50, s) / 1.414;
    if (d > 11.5 || d < 8.4 || a > 53) return;
    return s < 0 ? (d > 10 ? pale[4] : pale[3]) : (d > 10 ? pale[3] : pale[2]);
  }, '#201a3a');
  part((a, s) => {
    const d = Math.abs(a - 45) + Math.abs(s);
    if (d > 7) return;
    return s < 0 ? (a > 45 ? '#ecfff6' : '#8cf4c4') : (a > 45 ? '#38c0a0' : '#1c6a6c');
  }, '#201a3a');
  return g;
}

const at = (a, s) => [(a + s) / 2, 63 - (a - s) / 2];
const rot = (pts) => pts.map(([a, s]) => at(a, s));
const flip = (pts) => pts.map(([a, s]) => [a, -s]);
const mirror = (pts, c) => pts.map(([a, s]) => [2 * c - a, s]);
const bend = (p0, c, p1, n = 14) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]];
});

function shape(part, pts, pal, o = {}) {
  const n = pts.length, bevel = o.bevel === undefined ? 1.5 : o.bevel, base = o.base === undefined ? 2 : o.base;
  part((a, s, x, y) => {
    const px = x + 0.5, py = y + 0.5;
    let inside = false, best = 1e9, nx = 0, ny = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [x0, y0] = pts[j], [x1, y1] = pts[i];
      if ((y1 > py) !== (y0 > py) && px < (x0 - x1) * (py - y1) / (y0 - y1) + x1) inside = !inside;
      const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L));
      const ex = px - x0 - dx * t, ey = py - y0 - dy * t, d = Math.hypot(ex, ey);
      if (d < best) { best = d; nx = -ex / (d || 1); ny = -ey / (d || 1); }
    }
    if (!inside) return;
    if (o.paint) { const c = o.paint(a, s, x, y, best); if (c) return c; }
    const l = -(nx + ny) * 0.707;
    if (best < bevel) return pal[l > 0.35 ? 4 : l < -0.35 ? 1 : 3];
    return pal[Math.max(0, Math.min(4, base + (l > 0.2 && best < bevel * 2.4 ? 1 : 0)))];
  }, o.ink === undefined ? WINE : o.ink);
}

function rod(part, pts, w, pal, o = {}) {
  const n = pts.length;
  part((a, s, x, y) => {
    const px = x + 0.5, py = y + 0.5;
    let best = 1e9, side = 0, at0 = 0;
    for (let i = 1; i < n; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L));
      const ex = px - x0 - dx * t, ey = py - y0 - dy * t, d = Math.hypot(ex, ey);
      if (d < best) { best = d; side = -(ex + ey) * 0.707; at0 = (i - 1 + t) / (n - 1); }
    }
    const h = typeof w === 'function' ? w(at0) : w;
    if (best > h) return;
    if (o.paint) { const c = o.paint(at0, side / h, x, y); if (c) return c; }
    return pal[side > h * 0.3 ? 4 - (o.dim || 0) : side > -h * 0.35 ? 3 - (o.dim || 0) : 1];
  }, o.ink === undefined ? WINE : o.ink);
}

function ball(part, x0, y0, r, pal, ink) {
  part((a, s, x, y) => {
    const dx = x + 0.5 - x0, dy = y + 0.5 - y0;
    if (Math.hypot(dx, dy) > r) return;
    const l = -(dx + dy) / r;
    if (r > 2.4 && Math.hypot(dx + r * 0.35, dy + r * 0.35) < r * 0.3) return pal[4];
    return pal[l > 0.45 ? 3 : l > -0.5 ? 2 : 1];
  }, ink || WINE);
}

const star = (cx, cy, r1, r2, n, a0 = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => {
  const r = i % 2 ? r2 : r1, t = a0 + i * Math.PI / n;
  return [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
});

const P = {
  wood: ['#3c2220', '#643a2a', '#8c5834', '#b07a46', '#d4a468'],
  dark: ['#1c1426', '#30263c', '#4a3c56', '#6c5c76', '#a08ea4'],
  iron: ['#2c2c3e', '#565a6e', '#868c9c', '#b0b6c2', '#e4e8ec'],
  steel: ['#2c3450', '#546488', '#8498b4', '#b4c8d8', '#f0faff'],
  gold: ['#5a2a26', '#a45e2c', '#d8943a', '#f4c458', '#fff2b4'],
  leather: ['#38201e', '#5c3628', '#80503a', '#a4704e', '#c89a70'],
  green: ['#143c34', '#24684a', '#46985a', '#84c868', '#d4f4a0'],
  blue: ['#1c2c60', '#2c54a0', '#4488d4', '#7cc0f0', '#dcf6ff'],
  teal: ['#14404c', '#207078', '#3caaa4', '#84dcc8', '#e4fff0'],
  violet: ['#2c1c50', '#54348c', '#865cc4', '#bc94ec', '#ecd8ff'],
  red: ['#4a1024', '#8a1c30', '#c43a38', '#ec6c4c', '#ffc09a'],
  bone: ['#5c4038', '#94765c', '#c8ae88', '#e8d8b4', '#fffae6'],
  amber: ['#6a2c14', '#b45818', '#ec9420', '#ffc848', '#fff4b4'],
  pale: ['#4c4a6c', '#8886a8', '#bcbed4', '#e2e6f0', '#ffffff'],
  fire: ['#7c1a1c', '#c8381c', '#f47c24', '#ffc03c', '#fff4b8']
};
TIER.divine = ['#48788c', '#3a6078', '#304a64', '#283850'];

function start(tier) {
  const b = board();
  b.back(TIER[tier]);
  return b;
}

function grip(part, a0, a1, w, pal, step) {
  part((a, s) => {
    if (a < a0 || a > a1 || Math.abs(s) > w) return;
    if (((a + s) % step + step) % step < step * 0.35) return pal[0];
    return s < -w * 0.3 ? pal[3] : s < w * 0.4 ? pal[2] : pal[1];
  }, WINE);
}

function knife() {
  const { g, part } = start('common');
  shape(part, rot([[50, -6], [86, -7], [104, 6], [88, 7], [50, 5]]), P.iron, { bevel: 1.8 });
  grip(part, 20, 48, 3.6, P.leather, 7);
  shape(part, rot([[46, -9], [51, -9], [51, 9], [46, 9]]), P.iron);
  ball(part, ...at(19, 0), 3.2, P.iron);
  return g;
}

function stiletto() {
  const { g, part } = start('rare');
  shape(part, rot([[48, -4.4], [118, 0], [48, 4.4]]), P.dark, { bevel: 0, paint: (a, s) => (Math.abs(s) < 0.8 && a < 104 ? '#b48cf0' : s < 0 ? P.dark[3] : P.dark[1]) });
  grip(part, 18, 46, 2.4, P.violet, 5);
  shape(part, rot([[44, -15], [48, -5], [51, 0], [48, 5], [44, 15], [42, 5], [41, 0], [42, -5]]), P.dark);
  shape(part, rot([[8, 0], [15, -5], [20, 0], [15, 5]]), P.violet);
  return g;
}

function viper() {
  const { g, part } = start('superrare');
  part((a, s) => {
    if (a < 46 || a > 112) return;
    const c = Math.sin((a - 46) * 0.24) * 3.4 * Math.min(1, (112 - a) / 16), w = a > 92 ? 5.4 * (112 - a) / 20 + 0.3 : 5.4, q = s - c;
    if (Math.abs(q) > w) return;
    if (Math.abs(q) < 0.9 && a < 98) return '#c8ff5c';
    return q < -w + 1.6 ? P.green[4] : q < 0 ? P.green[3] : q < w - 1.8 ? P.green[2] : P.green[1];
  }, WINE);
  grip(part, 22, 42, 3, P.green, 5);
  for (const f of [(p) => p, flip]) shape(part, rot(f([...bend([42, -2], [40, -12], [50, -18]), [60, -16], ...bend([52, -14], [47, -9], [47, -2])])), P.gold);
  shape(part, rot([[22, -4], [18, -7], [8, -5], [4, 0], [8, 5], [18, 7], [22, 4]]), P.green, { paint: (a, s) => (Math.abs(a - 12) < 1.6 && Math.abs(Math.abs(s) - 3) < 1.2 ? '#ffd84c' : null) });
  ball(part, 57, 24, 1.8, ['#143c34', '#46985a', '#84e048', '#c8ff5c', '#f4ffd0']);
  return g;
}

function fang() {
  const { g, part } = start('legendary');
  shape(part, [...bend([21, 37], [24, 14], [57, 6]), ...bend([57, 6], [41, 24], [30, 45])], P.bone, { bevel: 2, paint: (a, s, x, y, d) => (d > 2.4 && ((x * 2 + y) % 13 === 0) ? P.bone[1] : null) });
  shape(part, rot([[42, -13], [48, -13], [50, 0], [48, 13], [42, 13], [40, 0]]), P.dark);
  ball(part, ...at(45, 0), 2.8, P.red);
  rod(part, [at(24, 0), at(40, 0)], 3, P.dark, { paint: (t) => ((t * 4) % 1 < 0.3 ? P.red[2] : null) });
  part((a, s, x, y) => {
    const d = Math.hypot(x + 0.5 - 9.5, y + 0.5 - 53.5);
    if (d > 6 || d < 3) return;
    return x + y < 63 ? P.gold[4] : P.gold[2];
  }, WINE);
  return g;
}

function eclipse() {
  const { g, part } = start('divine');
  shape(part, rot([[50, -7], [66, -5], [92, -7], [116, 0], [92, 7], [66, 5], [50, 7]]), P.gold, {
    paint: (a, s, x, y, d) => (s < 0 ? (d < 1.5 ? '#ffffff' : a > 90 ? P.gold[4] : P.gold[3]) : d < 1.4 ? P.violet[2] : P.dark[a % 9 < 2 ? 2 : 1])
  });
  grip(part, 18, 36, 2.6, P.violet, 6);
  shape(part, star(...at(44, 0), 13, 8.4, 12, 0.13), P.gold, { bevel: 1 });
  ball(part, ...at(44, 0), 7.2, P.gold);
  ball(part, at(44, 0)[0] + 1.8, at(44, 0)[1] + 1.8, 5.6, P.dark, '#1c1426');
  shape(part, rot([[8, 0], [15, -6], [21, 0], [15, 6]]), P.gold);
  return g;
}

function tide() {
  const { g, part } = start('superrare');
  shape(part, rot([[50, -6], [70, -8], [84, -5], [112, 0], [96, 7], [84, 5], [70, 8], [50, 6]]), P.blue, {
    paint: (a, s, x, y, d) => (d > 1.5 && Math.abs(s - Math.sin(a * 0.32) * 2.6) < 1 ? P.blue[4] : null)
  });
  for (const f of [(p) => p, flip]) shape(part, rot(f([[42, 0], ...bend([42, -3], [42, -16], [56, -21]), [62, -25], [63, -14], [57, -16], ...bend([54, -15], [48, -11], [48, -2])])), P.iron);
  grip(part, 22, 42, 3, P.teal, 6);
  part((a, s) => {
    const d = Math.hypot(a - 15, s) / 1.414;
    if (d > 6 || d < 3) return;
    return s < 0 ? P.iron[4] : P.iron[2];
  }, WINE);
  return g;
}

const haft = (part, a0, a1, w, pal, o) => rod(part, [at(a0, 0), at(a1, 0)], w, pal, o);

function felling() {
  const { g, part } = start('common');
  haft(part, 12, 104, 2.3, P.wood);
  shape(part, rot([[84, -7], [98, -7], [98, 6], ...bend([102, 18], [96, 25], [80, 24]), [84, 6]]), P.iron, { bevel: 1.6, base: 1, paint: (a, s) => (s > 17 ? (s > 21 ? P.iron[4] : P.iron[3]) : null) });
  grip(part, 14, 30, 3.8, P.leather, 6);
  return g;
}

function bearded() {
  const { g, part } = start('rare');
  haft(part, 8, 106, 2.2, P.wood);
  const back = (p) => rot(p.map(([a, s]) => [a - 12, s * 0.92]));
  shape(part, back([[84, -4], [96, -4], [94, -10], [90, -21], [87, -10]]), P.steel);
  shape(part, back([[98, -5], [98, 5], ...bend([106, 14], [112, 26], [106, 30]), ...bend([106, 30], [84, 34], [62, 24]), ...bend([72, 20], [82, 16], [84, 5]), [84, -5]]), P.steel, { bevel: 1.6, paint: (a, s, x, y, d) => (s > 24.4 - Math.abs(a - 76) * 0.12 ? P.steel[4] : Math.abs(a - 79) < 1 && s > 6 && s < 18 ? P.gold[3] : null) });
  shape(part, rot([[102, -4], [113, 0], [102, 4]]), P.steel);
  grip(part, 10, 34, 3.6, ['#1c2c60', '#2c4484', '#4464ac', '#6c90cc', '#fff'], 7);
  return g;
}

function brutal() {
  const { g, part } = start('superrare');
  haft(part, 10, 104, 3, P.dark);
  const near = (p) => rot(p.map(([a, s]) => [a - 14, s * 0.94]));
  shape(part, near([[74, -8], [104, -10], [116, 2], [110, 10], [112, 24], [104, 22], [100, 34], [92, 29], [84, 37], [78, 29], [66, 32], [70, 20], [62, 14], [72, 8]]), P.iron, { bevel: 2.2, base: 1, paint: (a, s, x, y, d) => (d > 2.2 && ((Math.abs(a - 76 - s * 0.4) < 0.9 && s > 6) || (Math.abs(a - 68) < 0.8 && s > 16)) ? P.iron[0] : null) });
  shape(part, near([[78, -8], [86, -18], [88, -8]]), P.iron);
  shape(part, near([[92, -9], [102, -20], [102, -9]]), P.iron);
  for (const p of [[66, 0], [84, 0]]) ball(part, ...at(...p), 2.2, P.red);
  grip(part, 14, 40, 4.4, P.red, 9);
  shape(part, rot([[2, 0], [10, -6], [15, 0], [10, 6]]), P.iron);
  return g;
}

function titan() {
  const { g, part } = start('legendary');
  const stone = ['#3e3434', '#66584e', '#8e7e6a', '#b8a688', '#e8dcb8'];
  haft(part, 8, 112, 3, stone, { paint: (t) => ((t * 12) % 1 < 0.14 ? P.gold[2] : null) });
  for (const f of [(p) => p, flip]) shape(part, rot(f([[75, 3], [75, 9], ...bend([64, 18], [84, 33], [104, 18]), [93, 9], [93, 3]])), stone, {
    bevel: 1.6, paint: (a, s) => { const q = Math.abs(s); return q > 21.5 - Math.abs(a - 84) * 0.35 ? (s < 0 ? P.gold[4] : P.gold[3]) : (q > 11 && q < 17 && (Math.abs(a - 84) < 1.1 || Math.abs(q - 14 - (a - 84) * 0.6) < 0.9 && Math.abs(a - 84) < 5) ? P.amber[3] : null); }
  });
  shape(part, rot([[72, -3.6], [98, -3.6], [98, 3.6], [72, 3.6]]), P.gold);
  ball(part, ...at(86, 0), 3.4, P.amber);
  shape(part, rot([[98, -5], [114, 0], [98, 5]]), P.gold);
  shape(part, rot([[4, -5], [12, -5], [12, 5], [4, 5]]), P.gold);
  return g;
}

function starforge() {
  const { g, part } = start('divine');
  haft(part, 8, 90, 2.2, P.pale, { paint: (t) => ((t * 8) % 1 < 0.18 ? P.gold[3] : null) });
  shape(part, rot([...bend([106, -12], [112, 36], [56, 32], 22), ...bend([56, 32], [84, 24], [87, -8], 22)]), P.blue, {
    paint: (a, s, x, y, d) => {
      const outer = a * 0.7 + s * 0.72 > 62;
      if (outer && d < 1.3) return P.fire[4];
      if (outer && d < 2.6) return P.fire[3];
      if (outer && d < 3.6) return P.fire[2];
      return (x * 7 + y * 11) % 23 === 0 ? '#ffffff' : d < 1.4 ? P.blue[2] : '#22305c';
    }
  });
  shape(part, star(...at(82, 0), 11, 4.2, 4), P.pale, { bevel: 1 });
  ball(part, ...at(82, 0), 2.6, P.fire);
  shape(part, rot([[2, 0], [9, -6], [16, 0], [9, 6]]), P.gold);
  return g;
}

const nock = (part, t0, t1, col) => part((a, s, x, y) => {
  const [x0, y0] = t0, [x1, y1] = t1, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
  const t = ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / L / L, d = Math.abs((x + 0.5 - x0) * dy - (y + 0.5 - y0) * dx) / L;
  if (t >= 0 && t <= 1 && d < 0.72) return col;
});
const limbs = (part, pts, w, pal, o) => { for (const m of [pts, mirror(pts, 63)]) rod(part, rot(m), w, pal, o); };

function shortbow() {
  const { g, part } = start('common');
  nock(part, at(24, 10), at(102, 10), '#e8dcc0');
  limbs(part, bend([63, -20], [92, -20], [104, 12]), (t) => 2.8 - t * 1.2, P.wood);
  grip2(part, 63, -20, 8, 3.4, P.leather);
  return g;
}

function grip2(part, a0, s0, len, w, pal) {
  part((a, s) => {
    if (Math.abs(a - a0) > len || Math.abs(s - s0) > w * 1.3) return;
    if (((a - a0) % 4 + 4) % 4 < 1.4) return pal[1];
    return s < s0 - 1 ? pal[4] : s < s0 + 2 ? pal[3] : pal[2];
  }, WINE);
}

function longbow() {
  const { g, part } = start('common');
  const w = ['#4a3020', '#7a4e24', '#a87434', '#d09c50', '#f0cc84'];
  nock(part, at(13, 5), at(113, 5), '#f0e8d0');
  limbs(part, bend([63, -11], [96, -11], [114, 6]), (t) => 2.5 - t * 1.1, w, { paint: (t) => (Math.abs(t - 0.45) < 0.045 || Math.abs(t - 0.75) < 0.04 ? '#e4ded0' : null) });
  grip2(part, 63, -11, 11, 3.2, P.green);
  return g;
}

function composite() {
  const { g, part } = start('rare');
  nock(part, at(25, 6), at(101, 6), '#e8f0ff');
  limbs(part, [...bend([63, -14], [80, -24], [92, -8]), ...bend([93, -6], [98, 8], [110, 0])], (t) => 3.3 - t * 1.6, P.wood, { paint: (t, q) => (t > 0.8 ? (q > 0 ? P.bone[4] : P.bone[2]) : Math.abs(q) < 0.32 ? P.bone[3] : null) });
  grip2(part, 63, -14, 7, 4, P.blue);
  return g;
}

function windbow() {
  const { g, part } = start('superrare');
  nock(part, at(20, 13), at(106, 13), '#d8fff0');
  for (const m of [(p) => p, (p) => mirror(p, 63)]) for (let i = 2; i >= 0; i--) {
    const a0 = 70 + i * 9, s0 = [-17, -15, -10][i], k = 1 - i * 0.16;
    shape(part, rot(m([[a0 - 5, s0 + 2], ...bend([a0 - 5, s0 + 2], [a0 - 3, s0 - 12 * k], [a0 + 17 * k, s0 - 17 * k]), ...bend([a0 + 17 * k, s0 - 17 * k], [a0 + 14 * k, s0 - 6], [a0 + 9, s0 + 4])])), P.teal, { bevel: 1.1, base: 3 });
  }
  limbs(part, bend([63, -18], [94, -20], [107, 14]), (t) => 2.6 - t * 1.2, P.green);
  ball(part, ...at(63, -18), 3.6, P.teal);
  return g;
}

function stormbow() {
  const { g, part } = start('legendary');
  nock(part, at(21, 12), at(105, 12), '#8ce8ff');
  limbs(part, [[63, -18], [78, -23], [76, -12], [94, -14], [91, -2], [108, 14]], (t) => 2.9 - t * 1.4, ['#7c4a10', '#d08c18', '#f8c830', '#ffe868', '#fffbd0']);
  shape(part, rot([[54, -20], [63, -27], [72, -20], [63, -11]]), P.blue);
  return g;
}

function skybow() {
  const { g, part } = start('divine');
  const band = ['#8cf4c4', '#94e4fa', '#c0b0ff', '#ffb4e4'], deep = ['#38c0a0', '#3ca4d8', '#8068dc', '#cc60b8'];
  nock(part, at(22, 14), at(104, 14), '#ffffff');
  limbs(part, bend([63, -21], [98, -24], [105, 16], 20), (t) => 4.4 - t * 3.4, P.pale, { paint: (t, q) => { const i = Math.min(3, Math.floor(t * 4)); return q > 0.45 ? '#ffffff' : q > -0.2 ? band[i] : deep[i]; } });
  shape(part, star(...at(63, -20), 9.5, 3.4, 4), P.gold, { bevel: 1 });
  ball(part, ...at(63, -20), 2.2, P.teal);
  return g;
}

function amberbow() {
  const { g, part } = start('superrare');
  const bark = ['#2e1e1e', '#523628', '#785238', '#9c7450', '#c4a078'];
  nock(part, at(20, 11), at(106, 11), '#ffe0a0');
  rod(part, rot([[74, -18], [80, -26], [81, -31]]), 1.5, bark);
  rod(part, rot([[42, -14], [34, -18]]), 1.5, bark);
  rod(part, rot([[106, 13], [98, 6], [94, -4], [84, -10], [78, -18], [66, -17], [56, -21], [46, -15], [38, -13], [32, -3], [24, 3], [20, 13]]), (t) => 1.7 + Math.sin(t * Math.PI) * 1.9, bark, { paint: (t, q) => (q < -0.3 && (t * 17) % 1 < 0.25 ? bark[0] : null) });
  for (const [a, s, r] of [[62, -19, 4.2], [90, -7, 3], [35, -8, 2.7]]) ball(part, ...at(a, s), r, P.amber);
  shape(part, rot([[79, -29], [83, -38], [90, -33], [86, -27]]), P.green, { bevel: 1 });
  shape(part, rot([[36, -19], [28, -24], [25, -18], [31, -14]]), P.green, { bevel: 1 });
  return g;
}

function oakstaff() {
  const { g, part } = start('common');
  rod(part, [at(8, 0), at(40, 1.5), at(62, -1.5), at(82, 1), ...bend([42, 22], [48, 10], [40, 7]), ...bend([39, 7], [28, 7], [31, 17])], (t) => 2.6 + Math.sin(t * 20) * 0.35, P.wood, { paint: (t, q) => ((t * 11) % 1 < 0.12 && q < 0.3 ? P.wood[1] : null) });
  rod(part, [[41, 23], [48, 22]], 1.3, P.wood);
  shape(part, [[47, 22], ...bend([49, 16], [55, 13], [59, 14]), ...bend([59, 14], [57, 22], [50, 24])], P.green, { bevel: 1 });
  grip(part, 34, 50, 4, P.leather, 5);
  return g;
}

function sapphirestaff() {
  const { g, part } = start('rare');
  haft(part, 6, 88, 2.1, P.wood);
  for (const f of [(p) => p, flip]) rod(part, rot(f([...bend([84, 0], [86, -13], [98, -11]), [104, -7]])), 1.7, P.steel);
  shape(part, rot([[84, 0], [98, -7.5], [110, -6], [121, 0], [110, 6], [98, 7.5]]), P.blue, { bevel: 0, paint: (a, s) => (s < 0 ? (a > 109 ? P.blue[4] : a > 97 ? P.blue[3] : P.blue[2]) : (a > 109 ? P.blue[2] : a > 97 ? P.blue[1] : P.blue[0])) });
  shape(part, rot([[78, -5], [86, -6], [86, 6], [78, 5]]), P.steel);
  shape(part, rot([[4, -4], [12, -4], [12, 4], [4, 4]]), P.steel);
  return g;
}

function moonscepter() {
  const { g, part } = start('rare');
  haft(part, 14, 80, 2, P.pale, { paint: (t) => ((t * 6) % 1 < 0.16 ? P.blue[2] : null) });
  part((a, s, x, y) => {
    const X = x + 0.5 - 45, Y = y + 0.5 - 18, d = Math.hypot(X, Y), e = Math.hypot(X - 4.2, Y + 4.2);
    if (d > 14 || e < 10.4) return;
    return d > 12.2 ? (X + Y < 0 ? '#ffffff' : P.pale[2]) : e < 12 ? P.pale[1] : X + Y < 6 ? P.pale[3] : P.pale[2];
  }, WINE);
  ball(part, 49.5, 13.5, 4.4, P.blue);
  shape(part, rot([[76, -6], [82, -4], [82, 4], [76, 6], [72, 0]]), P.pale);
  shape(part, rot([[6, 0], [13, -5], [19, 0], [13, 5]]), P.blue);
  return g;
}

function emberstaff() {
  const { g, part } = start('superrare');
  const char = ['#1c1418', '#342428', '#50383a', '#725252', '#a07870'];
  const fl = (k, pal) => shape(part, [[45 - 9 * k, 20 + 3 * k], ...bend([45 - 11 * k, 16], [45 - 9 * k, 16 - 8 * k], [45 - 4 * k, 17 - 13 * k]), [45 - 1 * k, 17 - 8 * k], ...bend([45 + 1 * k, 17 - 9 * k], [45 + 2 * k, 17 - 14 * k], [45 + 7 * k, 17 - 16 * k]), ...bend([45 + 6 * k, 17 - 9 * k], [45 + 13 * k, 17 - 3 * k], [45 + 8 * k, 20 + 4 * k]), [45, 21 + 7 * k]], pal, { bevel: 0, ink: k === 1 ? '#5c1420' : pal[2], base: 2 });
  fl(1, P.fire);
  fl(0.62, [0, 0, P.fire[3], P.fire[3], P.fire[3]]);
  fl(0.3, [0, 0, P.fire[4], P.fire[4], P.fire[4]]);
  rod(part, [at(6, 0), at(36, -1.5), at(58, 1.5), at(80, 0)], 2.6, char, { paint: (t, q) => (Math.abs(q + 0.1 - Math.sin(t * 24) * 0.4) < 0.24 && t > 0.3 ? P.fire[2] : null) });
  for (const f of [(p) => p, flip]) rod(part, rot(f([...bend([78, 0], [76, -14], [92, -16]), [102, -12]])), (t) => 2.4 - t * 1.4, char);
  return g;
}

function sagestaff() {
  const { g, part } = start('legendary');
  haft(part, 6, 78, 2.3, ['#241c40', '#3c3068', '#5a4a90', '#8472b8', '#beb0e0'], { paint: (t) => ((t * 5) % 1 < 0.14 ? P.gold[3] : null) });
  const ring = (rx, ry, th, pal) => part((a, s, x, y) => {
    const X = x + 0.5 - 45, Y = y + 0.5 - 18, c = Math.cos(th), n = Math.sin(th), u = (X * c + Y * n) / rx, v = (-X * n + Y * c) / ry, d = Math.hypot(u, v);
    if (Math.abs(d - 1) * Math.min(rx, ry) > 1.25) return;
    return X + Y < 0 ? pal[4] : pal[2];
  }, WINE);
  ring(14, 14, 0, P.gold);
  ball(part, 45, 18, 5.4, P.blue);
  ring(13, 4.6, -0.4, P.gold);
  part((a, s, x, y) => { const d = Math.hypot(x + 0.5 - 45, y + 0.5 - 18); if (d > 5.4 || y > 18) return; const l = 36 - x - y + 27; return Math.hypot(x + 0.5 - 43, y + 0.5 - 16) < 1.6 ? P.blue[4] : l > 2 ? P.blue[3] : P.blue[2]; });
  for (const [x, y] of [[45, 4], [59, 18], [31, 18]]) ball(part, x, y, 2, P.red);
  shape(part, rot([[72, -7], [80, -5], [80, 5], [72, 7], [68, 0]]), P.gold);
  shape(part, rot([[2, 0], [8, -5], [14, 0], [8, 5]]), P.gold);
  return g;
}

function aurorascepter() {
  const { g, part } = start('divine');
  const band = ['#38c0a0', '#8cf4c4', '#94e4fa', '#c0b0ff', '#ffb4e4'];
  haft(part, 8, 84, 2.2, P.pale, { paint: (t) => ((t * 7) % 1 < 0.15 ? P.gold[2] : null) });
  rod(part, rot(Array.from({ length: 30 }, (_, i) => [24 + i * 1.9, Math.sin(i * 0.42) * 9])), 1.6, P.teal, { ink: '#2a2c54', paint: (t, q) => band[Math.min(4, Math.floor(t * 5))] });
  part((a, s) => (a > 34 && a < 76 && Math.abs(s) < 2.8 && Math.floor((a - 24) / 1.9 * 0.42 / Math.PI + 0.5) % 2 === 1 ? (s < -0.6 ? P.pale[4] : s < 1.4 ? P.pale[3] : P.pale[1]) : null));
  for (const f of [(p) => p, flip]) for (const [x, y, z] of [[80, -26, 74], [92, -25, 82], [104, -19, 90]]) shape(part, rot(f([[80, -2], ...bend([z, -8], [z, -18], [x, y]), ...bend([x, y], [x - 3, -10], [90, -3])])), P.gold, { bevel: 1.1, base: 3 });
  shape(part, rot([[84, 0], [98, -7], [120, 0], [98, 7]]), P.teal, { bevel: 0, paint: (a, s) => (s < 0 ? (a > 98 ? '#ffffff' : band[2]) : (a > 98 ? band[4] : band[3])) });
  shape(part, rot([[2, 0], [9, -5], [15, 0], [9, 5]]), P.gold);
  return g;
}

function borealscepter() {
  const { g, part } = start('legendary');
  haft(part, 8, 84, 2.3, ['#54667c', '#8098ac', '#b0c8d4', '#dceaf0', '#ffffff'], { paint: (t, q) => ((t * 9) % 1 < 0.13 && q < 0.4 ? '#54667c' : null) });
  const c = at(91, 0);
  for (const ink of ['#22305c', null]) for (let i = 0; i < 6; i++) {
    const t = -Math.PI / 4 + i * Math.PI / 3, far = (k) => [c[0] + Math.cos(t) * k, c[1] + Math.sin(t) * k];
    if (i === 3) continue;
    rod(part, [far(3), far(15.5)], 1.2, P.blue, { ink });
    for (const z of [0.9, -0.9]) rod(part, [far(9.5), [far(9.5)[0] + Math.cos(t + z) * 5, far(9.5)[1] + Math.sin(t + z) * 5]], 0.9, P.blue, { ink });
  }
  shape(part, star(c[0], c[1], 5.6, 4.6, 6, -Math.PI / 4), P.violet, { bevel: 1.4 });
  shape(part, rot([[70, -5], [77, -5], [77, 5], [70, 5]]), P.gold);
  shape(part, rot([[2, 0], [9, -5], [15, 0], [9, 5]]), P.blue);
  return g;
}

const DRAW = {
  vigilia_1: () => vigil(1),
  vigilia_2: () => vigil(2),
  vigilia_3: () => vigil(3),
  vigilia_4: () => vigil(4),
  vigilia_5: () => vigil(5),
  vigilia_6: () => vigil(6),
  espada_alvorada: () => vigil(7),
  espada_treino: training,
  espada_ferro: iron,
  espada_aco: worn,
  lamina_rubra: crimson,
  espada_cristal: crystal,
  lamina_aurora: aurora,
  adaga_ferro: knife,
  punhal_sombra: stiletto,
  adaga_vibora: viper,
  presa_noturna: fang,
  adaga_eclipse: eclipse,
  adaga_mare: tide,
  machado_lenhador: felling,
  machado_guerra: bearded,
  machado_brutal: brutal,
  machado_tita: titan,
  machado_forja_estelar: starforge,
  arco_curto: shortbow,
  arco_longo: longbow,
  arco_composto: composite,
  arco_vento: windbow,
  arco_tempestade: stormbow,
  arco_celestial: skybow,
  arco_ambar: amberbow,
  cajado_carvalho: oakstaff,
  cajado_safira: sapphirestaff,
  cetro_lunar: moonscepter,
  cajado_brasa: emberstaff,
  cajado_sabio: sagestaff,
  cetro_aurora: aurorascepter,
  cetro_boreal: borealscepter
};

module.exports = { size: S, ids: Object.keys(DRAW), draw: (id) => DRAW[id]() };
