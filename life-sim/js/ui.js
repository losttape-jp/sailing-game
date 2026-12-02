'use strict';
// ============================================================
//  画面描画と進行
// ============================================================

let S_ = null;          // 現在の人生
let VIS = [];           // 表示中の選択肢
let CUR = {title:'', text:''};
const $ = (id)=>document.getElementById(id);
const esc = (t)=> String(t??'').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const paras = (t)=> String(t||'').split('\n').filter(x=>x.trim()).map(p=>`<p>${esc(p)}</p>`).join('');
const MAX_AGE = 20;

function safe(fn, dflt){ try{ return fn(); }catch(e){ console.error(e); return dflt; } }
function lbl(x, s, c){ return typeof x==='function' ? safe(()=>x(s,c),'') : x; }

// ---------- タイトル ----------
function showTitle(){
  const sv = loadGame();
  $('root').innerHTML = `
  <div class="wrap"><div class="title-screen fade">
    <h1>一億分の一</h1>
    <div class="sub">ニッポン人生シミュレーター　試作版（0〜20歳）</div>
    <div class="card lead">
      <p>あなたは、日本のどこか・いつかの時代に、ランダムに生まれてくるひとりの人間を見守り、導きます。</p>
      <p>生まれる年代は1950年代から2020年代まで。出生地、両親の職業や性格、教育方針、家計、きょうだい、祖父母との同居、家の空気――すべてが運命のくじ引きです。</p>
      <p>毎年いくつかの出来事が起こり、小さな選択の積み重ねが、性格や能力、家族との関係を少しずつ形づくっていきます。</p>
    </div>
    <div class="btns">
      <button class="btn primary" onclick="newGame()">生まれる</button>
      ${sv && !sv.dead ? `<button class="btn" onclick="continueGame()">続きから（${esc(sv.surname+' '+sv.name)}・${sv.age}歳）</button>` : ''}
    </div>
  </div></div>`;
}

function newGame(){ S_ = newLife(); showBirth(); }
function continueGame(){ const s=loadGame(); if(!s) return newGame(); S_=s; renderGame(); showNext(); }

// ---------- 誕生 ----------
function personLine(s, m){
  const age = ageOf(s,m);
  if(m.kind==='parent'){
    if(!m.alive) return `<div class="person"><b>${m.role}・${esc(m.name)}</b>　<span class="d">${esc(m.absentReason||'故人')}</span></div>`;
    if(!m.home) return `<div class="person"><b>${m.role}・${esc(m.name)}（${age}歳）</b>　<span class="d">${esc(m.absentReason||'別居')}</span></div>`;
    const pp = PERSONALITIES.find(p=>p.id===m.pers), po = POLICIES.find(p=>p.id===m.policy);
    return `<div class="person"><b>${m.role}・${esc(m.name)}（${age}歳）</b>　${esc(m.jobName)}<br><span class="d">性格：<b>${pp.n}</b>（${pp.d}）<br>教育方針：<b>${po.n}</b>（${po.d}）</span></div>`;
  }
  if(m.kind==='sib'){
    const older = olderSibs(s).includes(m);
    if(!m.born) return '';
    return `<div class="person"><b>${m.role}・${esc(m.name)}（${age}歳）</b>　<span class="d">${persName(m.pers)}</span></div>`;
  }
  if(m.kind==='gp'){
    if(!m.alive) return `<div class="person"><span class="d">${m.role}：すでに他界</span></div>`;
    const gp = GP_PERS.find(p=>p.id===m.pers);
    return `<div class="person"><b>${m.role}・${esc(m.name)}（${age}歳）</b>　${m.home?'<span class="chip">同居</span>':'<span class="d">別居</span>'}<br><span class="d">${gp.n}：${gpDesc(m)}</span></div>`;
  }
  return '';
}
function showBirth(){
  const s = S_;
  const sibCount = s.fam.filter(m=>m.kind==='sib').length;
  const unborn = s.fam.filter(m=>m.kind==='sib' && !m.born).length;
  const looks = s.st.looks>68?'目鼻立ちのはっきりした顔':s.st.looks>52?'愛嬌のある顔':s.st.looks>38?'ごく普通の顔':'少し地味な顔';
  $('root').innerHTML = `
  <div class="wrap"><div class="card birth fade" style="max-width:760px;margin:20px auto">
    <h2>${esc(s.surname)} ${esc(s.name)}　誕生</h2>
    <div class="lede">${s.year}年（${eraName(s.year)}）${s.month}月${s.day}日／${s.pref}・${AREA_TYPES[s.area].n}（${esc(s.areaDesc)}）／${s.sex==='m'?'男の子':'女の子'}</div>
    <section><h4>生まれつき</h4>
      <dl class="kv"><dt>体質</dt><dd>${s.conName}</dd><dt>気質</dt><dd>${s.temper.n}（${s.temper.d}）</dd><dt>体格</dt><dd>${s.build}</dd><dt>顔立ち</dt><dd>${looks}</dd><dt>才能</dt><dd>${s.talents.length?'何かがあるらしい（育て方しだいで芽を出す）':'特に目立つものはない……かもしれない'}</dd></dl>
    </section>
    <section><h4>家庭</h4>
      <dl class="kv"><dt>家計</dt><dd>${econLabel(s.home.econ)}</dd><dt>住まい</dt><dd>${esc(s.home.house)}</dd><dt>夫婦仲</dt><dd>${s.single?'ひとり親家庭':harmLabel(s.home.harmony)}</dd><dt>家の空気</dt><dd>${atmosLabel(s.home.atmos)}</dd>
      ${s.okinawaUS?'<dt>時代</dt><dd>アメリカ統治下の沖縄</dd>':''}</dl>
    </section>
    <section><h4>両親</h4>${personLine(s,fa(s))}${personLine(s,mo(s))}</section>
    <section><h4>きょうだい</h4>${sibCount? s.fam.filter(m=>m.kind==='sib'&&m.born).map(m=>personLine(s,m)).join('') + (unborn?`<div class="person d">（このあと、きょうだいが増えるかもしれない）</div>`:'') : '<div class="person d">ひとりっ子</div>'}</section>
    <section><h4>祖父母</h4>${s.fam.filter(m=>m.kind==='gp').map(m=>personLine(s,m)).join('')}</section>
    <div class="next" style="gap:8px"><button class="btn" onclick="newGame()">生まれ直す</button><button class="btn primary" onclick="beginLife()">この人生を生きる</button></div>
  </div></div>`;
}

function beginLife(){ renderGame(); startYear(true); }

// ---------- メイン画面 ----------
function renderGame(){
  $('root').innerHTML = `
  <div class="topbar"><div class="brand">一億分の一<small>ニッポン人生シミュレーター 試作版</small></div>
    <div class="tb-actions"><button class="btn small" onclick="openTimeline()">年表</button><button class="btn small" onclick="confirmNew()">新しい人生</button></div></div>
  <div class="wrap"><div class="layout">
    <main><div id="yearHead"></div><div id="card" class="card"></div></main>
    <aside class="side" id="side"></aside>
  </div></div>`;
}
function confirmNew(){ if(confirm('この人生を終えて、新しく生まれ直しますか？')){ clearSave(); newGame(); } }

function renderHead(){
  const s=S_;
  const notes = (s.yearNotes||[]).map(n=>'・'+esc(n)).join('　');
  $('yearHead').innerHTML = `
    <div class="yearhead"><span class="y">${s.year}年</span><span class="era">${eraName(s.year)}</span><span class="age">${s.age}歳</span><span class="chip">${esc(gradeLabel(s))}</span>
    <span class="where">${s.pref}・${AREA_TYPES[s.area].n}${F(s,'alone')?'（一人暮らし）':''}</span></div>
    <div class="progress"><i style="width:${Math.min(100, s.age/MAX_AGE*100)}%"></i></div>
    ${notes?`<div class="notes">${notes}</div>`:''}`;
}

function bar(label, v, cls=''){ v=Math.round(v); return `<div class="bar ${cls}"><span>${label}</span><span class="track"><i style="width:${clamp(v)}%"></i></span><span class="v">${v}</span></div>`; }
const HAB_LABEL = (s)=>{ const h=s.hab, r=[];
  if(h.exercise>0) r.push('運動習慣'); if(h.study>=2) r.push('勉強熱心'); else if(h.study===1) r.push('勉強習慣'); if(h.sleep<0) r.push('夜ふかし');
  if(h.junk>0) r.push('お菓子・ジャンク好き'); if(h.groom>0) r.push('身だしなみに気をつかう'); if(h.game>1) r.push('ゲーム漬け'); else if(h.game===1) r.push('ゲーム');
  if(h.phone>1) r.push('スマホ依存気味'); if(h.reading>0) r.push('読書家'); if(h.smoke>0) r.push('喫煙'); return r; };

function renderSide(){
  const s=S_;
  const famItems = s.fam.filter(m=>m.born!==false).map(m=>{
    const age = ageOf(s,m);
    let sub='';
    if(m.kind==='parent'||m.kind==='step') sub = m.alive ? `${esc(m.jobName||'')}・${persName(m.pers)}・${polName(m.policy)}` : '';
    else if(m.kind==='sib') sub = persName(m.pers);
    else if(m.kind==='gp') sub = persName(m.pers);
    const status = !m.alive ? '（故人）' : !m.home ? (m.tanshin?'（単身赴任中）':'（別居）') : (m.kind==='gp'?'（同居）':'');
    const rel = m.alive && (m.home || m.kind==='gp' || m.kind==='sib') ? `<span class="rel">${relLabel(m.rel)}</span>` : '';
    return `<li class="${m.alive?'':'gone'}">${rel}<span class="who">${esc(call(s,m))}</span> <span class="sub">${m.role}・${esc(m.name)}${m.alive?' '+age+'歳':''}${status}</span>${sub?`<div class="sub">${sub}</div>`:''}</li>`;
  }).join('');
  const skills = Object.keys(SKILLS).filter(k=>s.sk[k]>=1).sort((a,b)=>s.sk[b]-s.sk[a]);
  const friends = s.friends.slice().sort((a,b)=>b.close-a.close).slice(0,6);
  const habs = HAB_LABEL(s);
  $('side').innerHTML = `
  <div class="card profile">
    <div class="nm">${esc(s.surname)} ${esc(s.name)}</div>
    <div class="meta">${s.birthYear}年生まれ・${s.sex==='m'?'男性':'女性'}・${s.conName}・${s.temper.n}</div>
    <div style="margin-top:10px">${Object.keys(STATS).map(k=>bar(STATS[k], s.st[k], 'stat')).join('')}</div>
    <div class="money">所持金・貯金：<b>${fmtYen(s.money)}</b></div>
    ${s.school.stage!=='home'&&s.age>=12&&['junior','high','ronin'].includes(s.school.stage)?`<div class="meta">偏差値の目安：${devScore(s)}${s.club?'　部活：'+CLUBS[s.club].n:''}</div>`:''}
    ${s.dream?`<div class="meta">夢：${esc(s.dream)}</div>`:''}
    ${s.love?`<div class="meta">恋人：${esc(s.love.name)}</div>`:''}
  </div>
  <div class="card"><h3>性格</h3>${Object.keys(TRAITS).map(k=>bar(TRAITS[k], s.t[k])).join('')}</div>
  <div class="card"><h3>能力・特技</h3>${skills.length? skills.map(k=>bar(SKILLS[k]+(s.found[k]?' ✨':''), s.sk[k])).join('') : '<div class="meta">まだ何もない</div>'}
    ${s.lessons.length?`<div class="meta" style="margin-top:6px">習い事：${s.lessons.map(l=>LESSONS[l].n).join('、')}</div>`:''}
    ${s.hobbies.length?`<div class="tags" style="margin-top:8px">${s.hobbies.map(h=>`<span class="chip">${esc(h)}</span>`).join('')}</div>`:''}
    ${habs.length?`<div class="meta" style="margin-top:8px">生活習慣：${habs.join('・')}</div>`:''}
  </div>
  <div class="card"><h3>家庭</h3>
    <dl class="kv"><dt>家計</dt><dd>${econLabel(s.home.econ)}</dd><dt>家の空気</dt><dd>${atmosLabel(s.home.atmos)}</dd>${parentsHome(s).length>=2?`<dt>夫婦仲</dt><dd>${harmLabel(s.home.harmony)}</dd>`:''}<dt>住まい</dt><dd>${esc(s.home.house)}</dd>${s.pet?`<dt>ペット</dt><dd>${s.pet.type}の${esc(s.pet.name)}</dd>`:''}</dl>
    <ul class="fam" style="margin-top:8px">${famItems}</ul>
  </div>
  <div class="card"><h3>友達</h3>${friends.length? `<ul class="fam">${friends.map(f=>`<li><span class="rel">${'★'.repeat(f.close>75?3:f.close>50?2:1)}</span><span class="who">${esc(f.name)}</span> <span class="sub">${esc(f.tag)}${f.tag.endsWith('の')?'':''}子・${f.since}歳から</span></li>`).join('')}</ul>` : '<div class="meta">まだいない</div>'}</div>`;
}

// ---------- 年の進行 ----------
function startYear(first){
  const s=S_;
  if(!first){
    s.age++; s.year = s.birthYear + s.age;
    s.yearNotes = safe(()=>passive(s), []);
    deathCheck(s);
  } else s.yearNotes = [];
  s.yearStart = snapshot(s);
  s.yearLog = [];
  s.queue = s.dead ? [] : buildQueue(s);
  s.qi = 0;
  saveGame(s);
  showNext();
}

function currentChoices(e, it){
  const s=S_;
  if(!e.ch) return [];
  return e.ch.map((c,i)=>({c,i})).filter(({c})=> (!c.c || safe(()=>c.c(s,it.ctx),false)) && lbl(c.t,s,it.ctx));
}

function showNext(){
  const s=S_;
  renderHead(); renderSide();
  if(s.dead) return showEnding();
  while(s.qi < s.queue.length){
    const it = s.queue[s.qi]; const e = EVMAP[it.id];
    if(!e){ s.qi++; continue; }
    if(e.cond && !e.forced && !safe(()=>e.cond(s),false)){ s.qi++; continue; }
    if(e.forced && e.cond && !safe(()=>e.cond(s),false)){ s.qi++; continue; }
    break;
  }
  if(s.qi >= s.queue.length) return showSummary();
  const it = s.queue[s.qi]; const e = EVMAP[it.id];
  s.seen[e.id] = s.age;
  const title = lbl(e.title, s, it.ctx);
  const text = safe(()=> typeof e.text==='function' ? e.text(s,it.ctx) : e.text, '');
  VIS = currentChoices(e, it);
  CUR = {title, text};
  let html = `<div class="fade"><div class="ev-title"><span class="chip season">${esc(it.season)}</span><h2>${esc(title)}</h2></div><div class="ev-text">${paras(text)}</div>`;
  if(!e.ch || !VIS.length){
    // 選択のない出来事
    s._fx={}; s._extra=[];
    const res = e.e ? safe(()=>e.e(s,it.ctx),'') : '';
    s.yearLog.push({season:it.season, title, pick:null});
    html += resultBlock(null, res);
    html += `<div class="next"><button class="btn primary" onclick="advance()">次へ ▶</button></div></div>`;
    $('card').innerHTML = html; renderSide(); renderHead();
    return;
  }
  html += `<div class="choices">${VIS.map((v,k)=>`<button class="choice" onclick="choose(${k})"><span class="n">${k+1}</span>${esc(lbl(v.c.t,s,it.ctx))}</button>`).join('')}</div></div>`;
  $('card').innerHTML = html;
}

function choose(k){
  const s=S_; const it=s.queue[s.qi]; const e=EVMAP[it.id];
  const v = VIS[k]; if(!v) return;
  const label = lbl(v.c.t,s,it.ctx);
  const {title, text} = CUR;
  s._fx={}; s._extra=[];
  const res = safe(()=>v.c.e(s,it.ctx),'');
  s.yearLog.push({season:it.season, title, pick:label});
  $('card').innerHTML = `<div class="fade"><div class="ev-title"><span class="chip season">${esc(it.season)}</span><h2>${esc(title)}</h2></div><div class="ev-text">${paras(text)}</div>${resultBlock(label,res)}<div class="next"><button class="btn primary" onclick="advance()">次へ ▶</button></div></div>`;
  renderSide(); renderHead();
}

function fmtFx(label, v){
  if(label==='所持金') return `${label} ${v>=0?'+':''}${fmtYen(v)}`;
  if(label==='友達') return `友達 +${v}`;
  const r = Math.round(v); if(r===0) return null;
  return `${label} ${r>0?'+':''}${r}`;
}
function resultBlock(label, res){
  const s=S_;
  const chips = Object.entries(s._fx||{}).map(([k,v])=>{ const t=fmtFx(k,v); return t?`<span class="${v>0?'up':'down'}">${esc(t)}</span>`:''; }).join('');
  return `<div class="result">${label?`<div class="picked">▶ ${esc(label)}</div>`:''}${paras(res)}${chips?`<div class="fx">${chips}</div>`:''}${(s._extra||[]).map(x=>`<div class="extra">${esc(x)}</div>`).join('')}</div>`;
}

function advance(){ const s=S_; s.qi++; if(s.dead) return showEnding(); showNext(); window.scrollTo({top:0, behavior:'smooth'}); }

function showSummary(){
  const s=S_;
  const st=s.yearStart;
  const diffs=[];
  const push=(label,a,b)=>{ const d=Math.round(b-a); if(d) diffs.push(`<span class="${d>0?'up':'down'}">${label} ${d>0?'+':''}${d}</span>`); };
  for(const k in STATS) push(STATS[k], st.st[k], s.st[k]);
  for(const k in TRAITS) push(TRAITS[k], st.t[k], s.t[k]);
  for(const k in SKILLS) push(SKILLS[k], st.sk[k], s.sk[k]);
  const items = s.yearLog.map(l=>`<li><span class="chip">${esc(l.season)}</span> ${esc(l.title)}${l.pick?`：<span style="color:var(--muted)">${esc(l.pick)}</span>`:''}</li>`).join('');
  const last = s.age>=MAX_AGE;
  $('card').innerHTML = `<div class="fade summary"><div class="ev-title"><h2>${s.age}歳の一年</h2></div>
    <ul>${items||'<li>静かな一年だった。</li>'}</ul>
    ${diffs.length?`<div class="fx" style="margin-top:12px">${diffs.join('')}</div>`:''}
    <div class="next">${last?`<button class="btn primary" onclick="showEnding()">人生の年表を見る（試作版はここまで）</button>`:`<button class="btn primary" onclick="startYear(false)">${s.age+1}歳の一年へ ▶</button>`}</div></div>`;
  renderSide();
}

// ---------- 年表 ----------
function timelineHTML(s){
  const byAge = {};
  for(const l of s.log){ (byAge[l.age] = byAge[l.age] || {year:l.year, items:[]}).items.push(l); }
  return `<ul class="timeline">${Object.keys(byAge).sort((a,b)=>a-b).map(a=>{ const g=byAge[a]; return `<li><div class="t"><b>${a}歳</b>${g.year}年</div><div>${g.items.map(i=>`<div class="imp${i.imp}">${esc(i.text)}</div>`).join('')}</div></li>`; }).join('')}</ul>`;
}
function openTimeline(){
  const s=S_; if(!s) return;
  $('modalBody').innerHTML = `<div class="ev-title"><h2 style="font-family:var(--serif);margin:0">${esc(s.surname+' '+s.name)}の年表</h2></div>${timelineHTML(s)}<div class="next"><button class="btn" onclick="closeModal()">閉じる</button></div>`;
  $('modal').classList.add('open');
}
function closeModal(){ $('modal').classList.remove('open'); }
$('modal').addEventListener('click', (ev)=>{ if(ev.target.id==='modal') closeModal(); });

// ---------- エンディング ----------
function epithet(s){
  const tk = Object.keys(TRAITS).filter(k=>k!=='rebel' || s.t.rebel>65).sort((a,b)=>s.t[b]-s.t[a])[0];
  const adj = {social:'人気者の', diligent:'努力家の', curious:'好奇心旺盛な', kind:'心やさしい', confident:'物おじしない', rebel:'反骨の'}[tk];
  const sk = Object.keys(SKILLS).sort((a,b)=>s.sk[b]-s.sk[a])[0];
  const young = s.age<13 ? (s.sex==='m'?'少年':'少女') : (s.sex==='m'?'青年':'女性');
  const noun = s.sk[sk] < 25 ? `ふつうの${young}` : {sport:'スポーツマン', music: s.age<13?'音楽好き':'音楽家の卵', art:'絵描き', reading:'本の虫', math:'理系の秀才', lang:'語学の達人', craft:'職人気質', cook:'料理上手', tech:'機械オタク'}[sk];
  return `${s.pref}生まれの、${adj}${noun}`;
}
function epilogue(s){
  const lines = [];
  const y0 = s.year;
  const rnd2 = (a,b)=>a+Math.floor(Math.random()*(b-a+1));
  // 仕事
  let job;
  if(F(s,'dreamWin')) job = `「${s.dream}」として生きる道を切り開いた`;
  else if(s.school.stage==='univ' || s.school.stage==='tandai') job = pick(s.sk.tech>40?['IT企業に就職した','メーカーの技術者になった']:s.t.kind>65?['教師になった','福祉の仕事に就いた','看護の道に進んだ']:s.t.diligent>65?['公務員になった','銀行に就職した']:['会社員になった','商社に就職した','地元の企業に就職した','何度か転職を繰り返した']);
  else if(s.school.stage==='senmon') job = pick(['専門職として手に職をつけた','資格を活かして働き続けた']);
  else if(s.school.stage==='work') job = F(s,'heirOK')>=9 ? '家業を継ぎ、守り抜いた' : pick(['今の職場で腕を磨き、職人として頼られる存在になった','何度か職を変えながら、たくましく生きた','独立して小さな店を開いた']);
  else job = pick(['いくつかの仕事を経験した','会社員として働いた']);
  if(y0>=1993 && y0<=2004 && (s.school.stage==='univ'||s.school.stage==='tandai')) job += '（就職氷河期のただ中で、内定まで何十社も回った）';
  lines.push(`${rnd2(22,26)}歳、${job}。`);
  // 結婚
  const mp = 0.35 + (s.t.social-50)/150 + (s.st.looks-50)/250 + (s.love?0.2:0) + (s.birthYear<1975?0.25:0);
  if(chance(clamp(mp*100,10,92)/100)){
    const age = rnd2(24,35);
    lines.push(`${age}歳、${s.love && chance(0.3) ? '学生時代から付き合っていた'+s.love.name : pick(['職場で出会った人','友人の紹介で知り合った人','幼なじみ'])}と結婚した。`);
    const kids = wpick([0,1,2,3], i=> s.birthYear<1970?[10,25,45,20][i]:s.birthYear<1995?[18,32,40,10][i]:[30,35,28,7][i]);
    if(kids) lines.push(`${kids}人の子どもに恵まれた。`);
  } else lines.push(pick(['結婚はしなかったが、多くの友人に囲まれて暮らした。','ひとりの気ままな暮らしを選んだ。']));
  const p = parentsHome(s)[0];
  if(p) lines.push(`${call(s,p)}の最期は、${s.t.kind>60?'そばで看取った':'離れた町で知らせを聞いた'}。`);
  // 死
  let life = (s.sex==='f'?87:81) + (s.st.health-60)*0.25 - s.hab.smoke*6 - (s.hab.drink||0)*2 + (s.st.happy-50)*0.08 + rnd2(-12,8);
  life = Math.round(clamp(life, s.age+15, 104));
  const deathYear = s.birthYear + life;
  lines.push(`${deathYear}年、${life}歳で、${pick(['家族に見守られながら','静かに','自宅で','病院のベッドで'])}その生涯を閉じた。`);
  return {lines, life, deathYear};
}
function showEnding(){
  const s=S_;
  closeModal();
  const ep = s.dead ? null : epilogue(s);
  const endYear = s.dead ? s.dead.year : ep.deathYear;
  clearSave();
  $('root').innerHTML = `
  <div class="wrap"><div class="card ending fade" style="max-width:820px;margin:20px auto">
    <h2>${esc(s.surname)} ${esc(s.name)}</h2>
    <div style="color:var(--muted)">${s.birthYear}年 ― ${endYear}年　${s.dead?`（${s.dead.age}歳・${esc(s.dead.cause)}）`:`（享年${ep.life}）`}</div>
    <div class="epitaph">${esc(epithet(s))}</div>
    ${s.dead ? `<p>${s.dead.age<5?'あまりにも短い一生だった。それでも、その命は確かにこの世界にあった。':'まだ見ぬ未来を残して、'+esc(s.name)+'の時間はここで止まった。'}</p>` :
      `<div class="result" style="border-left-color:var(--accent2)"><div class="picked">20歳から先（試作版のため、ここからはダイジェスト）</div>${ep.lines.map(l=>`<p>${esc(l)}</p>`).join('')}</div>`}
    <div class="grid2" style="margin-top:16px">
      <div><h3 style="font-size:13px;color:var(--muted);margin:0 0 6px">20歳の時点で${s.dead?'（最期）':''}</h3>${Object.keys(STATS).map(k=>bar(STATS[k],s.st[k],'stat')).join('')}${Object.keys(TRAITS).map(k=>bar(TRAITS[k],s.t[k])).join('')}</div>
      <div><h3 style="font-size:13px;color:var(--muted);margin:0 0 6px">得意なこと</h3>${Object.keys(SKILLS).filter(k=>s.sk[k]>=5).sort((a,b)=>s.sk[b]-s.sk[a]).slice(0,5).map(k=>bar(SKILLS[k]+(s.found[k]?' ✨':''),s.sk[k])).join('')||'<div class="meta">—</div>'}
        <h3 style="font-size:13px;color:var(--muted);margin:12px 0 6px">生まれ持っていた才能</h3><div>${s.talents.length? s.talents.map(t=>`${TALENTS[t]}${s.found[t]?'（開花した）':'（気づかないままだった）'}`).join('、') : 'とくになし'}</div></div>
    </div>
    <h3 style="font-family:var(--serif);font-size:20px;margin:22px 0 8px">人生の年表</h3>
    ${timelineHTML(s)}
    ${!s.dead?`<ul class="timeline">${ep.lines.map((l,i)=>`<li><div class="t"><b>その後</b></div><div class="imp1">${esc(l)}</div></li>`).join('')}</ul>`:''}
    <div class="next"><button class="btn primary" onclick="newGame()">もう一度、生まれる</button></div>
  </div></div>`;
  window.scrollTo({top:0});
}

// キーボードで選択（1〜9 / Enter）
document.addEventListener('keydown', (ev)=>{
  if($('modal').classList.contains('open')) { if(ev.key==='Escape') closeModal(); return; }
  const n = parseInt(ev.key,10);
  const btns = document.querySelectorAll('.choice');
  if(n>=1 && n<=btns.length){ btns[n-1].click(); return; }
  if(ev.key==='Enter'){ const b=document.querySelector('.next .btn.primary'); if(b) b.click(); }
});

showTitle();
