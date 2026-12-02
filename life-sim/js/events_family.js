'use strict';
// ============================================================
//  家庭の出来事
// ============================================================

const PET_NAMES_OLD = ['ポチ','シロ','タロ','コロ','ミケ','チビ','クロ','ハチ'];
const PET_NAMES_NEW = ['モモ','ソラ','マロン','ココ','レオ','チョコ','ハナ','コタロウ','マル','きなこ'];

// 引っ越し（県をまたぐ／またがない）
function moveHome(s, crossPref, reason){
  const oldPref = s.pref;
  if(crossPref){
    const pr = wpick(PREFS.filter(p=>p[0]!==s.pref), p=>p[2]);
    s.pref = pr[0]; s.region = pr[1]; s.snowy = pr[4]; s.coastal = pr[5]; s.bigPref = pr[3];
    s.area = s.bigPref ? pick(['city','suburb','suburb']) : pick(['town','town','suburb','farm']);
    s.areaDesc = pick(AREA_TYPES[s.area].desc);
  } else if(reason==='house'){
    s.area = s.area==='city' ? 'suburb' : s.area; s.areaDesc = pick(AREA_TYPES[s.area].desc);
  }
  s.townName = pick(['桜ヶ丘','緑町','東','西','中央','北','南','旭','若葉','青葉','栄','本町','山手','川辺','松原','柳町','港','城東','春日','向陽','白山','宮前','新町','泉','光が丘','希望ヶ丘']);
  for(const f of s.friends) f.close -= crossPref ? rnd(20,35) : rnd(8,18);
  s.flags.moves = (s.flags.moves||0)+1;
  if(['elem','junior','high'].includes(s.school.stage)){
    const kind = s.school.stage==='elem'?'小学校': s.school.stage==='junior'?'中学校':'高校';
    if(s.school.stage!=='high' || crossPref){ s.school.name = s.townName + kind; flag(s,'newStudent', s.age); insertNext(s,'e_newstudent'); }
  }
  L(s, crossPref ? `${oldPref}から${s.pref}へ引っ越す` : `同じ町の中で引っ越す`, 2);
}

function quarrelTopic(s){
  const t = ['お金のこと','親戚づきあいのこと','子どもの教育のこと',`${CF(s)}の帰りが遅いこと`,'休日の過ごし方のこと'];
  if(gpsHome(s).length) t.push('祖父母との同居のこと','嫁と姑のこと');
  if(fa(s).pers==='drinker') t.push(`${CF(s)}のお酒のこと`,`${CF(s)}のお酒のこと`);
  if(fa(s).biz) t.push('家業のこと');
  if(s.home.econ<30) t.push('借金のこと');
  return pick(t);
}

EV({id:'f_quarrel', tag:'family', rep:true, cd:2, a:[3,19], title:'ふすまの向こうの声',
  cond:s=>hasF(s)&&hasM(s)&&s.home.harmony<68,
  w:s=>(75-s.home.harmony)/9,
  pre:s=>({topic:quarrelTopic(s)}),
  text:(s,c)=>`夜、ふすまの向こうから${CF(s)}と${CM(s)}の言い争う声が聞こえてくる。どうやら${c.topic}でもめているらしい。\n食器の置かれる音が、いつもより少しだけ大きい。`,
  ch:[
    {t:'飛び出して「けんかしないで！」と叫ぶ', e:s=>{ HM(s,3); R(s,'parents',3); S(s,{kind:2, confident:2, happy:-3}); return `ふたりは気まずそうに黙りこんだ。少しして「ごめんな」と${CF(s)}が頭をなでた。${s.name}の手はまだ震えていた。`; }},
    {t:'布団をかぶって聞こえないふりをする', e:s=>{ S(s,{happy:-4, social:-1, confident:-2}); HM(s,-2); return `耳をふさいでも声は聞こえた。自分がいい子にしていれば、けんかしないのかな、と${s.name}は思った。`; }},
    {t:'きょうだいの布団にもぐりこむ', c:s=>sibsHome(s).length>0, e:s=>{ const b=pick(sibsHome(s)); R(s,b,7); S(s,{happy:-1, kind:1}); return `${call(s,b)}と布団の中でこっそりしりとりをした。声が聞こえなくなるまで、ふたりで続けた。`; }},
    {t:'祖父母の部屋へ逃げこむ', c:s=>gpsHome(s).length>0, e:s=>{ const g=pick(gpsHome(s)); R(s,g,6); S(s,{happy:-1}); return `${call(s,g)}は何も聞かずにお茶をいれて、昔話をしてくれた。`; }},
    {t:'翌日、ふたりに別々に話を聞いてみる', c:s=>s.age>=11, e:s=>{ S(s,{kind:3, social:2}); R(s,'parents',4); HM(s,4); return `「子どもに心配かけちゃ駄目だな」${CF(s)}は苦笑いした。${CM(s)}は「ありがとう」と言って、少し泣いた。`; }},
    {t:'うるさい。イヤホンで音楽を聴く', c:s=>s.age>=13 && s.year>=1980, e:s=>{ S(s,{rebel:2, music:1, happy:-1}); R(s,'parents',-1); return `音量を上げると、家のことは遠くなった。`; }},
  ]});

EV({id:'f_divorce', tag:'family', a:[1,19], title:'両親の離婚',
  cond:s=>hasF(s)&&hasM(s)&&s.home.harmony<18&&!F(s,'divorced'),
  w:s=> s.year<1975?0.4: s.year<1995?1.2: 2.2,
  text:s=>`${CF(s)}と${CM(s)}が離婚することになった。何度も話し合った末のことだという。\n${s.age<6 ? 'まだ幼い'+s.name+'に、大人たちは多くを語らなかった。' : '「どっちと暮らしたい？」と聞かれた。'}`,
  ch:[
    {t:'お母さんと暮らす', c:s=>s.age>=6, e:s=>divorceWith(s,'mother')},
    {t:'お父さんと暮らす', c:s=>s.age>=6, e:s=>divorceWith(s,'father')},
    {t:'「どっちも嫌だ」と泣く', c:s=>s.age>=6, e:s=>{ S(s,{happy:-4, rebel:3}); return divorceWith(s, chance(0.85)?'mother':'father') + '\n結局、大人たちが決めた。'; }},
    {t:'（幼くて、何が起きたのかわからない）', c:s=>s.age<6, e:s=>divorceWith(s, chance(0.85)?'mother':'father')},
  ]});
function divorceWith(s, keep){
  const f=fa(s), m=mo(s);
  const other = keep==='mother' ? f : m;
  const stay = keep==='mother' ? m : f;
  other.home = false; other.absentReason = `${s.age}歳のときに離婚`;
  flag(s,'divorced', s.age); s.single = keep;
  S(s,{happy: s.age<4?-4:-12, confident:-3, rebel:3});
  R(s, other, -10); R(s, stay, 6);
  A(s, 8);
  let t = `${s.name}は${call(s,stay)}と暮らすことになった。`;
  for(const g of gpsHome(s)){ if((keep==='mother' && g.side==='f') || (keep==='father' && g.side==='m')){ g.home=false; t += `\n${call(s,g)}とも離れて暮らすことになった。`; } }
  if(keep==='mother'){
    E(s, -Math.max(0, s.home.econ - (m.inc*0.7+14)) - 4);
    if(m.job==='housewife'||m.job==='helper'){ m.job='part'; m.jobName='スーパーのパート（離婚後に始めた）'; m.inc=10; m.busy=60; t+=`\n${call(s,m)}はパートに出はじめた。`; }
    if(chance(0.7)){ const old=s.surname; s.surname = pick(SURNAMES.filter(x=>x!==old)); t += `\n名字が「${old}」から「${s.surname}」に変わった。`; L(s,`名字が${s.surname}になる`,2); }
    if(chance(0.45)){
      const gm = gps(s).filter(g=>g.side==='m');
      if(gm.length){ gm.forEach(g=>g.home=true); moveHome(s,false); t += `\n母方の実家に身を寄せることになり、町を移った。`; }
    }
  } else {
    E(s,-6);
    t += `\n${call(s,f)}は慣れない家事に四苦八苦している。`;
  }
  L(s, `両親が離婚、${call(s,stay)}と暮らす`, 3);
  return t;
}

EV({id:'f_absent_visit', tag:'family', rep:true, cd:3, a:[5,19], title:'離れて暮らす親との面会',
  cond:s=>{ const o = s.single==='mother'?fa(s):s.single==='father'?mo(s):null; return o && o.alive && !o.home; },
  w:1.5,
  pre:s=>({p: s.single==='mother'?'father':'mother'}),
  text:(s,c)=>{ const p=fam(s,c.p); return `離れて暮らす${p.role==='父'?'父':'母'}の${p.name}から、「一度会えないか」と連絡があった。最後に会ったのはいつだったろう。`; },
  ch:[
    {t:'会いに行く', e:(s,c)=>{ const p=fam(s,c.p); R(s,p,12); S(s,{happy:3, kind:2}); const stay=parentsHome(s)[0]; if(stay) R(s,stay,-2); M(s,5000); return `ファミレスで向かい合うと、${p.name}は少し老けて見えた。帰り際、お小遣いを握らされた。`; }},
    {t:'会わない', e:(s,c)=>{ const p=fam(s,c.p); R(s,p,-5); S(s,{rebel:2, happy:-1}); return `返事をしなかった。それでいい、と自分に言い聞かせた。`; }},
    {t:'手紙だけ書く', c:s=>s.age>=8, e:(s,c)=>{ const p=fam(s,c.p); R(s,p,6); S(s,{reading:2, kind:1}); return `何を書けばいいのかわからず、便せん一枚に近況だけを書いた。`; }},
  ]});

EV({id:'f_remarry', tag:'family', a:[1,17], title:'新しい家族',
  cond:s=>s.single && !s.fam.some(m=>m.kind==='step'),
  w:s=> s.age<10?1.2:0.7,
  pre:s=>{ const sx = s.single==='mother'?'m':'f'; const by = s.year - rnd(30,45); return {sx, name: randName(by,sx), by, pers: pick(PERSONALITIES.filter(p=>sx==='m'||!p.onlyF)).id, policy: pick(POLICIES.filter(p=>!p.needBiz)).id}; },
  text:(s,c)=>`${s.single==='mother'?CM(s):CF(s)}が再婚することになった。相手は${c.name}さん（${s.year-c.by}歳）。性格は「${persName(c.pers)}」だという。`,
  ch:[
    {t:'「お父さん」「お母さん」と呼んでみる', c:s=>s.age>=4, e:(s,c)=>addStep(s,c,true)},
    {t:'名前で呼ぶことにする', c:s=>s.age>=4, e:(s,c)=>addStep(s,c,false)},
    {t:'口をきかない', c:s=>s.age>=7, e:(s,c)=>{ const t=addStep(s,c,false); const st=s.fam.find(m=>m.kind==='step'); st.rel=18; S(s,{rebel:5, happy:-4}); return t+`\nしばらく、食卓では誰もしゃべらなかった。`; }},
    {t:'（まだ幼く、自然に受け入れる）', c:s=>s.age<4, e:(s,c)=>addStep(s,c,true)},
  ]});
function addStep(s,c,parentCall){
  const m = {id:'step', kind:'step', role: c.sx==='m'?'継父':'継母', sex:c.sx, name:c.name, by:c.by, pers:c.pers, policy:c.policy, rel: parentCall?55:40, alive:true, home:true, born:true, health:rnd(65,90), busy:60, inc: c.sx==='m'?rnd(35,65):rnd(10,35), jobName: c.sx==='m'?pick(['会社員','自営業','公務員','運送業']):pick(['パート','事務員','看護師','美容師'])};
  if(parentCall) m.callName = c.sx==='m' ? (s.callF==='パパ'?'パパ':'お父さん') : (s.callM==='ママ'?'ママ':'お母さん');
  s.fam.push(m);
  s.single = null; s.home.harmony = rnd(55,80);
  E(s, c.sx==='m'?12:4); A(s,4);
  S(s,{happy: parentCall?3:-2});
  L(s, `${m.role}・${m.name}さんが家族になる`, 3);
  return parentCall ? `ぎこちなく呼ぶと、${c.name}さんは少し照れくさそうに笑った。` : `「${c.name}さん」。そう呼ぶと、少しだけ距離が保てる気がした。`;
}

EV({id:'f_transfer', tag:'family', a:[0,17], title:'転勤の辞令',
  cond:s=>hasF(s) && fa(s).transfer>0 && !F(s,'tanshin'),
  w:s=>fa(s).transfer*7,
  rep:true, cd:4,
  text:s=>`${CF(s)}に転勤の辞令が出た。行き先は遠く離れた町だという。${s.age<6?'':'\n家族で引っ越すか、'+CF(s)+'が単身赴任するか――。家族会議が開かれた。'}`,
  ch:[
    {t:'家族みんなでついて行く', e:s=>{ moveHome(s,true); S(s,{happy:-3, social:2, curious:3}); return `段ボールに荷物を詰めて、${s.pref}へ引っ越した。${s.age>=6?'新しい学校では「転校生」として紹介された。':''}`; }},
    {t:`単身赴任してもらう`, c:s=>s.age>=6, e:s=>{ const f=fa(s); f.home=false; f.tanshin=true; flag(s,'tanshin',true); pend(s,'f_tanshin_end', s.age+rnd(2,4)); R(s,f,-2); A(s,-3); return `${CF(s)}は単身赴任先へ旅立った。週末にかかってくる電話の声が、少し遠く感じる。`; }},
    {t:'「絶対に転校したくない」と泣いて訴える', c:s=>s.age>=8, e:s=>{ S(s,{rebel:3}); if(chance(0.6)){ const f=fa(s); f.home=false; f.tanshin=true; flag(s,'tanshin',true); pend(s,'f_tanshin_end', s.age+rnd(2,4)); return `${CF(s)}は少し考えて「わかった、父さんが一人で行くよ」と言った。`; } moveHome(s,true); S(s,{happy:-6}); R(s,'father',-5); return `訴えは聞き入れられなかった。${s.name}は泣きながら友達に別れを告げ、${s.pref}へ引っ越した。`; }},
  ]});
EV({id:'f_tanshin_end', tag:'family', title:'単身赴任の終わり',
  text:s=>`単身赴任していた${CF(s)}が戻ってくることになった。`,
  e:s=>{ const f=fa(s); if(f && f.alive){ f.home=true; f.tanshin=false; } flag(s,'tanshin',false); A(s,3); return `久しぶりに家族全員がそろった食卓。${CF(s)}は少し痩せていた。`; }});

EV({id:'f_restructure', tag:'family', a:[0,19], title:'リストラ',
  cond:s=>hasF(s) && ['salary_big','salary_small','sales','banker','engineer','factory'].includes(fa(s).job) && !F(s,'restructured'),
  w:s=> (s.year>=1992&&s.year<=2005)?3 : (s.year>=2008&&s.year<=2011)?3 : (s.year>=1973&&s.year<=1976)?1.5 : 0.3,
  text:s=>`${s.age<8?'':'最近、'+CF(s)+'の様子がおかしい。平日の昼間に公園のベンチにいるのを、近所の人が見たという。\n'}${CF(s)}が会社をリストラされた${s.year>=1997&&s.year<=1999&&fa(s).job==='banker'?'（勤めていた金融機関が経営破綻した）':''}。`,
  ch:[
    {t:'気づかないふりをする', c:s=>s.age>=8, e:s=>{ restructure(s); S(s,{happy:-3}); return `家ではいつもと同じように「行ってきます」と出ていく${CF(s)}。その背中に、何も言えなかった。`; }},
    {t:'「お小遣い、いらないよ」と言う', c:s=>s.age>=8, e:s=>{ restructure(s); S(s,{kind:4, happy:-2}); R(s,'father',8); s.money=Math.floor(s.money/2); return `${CF(s)}は一瞬言葉を詰まらせ、「子どもが気にすることじゃない」と笑った。目が赤かった。`; }},
    {t:'「大丈夫だよ」と手紙を書く', c:s=>s.age>=6, e:s=>{ restructure(s); S(s,{kind:3, reading:1}); R(s,'father',10); return `手紙は${CF(s)}の財布の中に、ずっとしまわれていた。`; }},
    {t:'（幼くて事情はわからない）', c:s=>s.age<8, e:s=>{ restructure(s); return `家の空気が少しだけ重くなったことを、${s.name}は肌で感じていた。`; }},
  ]});
function restructure(s){
  const f = fa(s); flag(s,'restructured',true);
  f.jobName = '失業中'; f.job='jobless'; f.inc=5; f.stab=5;
  E(s,-22); A(s,-8); HM(s,-8);
  if(f.pers!=='drinker' && chance(0.25)){ f.pers='drinker'; }
  pend(s,'f_reemploy', s.age+rnd(1,2));
  L(s, `${CF(s)}が職を失う`, 3);
}
EV({id:'f_reemploy', tag:'family', title:'再就職',
  text:s=>`${CF(s)}の再就職先が決まった。`,
  e:s=>{ const f=fa(s); if(!f||!f.alive) return '…しかし、その知らせを聞かせたい人はもういなかった。'; const j=pick([['警備員',28],['タクシー運転手',32],['中小企業の営業',38],['工場の契約社員',30],['知人の会社',40]]); f.jobName=j[0]; f.job='reemployed'; f.inc=j[1]; f.stab=40; E(s,10); A(s,5); return `新しい仕事は${j[0]}。給料は前より少ないけれど、${CF(s)}は少し明るくなった。`; }});

EV({id:'f_promotion', tag:'family', rep:true, cd:5, a:[0,19], title:'昇進',
  cond:s=>parentsHome(s).some(p=>p.inc>=30 && !p.biz),
  w:1,
  pre:s=>({p: pick(parentsHome(s).filter(p=>p.inc>=30 && !p.biz)).id}),
  text:(s,c)=>`${call(s,c.p)}が昇進した。${fam(s,c.p).jobName||'仕事'}で、ずいぶん頑張ってきたらしい。`,
  ch:[
    {t:'肩たたき券をプレゼントする', c:s=>s.age>=4&&s.age<=10, e:(s,c)=>{ R(s,c.p,8); S(s,{kind:2}); E(s,6); return `「一生使わずにとっておく」と言われた。`; }},
    {t:'「おめでとう」と言う', c:s=>s.age>=4, e:(s,c)=>{ R(s,c.p,4); E(s,6); A(s,3); return `その夜は少し豪華なすき焼きだった。`; }},
    {t:'特に興味はない', c:s=>s.age>=12, e:(s,c)=>{ E(s,6); const p=fam(s,c.p); p.busy=Math.min(95,p.busy+5); return `帰りが遅くなる日が増えた気がする。`; }},
    {t:'（家族がお祝いしている）', c:s=>s.age<4, e:(s,c)=>{ E(s,6); A(s,2); return `大人たちが楽しそうだったので、${s.name}も手を叩いて笑った。`; }},
  ]});

EV({id:'f_mother_work', tag:'family', a:[1,16], title:`${'母の仕事'}`,
  cond:s=>hasM(s) && mo(s).job==='housewife',
  w:s=> s.year<1975?1:2.5,
  pre:s=>({job: pick(s.year<1985?[['スーパーのパート',10],['工場のパート',10],['内職',5],['保険の外交員',15]]:[['スーパーのパート',10],['事務のパート',12],['介護の仕事',15],['コンビニのパート',9]])}),
  text:(s,c)=>`${CM(s)}が「${c.job[0]}」に出ることになった。${s.home.econ<40?'家計の足しにするためらしい。':'「家にいるだけじゃつまらないから」とのことだ。'}`,
  ch:[
    {t:'鍵を首から下げて、一人で留守番する', c:s=>s.age>=6, e:(s,c)=>{ momWork(s,c); S(s,{diligent:2, confident:2, happy:-2, cook:2}); flag(s,'latchkey',true); return `${s.name}は鍵っ子になった。誰もいない家に「ただいま」と言う生活が始まった。`; }},
    {t:'「さみしい」と言う', c:s=>s.age>=4, e:(s,c)=>{ momWork(s,c); R(s,'mother',3); S(s,{happy:-3}); return `${CM(s)}は「ごめんね」と言って、毎日おやつを用意しておいてくれるようになった。`; }},
    {t:'祖父母の家で帰りを待つ', c:s=>s.age>=4 && gps(s).length>0, e:(s,c)=>{ momWork(s,c); const g=pick(gps(s)); R(s,g,8); S(s,{kind:2}); return `放課後は${call(s,g)}と過ごす時間が増えた。`; }},
    {t:'（保育園に預けられる）', c:s=>s.age<4, e:(s,c)=>{ momWork(s,c); if(s.school.stage==='home') setSchool(s,'nursery','保育園'); S(s,{social:3}); return `${s.name}は保育園に預けられるようになった。`; }},
  ]});
function momWork(s,c){ const m=mo(s); m.job='part'; m.jobName=c.job[0]; m.inc=c.job[1]; m.busy=55; E(s, 5+c.job[1]*0.3); L(s, `${CM(s)}が${c.job[0]}に出る`, 1); }

EV({id:'f_parent_ill', tag:'family', a:[2,19], title:'親の入院',
  cond:s=>parentsHome(s).length>0,
  w:0.8, rep:true, cd:5,
  pre:s=>({p: aParent(s).id, ill: pick(['胃潰瘍','胆石','椎間板ヘルニア','肺炎','心臓の病気','がん','交通事故のけが'])}),
  text:(s,c)=>`${call(s,c.p)}が${c.ill}で入院することになった。${c.ill==='がん'?'医者の説明を聞いた大人たちの顔は青ざめていた。':''}`,
  ch:[
    {t:'毎日お見舞いに通う', c:s=>s.age>=6, e:(s,c)=>{ parentIll(s,c); R(s,c.p,10); S(s,{kind:4, happy:-2}); s.school.perf-=3; return `病室で学校の話をすると、${call(s,c.p)}はうれしそうに聞いてくれた。`; }},
    {t:'家のことを引き受ける', c:s=>s.age>=9, e:(s,c)=>{ parentIll(s,c); S(s,{diligent:4, cook:5, confident:2, happy:-2}); A(s,3); return `洗濯、ごはん、きょうだいの世話。${s.name}は少し大人になった。`; }},
    {t:'いつも通りに過ごすようにする', c:s=>s.age>=6, e:(s,c)=>{ parentIll(s,c); S(s,{happy:-1}); return `心配でも、普段通りでいることが一番だと思った。`; }},
    {t:'（不安で泣いてばかりいる）', c:s=>s.age<9, e:(s,c)=>{ parentIll(s,c); S(s,{happy:-5, confident:-2}); return `夜になると${call(s,c.p)}を呼んで泣いた。`; }},
  ]});
function parentIll(s,c){
  const p = fam(s,c.p); p.health = clamp(p.health - (c.ill==='がん'?rnd(30,55):rnd(15,30)));
  if(p.biz || p.inc>20) E(s,-6); A(s,-4);
  L(s, `${call(s,p)}が${c.ill}で入院`, 2);
  if(c.ill!=='がん' || chance(0.5)) p.health = clamp(p.health + 18);
}

EV({id:'parent_death', tag:'family', title:'別れ', valid:(s,c)=>fam(s,c.p)&&fam(s,c.p).alive,
  text:(s,c)=>{ const p=fam(s,c.p); return `${p.suddenDeath ? '突然の知らせだった。' : '長い闘病の末だった。'}${call(s,p)}が亡くなった。${ageOf(s,p)}歳だった。`; },
  ch:[
    {t:'声をあげて泣く', e:(s,c)=>parentDies(s,c,'泣いて、泣いて、泣き疲れて眠った。')},
    {t:'泣かずに、残された家族を支える', c:s=>s.age>=9, e:(s,c)=>{ S(s,{diligent:4, confident:3, kind:3}); return parentDies(s,c,'葬儀のあいだ、'+s.name+'は一度も泣かなかった。夜、一人になってから少しだけ泣いた。'); }},
    {t:'現実だと思えず、ぼんやりする', c:s=>s.age>=6, e:(s,c)=>{ S(s,{happy:-5}); return parentDies(s,c,'お線香の匂いだけが、妙にはっきり記憶に残っている。'); }},
    {t:'（まだ幼く、よくわからない）', c:s=>s.age<6, e:(s,c)=>parentDies(s,c,'大人たちが泣いている理由が、'+s.name+'にはまだわからなかった。')},
  ]});
function parentDies(s,c,t){
  const p = fam(s,c.p); p.alive=false; p.home=false;
  S(s,{happy: s.age<4?-6:-22, confident:-3});
  A(s,-12);
  if(p.id==='father' || p.kind==='step' && p.sex==='m'){ E(s,-18); }
  else E(s,-5);
  const other = parentsHome(s)[0];
  s.single = other ? (other.sex==='f'?'mother':'father') : null;
  if(!other){ for(const g of gps(s)) g.home=true; t += `\n${s.name}は祖父母に引き取られることになった。`; }
  L(s, `${call(s,p)}を亡くす`, 3);
  return t;
}

EV({id:'gp_death', tag:'family', title:'祖父母との別れ', valid:(s,c)=>fam(s,c.gp)&&fam(s,c.gp).alive,
  text:(s,c)=>{ const g=fam(s,c.gp); return `${call(s,g)}が亡くなった。${ageOf(s,g)}歳だった。${g.home?'同じ家で暮らしてきた人だった。':''}`; },
  ch:[
    {t:'思い出を手紙に書いて棺に入れる', c:s=>s.age>=6, e:(s,c)=>{ S(s,{kind:2, reading:1}); return gpDies(s,c,'「ありがとう」と、何度も書いた。'); }},
    {t:'形見をもらう', c:s=>s.age>=4, e:(s,c)=>{ const it=pick(['古い腕時計','将棋の駒','手ぬぐい','万年筆','お守り','手編みのマフラー']); s.keepsake=it; return gpDies(s,c,`形見に${it}をもらった。ずっと大切にしようと思った。`); }},
    {t:'葬式でじっと座っている', e:(s,c)=>gpDies(s,c,'長いお経と、知らない親戚たちの顔。')},
  ]});
function gpDies(s,c,t){
  const g=fam(s,c.gp); g.alive=false; const wasHome=g.home; g.home=false;
  S(s,{happy: -Math.round(g.rel/6) - (wasHome?4:0)});
  if(wasHome) A(s,-4);
  L(s, `${g.role}・${g.name}が亡くなる`, 2);
  return t;
}

EV({id:'sib_birth', tag:'family', title:'きょうだいの誕生',
  text:(s,c)=>{ const b=fam(s,c.sib); return `${b.sex==='m'?'弟':'妹'}が生まれた！名前は「${b.name}」。小さな手で${s.name}の指をにぎった。`; },
  ch:[
    {t:'うれしくて、ずっと顔をのぞきこむ', e:(s,c)=>{ S(s,{kind:4, happy:4}); R(s,c.sib,10); L(s,`${fam(s,c.sib).sex==='m'?'弟':'妹'}の${fam(s,c.sib).name}が生まれる`,2); return `「お${fam(s,c.sib).sex==='m'?'兄':'姉'}ちゃんだね」と言われて、胸を張った。`; }},
    {t:'なんだかさみしい（赤ちゃん返り）', e:(s,c)=>{ S(s,{happy:-3, confident:-2}); R(s,'mother',-2); L(s,`${fam(s,c.sib).sex==='m'?'弟':'妹'}の${fam(s,c.sib).name}が生まれる`,2); return `急におねしょをしたり、抱っこをせがんだり。みんなの目が赤ちゃんに向いているのが、少しだけ悔しかった。`; }},
    {t:'「いらない」と言う', c:s=>s.age>=3, e:(s,c)=>{ S(s,{rebel:3}); R(s,c.sib,-5); R(s,'parents',-2); L(s,`${fam(s,c.sib).sex==='m'?'弟':'妹'}の${fam(s,c.sib).name}が生まれる`,2); return `${CM(s)}は困った顔で笑った。`; }},
  ]});

EV({id:'sib_leave', tag:'family', title:'きょうだいの巣立ち', valid:(s,c)=>{const b=fam(s,c.sib);return b&&b.alive&&b.home;},
  text:(s,c)=>{ const b=fam(s,c.sib); return `${call(s,b)}が${pick(['進学','就職','結婚'])}で家を出ることになった。`; },
  ch:[
    {t:'駅まで見送りに行く', e:(s,c)=>{ const b=fam(s,c.sib); b.home=false; R(s,b,6); S(s,{kind:1, happy:-1}); return `「元気でな」。いつもより小さく見える背中だった。`; }},
    {t:'空いた部屋をもらう', e:(s,c)=>{ const b=fam(s,c.sib); b.home=false; S(s,{happy:3, confident:1}); flag(s,'ownRoom',true); return `自分の部屋ができた。少し広すぎる気がした。`; }},
  ]});

EV({id:'f_pet', tag:'family', a:[3,15], title:'ペットを飼う？',
  cond:s=>!s.pet && s.home.econ>18,
  w:1.3,
  text:s=>`${pick(['近所で子犬が生まれたらしい','友達の家で子猫がもらい手を探している','縁日で金魚すくいをしてきた','ペットショップの前で足が止まった'])}。${/団地|アパート|社宅|マンション/.test(s.home.house)?'ただ、この家はペット禁止だ。':''}`,
  ch:[
    {t:'犬を飼いたい', c:s=>!/団地|アパート|社宅|マンション/.test(s.home.house), e:s=>getPet(s,'犬')},
    {t:'猫を飼いたい', c:s=>!/団地|アパート|社宅|マンション/.test(s.home.house), e:s=>getPet(s,'猫')},
    {t:'小鳥（インコ）を飼う', e:s=>getPet(s,'インコ')},
    {t:'金魚を飼う', e:s=>getPet(s,'金魚')},
    {t:'ハムスターを飼う', c:s=>s.year>=1985, e:s=>getPet(s,'ハムスター')},
    {t:'世話が大変そうだからやめておく', e:s=>{ S(s,{diligent:1}); return `少しだけ後ろ髪を引かれた。`; }},
  ]});
function getPet(s, type){
  const nm = pick(s.year<1985?PET_NAMES_OLD:PET_NAMES_NEW);
  if(hasPol(s,'over') && chance(0.4) && (type==='犬'||type==='猫')) { S(s,{happy:-3}); R(s,'parents',-2); return `「誰が世話すると思ってるの」と反対され、結局飼えなかった。`; }
  s.pet = {type, name:nm, since:s.age};
  S(s,{happy:6, kind:3, diligent:1}); A(s,4);
  L(s, `${type}の「${nm}」を飼い始める`, 2);
  return `${type}の「${nm}」が家族になった。`;
}
EV({id:'f_pet_walk', tag:'family', rep:true, cd:3, a:[5,19], title:'ペットの世話',
  cond:s=>s.pet && (s.pet.type==='犬' || s.pet.type==='猫'),
  w:1,
  text:s=>`${s.pet.name}の${s.pet.type==='犬'?'散歩':'世話'}は${s.name}の担当ということになっている……はずだった。`,
  ch:[
    {t:'毎日欠かさず世話をする', e:s=>{ S(s,{diligent:3, kind:2, health:2}); if(s.pet.type==='犬') Hadd(s,'exercise',1); R(s,'parents',2); return `雨の日も風の日も。${s.pet.name}は${s.name}に一番なついた。`; }},
    {t:'つい家族に任せてしまう', e:s=>{ S(s,{diligent:-2}); R(s,'mother',-2); return `「結局お母さんが散歩してるじゃない」と言われた。`; }},
  ]});
EV({id:'f_pet_death', tag:'family', a:[4,19], title:'ペットとの別れ',
  cond:s=>s.pet && s.age - s.pet.since >= ({'犬':9,'猫':10,'インコ':5,'金魚':2,'ハムスター':2}[s.pet.type]||6),
  w:3,
  text:s=>`${s.pet.name}が動かなくなった。${s.pet.type==='金魚'||s.pet.type==='ハムスター'?'朝起きたら、もう冷たくなっていた。':'最後まで' + s.name + 'のほうを見ていた。'}`,
  ch:[
    {t:'庭にお墓を作る', e:s=>{ S(s,{kind:3, happy:-6}); L(s,`${s.pet.type}の${s.pet.name}が死ぬ`,2); s.pet=null; return `小さな石を置いて、手を合わせた。`; }},
    {t:'一晩じゅう泣く', e:s=>{ S(s,{happy:-8, kind:2}); L(s,`${s.pet.type}の${s.pet.name}が死ぬ`,2); s.pet=null; return `命には終わりがあることを、${s.name}は初めて知った。`; }},
  ]});

EV({id:'f_sib_fight', tag:'family', rep:true, cd:2, a:[3,17], title:'きょうだいげんか',
  cond:s=>sibsHome(s).some(b=>Math.abs(ageOf(s,b)-s.age)<=6 && ageOf(s,b)>=2),
  w:2,
  pre:s=>{ const b=pick(sibsHome(s).filter(b=>Math.abs(ageOf(s,b)-s.age)<=6 && ageOf(s,b)>=2)); return {sib:b.id, why: pick(['テレビのチャンネル','おやつの取り分','ゲームの順番','勝手に使われた文房具','部屋の取り合い','どっちが先にお風呂に入るか'])}; },
  text:(s,c)=>{ const b=fam(s,c.sib); return `${c.why}をめぐって、${call(s,b)}とけんかになった。${b.pers==='mean'?call(s,b)+'はわざと意地悪をしてくる。':b.pers==='wild'?call(s,b)+'はすぐ手が出る。':''}`; },
  ch:[
    {t:'自分から謝る', e:(s,c)=>{ R(s,c.sib,4); S(s,{kind:3, confident:-1}); return `「……ごめん」。言ってみると、案外すっきりした。`; }},
    {t:'言い返す', e:(s,c)=>{ R(s,c.sib,-3); S(s,{confident:2, rebel:1}); return `口げんかは夕飯まで続いた。`; }},
    {t:'取っ組み合いになる', e:(s,c)=>{ R(s,c.sib,-2); S(s,{sport:1, rebel:2, health:-1}); R(s,'parents',-2); return `ふたりそろって${CP(s)}に大目玉をくらった。`; }},
    {t:'親に言いつける', c:s=>parentsHome(s).length>0, e:(s,c)=>{ R(s,c.sib,-5); S(s,{confident:-1}); return `「告げ口するな」と${call(s,c.sib)}ににらまれた。`; }},
    {t:'無視して自分の部屋へ', c:s=>s.age>=11, e:(s,c)=>{ R(s,c.sib,-2); S(s,{social:-1}); return `数日、口をきかなかった。`; }},
  ]});

EV({id:'f_sib_compare', tag:'family', rep:true, cd:4, a:[6,18], title:'比べられる',
  cond:s=>parentsHome(s).length && sibs(s).some(b=>b.pers==='genius' || (olderSibs(s).includes(b))),
  w:s=> sibs(s).some(b=>b.pers==='genius')?2.5:0.8,
  pre:s=>{ const b = sibs(s).find(b=>b.pers==='genius') || pick(olderSibs(s)); return {sib:b.id, p:aParent(s).id}; },
  text:(s,c)=>`「${call(s,c.sib)}は${olderSibs(s).includes(fam(s,c.sib))?'あなたの年にはもう':''}${pick(['テストで100点ばかりだった','ちゃんと自分で起きていた','先生にいつも褒められていた','もっとしっかりしていた'])}のに」\n${call(s,c.p)}のその一言が、胸に刺さった。`,
  ch:[
    {t:'見返してやろうと燃える', e:(s,c)=>{ S(s,{diligent:4, confident:-1}); Hadd(s,'study',1); return `その日から、机に向かう時間が増えた。`; }},
    {t:'ふてくされる', e:(s,c)=>{ S(s,{rebel:3, happy:-3}); R(s,c.p,-4); R(s,c.sib,-3); return `「どうせ自分は駄目なんだ」とつぶやいた。`; }},
    {t:'「自分は自分だから」と言い返す', c:s=>s.age>=10, e:(s,c)=>{ S(s,{confident:4, rebel:1}); R(s,c.p,-1); return `${call(s,c.p)}は少し驚いた顔で、「……そうだね」と言った。`; }},
    {t:'気にしないことにする', e:(s,c)=>{ S(s,{happy:-1}); return `比べられるのはいつものことだ。`; }},
  ]});

EV({id:'f_sib_care', tag:'family', rep:true, cd:3, a:[7,17], title:'下の子の世話',
  cond:s=>youngerSibs(s).some(b=>ageOf(s,b)>=1 && ageOf(s,b)<=8),
  w:1.6,
  pre:s=>({sib: pick(youngerSibs(s).filter(b=>ageOf(s,b)>=1 && ageOf(s,b)<=8)).id}),
  text:(s,c)=>`「${call(s,c.sib)}の面倒、ちょっと見ててね」。日曜日、${s.name}は${call(s,c.sib)}（${ageOf(s,fam(s,c.sib))}歳）を任された。友達からは遊びの誘いが来ている。`,
  ch:[
    {t:'公園に連れて行って一緒に遊ぶ', e:(s,c)=>{ R(s,c.sib,8); S(s,{kind:4, diligent:2}); R(s,'parents',3); return `帰り道、${call(s,c.sib)}は背中で眠ってしまった。`; }},
    {t:'友達との遊びに連れて行く', e:(s,c)=>{ R(s,c.sib,4); S(s,{social:2, kind:1}); return `友達は「かわいいな」と言いながら、一緒に遊んでくれた。`; }},
    {t:'テレビを見せて放っておく', e:(s,c)=>{ S(s,{kind:-1}); return `何事もなく一日が終わった。`; }},
    {t:'「なんで自分ばっかり」と断る', e:(s,c)=>{ R(s,'parents',-3); S(s,{rebel:2}); return `${CM(s)}はため息をついた。`; }},
  ]});

EV({id:'f_sib_rebel', tag:'family', a:[5,19], title:'荒れるきょうだい',
  cond:s=>olderSibs(s).some(b=>b.home && ageOf(s,b)>=14 && ageOf(s,b)<=18 && ['wild','mean','mypace'].includes(b.pers)),
  w:1.5,
  pre:s=>({sib: olderSibs(s).find(b=>b.home && ageOf(s,b)>=14 && ageOf(s,b)<=18 && ['wild','mean','mypace'].includes(b.pers)).id}),
  text:(s,c)=>`${call(s,c.sib)}が荒れている。${s.year<1995?'髪を脱色して、夜中にバイクの音をさせて帰ってくる。':'学校に行かず、夜遅くまで帰ってこない。'}家の中はいつもピリピリしている。`,
  ch:[
    {t:`${'きょうだい'}の味方をする`, e:(s,c)=>{ R(s,c.sib,10); R(s,'parents',-3); S(s,{rebel:3}); A(s,-3); return `「親には内緒な」と、${call(s,c.sib)}がジュースをおごってくれた。`; }},
    {t:'親の味方をする', e:(s,c)=>{ R(s,c.sib,-6); R(s,'parents',3); S(s,{diligent:2}); A(s,-3); return `「お前はいい子ちゃんだな」と吐き捨てられた。`; }},
    {t:'自分はああならないと心に決める', e:(s,c)=>{ S(s,{diligent:3, rebel:-2}); A(s,-3); return `反面教師、という言葉を${s.name}はまだ知らなかった。`; }},
    {t:'ちょっとカッコいいと思う', e:(s,c)=>{ S(s,{rebel:5, confident:2}); A(s,-3); return `${call(s,c.sib)}の後ろ姿を、${s.name}はこっそり真似した。`; }},
  ]});

const TRIP_SPOTS = (s)=>{
  const y=s.year, r=[];
  if(y<1965) r.push('熱海の温泉','日光東照宮','近くの海水浴場','鎌倉の大仏');
  if(y>=1965&&y<1980) r.push('熱海の温泉','伊豆の海','奈良と京都','新幹線に乗って東京見物');
  if(y===1970) r.push('大阪万博','大阪万博');
  if(y>=1980) r.push('遊園地','スキー場','北海道','沖縄の海','温泉旅館');
  if(y>=1983) r.push('千葉の大きなテーマパーク','千葉の大きなテーマパーク');
  if(y>=1985 && s.home.econ>65) r.push('ハワイ','グアム');
  if(y>=2001) r.push('大阪のテーマパーク');
  if(y>=1995 && s.home.econ>70) r.push('韓国旅行','台湾旅行');
  return r;
};
EV({id:'f_trip', tag:'family', rep:true, cd:3, a:[3,17], title:'家族旅行',
  cond:s=>s.home.econ>=35 && parentsHome(s).length>0,
  w:s=> s.home.econ/40,
  pre:s=>({to: pick(TRIP_SPOTS(s))}),
  text:(s,c)=>`夏休み、家族で${c.to}へ旅行することになった。${parentsHome(s).length>=2 && s.home.harmony<35?'両親の間の空気は相変わらずぎこちない。':''}`,
  ch:[
    {t:'思いっきりはしゃぐ', e:(s,c)=>{ S(s,{happy:6}); A(s,4); R(s,'parents',3); L(s,`家族で${c.to}へ旅行`,1); M(s,-2000); return `アルバムに残った写真の${s.name}は、どれも満面の笑みだった。`; }},
    {t:'景色や建物をスケッチする', e:(s,c)=>{ S(s,{art:4, curious:3, happy:3}); A(s,2); L(s,`家族で${c.to}へ旅行`,1); return `${CP(s)}がスケッチを見て「うまいもんだ」と目を細めた。`; }},
    {t:'お土産屋で木刀（ペナント・キーホルダー）を買う', e:(s,c)=>{ S(s,{happy:4}); M(s,-1500); A(s,2); L(s,`家族で${c.to}へ旅行`,1); return `なぜ買ったのかは自分でもわからない。`; }},
    {t:'行きたくないと言って家に残る', c:s=>s.age>=13, e:(s,c)=>{ S(s,{rebel:3, happy:1}); R(s,'parents',-4); A(s,-2); return `家族が出かけた家は静かで、少しだけ広かった。`; }},
  ]});

EV({id:'f_dinner', tag:'family', rep:true, cd:2, a:[4,19], title:'夕食の時間',
  cond:s=>parentsHome(s).length>0,
  w:1.2,
  text:s=>`夕食の時間。${s.year<1965?'ちゃぶ台を囲んで':'食卓を囲んで'}${s.year>=1960?'テレビがついている。':'ラジオが流れている。'}${hasF(s)&&fa(s).busy>80?CF(s)+'は今日も帰りが遅い。':''}`,
  ch:[
    {t:'学校や今日あったことを話す', c:s=>s.age>=6, e:s=>{ R(s,'parents',3); S(s,{social:2}); A(s,2); return `「へえ、そうなの」。${CP(s)}が笑ってくれると、なんだかうれしい。`; }},
    {t:'テレビに夢中になる', c:s=>s.year>=1960, e:s=>{ S(s,{happy:2, curious:1}); return `「テレビばっかり見てないで食べなさい」と言われた。`; }},
    {t:'嫌いなおかずを残す', e:s=>{ S(s,{health:-1, rebel:1}); R(s,'parents',-1); return hasPol(s,'sparta')||hasPol(s,'tradition') ? `「食べ終わるまで席を立つな」。結局、冷めたピーマンを涙目で飲み込んだ。` : `「もったいない」と言われながらも、残した。`; }},
    {t:'さっさと食べて自分の部屋へ', c:s=>s.age>=12, e:s=>{ R(s,'parents',-2); S(s,{rebel:1, social:-1}); return `部屋のドアを閉めると、ほっとした。`; }},
    {t:'料理を手伝う', e:s=>{ S(s,{cook:3, kind:1}); R(s,'mother',3); return `味噌汁の味見を任された。`; }},
  ]});

EV({id:'f_drunk', tag:'family', rep:true, cd:2, a:[3,19], title:'酔った父',
  cond:s=>hasF(s) && fa(s).pers==='drinker',
  w:2.2,
  text:s=>`${CF(s)}が酔って帰ってきた。${pick(['大声で説教を始めた','玄関で寝てしまった','母に当たり散らしている','上機嫌で寝ている子どもを起こして回る'])}。`,
  ch:[
    {t:'黙って嵐が過ぎるのを待つ', e:s=>{ S(s,{happy:-3, confident:-1}); A(s,-3); return `明日になれば、${CF(s)}は何も覚えていないだろう。`; }},
    {t:'「いいかげんにして」と言い返す', c:s=>s.age>=10, e:s=>{ S(s,{confident:3, rebel:3}); R(s,'father',-6); A(s,-4); return chance(0.3)&&s.year<2000 ? `頬を張られた。翌朝、${CF(s)}は目を合わせなかった。` : `${CF(s)}は一瞬黙り、ふらふらと寝室へ消えた。`; }},
    {t:`${'母'}をかばう`, c:s=>hasM(s)&&s.age>=7, e:s=>{ R(s,'mother',6); R(s,'father',-4); S(s,{kind:3, confident:2}); A(s,-3); return `${CM(s)}の前に立った。足が震えていた。`; }},
    {t:'水を持っていって布団をかける', c:s=>s.age>=5, e:s=>{ R(s,'father',5); S(s,{kind:4, happy:-1}); return `寝言で「すまんな」と言った気がした。`; }},
  ]});

EV({id:'f_father_hobby', tag:'family', rep:true, cd:3, a:[4,16], title:'父の趣味',
  cond:s=>hasF(s) && !(fa(s).busy>85 && chance(0.5)),
  w:1.1,
  pre:s=>({h: pick([['釣り','sport'],['プロ野球観戦','sport'],['将棋','math'],['キャッチボール','sport'],['プラモデル作り','craft'],['日曜大工','craft'],['写真','art'],['ギター','music'],['山登り','sport'],['囲碁','math']].concat(s.year>=1985?[['パソコンいじり','tech']]:[]).concat(s.year<1990?[['競馬中継','math']]:[]))}),
  text:(s,c)=>`日曜日。${CF(s)}が「${c.h[0]}、一緒にやるか？」と声をかけてきた。`,
  ch:[
    {t:'喜んでついて行く', e:(s,c)=>{ S(s,{[c.h[1]]:4, happy:3}); R(s,'father',6); if(!s.hobbies.includes(c.h[0])&&chance(0.35)){ s.hobbies.push(c.h[0]); L(s,`${CF(s)}の影響で${c.h[0]}にはまる`,1);} return `${CF(s)}が子どものような顔で教えてくれた。`; }},
    {t:'友達と遊ぶ約束があると断る', c:s=>s.age>=7, e:(s,c)=>{ S(s,{social:2}); R(s,'father',-2); return `「そうか」と言った${CF(s)}の声は、少しさみしそうだった。`; }},
    {t:'ゲームやテレビの方がいい', c:s=>s.year>=1965, e:(s,c)=>{ Hadd(s,'game',1,0,3); R(s,'father',-2); return `${CF(s)}は一人で出かけていった。`; }},
  ]});

EV({id:'f_business_help', tag:'family', rep:true, cd:2, a:[6,19], title:'家業の手伝い',
  cond:s=>hasF(s) && fa(s).biz,
  w:2,
  pre:s=>({w: ({farmer:pick(['田植え','稲刈り','みかんの収穫','畑の草取り']), fisher:pick(['網の手入れ','朝の水揚げ','干物づくり']), shop:'店番', factory_own:'工場の片づけ', doctor:'医院の掃除'})[fa(s).job] || '仕事の手伝い'}),
  text:(s,c)=>`「人手が足りないから、${c.w}を手伝ってくれ」と${CF(s)}に頼まれた。${hasPol(s,'heir')?'いずれはお前が継ぐんだから、とも。':''}`,
  ch:[
    {t:'進んで手伝う', e:(s,c)=>{ S(s,{diligent:4, health:2, craft:2}); R(s,'father',6); M(s,1000); if(hasPol(s,'heir')) flag(s,'heirOK',(F(s,'heirOK')||0)+1); return `「筋がいいな」と言われて、まんざらでもなかった。`; }},
    {t:'しぶしぶ手伝う', e:(s,c)=>{ S(s,{diligent:2}); R(s,'father',1); return `夕方には、くたくたになっていた。`; }},
    {t:'「継ぐ気はない」とはっきり言う', c:s=>s.age>=12 && hasPol(s,'heir'), e:(s,c)=>{ S(s,{confident:3, rebel:3}); R(s,'father',-8); flag(s,'refuseHeir',true); return `${CF(s)}は何も言わず、黙々と手を動かし続けた。`; }},
    {t:'逃げ出して遊びに行く', e:(s,c)=>{ S(s,{rebel:3, happy:2}); R(s,'father',-4); return `帰ったらこってり叱られた。`; }},
  ]});

EV({id:'f_business_bad', tag:'family', a:[0,19], title:'家業の危機',
  cond:s=>hasF(s) && fa(s).biz && fa(s).job!=='doctor',
  w:s=> (s.year>=1991&&s.year<=2003)?2:(s.year>=1973&&s.year<=1975)?2: fa(s).job==='coal'?3:0.7,
  text:s=>{ const j=fa(s).job; return j==='farmer'?`${pick(['冷夏で米が不作','台風で畑が全滅','農産物の価格が暴落'])}。家の収入が大きく減った。` : j==='fisher'?`不漁が続いている。燃料代ばかりがかさむ。` : j==='shop'?`近くに大型スーパー${s.year>=1995?'（郊外型ショッピングモール）':''}ができて、店の客が激減した。` : `取引先が倒れ、工場の仕事が一気になくなった。`; },
  ch:[
    {t:'お年玉の貯金を差し出す', c:s=>s.money>0 && s.age>=7, e:s=>{ E(s,-12); const m=s.money; s.money=0; fx(s,'所持金',-m); R(s,'parents',10); S(s,{kind:5}); return `${CF(s)}は受け取らなかった。代わりに、ぎゅっと${s.name}を抱きしめた。`; }},
    {t:'自分にできることを手伝う', c:s=>s.age>=8, e:s=>{ E(s,-10); S(s,{diligent:4}); R(s,'father',5); return `家族で力を合わせた。それでも苦しいことに変わりはなかった。`; }},
    {t:'不安を胸にしまう', e:s=>{ E(s,-14); S(s,{happy:-3}); A(s,-4); return `大人たちのひそひそ声が、夜遅くまで続いた。`; }},
  ]});

EV({id:'f_bankrupt', tag:'family', a:[0,19], title:'廃業',
  cond:s=>hasF(s) && fa(s).biz && s.home.econ<22 && fa(s).job!=='doctor',
  w:3,
  text:s=>`家業を畳むことになった。${s.home.econ<12?'借金も残った。':''}${CF(s)}は${pick(['工場勤め','トラック運転手','警備員','知り合いの会社'])}の仕事を探し始めた。`,
  e:s=>{ const f=fa(s); f.biz=false; f.job='reemployed'; f.jobName=pick(['工場勤務','トラック運転手','警備員','知人の会社の社員']); f.inc=32; f.stab=45; if(f.policy==='heir') f.policy='neglect'; E(s,-8); A(s,-8); S(s,{happy:-6}); if(chance(0.5)) moveHome(s,false); L(s,'家業が廃業する',3); return `店（家業）の看板が下ろされた日、${CF(s)}はずっと黙っていた。`; }});

EV({id:'f_poor', tag:'family', rep:true, cd:3, a:[6,18], title:'お金がない',
  cond:s=>s.home.econ<30,
  w:s=> (35-s.home.econ)/6,
  pre:s=>({what: pick(s.age<12 ? ['給食費','遠足のバス代','クラスで流行っている文房具','友達と同じ運動靴','習い事の月謝'] : ['修学旅行の積立金','部活の遠征費','参考書代','友達と遊びに行くお金','制服の買い替え'])}),
  text:(s,c)=>`${c.what}が必要になった。でも、家にそんな余裕がないことは${s.name}にもわかっている。`,
  ch:[
    {t:'言い出さずに我慢する', e:(s,c)=>{ S(s,{happy:-4, kind:2, confident:-2}); return `${c.what}のことは、誰にも言わなかった。`; }},
    {t:'思い切って親に頼む', e:(s,c)=>{ E(s,-3); R(s,'parents',1); S(s,{happy:1}); return `${CP(s)}は「なんとかする」と言った。その晩、財布を何度も数え直しているのを見てしまった。`; }},
    {t:'自分の貯金から出す', c:s=>s.money>=yen(s,3000), e:(s,c)=>{ M(s,-3000); S(s,{diligent:2, confident:2}); return `少しだけ、大人に近づいた気がした。`; }},
    {t:'新聞配達で稼ぐ', c:s=>s.age>=12, e:(s,c)=>{ M(s,20000); S(s,{diligent:4, health:1}); Hadd(s,'sleep',-1,-1,0); return `夜明け前の町を自転車で走るのが日課になった。`; }},
  ]});

EV({id:'f_rich', tag:'family', a:[5,17], title:'お金持ちの家の子',
  cond:s=>s.home.econ>75,
  w:1.5,
  text:s=>`「${s.name}んちって金持ちだよな」。友達の何気ない一言。${s.year>=1985?'家には最新のゲーム機もビデオデッキもそろっている。':'家には近所でいちばん早くカラーテレビが来た。'}`,
  ch:[
    {t:'友達を家に呼んで一緒に遊ぶ', e:s=>{ S(s,{social:4, happy:3}); const f=aFriend(s)||addFriend(s); FR(s,f,6); return `${s.name}の家は、たまり場になった。`; }},
    {t:'自慢する', e:s=>{ S(s,{confident:3, kind:-3}); for(const f of s.friends) f.close-=3; return `少し、友達との間に溝ができた気がした。`; }},
    {t:'なんとなく恥ずかしくて隠す', e:s=>{ S(s,{kind:2, confident:-1}); return `お金のことは口にしないようにした。`; }},
  ]});

EV({id:'f_kisei', tag:'family', rep:true, cd:2, a:[2,17], title:'祖父母の家へ',
  cond:s=>gps(s).some(g=>!g.home),
  w:1.6,
  pre:s=>({gp: pick(gps(s).filter(g=>!g.home)).id, season: pick(['お盆','お正月'])}),
  text:(s,c)=>`${c.season}、${call(s,c.gp)}の家へ帰省した。${rural(s)?'':'田んぼと山に囲まれた、空気のおいしいところだ。'}親戚の子どもたちも集まっている。`,
  ch:[
    {t:'いとこたちと虫取り・川遊び', e:(s,c)=>{ S(s,{curious:3, social:3, happy:4, health:1}); R(s,c.gp,3); return `日が暮れるまで遊んだ。いとこの${randName(s.birthYear,pick(['m','f']))}とは文通する約束をした。`; }},
    {t:`${'祖父母'}の昔話を聞く`, e:(s,c)=>{ R(s,c.gp,8); S(s,{kind:2, reading:1, curious:2}); return `${call(s,c.gp)}は、${fam(s,c.gp).by<1935?'戦争中の話や、':''}${CF(s)}や${CM(s)}の子どもの頃の話をしてくれた。`; }},
    {t:'お小遣いをもらう', e:(s,c)=>{ M(s,5000); R(s,c.gp,2); return `「みんなには内緒だよ」。`; }},
    {t:'退屈なのでずっとゲーム・漫画', c:s=>s.year>=1975 && s.age>=7, e:(s,c)=>{ R(s,c.gp,-3); S(s,{social:-1}); return `「せっかく来たのに」と言われた。`; }},
  ]});

EV({id:'f_scold', tag:'family', rep:true, cd:2, a:[3,18], title:'叱られる',
  cond:s=>parentsHome(s).length>0,
  w:1.5,
  pre:s=>({p: aParent(s).id, why: pick(s.age<10 ? ['ふすまに落書きをした','門限を破った','宿題をやらなかった','弟や妹を泣かせた','お皿を割って隠した','ご飯の前におやつを食べた'] : ['テストの点が悪かった','帰りが遅かった','口のきき方が悪い','部屋が汚すぎる','夜更かししている','学校から電話があった'])}),
  text:(s,c)=>{ const p=fam(s,c.p); return `${c.why}ことで、${call(s,p)}にこっぴどく叱られた。${p.policy==='sparta'&&s.year<2000?'「歯を食いしばれ！」':''}${p.pers==='temper'?'怒鳴り声が家中に響いた。':''}`; },
  ch:[
    {t:'素直に謝る', e:(s,c)=>{ R(s,c.p,2); S(s,{diligent:2, rebel:-1}); return `「わかればいいんだ」。`; }},
    {t:'口答えする', c:s=>s.age>=7, e:(s,c)=>{ R(s,c.p,-5); S(s,{rebel:4, confident:2}); return `火に油を注いだ。${s.year<1995&&fam(s,c.p).policy==='sparta'?'押し入れに閉じ込められた。':'さらに怒られた。'}`; }},
    {t:'泣く', c:s=>s.age<12, e:(s,c)=>{ S(s,{confident:-2, happy:-2}); return `泣けば済むと思ってるのか、とさらに言われた。`; }},
    {t:'聞き流す', c:s=>s.age>=11, e:(s,c)=>{ R(s,c.p,-3); S(s,{rebel:2}); return `「はいはい」。ドアを閉めた。`; }},
    {t:'家を飛び出す', c:s=>s.age>=9, e:(s,c)=>{ R(s,c.p,-2); S(s,{rebel:4, confident:1}); return `公園で日が暮れるまで過ごした。帰ると、${call(s,c.p)}が玄関の前で待っていた。`; }},
  ]});

EV({id:'f_praise', tag:'family', rep:true, cd:3, a:[3,18], title:'褒められる',
  cond:s=>parentsHome(s).length>0,
  w:1,
  pre:s=>({p: aParent(s).id}),
  text:(s,c)=>`${call(s,c.p)}が、${pick(['お手伝いをしたこと','テストの点がよかったこと','近所の人に挨拶をしたこと','弟や妹にやさしくしたこと','絵が上手に描けたこと','かけっこで頑張ったこと'])}を珍しく褒めてくれた。`,
  ch:[
    {t:'照れくさいけどうれしい', e:(s,c)=>{ R(s,c.p,5); S(s,{confident:3, happy:3}); return `その日は一日、足取りが軽かった。`; }},
    {t:'もっと褒められたくて頑張る', e:(s,c)=>{ R(s,c.p,3); S(s,{diligent:3, confident:1}); return `${s.name}は「いい子」を目指しはじめた。`; }},
    {t:'「別に」と素っ気なくする', c:s=>s.age>=11, e:(s,c)=>{ R(s,c.p,-1); S(s,{rebel:1, confident:1}); return `顔がにやけそうになるのを必死にこらえた。`; }},
  ]});

EV({id:'f_reconcile', tag:'family', rep:true, cd:4, a:[10,19], title:'親との距離',
  cond:s=>parentsHome(s).some(p=>p.rel<32),
  w:2,
  pre:s=>({p: parentsHome(s).find(p=>p.rel<32).id}),
  text:(s,c)=>`${call(s,c.p)}とは、もう何か月もまともに口をきいていない。台所で二人きりになった。`,
  ch:[
    {t:'思い切って話しかける', e:(s,c)=>{ R(s,c.p,12); S(s,{confident:2, kind:2}); A(s,3); return `ぎこちない会話だった。でも、それでよかった。`; }},
    {t:'本音をぶつける', e:(s,c)=>{ const ok = chance(0.5 + (s.t.kind-50)/200); if(ok){ R(s,c.p,15); A(s,4); S(s,{confident:3}); return `「そんなふうに思ってたのか」。${call(s,c.p)}は、初めて${s.name}の話を最後まで聞いた。`; } R(s,c.p,-6); S(s,{rebel:3}); return `言い合いになり、ますますこじれた。`; }},
    {t:'黙って部屋に戻る', e:(s,c)=>{ R(s,c.p,-2); S(s,{happy:-2}); return `冷蔵庫の音だけが響いていた。`; }},
  ]});

EV({id:'f_house_buy', tag:'family', a:[0,16], title:'マイホーム',
  cond:s=>s.home.econ>=48 && !/持ち家|一戸建て|大きな|祖父母の家|分譲/.test(s.home.house) && s.year>=1962 && s.year<=2010 && parentsHome(s).length>0,
  w:s=> (s.year>=1965&&s.year<=1991)?2.5:1,
  text:s=>`${CP(s)}が「ついに家を買ったぞ！」と言った。${s.year>=1970?'35年ローンの':''}郊外の一戸建てだ。${s.age>=6?'ただし、学区が変わるので転校することになる。':''}`,
  ch:[
    {t:'自分の部屋がもらえる！', e:s=>{ s.home.house='郊外の一戸建て（持ち家）'; flag(s,'ownRoom',true); moveHome(s,false,'house'); E(s,-8); A(s,6); S(s,{happy:5}); L(s,'マイホームに引っ越す',2); return `${s.name}は初めて自分だけの部屋を手に入れた。壁に何を貼ろうか考えるだけで楽しい。`; }},
    {t:'友達と離れるのがいやだ', c:s=>s.age>=6, e:s=>{ s.home.house='郊外の一戸建て（持ち家）'; moveHome(s,false,'house'); E(s,-8); A(s,4); S(s,{happy:-2}); L(s,'マイホームに引っ越す',2); return `最後の日、友達がみんなで寄せ書きをくれた。`; }},
  ]});

EV({id:'f_gp_cohab', tag:'family', a:[2,17], title:'祖父母との同居',
  cond:s=>gpsHome(s).length===0 && gps(s).some(g=>ageOf(s,g)>=74) && parentsHome(s).length>0,
  w:1.2,
  pre:s=>({gp: gps(s).find(g=>ageOf(s,g)>=74).id}),
  text:(s,c)=>`一人暮らしだった${call(s,c.gp)}が、足腰が弱って、この家で一緒に暮らすことになった。`,
  ch:[
    {t:'歓迎する', e:(s,c)=>{ const g=fam(s,c.gp); g.home=true; R(s,g,8); S(s,{kind:3}); A(s,2); L(s,`${call(s,g)}と同居を始める`,2); return `${call(s,g)}は「世話になるねえ」と何度も頭を下げた。`; }},
    {t:'部屋が狭くなるのはいやだ', c:s=>s.age>=8, e:(s,c)=>{ const g=fam(s,c.gp); g.home=true; R(s,g,-3); S(s,{rebel:1}); A(s,-2); L(s,`${call(s,g)}と同居を始める`,2); return `自分の部屋の半分が、${call(s,g)}の荷物で埋まった。`; }},
  ]});

EV({id:'f_care', tag:'family', rep:true, cd:3, a:[6,19], title:'介護',
  cond:s=>gpsHome(s).some(g=>ageOf(s,g)>=76 && g.health<45),
  w:2.5,
  pre:s=>({gp: gpsHome(s).find(g=>ageOf(s,g)>=76 && g.health<45).id}),
  text:(s,c)=>`${call(s,c.gp)}の物忘れがひどくなってきた。${s.name}のことを${CF(s)||'誰か'}の名前で呼ぶこともある。${hasM(s)?CM(s)+'は介護で疲れきっている。':''}`,
  ch:[
    {t:'話し相手になる', e:(s,c)=>{ R(s,c.gp,8); S(s,{kind:5, happy:-1}); A(s,2); return `同じ話を何度でも聞いた。${call(s,c.gp)}は、そのたびにうれしそうに話した。`; }},
    {t:'食事や着替えを手伝う', c:s=>s.age>=10, e:(s,c)=>{ R(s,c.gp,6); R(s,'mother',5); S(s,{kind:4, diligent:3, happy:-2}); A(s,3); return `「ありがとうね」。その一言のために頑張れた。`; }},
    {t:'正直、関わりたくない', e:(s,c)=>{ R(s,c.gp,-4); S(s,{happy:-2}); A(s,-3); return `家の中に漂うにおいから、${s.name}は目を背けた。`; }},
  ]});

EV({id:'f_relatives', tag:'family', rep:true, cd:4, a:[6,19], title:'親戚の集まり',
  w:0.9,
  pre:s=>({cousin: randName(s.birthYear, pick(['m','f'])), what: pick(['法事','正月の集まり','いとこの結婚式'])}),
  text:(s,c)=>`${c.what}で親戚が集まった。同い年のいとこ・${c.cousin}は${pick(['有名私立に合格したらしい','スポーツの全国大会に出たらしい','すっかり垢抜けていた','学校をやめたらしい'])}。おばさんたちの話題は、${s.name}の${s.age<12?'成績':'進路'}のことに。`,
  ch:[
    {t:'愛想よく受け答えする', e:s=>{ S(s,{social:3}); R(s,'parents',2); M(s,3000); return `「しっかりしてるわねえ」と、お小遣いをもらった。`; }},
    {t:'いとこと抜け出して遊ぶ', e:s=>{ S(s,{social:2, happy:3}); return `大人の話より、いとことのおしゃべりの方がずっと楽しい。`; }},
    {t:'居心地が悪くて黙っている', e:s=>{ S(s,{social:-1, confident:-1}); return `早く帰りたい、とずっと思っていた。`; }},
  ]});
