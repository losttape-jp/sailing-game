'use strict';
// ============================================================
//  エンジン：状態・乱数・効果・年の進行
// ============================================================

const STATS  = {health:'健康', smarts:'頭の良さ', looks:'容姿', happy:'幸福度'};
const TRAITS = {social:'社交性', diligent:'真面目さ', curious:'好奇心', kind:'優しさ', confident:'自信', rebel:'反抗心'};
const SKILLS = {sport:'運動', music:'音楽', art:'絵・美術', reading:'読書・文章', math:'数理', lang:'語学', craft:'ものづくり', cook:'料理', tech:'機械・IT'};
const SEASON_ORDER = {'正月':0,'春':1,'夏':2,'秋':3,'冬':4};

const rnd = (a,b)=> a + Math.floor(Math.random()*(b-a+1));
const pick = (a)=> a[Math.floor(Math.random()*a.length)];
const chance = (p)=> Math.random() < p;
const clamp = (v,a=0,b=100)=> Math.max(a, Math.min(b, v));
const gauss = (m,sd)=>{ let u=0,v=0; while(!u)u=Math.random(); while(!v)v=Math.random(); return m + sd*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
function wpick(arr, wf){
  const ws = arr.map(x=> Math.max(0, wf ? wf(x) : 1));
  const tot = ws.reduce((a,b)=>a+b,0);
  if(tot<=0) return null;
  let r = Math.random()*tot;
  for(let i=0;i<arr.length;i++){ r -= ws[i]; if(r<=0) return arr[i]; }
  return arr[arr.length-1];
}
function shuffle(a){ for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
const sig = (x)=> 1/(1+Math.exp(-x));

function namesFor(y){ const d = clamp(Math.floor(y/10)*10, 1900, 2020); return NAMES[d]; }
function randName(y, sex){ return pick(namesFor(y)[sex]); }

function priceAt(y){
  for(let i=0;i<PRICE.length-1;i++){
    const [y0,p0]=PRICE[i],[y1,p1]=PRICE[i+1];
    if(y<=y1) return y<=y0 ? p0 : p0 + (p1-p0)*(y-y0)/(y1-y0);
  }
  return PRICE[PRICE.length-1][1];
}
function roundNice(v){ if(v<100) return Math.round(v/10)*10; const p=Math.pow(10,Math.floor(Math.log10(v))-1); return Math.round(v/p)*p; }
function yen(s, base){ return roundNice(base*priceAt(s.year)); }
function fmtYen(v){
  const neg=v<0; v=Math.abs(Math.round(v));
  let t;
  if(v>=10000){ const m=v/10000; t = (m>=100? Math.round(m) : Math.round(m*10)/10) + '万円'; }
  else t = v.toLocaleString('ja-JP') + '円';
  return (neg?'-':'') + t;
}
function eraName(y){
  if(y>=2020) return '令和'+(y-2018)+'年';
  if(y===2019) return '平成31年／令和元年';
  if(y>=1990) return '平成'+(y-1988)+'年';
  if(y===1989) return '昭和64年／平成元年';
  return '昭和'+(y-1925)+'年';
}

// ---------- 家族のアクセス ----------
const fam = (s,id)=> s.fam.find(m=>m.id===id);
const fa = (s)=> fam(s,'father');
const mo = (s)=> fam(s,'mother');
const present = (m)=> m && m.alive && m.home && m.born!==false;
const hasF = (s)=> present(fa(s));
const hasM = (s)=> present(mo(s));
const parentsHome = (s)=> s.fam.filter(m=> (m.kind==='parent'||m.kind==='step') && present(m));
const aParent = (s)=> pick(parentsHome(s)) || null;
const sibs = (s)=> s.fam.filter(m=> m.kind==='sib' && m.alive && m.born);
const sibsHome = (s)=> sibs(s).filter(m=>m.home);
const olderSibs = (s)=> sibs(s).filter(m=> m.by < s.birthYear || (m.by===s.birthYear && m.older));
const youngerSibs = (s)=> sibs(s).filter(m=> !(m.by < s.birthYear || (m.by===s.birthYear && m.older)));
const gps = (s)=> s.fam.filter(m=> m.kind==='gp' && m.alive);
const gpsHome = (s)=> gps(s).filter(m=>m.home);
const ageOf = (s,m)=> s.year - m.by;
const urban = (s)=> s.area==='city' || s.area==='suburb';
const rural = (s)=> s.area==='farm' || s.area==='fishing' || s.area==='mountain';
const boy = (s)=> s.sex==='m';
const kansai = (s)=> ['大阪府','兵庫県','京都府','奈良県','和歌山県','滋賀県'].includes(s.pref);
function hasPol(s,p){ return parentsHome(s).some(m=>m.policy===p); }
function hasPers(s,p){ return parentsHome(s).some(m=>m.pers===p); }
function whoPol(s,p){ return parentsHome(s).find(m=>m.policy===p); }
function whoPers(s,p){ return parentsHome(s).find(m=>m.pers===p); }
function gpDesc(m){ const g=GP_PERS.find(p=>p.id===m.pers); if(!g) return ''; return (g.id==='oldschool' && m.by>1935) ? '昔の苦労話をよくする、筋の通った人' : g.d; }
function persName(id){ const p=PERSONALITIES.find(x=>x.id===id)||GP_PERS.find(x=>x.id===id)||SIB_PERS.find(x=>x.id===id); return p?p.n:''; }
function polName(id){ const p=POLICIES.find(x=>x.id===id); return p?p.n:''; }

function call(s, m){
  if(typeof m==='string') m = fam(s,m);
  if(!m) return '';
  if(m.callName) return m.callName;
  if(m.id==='father') return s.callF;
  if(m.id==='mother') return s.callM;
  if(m.kind==='step') return m.name + 'さん';
  if(m.kind==='sib'){
    const older = olderSibs(s).includes(m);
    if(older){
      const same = olderSibs(s).filter(x=>x.sex===m.sex);
      const base = m.sex==='m' ? 'お兄ちゃん' : 'お姉ちゃん';
      return same.length>1 ? m.name + (m.sex==='m'?'兄ちゃん':'姉ちゃん') : base;
    }
    return m.name;
  }
  if(m.kind==='gp'){
    const base = m.sex==='m' ? 'おじいちゃん' : 'おばあちゃん';
    if(m.home) return base;
    const same = gps(s).filter(x=>x.sex===m.sex);
    return same.length>1 ? (m.side==='f'?'父方の':'母方の') + base : base;
  }
  return m.name;
}
const CF = (s)=> call(s,'father');
const CM = (s)=> call(s,'mother');
const CP = (s)=>{ const p=parentsHome(s); if(!p.length) return gpsHome(s).length? call(s,gpsHome(s)[0]) : '家の人'; return call(s, p.find(x=>x.sex==='f') || p[0]); };
function relLabel(r){ return r<20?'険悪': r<40?'よそよそしい': r<60?'ふつう': r<80?'仲良し':'大好き'; }
function econLabel(e){ return e<18?'貧しい': e<35?'苦しい': e<55?'ふつう': e<75?'ゆとりがある':'裕福'; }
function atmosLabel(a){ return a<25?'冷え切っている': a<42?'ぎくしゃくしている': a<60?'ふつう': a<80?'あたたかい':'笑い声が絶えない'; }
function harmLabel(a){ return a<20?'離婚寸前': a<40?'不仲': a<60?'ふつう': a<80?'仲が良い':'おしどり夫婦'; }

// ---------- 効果 ----------
function fx(s, label, v){ s._fx[label] = (s._fx[label]||0) + v; }
function extra(s, t){ s._extra.push(t); }
function S(s, o){
  for(const k in o){
    let v = o[k]; if(!v) continue;
    if(k==='money'){ M(s,v); continue; }
    let obj, label;
    if(k in STATS){ obj=s.st; label=STATS[k]; }
    else if(k in TRAITS){ obj=s.t; label=TRAITS[k]; }
    else if(k in SKILLS){
      obj=s.sk; label=SKILLS[k];
      if(v>0 && s.talents.includes(k)) v = v*1.7;
    } else continue;
    const before = obj[k];
    // 端に近いほど変化しにくい（個性がばらけるように）
    if(k in TRAITS || k==='smarts' || k==='looks'){
      v *= 0.75;
      v *= v>0 ? Math.max(0.08,(100-before)/55) : Math.max(0.08,before/55);
    } else if(k in SKILLS && v>0){ v *= Math.max(0.15,(100-before)/70); }
    obj[k] = clamp(before + v);
    const real = obj[k]-before;
    if(Math.abs(real)>=0.5) fx(s,label,real);
    if(k in SKILLS && s.talents.includes(k) && !s.found[k] && obj[k]>=16){
      s.found[k]=true;
      extra(s, `✨ 才能の芽：${s.name}には「${TALENTS[k]}」の才能があるようだ。`);
      L(s, `${TALENTS[k]}の才能が芽を出す`, 2);
    }
  }
}
function M(s, base){ const v = yen(s, base); s.money = Math.max(0, s.money + v); fx(s,'所持金', v); return v; }
function R(s, who, d){
  let list = [];
  if(who==='parents') list = parentsHome(s);
  else if(who==='gp') list = gpsHome(s).length? gpsHome(s) : gps(s);
  else if(who==='sibs') list = sibsHome(s);
  else if(typeof who==='object' && who) list=[who];
  else { const m = fam(s,who); if(m) list=[m]; }
  for(const m of list){
    if(!m.alive) continue;
    let dd = d;
    if(d>0 && m.pers==='doting') dd*=1.3;
    if(d<0 && m.pers==='temper') dd*=1.3;
    const b=m.rel; m.rel = clamp(m.rel+dd);
    if(Math.abs(m.rel-b)>=0.5) fx(s, call(s,m)+'との仲', m.rel-b);
  }
}
function A(s,d){ const b=s.home.atmos; s.home.atmos=clamp(b+d); if(Math.abs(s.home.atmos-b)>=0.5) fx(s,'家の雰囲気', s.home.atmos-b); }
function E(s,d){ const b=s.home.econ; s.home.econ=clamp(b+d,2,98); if(Math.abs(s.home.econ-b)>=0.5) fx(s,'家計', s.home.econ-b); }
function HM(s,d){ s.home.harmony = clamp(s.home.harmony+d); }
function L(s, text, imp=2){ s.log.push({age:s.age, year:s.year, text, imp}); }
function H(s, k, v){ s.hab[k] = v; }
function Hadd(s,k,d,lo=-2,hi=3){ s.hab[k] = clamp((s.hab[k]||0)+d, lo, hi); }
function flag(s,k,v=true){ s.flags[k]=v; }
const F = (s,k)=> s.flags[k];
function pend(s, id, at, ctx={}){ s.pending.push({id, at, ctx}); }
// 今年のうちに続きの出来事を差し込む（季節順を守る）
function insertNext(s, id, season){
  const e = EVMAP[id]; if(!e || !s.queue) return;
  const se = season || e.season || '春';
  let i = (s.qi||0) + 1;
  while(i < s.queue.length && SEASON_ORDER[s.queue[i].season] <= SEASON_ORDER[se]) i++;
  s.queue.splice(i, 0, {id, ctx: e.pre ? e.pre(s) : {}, season: se});
}

let FID = 1;
function addFriend(s, opt={}){
  const sex = opt.sex || (chance(s.age<10?0.8:0.65) ? s.sex : (s.sex==='m'?'f':'m'));
  const f = {
    id: 'fr'+(s.fidSeq++), name: opt.name || randName(s.birthYear, sex), sur: pick(SURNAMES), sex,
    close: opt.close ?? rnd(35,55), since: s.age,
    tag: opt.tag || pick(['明るい','おとなしい','おもしろい','しっかり者の','やんちゃな','優しい','ちょっと変わった','頭のいい','足の速い','絵のうまい','おしゃべりな','マイペースな']),
    where: opt.where || (s.school.stage + s.school.name),
  };
  s.friends.push(f);
  fx(s, '友達', 1);
  return f;
}
const frOf = (s,id)=> s.friends.find(f=>f.id===id);
function bestFriend(s){ if(!s.friends.length) return null; return s.friends.reduce((a,b)=> b.close>a.close?b:a); }
function aFriend(s){ return s.friends.length ? pick(s.friends) : null; }
function FR(s, f, d){ if(!f) return; if(typeof f==='string') f=frOf(s,f); if(!f) return; f.close=clamp(f.close+d); fx(s, f.name+'との仲', d); }
function die(s, cause){ s.dead = {cause, age:s.age, year:s.year}; L(s, `${cause}により死去`, 3); }

function setSchool(s, stage, name, rank, keepFriends=false){
  const oldKey = s.school.stage + s.school.name;
  s.school.stage = stage; s.school.name = name; if(rank!=null) s.school.rank = rank;
  // 学校が変わると友達との距離が開く（同じ学校に上がる友達は残る）
  for(const f of s.friends){
    if(keepFriends && f.where===oldKey && chance(0.8)) f.where = stage+name;
    else if(f.where!==stage+name) f.close -= rnd(8,22);
  }
}
function gradeLabel(s){
  const a=s.age, st=s.school.stage;
  if(st==='elem') return `小学${clamp(a-5,1,6)}年生`;
  if(st==='junior') return `中学${clamp(a-11,1,3)}年生`;
  if(st==='high') return `高校${clamp(a-14,1,3)}年生`;
  if(st==='kinder') return '幼稚園児';
  if(st==='nursery') return '保育園児';
  if(st==='univ') return `大学${clamp(a-17-(s.flags.ronin?1:0),1,4)}年生`;
  if(st==='tandai') return '短大生';
  if(st==='senmon') return '専門学校生';
  if(st==='ronin') return '浪人生';
  if(st==='work') return '社会人（'+(s.job||'仕事')+'）';
  if(st==='home') return a<3?'乳幼児':'家で過ごす';
  if(st==='futoko') return '不登校';
  return '';
}
function devScore(s){ return Math.round(30 + s.school.perf*0.45); }
function calcPerf(s){
  const base = s.st.smarts*0.6 + s.t.diligent*0.25 + (s.hab.study||0)*6 + (F(s,'juku')?5:0) - (s.hab.game>1?4:0) - (s.hab.phone>1?4:0) + (s.hab.reading||0)*2;
  return clamp(base + gauss(0,4) - 8);
}
function examPass(s, req){ return Math.random() < sig((s.school.perf - req)/5); }

// ---------- 新しい人生 ----------
function newLife(){
  const s = {v:1};
  s.birthYear = rnd(1950, 2024);
  s.year = s.birthYear; s.age = 0;
  const pr = wpick(PREFS, p=> p[2] * ((s.birthYear<1970 && !p[3]) ? 1.4 : 1));
  s.pref = pr[0]; s.region = pr[1]; s.snowy = pr[4]; s.coastal = pr[5]; s.bigPref = pr[3];
  const old = s.birthYear < 1970;
  const aw = s.bigPref
    ? {city:45, suburb: old?14:38, town:10, farm: old?18:5, fishing: s.coastal?(old?6:2):0, mountain:3}
    : {city:0, suburb: old?4:16, town:38, farm: old?40:22, fishing: s.coastal?(old?12:6):0, mountain: old?12:8};
  s.area = wpick(Object.keys(aw), k=>aw[k]);
  s.areaDesc = pick(AREA_TYPES[s.area].desc);
  s.townName = pick(['桜ヶ丘','緑町','東','西','中央','北','南','旭','若葉','青葉','栄','本町','山手','川辺','松原','柳町','港','城東','春日','向陽','白山','宮前','新町','泉']);
  s.sex = chance(0.512) ? 'm' : 'f';
  s.surname = s.pref==='沖縄県' && chance(0.7) ? pick(['比嘉','金城','大城','宮城','新垣','島袋','玉城','上原','知念','照屋']) : pick(SURNAMES);
  s.name = randName(s.birthYear, s.sex);
  s.month = rnd(1,12);
  s.day = rnd(1,28);
  const con = wpick(CONSTITUTIONS, c=>c.w);
  s.con = con.id; s.conName = con.n; s.conBase = rnd(con.h[0], con.h[1]);
  s.temper = pick(TEMPERAMENTS);
  s.build = wpick(['小柄','ふつう','大柄'], x=> x==='ふつう'?3:1);
  const tk = shuffle(Object.keys(TALENTS));
  s.talents = tk.slice(0, chance(0.35)?2:1);
  if(chance(0.08)) s.talents = [];
  s.found = {};
  s.st = {health: s.conBase, smarts: clamp(gauss(50,10),20,85), looks: clamp(gauss(50,12),15,90), happy: 70};
  s.t = {}; for(const k in TRAITS) s.t[k] = clamp(50 + rnd(-8,8));
  s.t.rebel = clamp(30 + rnd(-8,8));
  s.sk = {}; for(const k in SKILLS) s.sk[k] = 0;
  for(const k in s.temper.fx){ if(k in s.t) s.t[k]=clamp(s.t[k]+s.temper.fx[k]); else if(k in s.sk) s.sk[k]+=s.temper.fx[k]; }
  if(s.build==='大柄') s.sk.sport += 3;
  s.hab = {exercise:0, study:0, sleep:0, junk:0, groom:0, game:0, phone:0, reading:0, smoke:0, drink:0};
  s.money = 0;
  s.flags = {}; s.seen = {}; s.pending = []; s.log = []; s.friends = []; s.fidSeq = 1;
  s.lessons = []; s.hobbies = []; s.clubs = [];
  s.school = {stage:'home', name:'', rank:50, perf:50, bullied:0};
  s.love = null; s.exes = [];
  s.pet = null;
  s.okinawaUS = s.pref==='沖縄県' && s.birthYear < 1972;
  genFamily(s);
  // 親の影響で頭の良さ
  const eduJobs = ['doctor','teacher','banker','engineer','salary_big','koumuin'];
  if(fa(s) && eduJobs.includes(fa(s).job)) s.st.smarts = clamp(s.st.smarts + rnd(2,7));
  if(mo(s) && ['nurse','teacher','career','koumuin'].includes(mo(s).job)) s.st.smarts = clamp(s.st.smarts + rnd(1,5));
  if(s.home.econ < 20) s.st.health = clamp(s.st.health - rnd(0,6));
  s._fx = {}; s._extra = [];
  s.start = snapshot(s);
  L(s, `${s.birthYear}年${s.month}月${s.day}日、${s.pref}の${AREA_TYPES[s.area].n}に生まれる`, 3);
  return s;
}

function genFamily(s){
  const y = s.birthYear;
  s.fam = [];
  const fAge = y<1975 ? rnd(24,36) : y<2000 ? rnd(26,38) : rnd(28,42);
  const mAge = clamp(fAge - rnd(-2,6), 19, 42);
  const biz = (j)=> !!j.biz;
  const jobs = FATHER_JOBS.filter(j=> (!j.y0 || y+0>=j.y0) && (!j.y1 || y<=j.y1) && (!j.pref || j.pref.includes(s.pref)));
  const fj = wpick(jobs, j=>{
    let w = (y<1975 && j.wOld) ? j.wOld : j.w;
    if(j.area){ w = j.area.includes(s.area) ? w*2.2 : (j.id==='fisher'? 0 : w*0.08); }
    if(rural(s) && ['salary_big','banker','engineer'].includes(j.id)) w*=0.3;
    if(s.area==='city' && j.id==='farmer') w=0;
    return w;
  });
  const persList = (forF)=> PERSONALITIES.filter(p=> forF || !p.onlyF);
  const pickPol = (j)=> wpick(POLICIES, p=> p.needBiz ? (j&&biz(j)?4:0) : (p.id==='tradition' ? (y<1975?3:y<1995?1.2:0.4) : (p.id==='eager' ? (urban(s)?2.2:1.3) : 1)));
  const father = {id:'father', kind:'parent', role:'父', sex:'m', name:randName(y-fAge,'m'), by:y-fAge, job:fj.id, jobName:fj.n, inc:fj.inc, stab:fj.stab, busy:fj.busy, transfer:fj.transfer||0, biz:biz(fj),
    pers: pick(persList(true)).id, policy: pickPol(fj).id, rel: 55, alive:true, home:true, health: rnd(62,92), born:true};
  let mj;
  if(father.biz && chance(0.6)) { mj = MOTHER_JOBS.find(j=>j.id==='helper'); }
  else mj = wpick(MOTHER_JOBS.filter(j=>!j.needBiz), j=> typeof j.w==='function'? j.w(y) : j.w);
  const helperName = fj.id==='farmer' ? '農作業（家の手伝い）' : fj.id==='fisher' ? '網の手入れや市場の手伝い' : fj.id==='doctor' ? '医院の受付・事務' : '家業（店）の手伝い';
  const mother = {id:'mother', kind:'parent', role:'母', sex:'f', name:randName(y-mAge,'f'), by:y-mAge, job:mj.id, jobName: mj.id==='helper'?helperName:mj.n, inc:mj.inc, busy:mj.busy,
    pers: pick(persList(false)).id, policy: pickPol(null).id, rel: 62, alive:true, home:true, health: rnd(65,92), born:true};
  if(father.policy===mother.policy && chance(0.5)) mother.policy = pickPol(null).id;
  s.fam.push(father, mother);

  // ひとり親
  const singleP = y<1980 ? 0.035 : y<2000 ? 0.06 : 0.1;
  if(chance(singleP)){
    if(chance(0.85)){
      father.home = false; father.rel = 10;
      father.absentReason = pick(['物心つく前に両親は離婚した','父親は認知だけして家には来なかった','生まれる前に家を出ていった']);
      if(y<1972 && chance(0.25)){ father.alive=false; father.absentReason='生まれた年に事故で亡くなった'; }
      if(mother.job==='housewife' || mother.job==='helper'){ const nj = wpick(MOTHER_JOBS.filter(j=>['part','office','nurse','snack','naishoku','hair'].includes(j.id)), j=>typeof j.w==='function'?j.w(y):j.w); mother.job=nj.id; mother.jobName=nj.n; mother.inc=nj.inc; mother.busy=nj.busy; }
      s.single = 'mother';
    } else {
      mother.home=false; mother.rel=10; mother.absentReason = pick(['物心つく前に両親は離婚した','生まれて間もなく家を出ていった']);
      s.single = 'father';
    }
  }

  // 呼び方
  const oldCall = y<1965;
  if(kansai(s) && chance(0.3)) { s.callF='おとん'; s.callM='おかん'; }
  else {
    s.callF = oldCall ? pick(['父ちゃん','お父ちゃん','お父さん']) : y<1990 ? pick(['お父さん','お父さん','パパ']) : pick(['お父さん','パパ','パパ']);
    s.callM = oldCall ? pick(['母ちゃん','お母ちゃん','お母さん']) : y<1990 ? pick(['お母さん','お母さん','ママ']) : pick(['お母さん','ママ','ママ']);
    if((s.callF==='パパ') !== (s.callM==='ママ') && chance(0.7)){ if(s.callF==='パパ') s.callM='ママ'; else s.callF='お父さん'; }
  }

  // 兄弟
  const dist = y<1960 ? [10,28,34,28] : y<1975 ? [12,48,32,8] : y<2000 ? [15,50,29,6] : [24,50,21,5];
  const n = wpick([0,1,2,3], i=>dist[i]);
  const nOlder = rnd(0,n);
  let cum = 0;
  for(let i=0;i<nOlder;i++){
    cum += rnd(1,5);
    if(mAge - cum < 18) break;
    const sx = chance(0.51)?'m':'f';
    s.fam.push({id:'sib'+i, kind:'sib', sex:sx, role: sx==='m'?'兄':'姉', name: randName(y-cum, sx), by: y-cum, pers: pick(SIB_PERS).id, rel: rnd(45,70), alive:true, home:true, born:true});
  }
  cum = 0;
  for(let i=nOlder;i<n;i++){
    cum += rnd(1,5);
    if(mAge + cum > 43 || !mother.home) break;
    const sx = chance(0.51)?'m':'f';
    s.fam.push({id:'sib'+i, kind:'sib', sex:sx, role: sx==='m'?'弟':'妹', name: randName(y+cum, sx), by: y+cum, pers: pick(SIB_PERS).id, rel: 60, alive:true, home:true, born:false});
  }
  // 双子（まれ）
  if(chance(0.012)){
    const sx = chance(0.5)? s.sex : (s.sex==='m'?'f':'m');
    const older = chance(0.5);
    s.fam.push({id:'twin', kind:'sib', sex:sx, role: (older? (sx==='m'?'兄':'姉') : (sx==='m'?'弟':'妹'))+'（双子）', name: randName(y,sx), by:y, older, pers: pick(SIB_PERS).id, rel: 70, alive:true, home:true, born:true, twin:true});
  }

  // 祖父母
  let cohabP = y<1965 ? 0.55 : y<1980 ? 0.38 : y<2000 ? 0.22 : 0.12;
  if(rural(s)) cohabP *= 1.5; if(s.area==='city') cohabP *= 0.7;
  if(father.biz && ['farmer','shop','fisher'].includes(father.job)) cohabP = Math.max(cohabP, 0.7);
  if(s.single) cohabP = Math.max(cohabP, 0.4);
  const cohabSide = chance(cohabP) ? (s.single==='mother' ? 'm' : s.single==='father' ? 'f' : (chance(0.8)?'f':'m')) : null;
  for(const side of ['f','m']){
    const pAge = side==='f'? fAge : mAge;
    const base = pAge + rnd(22,33);
    for(const sx of ['m','f']){
      const age = sx==='m' ? base + rnd(0,5) : base - rnd(0,2);
      let p = clamp(1 - Math.max(0,age-52)*0.035 - (y<1970?0.12:0), 0.08, 0.97);
      if(sx==='f') p = Math.min(0.98, p+0.1);
      const alive = chance(p);
      const g = {id:'g'+sx+side, kind:'gp', side, sex:sx, role:(side==='f'?'父方の':'母方の')+(sx==='m'?'祖父':'祖母'), name: randName(y-age, sx), by: y-age, pers: pick(GP_PERS).id,
        rel: rnd(50,70), alive, home: alive && cohabSide===side, health: clamp(rnd(45,85) - Math.max(0,age-65)), born:true};
      if(side==='f' && s.single==='mother') g.rel = 25;
      s.fam.push(g);
    }
  }

  // 家計
  let econ;
  if(s.single==='mother') econ = mother.inc*0.7 + rnd(2,14);
  else if(s.single==='father') econ = father.inc*0.85 + rnd(-5,5);
  else econ = father.inc*0.8 + mother.inc*0.55 + rnd(-10,10);
  econ -= (n-1)*3;
  if(y<1960) econ -= 8;
  if(gpsHome(s).length && father.job==='farmer') econ += 5;
  econ = clamp(econ, 4, 96);
  // 住まい
  const houses = [];
  if(rural(s)) houses.push(['古い木造の大きな一軒家',8],['平屋の借家',2]);
  if(s.area==='city') houses.push(['長屋',y<1975?5:0.5],['木造アパート',4],['マンション',y>=1970?(econ>50?6:2):0],['商店の二階',father.job==='shop'||father.job==='factory_own'?12:0.5],['都営・市営住宅',2]);
  if(s.area==='suburb') houses.push(['団地',y>=1958&&y<1990?8:2],['建売の一戸建て',y>=1965?(econ>40?7:3):1],['社宅',['salary_big','banker','police','sdf'].includes(father.job)?9:0.5],['アパート',3],['分譲マンション',y>=1980&&econ>55?5:0]);
  if(s.area==='town') houses.push(['一戸建て（持ち家）',6],['借家',3],['アパート',3],['公務員宿舎',['koumuin','teacher','police','sdf'].includes(father.job)?6:0],['商店の二階',father.job==='shop'?12:0.5]);
  if(gpsHome(s).length) houses.push(['祖父母の家（三世代同居）',14]);
  if(father.job==='doctor') houses.push(['医院の裏の大きな家',30]);
  const house = wpick(houses, h=>h[1])[0];
  // 夫婦仲・雰囲気
  const pf = PERSONALITIES.find(p=>p.id===father.pers), pm = PERSONALITIES.find(p=>p.id===mother.pers);
  let harmony = s.single ? 0 : clamp(55 + pf.harm + pm.harm + rnd(-18,18));
  s.home = {econ, harmony, house, atmos: 50};
  s.home.atmos = clamp(atmosTarget(s) + rnd(-8,8));
  // 親の性格による初期の関係
  for(const p of [father,mother]){ if(p.pers==='doting') p.rel+=10; if(p.policy==='neglect') p.rel-=8; }
}

function atmosTarget(s){
  let a = 30 + s.home.econ*0.15;
  const ps = parentsHome(s);
  if(ps.length>=2) a += s.home.harmony*0.35; else a += 14;
  for(const p of ps){ const pp=PERSONALITIES.find(x=>x.id===p.pers); if(pp) a += pp.atm*0.8; a += (p.rel-50)*0.1; }
  for(const g of gpsHome(s)){ if(g.pers==='kind'||g.pers==='spoil'||g.pers==='wise') a+=3; if(g.pers==='nag'||g.pers==='stubborn') a-=3; }
  if(s.pet) a += 4;
  return clamp(a);
}

function snapshot(s){ return {st:{...s.st}, t:{...s.t}, sk:{...s.sk}, money:s.money, econ:s.home.econ, atmos:s.home.atmos}; }

// ---------- 毎年の自然な変化 ----------
function passive(s){
  const y=s.year, a=s.age;
  s._fx = {}; s._extra = [];
  const notes = [];
  // 家族の加齢
  for(const m of s.fam){
    if(!m.alive) continue;
    if(m.kind==='sib' && !m.born && y>=m.by){ m.born=true; pend(s,'sib_birth',a,{sib:m.id}); }
    const age = ageOf(s,m);
    if(m.kind==='gp'){
      m.health -= rnd(1,4) + (age>78?2:0) + (age>85?3:0);
      const dp = age<70?0.01: age<78?0.03: age<85?0.07: age<92?0.14:0.25;
      if((m.health<=0 || chance(dp)) && !m.dying){ m.dying=true; pend(s,'gp_death',a,{gp:m.id}); }
    }
    if(m.kind==='parent' || m.kind==='step'){
      if(age>45) m.health -= rnd(0,2);
      m.health = clamp(m.health + rnd(-2,2));
      if(m.health<12 && !m.dying && chance(0.4)){ m.dying=true; pend(s,'parent_death',a,{p:m.id}); }
      else if(m.home && chance(age>50?0.006:0.0015) && !m.dying){ m.dying=true; m.suddenDeath=true; pend(s,'parent_death',a,{p:m.id}); }
    }
    if(m.kind==='sib' && m.born && m.home && age>=19 && !m.leftHome && chance(0.45)){ m.leftHome=true; pend(s,'sib_leave',a,{sib:m.id}); }
  }
  // 家計
  let de = ECON(y)*0.9 + rnd(-2,2) + 0.5;
  const f = fa(s);
  if(present(f)){ if(f.stab<40) de += rnd(-4,2); if(f.pers==='drinker' && chance(0.3)) de -= 1; }
  if(s.single) de -= 0.5;
  s.home.econ = clamp(s.home.econ + de, 2, 98);
  // 夫婦仲
  if(parentsHome(s).length>=2){
    let dh = rnd(-3,3);
    for(const p of parentsHome(s)){ const pp=PERSONALITIES.find(x=>x.id===p.pers); if(pp) dh += pp.harm*0.15; }
    if(s.home.econ<25) dh -= 1;
    if(gpsHome(s).some(g=>g.pers==='nag'||g.pers==='stubborn')) dh -= 1;
    s.home.harmony = clamp(s.home.harmony + dh);
  }
  // 雰囲気
  s.home.atmos = clamp(s.home.atmos + (atmosTarget(s)-s.home.atmos)*0.3);
  // 親との関係（教育方針と性格の相性）
  for(const p of parentsHome(s)){
    let d = 0;
    switch(p.policy){
      case 'eager': S(s,{smarts:0.8}); if(s.st.smarts<45) { d-=2; S(s,{happy:-1.5, confident:-1}); } break;
      case 'free': S(s,{happy:1, curious:0.8}); d+=0.5; break;
      case 'neglect': d-=1.5; S(s,{rebel:0.8, confident:0.3}); break;
      case 'sparta': S(s,{diligent:1}); d -= (s.t.rebel>60?3:1); if(a>=6) S(s,{happy:-1}); break;
      case 'over': S(s,{confident:-0.8}); if(a>=11) d-=2.5; break;
      case 'sport': S(s,{sport:1, health:0.4}); break;
      case 'art': S(s,{music:0.5, art:0.5}); break;
      case 'tradition': if(a>=11 && s.t.rebel>55) d-=2; S(s,{diligent:0.4}); break;
      case 'heir': if(a>=12 && s.t.rebel>55) d-=1.5; break;
    }
    if(a>=12 && a<=17) d -= s.t.rebel*0.035;
    if(a>=18) d += 1;
    if(p.pers==='doting') d+=0.8;
    if(p.pers==='temper' && chance(0.4)) d-=1.5;
    if(p.busy>80 && p.pers==='workaholic') d -= 1;
    p.rel = clamp(p.rel + d);
  }
  // 生活習慣
  const h = s.hab;
  let dh = h.exercise*1.4 - (h.sleep<0?2:0) - h.junk*1.4 - h.smoke*3 - h.drink*1 - (h.game>1?0.6:0) - (h.phone>1?0.6:0);
  dh += (s.conBase - s.st.health)*0.08;
  if(a<=6 && (s.con==='weak'||s.con==='asthma')) dh += 1.2; // 体が丈夫になっていく
  if(s.home.econ<15) dh -= 1;
  s.st.health = clamp(s.st.health + dh);
  if((s.con==='weak' && chance(0.25)) || (s.con==='asthma' && a<12 && chance(0.25))){ s.st.health = clamp(s.st.health - rnd(3,7)); notes.push('体調を崩しがちな一年だった'); }
  let dl = h.groom*1.1 + h.exercise*0.4 - h.junk*1 - (h.sleep<0?0.6:0) - h.smoke*0.6;
  if(a>=11 && a<=16){ const p=rnd(-3,4); dl += p; if(p>=3) notes.push('思春期で顔つきが大人びてきた'); }
  s.st.looks = clamp(s.st.looks + dl);
  let ds = h.study*0.9 + h.reading*0.8 - (h.game>1?0.5:0) - (h.phone>1?0.6:0) + (a<=10? rnd(-1,2)*0.5 : rnd(-1,1)*0.5);
  s.st.smarts = clamp(s.st.smarts + ds*(ds>0?Math.max(0.1,(100-s.st.smarts)/55):1));
  if(h.reading>0) s.sk.reading = clamp(s.sk.reading + h.reading);
  if(h.exercise>0) s.sk.sport = clamp(s.sk.sport + h.exercise*0.7);
  // 習い事・部活の継続効果
  for(const l of s.lessons){ const k=LESSONS[l]&&LESSONS[l].sk; if(k){ s.sk[k] = clamp(s.sk[k] + (s.talents.includes(k)?3:1.8)); } }
  if(s.club && CLUBS[s.club]){ const c=CLUBS[s.club]; if(c.sk) s.sk[c.sk] = clamp(s.sk[c.sk] + (s.talents.includes(c.sk)?3.5:2)); if(c.sport) s.st.health = clamp(s.st.health+0.8); }
  for(const k in s.sk){ if(s.talents.includes(k) && !s.found[k] && s.sk[k]>=16){ s.found[k]=true; notes.push(`✨ ${TALENTS[k]}の才能が芽を出しはじめた`); L(s,`${TALENTS[k]}の才能が芽を出す`,2);} }
  // 幸福度は環境に引き寄せられる
  let tgt = 40 + (s.home.atmos-50)*0.35 + Math.min(s.friends.filter(f=>f.close>40).length,4)*4 + (s.st.health-60)*0.15;
  if(a>=12) tgt = 40 + (s.home.atmos-50)*0.22 + Math.min(s.friends.filter(f=>f.close>40).length,4)*5 + (s.st.health-60)*0.15 + (s.love?6:0);
  tgt += (s.t.confident-50)*0.1;
  if(s.school.bullied>0) tgt -= 12*s.school.bullied;
  if(s.pet) tgt += 3;
  s.st.happy = clamp(s.st.happy + (tgt - s.st.happy)*0.25 + rnd(-2,2));
  // 友達との距離
  for(const fr of s.friends){ fr.close -= rnd(1,5); }
  const lost = s.friends.filter(fr=>fr.close<8);
  if(lost.length){ s.pastFriends = (s.pastFriends||[]).concat(lost.map(f=>f.name)); s.friends = s.friends.filter(fr=>fr.close>=8); }
  if(s.love){ s.love.close -= rnd(2,8); }
  // 成績
  if(['elem','junior','high','ronin','univ','tandai','senmon'].includes(s.school.stage)) s.school.perf = clamp(s.school.perf*0.4 + calcPerf(s)*0.6);
  if(s.school.bullied>0 && chance(0.35)) s.school.bullied = Math.max(0, s.school.bullied-1);
  // お小遣い・給料
  if(a>=6 && a<=17){ const base = (a<10?500:a<13?1500:a<16?3500:6000) * (0.5 + s.home.econ/100) * 12 * 0.3; s.money += yen(s,base); }
  if(s.school.stage==='work'){ s.money += yen(s, rnd(500000,1200000)*0.4); }
  if(s.job && s.school.stage!=='work'){ s.money += yen(s, rnd(150000,500000)); }
  // 喫煙・飲酒の代金
  if(h.smoke>0) s.money = Math.max(0, s.money - yen(s,60000));
  // 単身赴任の終了など
  return notes;
}

function deathCheck(s){
  if(s.dead) return;
  if(s.st.health<=0){ die(s, pick(['重い病気','肺炎','衰弱'])); return; }
  const y=s.year, a=s.age;
  let p;
  if(a===0) p = y<1960?0.035: y<1970?0.018: y<1980?0.01: y<2000?0.005: 0.002;
  else if(a<=5) p = y<1960?0.006: y<1975?0.0025: 0.0007;
  else p = y<1970?0.0008: 0.0003;
  if(s.st.health<25) p += (25-s.st.health)*0.0015;
  if(chance(p)) die(s, a===0 ? pick(['乳児期の感染症','原因のわからない突然の病']) : pick(['急な病気','不慮の事故','交通事故','水の事故']));
}

// ---------- 出来事の選択 ----------
const EVENTS = [];
const EVMAP = {};
function EV(e){ if(EVMAP[e.id]) console.warn('dup event', e.id); e.once = !e.rep; EVENTS.push(e); EVMAP[e.id]=e; }

function eligible(s,e){
  if(!e.a && !e.forced) return false; // 予約専用の出来事
  if(e.a && (s.age<e.a[0] || s.age>e.a[1])) return false;
  if(e.y && (s.year<e.y[0] || s.year>e.y[1])) return false;
  if(!e.rep && s.seen[e.id]!=null) return false;
  if(e.rep && s.seen[e.id]!=null && s.age - s.seen[e.id] < (e.cd||2)) return false;
  if(e.cond){ try{ if(!e.cond(s)) return false; }catch(err){ console.error(e.id, err); return false; } }
  return true;
}
function weightOf(s,e){ const w = typeof e.w==='function' ? e.w(s) : (e.w ?? 1); return Math.max(0,w); }

function buildQueue(s){
  const q = [];
  const used = new Set();
  const push = (e, ctx)=>{ if(used.has(e.id) && !e.rep) return; used.add(e.id); q.push({id:e.id, ctx: ctx || (e.pre ? e.pre(s) : {}), season: e.season || null}); };
  // 予約された出来事
  const keep = [];
  for(const p of s.pending){
    if(p.at<=s.age){ const e=EVMAP[p.id]; if(e && (!e.valid || e.valid(s,p.ctx))) q.push({id:p.id, ctx:p.ctx, season:e.season||null}); }
    else keep.push(p);
  }
  s.pending = keep;
  // 必ず起きる節目
  for(const e of EVENTS){ if(e.forced && eligible(s,e)) push(e); }
  // 時代の出来事
  const eras = EVENTS.filter(e=> e.tag==='era' && !e.forced && eligible(s,e) && chance(e.p ?? 1));
  for(const e of eras.slice(0,2)) push(e);
  // 家庭の出来事
  const famP = s.age<3 ? 0.55 : 0.7;
  const famN = chance(famP) ? (chance(0.3)?2:1) : 0;
  for(let i=0;i<famN;i++){
    const pool = EVENTS.filter(e=> e.tag==='family' && !e.forced && !used.has(e.id) && eligible(s,e));
    const e = wpick(pool, x=>weightOf(s,x)); if(e) push(e);
  }
  // 日常・成長の出来事
  let n = s.age<3 ? 2 : s.age<6 ? 3 : 3 + (chance(0.5)?1:0);
  n -= Math.max(0, q.length-3);
  n = Math.max(n, s.age<3?1:2);
  for(let i=0;i<n;i++){
    const pool = EVENTS.filter(e=> e.tag!=='family' && e.tag!=='era' && !e.forced && !used.has(e.id) && eligible(s,e));
    const e = wpick(pool, x=>weightOf(s,x)); if(e) push(e);
  }
  // 季節を割り当てて並べる
  const seasons = ['春','夏','秋','冬'];
  for(const it of q){ if(!it.season) it.season = pick(seasons); }
  q.sort((a,b)=> SEASON_ORDER[a.season]-SEASON_ORDER[b.season]);
  return q;
}

// ---------- 保存 ----------
const SAVE_KEY = 'ichioku-life-v1';
function saveGame(s){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(s)); }catch(e){} }
function loadGame(){ try{ const t=localStorage.getItem(SAVE_KEY); return t?JSON.parse(t):null; }catch(e){ return null; } }
function clearSave(){ try{ localStorage.removeItem(SAVE_KEY); }catch(e){} }
