'use strict';
global.window=global;require('./coast.js');require('./prefectures.js');require('./map-cartography.js');
const result=(()=>{
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const bbox=r=>r.reduce((b,q)=>[Math.min(b[0],q[0]),Math.min(b[1],q[1]),Math.max(b[2],q[0]),Math.max(b[3],q[1])],[Infinity,Infinity,-Infinity,-Infinity]);
function inside(p,r){let a=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [x,y]=r[i],[u,v]=r[j];if((y>p[1])!==(v>p[1])&&p[0]<(u-x)*(p[1]-y)/(v-y)+x)a=!a}return a}
const prepared=r=>({r,b:bbox(r)}),hit=(p,x)=>p[0]>=x.b[0]&&p[0]<=x.b[2]&&p[1]>=x.b[1]&&p[1]<=x.b[3]&&inside(p,x.r);
const contains=(p,rs)=>rs.reduce((v,r)=>v^Number(hit(p,r)),0)===1;
const pref=Object.entries(window.PREFECTURE_SHAPES).map(([n,rs])=>[n,rs.map(prepared)]);
const land=window.PREFECTURE_NATIONAL_RINGS.map(prepared),lakes=[...window.PREFECTURE_LAKE_RINGS,window.MAP_HAMANA_WATER_RING].map(prepared);
const owner=p=>pref.filter(([n,rs])=>contains(p,rs)).map(([n])=>n),isLand=p=>contains(p,land)&&!contains(p,lakes),info=window.PREFECTURE_GEOMETRY_INFO;
assert(pref.length===47&&info.sharedArcs===95&&info.zeroAreaRingsExcluded===3&&info.sourcePoints===59565,'source topology counts');
for(const [name,x,y] of [["北海道",141.347449,43.064359],["青森県",140.740054,40.824294],["岩手県",141.152667,39.70353],["宮城県",140.872183,38.268737],["秋田県",140.103356,39.718175],["山形県",140.362533,38.240127],["福島県",140.466754,37.750146],["茨城県",140.446796,36.341817],["栃木県",139.883526,36.56575],["群馬県",139.060917,36.391205],["埼玉県",139.647804,35.857771],["千葉県",140.123179,35.604563],["東京都",139.691648,35.689185],["神奈川県",139.642347,35.447505],["新潟県",139.022728,37.901699],["富山県",137.211302,36.695274],["石川県",136.62555,36.594729],["福井県",136.221641,36.06522],["山梨県",138.568985,35.665102],["長野県",138.180972,36.651282],["岐阜県",136.722204,35.39116],["静岡県",138.383057,34.976987],["愛知県",136.906698,35.180247],["三重県",136.50861,34.730547],["滋賀県",135.868588,35.004532],["京都府",135.7531135,35.0209962],["大阪府",135.518992,34.686492],["兵庫県",135.183087,34.69128],["奈良県",135.832745,34.685296],["和歌山県",135.16795,34.224806],["鳥取県",134.238258,35.503463],["島根県",133.05083,35.472248],["岡山県",133.934414,34.66132],["広島県",132.459595,34.396033],["山口県",131.470755,34.185648],["徳島県",134.559293,34.065732],["香川県",134.04297,34.34014],["愛媛県",132.76585,33.841649],["高知県",133.530887,33.55969],["福岡県",130.418228,33.606767],["佐賀県",130.298822,33.249367],["長崎県",129.873037,32.744542],["熊本県",130.742345,32.790385],["大分県",131.612674,33.2382],["宮崎県",131.423855,31.91109],["鹿児島県",130.557906,31.560219],["沖縄県",127.681115,26.211538]]){const p=[x,y];assert(owner(p).length===1&&owner(p)[0]===name,'wrong prefecture: '+name+' '+owner(p));assert(isLand(p),'capital not land '+name)}
for(const [name,x,y] of [['東京湾',139.81,35.47],['相模湾',139.45,35.05],['琵琶湖',136.10,35.23],['霞ヶ浦',140.40,36.04],['宍道湖',132.92,35.44],['浜名湖',137.60,34.77],['日本海',134,38],['朝鮮半島',129.07,35.18]])assert(!isLand([x,y]),name+' shown as land');
for(const [name,x,y] of [['北海道',148,45.15],['北海道',145.88,44.12],['北海道',146.71,43.80],['新潟県',138.36,38.03],['長崎県',129.32,34.42],['兵庫県',134.89,34.34],['香川県',134.28,34.49],['東京都',153.98,24.29]])assert(owner([x,y]).includes(name)&&isLand([x,y]),'island missing '+name+' '+x);
let checks=0;for(let x=123.017;x<149;x+=.2)for(let y=24.013;y<45.6;y+=.2){const p=[x,y],o=owner(p),n=contains(p,land);assert(o.length<=1,'overlap '+p+' '+o);assert(n===(o.length===1),'national outline disagrees with prefectures '+p);checks++}
return {prefectures:pref.length,capitals:47,sharedArcs:info.sharedArcs,landRings:land.length,lakes:lakes.length,gridChecks:checks,vertices:pref.reduce((s,[n,rs])=>s+rs.reduce((a,r)=>a+r.r.length,0),0)};
})();
console.log('PASS: original prefecture topology',JSON.stringify(result));
