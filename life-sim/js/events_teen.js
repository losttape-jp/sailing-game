'use strict';
// ============================================================
//  12〜20歳：中学・高校・進路・18歳以降
// ============================================================

const CLUBS = {
  baseball:{n:'野球部', sk:'sport', sport:true}, soccer:{n:'サッカー部', sk:'sport', sport:true, y0:1965},
  basket:{n:'バスケットボール部', sk:'sport', sport:true}, volley:{n:'バレーボール部', sk:'sport', sport:true},
  track:{n:'陸上部', sk:'sport', sport:true}, judo:{n:'柔道部', sk:'sport', sport:true}, kendo:{n:'剣道部', sk:'sport', sport:true},
  tennis:{n:'ソフトテニス部', sk:'sport', sport:true}, swim:{n:'水泳部', sk:'sport', sport:true}, table:{n:'卓球部', sk:'sport', sport:true},
  brass:{n:'吹奏楽部', sk:'music'}, chorus:{n:'合唱部', sk:'music'}, art:{n:'美術部', sk:'art'}, science:{n:'科学部', sk:'math'},
  lit:{n:'文芸部', sk:'reading'}, pc:{n:'パソコン部', sk:'tech', y0:1984}, light:{n:'軽音楽部', sk:'music', y0:1972, h:true},
  dance:{n:'ダンス部', sk:'sport', sport:true, y0:2005, h:true}, cook:{n:'家庭科部', sk:'cook'}, shogi:{n:'囲碁将棋部', sk:'math'},
  drama:{n:'演劇部', sk:'reading'}, rugby:{n:'ラグビー部', sk:'sport', sport:true, h:true}, eng:{n:'英語部（ESS）', sk:'lang', h:true},
};
function clubOpts(s, high){
  const ks = Object.keys(CLUBS).filter(k=>{ const c=CLUBS[k]; return (!c.y0||s.year>=c.y0) && (!c.h||high); });
  const want = [];
  for(const l of s.lessons){ const m={baseball:'baseball',soccer:'soccer',swim:'swim',kendo:'kendo',karate:'judo',piano:'brass',violin:'brass',kaiga:'art',english:'eng',prog:'pc',dance:'dance'}[l]; if(m && ks.includes(m)) want.push(m); }
  if(s.club && ks.includes(s.club)) want.push(s.club);
  const rest = shuffle(ks.filter(k=>!want.includes(k)));
  return [...new Set(want.concat(rest))].slice(0,5);
}
function joinClub(s,k){
  s.club = k; s.clubs.push(CLUBS[k].n);
  const c=CLUBS[k]; S(s,{[c.sk]:4, social:2});
  if(c.sport) Hadd(s,'exercise',1,0,2);
  addFriend(s,{tag: c.n+'の'});
  L(s, `${c.n}に入る`, 1);
}

// ---------------- 中学入学 ----------------
EV({id:'j_enter', forced:true, a:[12,12], season:'春', title:'中学校へ',
  cond:s=>['elem','futoko'].includes(s.school.stage) || F(s,'futoko'),
  pre:s=> F(s,'chuju') ? {pass: examPass(s, 60), juken:true} : {juken:false},
  text:(s,c)=>{
    if(c.juken) return c.pass ? `合格発表の掲示板に、${s.name}の受験番号があった！${CP(s)}が隣で泣いていた。\n春から私立の中高一貫校に通うことができる。` : `掲示板のどこにも、${s.name}の番号はなかった。1年間の努力が、頭の中でぐるぐる回る。\n春からは地元の公立中学に通うことになる。`;
    return `${s.townName}中学校に入学した。${s.year<1990?(s.sex==='m'?'詰め襟の学生服':'セーラー服'):'ブレザーの制服'}はまだ少し大きい。${s.year<1990&&rural(s)&&s.sex==='m'?'\n校則で、男子は全員丸刈りだ。':''}`;
  },
  ch:[
    {t:'私立中学に進学する', c:(s,c)=>c.juken&&c.pass, e:s=>{ setSchool(s,'junior', pick(['聖','開','栄','学','光'])+pick(['陵','明','光','和','英'])+'中学校', 75); flag(s,'privateJH',true); H(s,'study',1); E(s,-8); S(s,{confident:6, happy:5}); R(s,'parents',6); L(s,'私立中学に合格・進学',3); return `電車通学が始まった。周りはみんな頭のいい子ばかりだ。`; }},
    {t:'受かったけど、地元の中学に行く', c:(s,c)=>c.juken&&c.pass, e:s=>{ setSchool(s,'junior', s.townName+'中学校', 50, true); S(s,{confident:4, rebel:2}); R(s,'parents',-6); L(s,'私立に合格したが、公立中学へ',2); return `「なんのために頑張ったの」と言われたが、後悔はなかった。`; }},
    {t:'悔しさを胸に公立へ', c:(s,c)=>c.juken&&!c.pass, e:s=>{ setSchool(s,'junior', s.townName+'中学校', 50, true); S(s,{confident:-5, happy:-5, diligent:2}); L(s,'中学受験に失敗',2); return `${hasPol(s,'eager')?CP(s)+'はしばらく口をきいてくれなかった。':'「よく頑張った」と言われたのが、かえってつらかった。'}`; }},
    {t:'新しい環境にわくわくする', c:(s,c)=>!c.juken, e:s=>{ setSchool(s,'junior', s.townName+'中学校', 50, true); flag(s,'futoko',false); S(s,{curious:3, social:2}); addFriend(s); L(s,'中学校に入学',2); return `ほかの小学校から来た子たちと、すぐに打ち解けた。`; }},
    {t:'先輩たちが怖い', c:(s,c)=>!c.juken, e:s=>{ setSchool(s,'junior', s.townName+'中学校', 50, true); flag(s,'futoko',false); S(s,{confident:-2, diligent:2}); L(s,'中学校に入学',2); return `${s.year>=1975&&s.year<=1990?'廊下には、裾の長い学ランやスカートの長い先輩がたむろしている。':'3年生は大人に見えた。'}`; }},
    {t:'小学校の人間関係をリセットしたい', c:(s,c)=>!c.juken && (s.school.bullied>0 || F(s,'futoko')), e:s=>{ setSchool(s,'junior', s.townName+'中学校', 50, false); flag(s,'futoko',false); s.school.bullied=0; S(s,{confident:3, happy:3}); L(s,'中学校に入学（心機一転）',2); return `誰も昔の${s.name}を知らないクラス。もう一度、始められる気がした。`; }},
  ]});

EV({id:'j_club', forced:true, a:[12,12], season:'春', title:'部活選び',
  pre:s=>({opts: clubOpts(s,false)}),
  text:s=>`部活の勧誘がすごい。${s.year<2000?'中学では部活に入るのが当たり前、という空気だ。':'帰宅部という選択肢もある。'}`,
  ch:[0,1,2,3,4].map(i=>({t:(s,c)=>c.opts[i]?CLUBS[c.opts[i]].n+'に入る':'', c:(s,c)=>!!c.opts[i], e:(s,c)=>{ joinClub(s,c.opts[i]); return `${CLUBS[c.opts[i]].n}での日々が始まった。${CLUBS[c.opts[i]].sport&&s.year<2000?'1年生は球拾いと声出しからだ。':''}`; }})).concat([
    {t:'帰宅部', e:s=>{ s.club=null; S(s,{happy:2}); return `放課後は自由だ。`; }},
  ])});

// ---------------- 部活 ----------------
EV({id:'t_club_hard', rep:true, cd:2, a:[12,17], title:'部活がきつい', w:s=>s.club?2:0,
  cond:s=>!!s.club,
  text:s=>`${CLUBS[s.club].n}の練習がきつい。${CLUBS[s.club].sport?(s.year<2000?'水を飲むな、と言われながら走り込みが続く。':'朝練と土日の練習で休みがない。'):'コンクール前で、毎日遅くまで残っている。'}`,
  ch:[
    {t:'歯を食いしばって続ける', e:s=>{ const k=CLUBS[s.club].sk; S(s,{[k]:5, diligent:4, health: CLUBS[s.club].sport?2:0, happy:-1}); return `少しずつ、体と技術がついてきた。`; }},
    {t:'ときどきサボる', e:s=>{ S(s,{rebel:2, happy:2}); if(chance(0.4)) return `顧問に見つかって、グラウンド20周を命じられた。`; return `ゲームセンターで時間をつぶした。`; }},
    {t:'退部する', e:s=>{ const n=CLUBS[s.club].n; L(s,`${n}をやめる`,1); s.club=null; H(s,'exercise',0); S(s,{happy:3, confident:-2}); return `${n}をやめた。急に放課後が長くなった。`; }},
    {t:'練習方法を自分で工夫する', c:s=>s.t.curious>50, e:s=>{ const k=CLUBS[s.club].sk; S(s,{[k]:6, smarts:1, confident:2}); return `顧問が「誰に教わった？」と驚いた。`; }},
  ]});

EV({id:'t_club_match', rep:true, cd:1, a:[12,17], title:'大会・コンクール', w:s=>s.club?1.6:0, season:'夏',
  cond:s=>!!s.club,
  text:s=>`${CLUBS[s.club].n}の${CLUBS[s.club].sport?'夏の大会':'コンクール'}。${s.sk[CLUBS[s.club].sk]>55?s.name+'は中心メンバーだ。':s.sk[CLUBS[s.club].sk]>35?'レギュラーぎりぎりの位置にいる。':'ベンチ（客席）から見守る立場だ。'}`,
  ch:[
    {t:'全力を出し切る', e:s=>{ const k=CLUBS[s.club].sk; const lvl=s.sk[k]; const r = Math.random()*100 + lvl*0.8 + (s.school.rank>70?0:5); let t;
      if(lvl>75 && r>130){ t='県大会で優勝し、全国大会への切符をつかんだ！'; S(s,{confident:8, happy:8}); L(s,`${CLUBS[s.club].n}で全国大会出場`,3); flag(s,'national',true); }
      else if(lvl>50 && r>95){ t='地区大会を勝ち抜き、県大会でベスト8に入った。'; S(s,{confident:5, happy:5}); L(s,`${CLUBS[s.club].n}で県大会ベスト8`,2); }
      else if(r>60){ t='初戦は突破したが、2回戦で強豪に敗れた。'; S(s,{confident:2, happy:1}); }
      else { t='初戦敗退。泣いている先輩の背中を見ていた。'; S(s,{happy:-2, diligent:2}); }
      S(s,{[k]:3, social:2}); for(const f of s.friends.filter(f=>f.tag.includes('部'))) FR(s,f,5); return t; }},
    {t:'仲間を支える側に回る', e:s=>{ S(s,{kind:4, social:3}); for(const f of s.friends.filter(f=>f.tag.includes('部'))) FR(s,f,6); return `誰よりも声を出して、仲間を支えた。`; }},
  ]});

EV({id:'t_senpai', a:[12,17], title:'先輩と後輩', w:s=>s.club?1.3:0.3,
  cond:s=>!!s.club,
  text:s=>`${CLUBS[s.club].n}の先輩${s.year<2000?'は絶対だ。1年生は先輩の前で直立不動、返事は「はい」のみ。':'に、理不尽な用事を言いつけられた。'}`,
  ch:[
    {t:'言われた通りにする', e:s=>{ S(s,{diligent:3, confident:-2}); return `体育会の縦社会を、骨身に染みて覚えた。`; }},
    {t:'理不尽なことには反論する', e:s=>{ S(s,{confident:4, rebel:4}); if(chance(0.5)) return `呼び出されて、しばらく目をつけられた。`; return `「お前、根性あるな」。なぜか気に入られた。`; }},
    {t:'自分が先輩になったら変えると誓う', e:s=>{ S(s,{kind:4, diligent:1}); flag(s,'goodSenpai',true); return `その誓いを、${s.name}は2年後に守ることになる。`; }},
  ]});

// ---------------- 中高の日常 ----------------
EV({id:'t_rebel', rep:true, cd:2, a:[12,17], title:'反抗期', w:s=> 1 + s.t.rebel/40,
  cond:s=>parentsHome(s).length>0,
  pre:s=>({p: aParent(s).id}),
  text:(s,c)=>`「${pick(['勉強しなさい','早く寝なさい','その髪は何','誰と遊んでるの','部屋を片付けなさい','スマホばっかり見てないで'])}」\n${call(s,c.p)}の言葉が、いちいち癇にさわる。`,
  ch:[
    {t:'「うるせえ！（うるさい！）」と怒鳴る', e:(s,c)=>{ R(s,c.p,-6); S(s,{rebel:4, confident:2}); A(s,-3); return `ドアを思い切り閉めた。壁がびりびり震えた。`; }},
    {t:'無視する', e:(s,c)=>{ R(s,c.p,-3); S(s,{rebel:2, social:-1}); return `必要なこと以外、口をきかない日が続いた。`; }},
    {t:'ぐっとこらえて「わかった」と言う', e:(s,c)=>{ R(s,c.p,2); S(s,{diligent:2, happy:-1}); return `言いたいことは山ほどあった。`; }},
    {t:'冷静に自分の考えを説明する', c:s=>s.t.confident>45, e:(s,c)=>{ R(s,c.p,4); S(s,{confident:3, social:2}); return `${call(s,c.p)}は「……あんたも大きくなったわね」とつぶやいた。`; }},
  ]});

EV({id:'t_furyo', a:[13,17], title:'不良グループ', w:s=> (s.year>=1975&&s.year<=1992?2.2:0.8) + s.t.rebel/60,
  text:s=>`${s.year>=1975&&s.year<=1992?'剃り込みを入れた先輩たちに「お前、なかなか見込みあるな」と声をかけられた。たまり場は駅裏の空き地だ。':'夜のコンビニの前でたむろしているグループに誘われた。'}`,
  ch:[
    {t:'仲間に入る', e:s=>{ flag(s,'furyo',true); S(s,{rebel:8, confident:4, social:3, diligent:-4, looks:2}); Hadd(s,'study',-1,-1,3); Hadd(s,'sleep',-1,-1,0); R(s,'parents',-6); A(s,-4); addFriend(s,{tag:'ワルの'}); L(s,'不良グループとつるみ始める',2); return `${s.year<1995?'学ランの裾を長くし、カバンを薄くつぶした。':'夜遊びが増えた。'}妙に居心地がよかった。`; }},
    {t:'ほどほどに付き合う', e:s=>{ S(s,{rebel:3, social:2}); addFriend(s,{close:30, tag:'ちょっと悪い'}); return `一線を越えないように、うまく距離をとった。`; }},
    {t:'関わらない', e:s=>{ S(s,{diligent:2}); return `目を合わせないようにして、横を通り過ぎた。`; }},
  ]});

EV({id:'t_furyo_trouble', rep:true, cd:1, a:[13,19], title:'夜の街', w:4,
  cond:s=>F(s,'furyo'),
  text:s=>`仲間たちと${s.year<1995?'バイクで夜の国道を流して':'深夜の繁華街をうろついて'}いると、${pick(['他校のグループと鉢合わせした','パトカーのサイレンが近づいてきた','仲間の一人が「もっとヤバいことやろうぜ」と言い出した'])}。`,
  ch:[
    {t:'一緒に突っ走る', e:s=>{ S(s,{rebel:5, confident:2}); if(chance(0.35)){ R(s,'parents',-10); A(s,-8); S(s,{happy:-5}); L(s,'警察に補導される',3); flag(s,'hodou',true); s.school.perf-=5; return `補導された。警察署に迎えに来た${CP(s)}は、何も言わずに${s.name}の頬を張った。`; } if(chance(0.1)){ S(s,{health:-15}); L(s,'夜の事故で大けが',3); if(chance(0.15)){ die(s,'バイク事故'); return 'カーブを曲がりきれなかった。'; } return `転倒して大けがを負った。`; } return `朝方、こっそり家に帰った。`; }},
    {t:'その場を離れる', e:s=>{ S(s,{diligent:2}); for(const f of s.friends.filter(f=>f.tag.includes('ワル'))) f.close-=8; return `「なんだよ、ビビってんのか」。背中に声が飛んできた。`; }},
    {t:'グループを抜ける決心をする', e:s=>{ flag(s,'furyo',false); S(s,{confident:3, rebel:-3}); for(const f of s.friends.filter(f=>f.tag.includes('ワル'))) f.close=5; L(s,'不良グループを抜ける',2); return `「抜けたい」と言うのは怖かった。でも、言えた。`; }},
  ]});

EV({id:'t_kosoku', a:[12,17], title:'校則', w:s=> s.year<2000?1.5:0.7,
  text:s=>`${s.year<1995?(s.sex==='m'?'髪が耳にかかったら生徒指導室行き。':'スカート丈は膝下5センチ、靴下は白、と細かく決まっている。'):'「地毛証明書」を出せと言われた。'}校門には毎朝、生活指導の先生が竹刀を持って${s.year<1990?'':'（さすがに竹刀はないが）'}立っている。`,
  ch:[
    {t:'きっちり守る', e:s=>{ S(s,{diligent:3, rebel:-1}); return `目をつけられることはなかった。`; }},
    {t:'ギリギリを攻める', e:s=>{ S(s,{looks:2, rebel:2, confident:1}); return `毎朝、校門の前で裾を直すのが日課になった。`; }},
    {t:'生徒会で校則の見直しを訴える', c:s=>s.t.confident>50, e:s=>{ S(s,{confident:4, social:3, smarts:1}); L(s,'校則の見直しを訴える',2); return chance(0.4)?`一部の校則が変わった！学校の歴史に名前が残った気がした。`:`職員会議で却下された。でも、賛同してくれる仲間ができた。`; }},
  ]});

EV({id:'t_test', rep:true, cd:1, a:[12,17], title:'定期テスト', w:1.6,
  text:s=>`定期テストまであと1週間。${s.school.stage==='high'?'赤点を取ると補習だ。':''}${s.hab.game>1||s.hab.phone>1?'でも、つい手がゲーム（スマホ）に伸びる。':''}`,
  ch:[
    {t:'計画的にコツコツ勉強', e:s=>{ Hadd(s,'study',1,0,3); S(s,{smarts:2, diligent:3}); s.school.perf+=3; return `学年順位が少し上がった。`; }},
    {t:'前日に一夜漬け', e:s=>{ Hadd(s,'sleep',-1,-1,0); S(s,{smarts:1, health:-1}); return `覚えたはずのことは、テストが終わると同時に消えた。`; }},
    {t:'友達と勉強会', e:s=>{ S(s,{social:3, smarts:1}); const f=aFriend(s); if(f) FR(s,f,4); return `半分くらいはおしゃべりの時間だった。`; }},
    {t:'諦めて遊ぶ', e:s=>{ Hadd(s,'study',-1,-1,3); S(s,{happy:2, diligent:-2}); s.school.perf-=3; return `結果は……聞かないでほしい。`; }},
  ]});

EV({id:'t_love', rep:true, cd:2, a:[12,19], title:'恋', w:s=> s.love?0.2:1.6,
  cond:s=>!s.love,
  pre:s=>({name: randName(s.birthYear, s.sex==='m'?(chance(0.93)?'f':'m'):(chance(0.93)?'m':'f')), where: pick(['同じクラスの','部活の','塾で一緒の','委員会で一緒になった','通学の電車でよく見かける','幼なじみの'])}),
  text:(s,c)=>`${c.where}${c.name}のことが、頭から離れない。`,
  ch:[
    {t:'思い切って告白する', e:(s,c)=>{ const p = 0.25 + (s.st.looks-50)/150 + (s.t.social-50)/200 + (s.t.confident-50)/250; if(chance(p)){ s.love={name:c.name, close:60, since:s.age}; S(s,{happy:10, confident:5}); L(s,`${c.name}と付き合い始める`,2); return `「……うん、いいよ」。世界が急に輝いて見えた。`; } S(s,{happy:-6, confident:-4}); L(s,`${c.name}に告白してふられる`,1); return `「ごめん、友達としか見られない」。その夜は眠れなかった。`; }},
    {t:'手紙・メッセージで伝える', e:(s,c)=>{ const p = 0.22 + (s.sk.reading)/200 + (s.t.kind-50)/200; if(chance(p)){ s.love={name:c.name, close:55, since:s.age}; S(s,{happy:9, reading:2}); L(s,`${c.name}と付き合い始める`,2); return `返事は「私も（僕も）ずっと気になってた」。`; } S(s,{happy:-5}); return `既読（返事）がつかないまま、季節が変わった。`; }},
    {t:'まずは友達になる', e:(s,c)=>{ const f=addFriend(s,{name:c.name, sex: s.sex==='m'?'f':'m', close:45}); S(s,{social:2}); flag(s,'crushFriend',f.id); return `少しずつ話すようになった。`; }},
    {t:'見ているだけで満足', e:(s,c)=>{ S(s,{kind:1}); return `片想いも、それはそれで悪くない。`; }},
  ]});

EV({id:'t_date', rep:true, cd:1, a:[12,20], title:'デート', w:s=>s.love?2.5:0,
  cond:s=>!!s.love,
  text:s=>`${s.love.name}との${pick(s.year<1985?['喫茶店','映画館','公園','お祭り']:s.year<2005?['ゲームセンター','カラオケ','映画館','遊園地','ファミレス']:['カフェ','ショッピングモール','水族館','花火大会'])}デート。`,
  ch:[
    {t:'精いっぱいおしゃれして行く', e:s=>{ s.love.close+=10; M(s,-3000); S(s,{looks:2, happy:5}); Hadd(s,'groom',1,0,2); return `「今日、なんか雰囲気違うね」と言われた。`; }},
    {t:'自然体で楽しむ', e:s=>{ s.love.close+=8; S(s,{happy:5, social:2}); return `あっという間に門限の時間になった。`; }},
    {t:'将来のことを語り合う', c:s=>s.age>=15, e:s=>{ s.love.close+=12; S(s,{kind:2, confident:2}); return `夜の公園で、いつまでも話し込んだ。`; }},
    {t:'親にばれて大騒ぎ', c:s=>hasPol(s,'over')||hasPol(s,'tradition'), e:s=>{ s.love.close+=3; R(s,'parents',-5); S(s,{rebel:4}); return `「まだ早い！」。門限が1時間早くなった。`; }},
  ]});

EV({id:'t_breakup', rep:true, cd:1, a:[12,20], title:'別れ', w:s=> s.love ? (s.love.close<35?4:0.6) : 0,
  cond:s=>!!s.love,
  text:s=>`最近、${s.love.name}との${s.year<2000?'電話':'メッセージ'}が減っている。${pick(['進路が分かれそうだ','ほかに好きな人ができたらしい','すれ違いが続いている','ささいなことで喧嘩した'])}。`,
  ch:[
    {t:'話し合って関係を修復する', e:s=>{ if(chance(0.5 + (s.t.kind-50)/150)){ s.love.close=60; S(s,{kind:2, social:2}); return `正直な気持ちを伝え合って、仲直りできた。`; } return breakup(s); }},
    {t:'自分から別れを切り出す', e:s=>{ S(s,{confident:2}); return breakup(s); }},
    {t:'自然消滅を待つ', e:s=>breakup(s)},
  ]});
function breakup(s){ L(s,`${s.love.name}と別れる`,2); s.exes.push(s.love.name); const n=s.love.name; s.love=null; S(s,{happy:-8}); return `${n}とは別れることになった。${pick(['失恋ソングの歌詞が、全部自分のことのように思えた。','しばらく食欲がなかった。','それでも、朝は来た。'])}`; }

EV({id:'t_groom', rep:true, cd:2, a:[12,20], title:'身だしなみ', w:1.5,
  text:s=>`鏡の前で、自分の顔をまじまじと見る。${s.st.looks<40?'正直、あまり好きになれない。':s.st.looks>70?'まあ、悪くはない……と思う。':''}`,
  ch:[
    {t:'髪型や服装を研究する', e:s=>{ Hadd(s,'groom',1,0,2); M(s,-3000); S(s,{looks:4, confident:2}); return `${s.year<1980?'雑誌の切り抜きを持って床屋（美容室）に行った。':s.year<2005?'ファッション雑誌を隅から隅まで読んだ。':'動画でメイクやヘアセットを研究した。'}`; }},
    {t:'スキンケアと早寝を心がける', e:s=>{ Hadd(s,'groom',1,0,2); H(s,'sleep',0); S(s,{looks:2, health:2}); return `肌の調子がよくなってきた。`; }},
    {t:'運動して体を引き締める', e:s=>{ Hadd(s,'exercise',1,0,2); S(s,{looks:2, health:3, sport:2}); return `毎晩の腹筋とランニングが習慣になった。`; }},
    {t:'見た目なんてどうでもいい', e:s=>{ H(s,'groom',0); S(s,{confident:1}); return `中身で勝負だ。たぶん。`; }},
  ]});

EV({id:'t_acne', a:[12,16], title:'ニキビ', w:1.2,
  text:s=>`おでこに大きなニキビができた。${s.love?'明日は'+s.love.name+'と会う日なのに。':''}`,
  ch:[
    {t:'つぶす', e:s=>{ S(s,{looks:-2}); return `跡が残ってしまった。`; }},
    {t:'皮膚科に行く', e:s=>{ S(s,{looks:1}); M(s,-1500); return `薬を塗ったら、だんだん治ってきた。`; }},
    {t:'前髪で隠す', e:s=>{ S(s,{confident:-1}); return `前髪が長くなった。`; }},
  ]});

const MUSIC_ERA = (y)=> y<1966?['ロカビリー','歌謡曲','ラジオから流れる洋楽ポップス'] : y<1972?['グループ・サウンズ','来日したイギリスのロックバンド','フォークソング'] : y<1980?['フォークソング','アイドル歌謡','ニューミュージック','ハードロック'] : y<1987?['アイドル歌謡','テクノポップ','洋楽のヒットチャート','ヘビーメタル'] : y<1993?['バンドブームのロック','アイドル','ユーロビート'] : y<2000?['ミリオンセラーのJ-POP','ダンスミュージック','ヴィジュアル系バンド','渋谷系'] : y<2008?['J-POP','メロコア','ヒップホップ','R&B'] : y<2016?['ボーカロイド曲','アイドルグループ','K-POP','邦ロック'] : ['動画サイト発のアーティスト','K-POP','ボカロ','シティポップのリバイバル'];
EV({id:'t_music', rep:true, cd:3, a:[12,19], title:'音楽との出会い', w:1.6,
  pre:s=>({g: pick(MUSIC_ERA(s.year))}),
  text:(s,c)=>`${s.year<1980?'ラジオ':s.year<2005?'友達に借りたカセット（CD）':'動画サイト'}で聴いた${c.g}に、雷に打たれたような衝撃を受けた。`,
  ch:[
    {t:'楽器を始める', e:(s,c)=>{ const ins = pick(s.year<1965?['ギター','ハーモニカ']:['エレキギター','ベース','ドラム','キーボード','アコースティックギター']); M(s,-15000); S(s,{music:6, curious:3}); if(!s.hobbies.includes(ins)) s.hobbies.push(ins); L(s,`${ins}を始める`,2); return `${ins}を手に入れた。指が痛くなるまで練習した。${hasPol(s,'eager')?'「勉強はどうしたの」と言われながら。':''}`; }},
    {t:'ひたすら聴き込む', e:(s,c)=>{ S(s,{music:3, happy:4, curious:2}); if(!s.hobbies.includes(c.g)) s.hobbies.push(c.g); return `${c.g}のことなら、誰よりも詳しくなった。`; }},
    {t:'ライブ（コンサート）に行く', e:(s,c)=>{ M(s,-6000); S(s,{music:2, happy:6, social:2}); return `会場が揺れていた。耳鳴りがしばらく止まなかった。`; }},
    {t:'友達と語り合う', e:(s,c)=>{ S(s,{social:3, music:1}); const f=aFriend(s)||addFriend(s); FR(s,f,6); return `${f.name}も同じものが好きだった。`; }},
  ]});

EV({id:'t_band', rep:true, cd:2, a:[13,20], title:'バンド', w:s=> s.sk.music>25?1.8:0,
  text:s=>`「文化祭でバンドやらない？」と誘われた。`,
  ch:[
    {t:'やる！', e:s=>{ S(s,{music:5, social:4, confident:4}); addFriend(s,{tag:'バンド仲間の'}); flag(s,'band',true); L(s,'バンドを組む',2); return chance(0.5)?`ステージは大盛り上がり。この瞬間のために生きていると思った。`:`演奏はぼろぼろだったが、最高に楽しかった。`; }},
    {t:'裏方で手伝う', e:s=>{ S(s,{social:2, tech:2}); return `音響卓に座るのも、悪くなかった。`; }},
    {t:'恥ずかしいので断る', e:s=>{ S(s,{confident:-1}); return `客席から見るステージは、少しうらやましかった。`; }},
  ]});

EV({id:'t_radio', a:[12,18], y:[1965,1995], title:'深夜ラジオ', w:1.4,
  text:s=>`受験勉強の合間に聴き始めた深夜放送。パーソナリティの軽妙なトークに、すっかりはまってしまった。`,
  ch:[
    {t:'ハガキを投稿する', e:s=>{ S(s,{reading:4, curious:2}); const w=chance(0.15+s.sk.reading/200); Hadd(s,'sleep',-1,-1,0); if(w){ S(s,{confident:5}); L(s,'深夜ラジオにハガキが読まれる',2); return `ラジオネームが読まれた瞬間、布団の中で叫んだ。`; } return `何枚も送ったが、まだ読まれない。`; }},
    {t:'聴きながら勉強する', e:s=>{ S(s,{smarts:1, happy:3}); Hadd(s,'sleep',-1,-1,0); return `成績はともかく、夜が楽しみになった。`; }},
    {t:'早く寝る', e:s=>{ S(s,{health:2}); return `翌朝、友達の話についていけなかった。`; }},
  ]});

EV({id:'t_friend_trouble', rep:true, cd:3, a:[11,18], title:'友達とのすれ違い', w:s=> s.friends.length?1.3:0,
  cond:s=>s.friends.length>0,
  pre:s=>({f: bestFriend(s).id}),
  text:(s,c)=>`${frOf(s,c.f).name}が${s.year>=2012?'グループトークで':''}${s.name}の${pick(['悪口を言っていた','秘密をほかの子に話した','約束をすっぽかした'])}らしい。`,
  ch:[
    {t:'直接問いただす', e:(s,c)=>{ const f=frOf(s,c.f); if(chance(0.6)){ FR(s,f,8); S(s,{confident:2, social:2}); return `誤解だった。ふたりで笑い合った。`; } FR(s,f,-20); S(s,{happy:-4}); return `言い合いになり、それきり話さなくなった。`; }},
    {t:'何も言わずに距離を置く', e:(s,c)=>{ FR(s,frOf(s,c.f),-15); S(s,{social:-2}); return `廊下ですれ違っても、目を合わせなくなった。`; }},
    {t:'気にしないふりをする', e:(s,c)=>{ S(s,{happy:-3, kind:1}); return `胸のもやもやは、なかなか消えなかった。`; }},
  ]});

EV({id:'t_newfriend', rep:true, cd:2, a:[12,20], title:'新しい友達', w:s=> s.friends.length<3?2.5:1,
  text:s=>`${pick(['席替えで隣になった','同じ本を読んでいた','通学路が一緒の','好きなアーティストが同じだった','いつも一人でいる'])}${randName(s.birthYear,pick([s.sex,s.sex,s.sex==='m'?'f':'m']))}と話すきっかけがあった。`,
  ch:[
    {t:'自分から話しかける', e:s=>{ const f=addFriend(s,{close:50}); S(s,{social:4}); return `${f.name}とは妙に気が合った。`; }},
    {t:'相手が話しかけてくるのを待つ', e:s=>{ if(chance(0.5)){ const f=addFriend(s,{close:38}); return `${f.name}の方から声をかけてくれた。`; } S(s,{social:-1}); return `きっかけを逃した。`; }},
  ]});

EV({id:'t_keitai', a:[12,18], y:[1994,2040], title:'携帯電話', w:2,
  cond:s=>!F(s,'phone'),
  text:s=>`${s.year<1998?'ポケベルを持つのが女子高生（高校生）の間で大流行している。':s.year<2008?'みんな折りたたみのケータイを持っている。メールアドレスの交換が当たり前だ。':'中学生でもスマホを持っているのが普通になった。'}`,
  ch:[
    {t:'買ってもらう', c:s=>s.home.econ>=25, e:s=>{ flag(s,'phone',true); H(s,'phone',1); S(s,{social:4, tech:2}); L(s,s.year<1998?'ポケベルを持つ':'携帯電話を持つ',1); return `${s.year<1998?'数字の暗号でメッセージを送り合った。':'アドレス帳の登録件数が増えるのがうれしい。'}`; }},
    {t:'バイト代で自分で買う', c:s=>s.age>=15 && s.money>=yen(s,20000), e:s=>{ flag(s,'phone',true); H(s,'phone',1); M(s,-20000); S(s,{social:3, diligent:2}); return `料金も自分で払うことにした。`; }},
    {t:'持たない主義を貫く', e:s=>{ S(s,{confident:2, social:-3}); return `連絡はいつも家の電話だ。`; }},
  ]});

EV({id:'t_sns', rep:true, cd:2, a:[12,20], y:[2004,2040], title:'SNS', w:s=>F(s,'phone')?2:0,
  cond:s=>F(s,'phone'),
  text:s=>`${s.year<2010?'プロフや日記サイト':'SNS'}で、${pick(['クラスメイトの投稿に既読無視がどうこうと揉めている','自分の投稿に「いいね」がたくさんついた','知らない人からメッセージが来た','友達の楽しそうな写真ばかり流れてくる'])}。`,
  ch:[
    {t:'毎日たくさん投稿する', e:s=>{ Hadd(s,'phone',1,0,3); S(s,{social:3, confident:2}); if(chance(0.2)){ S(s,{happy:-6}); return `何気ない投稿が切り取られて炎上した。しばらく学校に行くのがつらかった。`; } return `フォロワーが少しずつ増えていった。`; }},
    {t:'見る専にする', e:s=>{ S(s,{happy:-1}); return `他人のキラキラした日常を眺めては、ため息をついた。`; }},
    {t:'思い切ってアプリを消す', e:s=>{ H(s,'phone',0); S(s,{happy:3, reading:2}); return `世界は案外、静かだった。`; }},
  ]});

EV({id:'t_dream', a:[13,16], title:'将来の夢', w:2.5,
  text:s=>`進路調査票に「将来の夢」を書く欄がある。${s.dream?'昔は「'+s.dream+'」になりたかった。':''}`,
  ch:(()=>{ const D=[['医者','smarts',60],['教師','kind',50],['公務員','diligent',45],['エンジニア・研究者','math',35],['ミュージシャン','music',40],['漫画家・イラストレーター','art',40],['スポーツ選手','sport',55],['作家・記者','reading',40],['料理人・パティシエ','cook',25],['看護師・保育士','kind',45],['会社を経営する','confident',55],['ゲームクリエイター','tech',30]];
    return [0,1,2,3].map(i=>({t:(s,c)=>`「${c.d[i][0]}」と書く`, c:(s,c)=>!!c.d[i], e:(s,c)=>{ s.dream=c.d[i][0]; S(s,{confident:2, diligent:2}); L(s,`将来の夢は「${s.dream}」`,2); return `書いてみると、少しだけ本気になれた気がした。`; }})).concat([{t:'まだわからない', e:s=>{ S(s,{curious:1}); return `白紙で出した。担任に呼ばれた。`; }}]); })(),
  pre:s=>{ const D=[['医者','smarts',60],['教師','kind',50],['公務員','diligent',45],['エンジニア・研究者','math',35],['ミュージシャン','music',40],['漫画家・イラストレーター','art',40],['スポーツ選手','sport',55],['作家・記者','reading',40],['料理人・パティシエ','cook',25],['看護師・保育士','kind',45],['会社を経営する','confident',55],['ゲームクリエイター','tech',30]];
    const sc = (d)=> (s.st[d[1]] ?? s.t[d[1]] ?? s.sk[d[1]] ?? 0) - d[2] + rnd(-15,15);
    return {d: D.sort((a,b)=>sc(b)-sc(a)).slice(0,4)}; },
});

EV({id:'t_school_trip_j', forced:true, a:[14,14], season:'春', title:'修学旅行（中学）',
  cond:s=>s.school.stage==='junior',
  pre:s=>({to: s.region==='近畿'?pick(['東京','長崎・九州']):pick(['京都・奈良','京都・奈良','広島・山口'])}),
  text:(s,c)=>`中学の修学旅行は${c.to}。${s.love?s.love.name+'と同じ班になれたらいいのに。':''}`,
  ch:[
    {t:'夜、旅館を抜け出す', e:(s,c)=>{ S(s,{rebel:4, social:3, happy:4}); L(s,`修学旅行で${c.to}へ`,1); return chance(0.5)?`先生に見つかり、廊下で正座させられた。いい思い出だ。`:`誰にも見つからず、夜の街を少しだけ歩いた。`; }},
    {t:'枕投げで盛り上がる', e:(s,c)=>{ S(s,{social:4, happy:4}); for(const f of s.friends.slice(0,3)) FR(s,f,5); L(s,`修学旅行で${c.to}へ`,1); return `部屋の全員で廊下に正座させられた。`; }},
    {t:'自由行動でお寺や史跡をじっくり巡る', e:(s,c)=>{ S(s,{curious:3, reading:2, art:2}); L(s,`修学旅行で${c.to}へ`,1); return `古いものの美しさが、初めてわかった気がした。`; }},
  ]});

EV({id:'t_late', rep:true, cd:2, a:[12,20], title:'夜ふかし', w:1.3,
  text:s=>`気づけば深夜2時。${s.year<1985?'ラジオ':s.year<2005?'ゲーム':'スマホ'}をやめられない。明日は1時間目から${pick(['テスト','体育','朝練'])}だ。`,
  ch:[
    {t:'もう少しだけ……', e:s=>{ Hadd(s,'sleep',-1,-1,0); S(s,{health:-2, happy:1}); return `朝、目覚ましを3回止めた。`; }},
    {t:'無理やり寝る', e:s=>{ H(s,'sleep',0); S(s,{health:1, diligent:1}); return `生活リズムを立て直した。`; }},
  ]});

EV({id:'t_diet', a:[12,20], title:'体型', w:1.2,
  text:s=>`${pick(['体重計の数字に愕然とした','友達に「ちょっと太った？」と言われた','雑誌のモデルと自分を比べてしまう'])}。`,
  ch:[
    {t:'運動と食事でまじめに取り組む', e:s=>{ Hadd(s,'exercise',1,0,2); H(s,'junk',0); S(s,{health:3, looks:3, diligent:2}); return `3か月で見違えるようになった。`; }},
    {t:'極端な食事制限をする', e:s=>{ S(s,{looks:2, health:-6, happy:-2}); return `体重は減ったが、立ちくらみが増えた。`; }},
    {t:'気にしない。食べたいものを食べる', e:s=>{ Hadd(s,'junk',1,0,2); S(s,{happy:3}); return `ポテトチップスはうまい。`; }},
  ]});

EV({id:'t_smoke', a:[14,19], title:'たばこ', w:s=> s.year<2005?1.5:0.6,
  text:s=>`${F(s,'furyo')?'仲間':'友達'}から「一本どう？」とたばこを差し出された。${s.year<1990?'大人はみんな、どこでも吸っている時代だ。':''}`,
  ch:[
    {t:'断る', e:s=>{ S(s,{confident:2}); return `「いらない」。案外あっさり引き下がってくれた。`; }},
    {t:'吸ってみる', e:s=>{ S(s,{rebel:4, health:-2}); if(chance(0.5)){ H(s,'smoke',1); L(s,'たばこを吸い始める',1); return `むせた。でも、その日から習慣になった。`; } return `むせて、二度と吸わないと思った。`; }},
  ]});

EV({id:'t_violence', a:[12,15], y:[1978,1988], title:'荒れる学校', w:2,
  cond:s=>s.school.stage==='junior' && !F(s,'privateJH'),
  text:s=>`校内暴力の嵐が吹き荒れている。窓ガラスが割られ、廊下をバイクが走ったという噂まである。卒業式には警察官が来るらしい。`,
  ch:[
    {t:'巻き込まれないよう静かに過ごす', e:s=>{ S(s,{diligent:2, happy:-2}); return `嵐が過ぎるのを待った。`; }},
    {t:'先生の味方をする', e:s=>{ S(s,{confident:3, kind:2}); if(chance(0.3)){ S(s,{health:-4}); return `体育館の裏に呼び出された。`; } return `ある先生が、卒業まで${s.name}を気にかけてくれた。`; }},
    {t:'一緒になって暴れる', e:s=>{ S(s,{rebel:8, diligent:-4}); R(s,'parents',-6); flag(s,'furyo',true); return `学校の外での評判は最悪になった。`; }},
  ]});

EV({id:'t_corporal', a:[12,17], y:[1950,1998], title:'体罰', w:1,
  text:s=>`${pick(['部活の顧問','生活指導の先生','担任'])}に、${pick(['返事が小さい','忘れ物をした','髪が長い','遅刻した'])}という理由で殴られた。${s.year<1985?'誰も問題にしない。それが当たり前の時代だった。':''}`,
  ch:[
    {t:'黙って耐える', e:s=>{ S(s,{diligent:2, confident:-3, happy:-3}); return `悔しさだけが残った。`; }},
    {t:'親に話す', c:s=>parentsHome(s).length>0, e:s=>{ if(hasPol(s,'sparta')||hasPol(s,'tradition')){ S(s,{happy:-3}); R(s,'parents',-3); return `「お前が悪いんだろう」と言われて終わった。`; } R(s,'parents',5); return `${CP(s)}が学校に抗議の電話をかけてくれた。`; }},
    {t:'にらみ返す', e:s=>{ S(s,{rebel:5, confident:2}); return `もう一発くらった。でも、目はそらさなかった。`; }},
  ]});

// ---------------- 高校受験 ----------------
const HS_TARGETS = {
  top:   {n:'地域トップの進学校', req:66, rank:88},
  upper: {n:'中堅上位の進学校', req:56, rank:70},
  mid:   {n:'普通科の公立高校', req:45, rank:52},
  low:   {n:'家から近い高校', req:30, rank:35},
  kosen: {n:'高等専門学校（高専）', req:58, rank:72, y0:1962},
  voc:   {n:'工業・商業・農業高校', req:36, rank:42},
  teiji: {n:'定時制・通信制高校', req:0, rank:30},
};
EV({id:'j_target', forced:true, a:[14,14], season:'秋', title:'志望校を決める',
  cond:s=>s.school.stage==='junior' && !F(s,'privateJH'),
  text:s=>`三者面談。担任が成績表を見ながら言った。「今の${s.year>=1965?'偏差値は'+devScore(s)+'。':'成績だと'}――どこを目指す？」${hasPol(s,'eager')?'\n隣で'+CP(s)+'が身を乗り出している。':''}${s.year<1975&&(s.home.econ<35||rural(s))?'\nクラスの何人かは、卒業したら就職するらしい。':''}`,
  ch:[
    ...['top','upper','mid','low','kosen','voc'].map(k=>({t:(s)=>`${HS_TARGETS[k].n}${s.school.perf>=HS_TARGETS[k].req+5?'（安全圏）':s.school.perf>=HS_TARGETS[k].req-3?'（合格圏）':'（チャレンジ）'}`, c:s=>!HS_TARGETS[k].y0||s.year>=HS_TARGETS[k].y0, e:s=>{ s.target=k; insertNext(s,'j_spurt'); S(s,{diligent:1}); if(k==='top'&&hasPol(s,'eager')) R(s,'parents',3); return `志望校は「${HS_TARGETS[k].n}」に決まった。`; }})),
    {t:'中学を出たら働く', e:s=>{ s.target='work'; if(hasPol(s,'eager')) R(s,'parents',-8); S(s,{confident:2}); return s.year<1970?`「金の卵」と呼ばれる時代だった。`:`担任は何度も「本当にいいのか」と念を押した。`; }},
  ]});

EV({id:'j_spurt', season:'冬', title:'受験勉強',
  text:s=>`受験まであと数か月。${F(s,'juku')?'塾の冬期講習が始まった。':'周りの空気が急に変わってきた。'}`,
  ch:[
    {t:'人生でいちばん勉強する', e:s=>{ H(s,'study',3); H(s,'game',0); s.school.perf+=7; S(s,{smarts:3, diligent:5, happy:-4, health:-2}); return `机に「必勝」と書いた紙を貼った。`; }},
    {t:'そこそこ頑張る', e:s=>{ Hadd(s,'study',1,0,3); s.school.perf+=3; S(s,{smarts:1, diligent:2}); return `遊ぶ時間は減らした。`; }},
    {t:'なんとかなるさ', e:s=>{ S(s,{happy:2}); return `余裕の表情（根拠はない）。`; }},
  ]});

EV({id:'h_enter', forced:true, a:[15,15], season:'春', title:'高校受験の結果',
  cond:s=>s.school.stage==='junior',
  pre:s=>{ if(F(s,'privateJH')) return {esc:true}; const t=s.target||'mid'; if(t==='work') return {work:true}; const T=HS_TARGETS[t]; return {t, pass: t==='teiji'?true:examPass(s,T.req)}; },
  text:(s,c)=>{
    if(c.esc) return `中高一貫校なので、そのまま系列の高校に内部進学できる。外部の高校を受け直す生徒もいるが……。`;
    if(c.work) return s.year<1975 ? `中学の卒業式の数日後、${rural(s)?'集団就職列車に乗って都会へ向かう日がやってきた。駅のホームには見送りの家族が並んでいる。':'近所の工場（商店）に住み込みで働くことになった。'}` : `同級生たちが高校の制服を買いに行く頃、${s.name}は仕事を探していた。`;
    return c.pass ? `「${HS_TARGETS[c.t].n}」に合格した！` : `「${HS_TARGETS[c.t].n}」は……不合格だった。`;
  },
  ch:[
    {t:'系列の高校へ内部進学', c:(s,c)=>c.esc, e:s=>{ setSchool(s,'high', s.school.name.replace('中学校','高校'), 78, true); flag(s,'privateHS',true); E(s,-5); insertNext(s,'h_club'); L(s,'高校に内部進学',2); return `同じ顔ぶれで、高校生活が始まった。`; }},
    {t:'合格した高校へ進学する', c:(s,c)=>!c.esc&&!c.work&&c.pass, e:(s,c)=>{ const T=HS_TARGETS[c.t]; setSchool(s,'high', pick([s.townName,'県立'+s.townName,'市立'+pick(['東','西','南','北'])]) + (c.t==='voc'?pick(['工業','商業','農業']):'') + (c.t==='kosen'?'工業高等専門学校':'高校'), T.rank); s.hsType=c.t; S(s,{confident: c.t==='top'?7:3, happy:6}); if(c.t==='top') R(s,'parents',6); if(c.t==='kosen') S(s,{tech:4, math:3}); if(c.t==='voc') S(s,{craft:3}); insertNext(s,'h_club'); L(s,`${T.n}に入学`,3); return `春から高校生だ。${c.t==='top'?'周りは中学でトップだった子ばかり。初めてのテストで、真ん中より下だった。':''}`; }},
    {t:'滑り止めの私立高校へ', c:(s,c)=>!c.esc&&!c.work&&!c.pass, e:(s,c)=>{ setSchool(s,'high', pick(['私立','学園'])+pick(['第一','国際','実業','女子','学院']).replace('女子', s.sex==='f'?'女子':'第二')+'高校', Math.max(35,HS_TARGETS[c.t].rank-20)); s.hsType='private'; E(s,-10); S(s,{happy:-6, confident:-4}); insertNext(s,'h_club'); L(s,`志望校に落ち、私立高校へ`,3); return `入学金の振込用紙を見た${CP(s)}の顔が、少しこわばった。`; }},
    {t:'定時制に通いながら働く', c:(s,c)=>!c.esc&&!c.work&&!c.pass, e:(s,c)=>{ setSchool(s,'high','定時制'+s.townName+'高校',30); s.hsType='teiji'; s.job=pick(['工場','スーパー','印刷所','飲食店']); S(s,{diligent:4, confident:-2}); L(s,'定時制高校に入学、昼間は働く',3); return `昼は${s.job}で働き、夜は教室へ。同級生には年上の大人もいた。`; }},
    {t:'働きに出る', c:(s,c)=>c.work, e:s=>{ startWork(s, 15); return workText(s); }},
  ]});

function startWork(s, age){
  const big = ['東京都','大阪府','愛知県','神奈川県'];
  let jobs;
  if(s.year<1975 && age<=15) jobs = ['紡績工場','町工場の見習い','商店の住み込み店員','製鉄所の工員','自動車工場の工員','寿司屋の見習い'];
  else if(age<=15) jobs = ['建設会社の見習い','飲食店の店員','工場の作業員','家業の手伝い'];
  else jobs = s.year<1990 ? ['地元の信用金庫','自動車工場','百貨店の販売員','役所（地方公務員）','建設会社','商社の事務'] : ['地元の工場','スーパーの社員','介護施設','自衛隊','警察官','運送会社','IT企業の契約社員'];
  if(hasF(s)&&fa(s).biz&&chance(0.3)) jobs.push('家業');
  s.job = pick(jobs);
  if(s.job==='家業'){ s.job = fa(s).jobName+'（家業）'; R(s,'father',10); }
  setSchool(s,'work', s.job);
  if(s.year<1975 && age<=15 && rural(s) && s.job!=='家業' && chance(0.75)){
    const from=s.pref; const to = pick(big); s.pref=to; s.area='city'; s.areaDesc='工場や商店の立ち並ぶ下町'; flag(s,'alone',true); flag(s,'shudan',true);
    L(s, `集団就職で${from}から${to}へ`, 3);
  } else L(s, `${s.job}で働き始める`, 3);
  pend(s,'w_firstpay', s.age);
}
function workText(s){ return F(s,'shudan') ? `${s.pref}の${s.job}。寮は6畳に4人。故郷の訛りを笑われないよう、毎晩標準語の練習をした。` : `${s.job}での毎日が始まった。`; }

EV({id:'h_club', season:'春', title:'高校の部活',
  pre:s=>({opts: clubOpts(s,true)}),
  text:s=>`高校の部活勧誘。${s.club?'中学では'+CLUBS[s.club].n+'だった。':''}`,
  ch:[0,1,2,3,4].map(i=>({t:(s,c)=>c.opts[i]?CLUBS[c.opts[i]].n+(s.club===c.opts[i]?'（続ける）':'')+'に入る':'', c:(s,c)=>!!c.opts[i], e:(s,c)=>{ joinClub(s,c.opts[i]); return `${CLUBS[c.opts[i]].n}に入った。`; }})).concat([
    {t:'帰宅部（バイトや遊びに使う）', e:s=>{ s.club=null; S(s,{happy:2}); return `放課後は自分のものだ。`; }},
  ])});

// ---------------- 高校生活 ----------------
const BAITO = (s)=>{ const y=s.year, r=[['新聞配達',{diligent:3, health:2}],['ガソリンスタンド',{social:2, craft:1}],['喫茶店',{social:3, cook:2}],['家庭教師',{smarts:2, kind:1}],['引越し屋',{health:3, sport:2}]];
  if(y>=1971) r.push(['ハンバーガーショップ',{social:3, cook:1}]); if(y>=1975) r.push(['コンビニ',{social:2, diligent:2}]); if(y>=1980) r.push(['ファミレス',{social:3, cook:2}]); if(y>=1990) r.push(['カラオケ店',{social:3}]); if(y>=2010) r.push(['フードデリバリー',{health:2, diligent:1}]);
  if(y>=1975) r.push(['塾講師・個別指導',{smarts:2, social:1}]); return r; };
EV({id:'t_baito', rep:true, cd:2, a:[15,20], title:'アルバイト', w:s=> (s.club && CLUBS[s.club].sport ? 0.6 : 1.8),
  cond:s=>['high','univ','tandai','senmon','ronin'].includes(s.school.stage) && !s.baito,
  pre:s=>({opts: shuffle(BAITO(s)).slice(0,3)}),
  text:s=>`${s.school.stage==='high'?(s.school.rank>75?'校則ではアルバイト禁止だが……':''):''}お金がほしい。アルバイトを始めようか。${s.home.econ<30?'家計の足しにもなる。':''}`,
  ch:[0,1,2].map(i=>({t:(s,c)=>c.opts[i]?c.opts[i][0]+'で働く':'', c:(s,c)=>!!c.opts[i], e:(s,c)=>{ const o=c.opts[i]; s.baito=o[0]; S(s,o[1]); M(s,40000); addFriend(s,{tag:'バイト先の'}); Hadd(s,'study',-1,-1,3); L(s,`${o[0]}でアルバイトを始める`,1); return `初めての給料袋（振込）。自分で稼いだお金は重みが違った。`; }})).concat([
    {t:'今は勉強や部活に集中する', e:s=>{ S(s,{diligent:2}); return `アルバイトはもう少し先にしよう。`; }},
  ])});

EV({id:'t_baito_life', rep:true, cd:1, a:[15,20], title:'バイト先で', w:s=>s.baito?2:0,
  cond:s=>!!s.baito,
  text:s=>`${s.baito}のバイト。${pick(['理不尽なお客さんに怒鳴られた','店長に「シフト増やせない？」と頼まれた','バイト仲間で飲み会（食事会）があった','レジのお金が合わない'])}。`,
  ch:[
    {t:'シフトを増やして稼ぐ', e:s=>{ M(s,60000); S(s,{diligent:2, health:-2}); Hadd(s,'study',-1,-1,3); s.school.perf-=2; return `貯金は増えたが、授業中の居眠りも増えた。`; }},
    {t:'仲間との時間を楽しむ', e:s=>{ S(s,{social:4, happy:3}); M(s,20000); const f=s.friends.find(f=>f.tag.includes('バイト'))||addFriend(s,{tag:'バイト先の'}); FR(s,f,6); return `学校とは違う友達ができた。`; }},
    {t:'辞める', e:s=>{ L(s,`${s.baito}のバイトを辞める`,1); s.baito=null; S(s,{happy:2}); return `「お世話になりました」。`; }},
  ]});

EV({id:'t_bunkasai', rep:true, cd:1, a:[15,17], title:'文化祭', w:1.8, season:'秋',
  cond:s=>s.school.stage==='high',
  text:s=>`文化祭のクラスの出し物は${pick(['お化け屋敷','演劇','模擬店（焼きそば）','喫茶店','ダンス','映画製作'])}に決まった。`,
  ch:[
    {t:'中心になって引っ張る', e:s=>{ S(s,{social:4, confident:4, diligent:2}); for(const f of s.friends.slice(0,4)) FR(s,f,4); return chance(0.4)?`クラス賞を受賞した！打ち上げでみんな泣いた。`:`準備は大変だったが、最高の2日間だった。`; }},
    {t:'裏方でこつこつ作業', e:s=>{ S(s,{craft:3, kind:2, social:2}); return `段ボールと絵の具にまみれた放課後が、一番の思い出になった。`; }},
    {t:'他校の友達と回る', e:s=>{ S(s,{social:3, happy:4}); if(!s.love && chance(0.15)){ const n=randName(s.birthYear, s.sex==='m'?'f':'m'); s.love={name:n, close:50, since:s.age}; L(s,`文化祭で出会った${n}と付き合い始める`,2); return `後夜祭のフォークダンスで、${n}と手が触れた。その日から付き合い始めた。`; } return `模擬店を食べ歩いた。`; }},
    {t:'サボる', e:s=>{ S(s,{rebel:2, social:-2}); return `準備には一度も顔を出さなかった。少し気まずい。`; }},
  ]});

EV({id:'t_school_trip_h', forced:true, a:[16,16], season:'秋', title:'修学旅行（高校）',
  cond:s=>s.school.stage==='high' && s.hsType!=='teiji',
  pre:s=>({to: s.year<1975?pick(['京都・奈良','九州一周','北海道']):s.year<1995?pick(['北海道','九州','沖縄','京都']):pick(['沖縄','北海道','韓国','台湾','オーストラリア','シンガポール'])}),
  text:(s,c)=>`高校の修学旅行は${c.to}だ。`,
  ch:[
    {t:'仲間と思い出をたくさん作る', e:(s,c)=>{ S(s,{social:4, happy:6}); for(const f of s.friends.slice(0,4)) FR(s,f,5); L(s,`修学旅行で${c.to}へ`,1); return `${s.year<2000?'使い捨てカメラ':'スマホ'}の写真は、ほとんど変顔だった。`; }},
    {t:'その土地の歴史や文化を学ぶ', e:(s,c)=>{ S(s,{curious:4, lang:c.to.match(/韓国|台湾|オーストラリア|シンガポール/)?4:0, reading:2}); L(s,`修学旅行で${c.to}へ`,1); return `${c.to==='沖縄'?'ガマ（壕）の暗闇の中で聞いた話が、ずっと胸に残っている。':'世界はまだまだ広い、と思った。'}`; }},
    {t:'好きな人に告白するチャンスを狙う', c:s=>!s.love, e:(s,c)=>{ const n=randName(s.birthYear, s.sex==='m'?'f':'m'); if(chance(0.25+(s.st.looks-50)/150+(s.t.confident-50)/200)){ s.love={name:n, close:65, since:s.age}; S(s,{happy:10}); L(s,`修学旅行で${n}と付き合い始める`,2); return `${n}は小さくうなずいた。`; } S(s,{happy:-5}); L(s,`修学旅行で${c.to}へ`,1); return `${n}には、ほかに好きな人がいた。`; }},
  ]});

EV({id:'t_fashion', a:[15,18], y:[1970,2040], title:'流行', w:1.4,
  pre:s=>({f: s.year<1980?'長髪とパンタロン':s.year<1990?'聖子ちゃんカット・テクノカット':s.year<1995?'ワンレン・ボディコン（大人のもの）や、DCブランド':s.year<2003?'ルーズソックスと茶髪':s.year<2012?'腰パン・つけまつげ':'韓国風メイクやオーバーサイズの服'}),
  text:(s,c)=>`同世代の間で${c.f}が大流行している。`,
  ch:[
    {t:'取り入れる', e:(s,c)=>{ S(s,{looks:3, social:2, rebel:2}); M(s,-8000); Hadd(s,'groom',1,0,2); if(hasPol(s,'over')||hasPol(s,'tradition')) R(s,'parents',-3); return `鏡の中の自分が、少し誇らしい。`; }},
    {t:'流行には乗らない', e:(s,c)=>{ S(s,{confident:2}); return `自分のスタイルを貫いた。`; }},
  ]});

EV({id:'t_bike', a:[16,18], y:[1965,2005], title:'バイクの免許', w:1.4,
  text:s=>`${s.year>=1975?'「三ない運動（免許を取らない・乗らない・買わない）」の時代だが、':''}友達が原付の免許を取ったらしい。`,
  ch:[
    {t:'こっそり免許を取る', e:s=>{ S(s,{rebel:4, confident:3}); flag(s,'bike',true); M(s,-30000); return `風を切って走る感覚は、自由そのものだった。`; }},
    {t:'自転車で十分', e:s=>{ S(s,{health:2}); return `坂道は立ちこぎで乗り切る。`; }},
  ]});

EV({id:'t_gakuen_funso', a:[15,20], y:[1967,1971], title:'学生運動の季節', w:3,
  cond:s=>['high','univ'].includes(s.school.stage),
  text:s=>`${s.school.stage==='univ'?'キャンパスはバリケードで封鎖され、授業はほとんど行われていない。ヘルメット姿の学生が拡声器で何か叫んでいる。':'高校にも「紛争」の波が押し寄せてきた。制服廃止や自由を求めて、校長室に座り込む生徒たちがいる。'}`,
  ch:[
    {t:'運動に加わる', e:s=>{ S(s,{rebel:8, confident:4, social:3, reading:3}); flag(s,'zengakuren',true); L(s,'学生運動に参加する',3); if(chance(0.15)){ R(s,'parents',-10); L(s,'デモで逮捕される',3); return `デモの最中に機動隊ともみ合いになり、逮捕された。`; } return `仲間と夜通し議論した。世界は変えられると信じていた。`; }},
    {t:'距離を置いて本を読む', e:s=>{ S(s,{reading:4, curious:3}); return `本の中の思想と、目の前の騒ぎの距離を考えていた。`; }},
    {t:'ノンポリ（無関心）を決め込む', e:s=>{ S(s,{happy:1}); return `雀荘とジャズ喫茶に入り浸った。`; }},
  ]});

EV({id:'t_volunteer', a:[14,20], title:'ボランティア', w:s=> s.year>=1995?1.2:0.5,
  text:s=>`${s.year===1995?'震災の被災地でボランティアを募集している。「ボランティア元年」と呼ばれる年だ。':s.year>=2011&&s.year<=2013?'東北の被災地支援のボランティアバスが出るらしい。':'地域の清掃活動や福祉施設でのボランティアに誘われた。'}`,
  ch:[
    {t:'参加する', e:s=>{ S(s,{kind:6, social:3, curious:2}); L(s,'ボランティア活動に参加',2); return `「ありがとう」と言われるたびに、自分の方が何かをもらっている気がした。`; }},
    {t:'募金だけする', e:s=>{ M(s,-2000); S(s,{kind:2}); return `小さなことでも、何かしたかった。`; }},
    {t:'今は自分のことで精いっぱい', e:s=>{ return `いつか余裕ができたら、と思った。`; }},
  ]});

// ---------------- 大学受験・進路 ----------------
const UNIV = {
  todai:  {n:'最難関の国立大学', req:80, rank:95, cost:1, st:'univ'},
  national:{n:'地元の国立大学', req:64, rank:75, cost:1, st:'univ'},
  privtop:{n:'難関私立大学', req:66, rank:80, cost:3, st:'univ'},
  privmid:{n:'中堅私立大学', req:50, rank:60, cost:3, st:'univ'},
  privlow:{n:'名前を書けば入れる私立大学', req:30, rank:40, cost:3, st:'univ', y0:1985},
  tandai: {n:'短期大学', req:42, rank:50, cost:2, st:'tandai'},
  senmon: {n:'専門学校', req:10, rank:45, cost:2, st:'senmon'},
};
EV({id:'h_career', forced:true, a:[17,17], season:'春', title:'進路希望調査',
  cond:s=>s.school.stage==='high',
  text:s=>{ let t = `高校3年生。進路希望調査票が配られた。${s.year>=1965?'模試の偏差値は'+devScore(s)+'。':''}`;
    if(s.home.econ<30) t += '\n家計を考えると、私立に行かせてもらう余裕はなさそうだ。';
    if(s.year<1975) t += '\n同級生の多くは、卒業したら就職するつもりだ。';
    if(s.sex==='f' && s.year<1990 && hasPol(s,'tradition')) t += `\n${CP(s)}は「女の子は短大で十分」と言っている。`;
    if(hasPol(s,'heir') && !F(s,'refuseHeir')) t += `\n${CF(s)}は家業を継いでほしいと思っている。`;
    if(s.dream) t += `\n夢は「${s.dream}」だった。`;
    return t; },
  ch:[
    ...Object.keys(UNIV).map(k=>({t:s=>{ const u=UNIV[k]; return `${u.n}を目指す${s.school.perf>=u.req+5?'（安全圏）':s.school.perf>=u.req-3?'（合格圏）':'（チャレンジ）'}${u.cost>=3&&s.home.econ<35?'＊家計に重い':''}`; }, c:s=>!UNIV[k].y0||s.year>=UNIV[k].y0, e:s=>{ s.target2=k; insertNext(s,'h_study'); const u=UNIV[k];
      let t=`志望は「${u.n}」に決めた。`;
      if(s.sex==='f' && s.year<1990 && hasPol(s,'tradition') && u.st==='univ'){ R(s,'parents',-8); S(s,{rebel:3, confident:2}); t+=`\n「女が四年制大学に行ってどうする」と反対されたが、譲らなかった。`; }
      if(u.cost>=3 && s.home.econ<35){ flag(s,'shogakukin',true); t+=`\n奨学金を借りることにした。`; }
      return t; }})),
    {t:'高校を出たら就職する', e:s=>{ s.target2='work'; S(s,{confident:1}); return `就職組として、担任と求人票を見る日々が始まった。`; }},
    {t:'家業を継ぐ', c:s=>hasF(s)&&fa(s).biz, e:s=>{ s.target2='heir'; R(s,'father',12); flag(s,'heirOK',9); return `${CF(s)}は「そうか」とだけ言った。その夜、珍しく深酒をしていた。`; }},
    {t:'夢を追いかける（進学も就職もしない）', c:s=>!!s.dream, e:s=>{ s.target2='dream'; R(s,'parents',-8); S(s,{confident:4, rebel:4}); return `「${s.dream}になる」。${CP(s)}は頭を抱えた。`; }},
  ]});

EV({id:'h_study', season:'夏', title:'受験の夏',
  text:s=>`「夏を制する者は受験を制す」。${s.year>=1979?'共通一次（センター試験・共通テスト）':'入試'}まであと半年。`,
  ch:[
    {t:'予備校の夏期講習に通いつめる', c:s=>s.home.econ>=30, e:s=>{ E(s,-3); H(s,'study',3); s.school.perf+=8; S(s,{smarts:3, happy:-4, health:-2}); if(s.club){ L(s,`${CLUBS[s.club].n}を引退`,1); s.club=null; } return `朝から晩まで自習室にこもった。`; }},
    {t:'独学で黙々と', e:s=>{ H(s,'study',2); s.school.perf+=5; S(s,{smarts:2, diligent:4, happy:-3}); if(s.club){ L(s,`${CLUBS[s.club].n}を引退`,1); s.club=null; } return `参考書が付箋だらけになった。`; }},
    {t:'最後の大会まで部活をやりきる', c:s=>!!s.club, e:s=>{ s.school.perf+=1; S(s,{[CLUBS[s.club].sk]:5, happy:4, confident:3}); L(s,`${CLUBS[s.club].n}を最後までやりきる`,2); s.club=null; return `引退の日、みんなで泣いた。勉強はそこからだ。`; }},
    {t:'恋愛を優先する', c:s=>!!s.love, e:s=>{ s.love.close+=15; S(s,{happy:5}); s.school.perf-=2; return `受験より大事なものがある。……たぶん。`; }},
  ]});

EV({id:'h_graduate', forced:true, a:[18,18], season:'春', title:'卒業と進路',
  cond:s=>s.school.stage==='high',
  pre:s=>{ const t=s.target2||'work'; if(UNIV[t]) return {t, pass: examPass(s, UNIV[t].req)}; return {t}; },
  text:(s,c)=>{
    let r = `高校を卒業した。${s.friends.length?'卒業式のあと、'+bestFriend(s).name+'と最後の通学路を歩いた。':''}\n`;
    if(UNIV[c.t]) r += c.pass ? `そして――「${UNIV[c.t].n}」に合格した！` : `「${UNIV[c.t].n}」は不合格だった。${s.year>=1979?'自己採点の時点で、覚悟はしていた。':''}`;
    else if(c.t==='heir') r += `${CF(s)}のもとで、家業の修業が始まる。`;
    else if(c.t==='dream') r += `「${s.dream}」を目指す日々が始まる。`;
    else r += `春からは社会人だ。`;
    return r; },
  ch:[
    {t:'進学する', c:(s,c)=>UNIV[c.t]&&c.pass, e:(s,c)=>enterUniv(s,c.t)},
    {t:'浪人して再挑戦する', c:(s,c)=>UNIV[c.t]&&!c.pass && s.home.econ>=22, e:(s,c)=>{ setSchool(s,'ronin','予備校'); flag(s,'ronin',true); s.target2=c.t; E(s,-4); S(s,{happy:-6, diligent:3}); insertNext(s,'r_life'); L(s,'浪人生になる',3); return `${s.year<2000?'「浪人は当たり前」の時代とはいえ、':''}街で制服姿の後輩を見ると胸が痛んだ。`; }},
    {t:'受かった滑り止めに進む', c:(s,c)=>UNIV[c.t]&&!c.pass, e:(s,c)=>{ const fall = c.t==='todai'?'privmid': c.t==='national'||c.t==='privtop'?'privmid':'privlow'; return enterUniv(s, UNIV[fall].y0 && s.year<UNIV[fall].y0 ? 'tandai' : fall, true); }},
    {t:'就職する', c:(s,c)=>!UNIV[c.t] || !c.pass, e:(s,c)=>{ if(c.t==='heir'){ s.job=(fa(s).jobName||'家業')+'（家業）'; setSchool(s,'work', s.job); R(s,'father',8); pend(s,'w_firstpay',s.age); L(s,'家業を継ぐ修業を始める',3); return `朝一番に起きて、${CF(s)}の背中を追いかける日々。`; } startWork(s,18); return workText(s); }},
    {t:'アルバイトをしながら夢を追う', c:(s,c)=>c.t==='dream', e:s=>{ setSchool(s,'work','フリーター'); s.job='アルバイト'; flag(s,'dreamer',true); S(s,{confident:2, happy:2}); L(s,`「${s.dream}」を目指してフリーターに`,3); return `昼はバイト、夜は${s.dream}になるための修行。${s.year>=1987&&s.year<=1991?'バイトだけでも食べていける時代だった。':''}`; }},
  ]});
function enterUniv(s,k,fallback){
  const u=UNIV[k];
  setSchool(s, u.st, u.n, u.rank);
  s.univ=k;
  E(s, -u.cost*3);
  const alone = chance(rural(s)||k==='todai'?0.75:0.35);
  if(alone){ flag(s,'alone',true); }
  S(s,{happy: fallback?2:8, confident: fallback?0:5, curious:3});
  if(!fallback) R(s,'parents',5);
  L(s, `${u.n}に${u.st==='univ'?'入学':'進学'}${alone?'、一人暮らしを始める':''}`, 3);
  insertNext(s,'u_circle');
  return `${fallback?'第一志望ではなかったけれど、ここで頑張ろうと決めた。\n':''}${alone?'6畳一間のアパートで、一人暮らしが始まった。'+(s.year<1985?'電話は大家さんの呼び出しだ。':''):'実家から通うことになった。'}`;
}

EV({id:'r_ronin', forced:true, a:[19,19], season:'春', title:'二度目の春',
  cond:s=>s.school.stage==='ronin',
  pre:s=>({t:s.target2, pass: examPass(s, UNIV[s.target2].req - 2)}),
  text:(s,c)=>c.pass ? `一年間の浪人生活の末、「${UNIV[c.t].n}」に合格した！` : `二度目の挑戦も、届かなかった。`,
  ch:[
    {t:'進学する', c:(s,c)=>c.pass, e:(s,c)=>{ S(s,{confident:5}); return enterUniv(s,c.t); }},
    {t:'志望を下げて進学する', c:(s,c)=>!c.pass, e:(s,c)=>enterUniv(s,'privmid',true)},
    {t:'就職する', c:(s,c)=>!c.pass, e:(s,c)=>{ startWork(s,19); return workText(s); }},
  ]});
EV({id:'r_life', season:'夏', title:'浪人生活',
  text:s=>`予備校の自習室。${pick(['模試の判定はC','同じ高校だった友達が大学生活を楽しんでいる','講師の授業がわかりやすい','誘惑が多い'])}。`,
  ch:[
    {t:'ストイックに勉強する', e:s=>{ H(s,'study',3); s.school.perf+=6; S(s,{smarts:3, happy:-3}); return `一日12時間、机に向かった。`; }},
    {t:'予備校の仲間と励まし合う', e:s=>{ s.school.perf+=3; S(s,{social:3}); addFriend(s,{tag:'予備校の'}); return `戦友ができた。`; }},
    {t:'息抜きが多くなる', e:s=>{ s.school.perf-=2; S(s,{happy:3}); return `パチンコ屋（ゲーセン）で見かけた、と噂された。`; }},
  ]});

// ---------------- 大学・社会人 ----------------
EV({id:'u_circle', season:'春', title:'サークル',
  text:s=>`新入生歓迎の季節。キャンパスはサークルの勧誘であふれている。`,
  ch:[
    {t:'テニス・スキーなどのオールラウンドサークル', e:s=>{ S(s,{social:5, happy:4, sport:2}); addFriend(s,{tag:'サークルの'}); addFriend(s,{tag:'サークルの'}); s.circle='オールラウンドサークル'; return `${s.year>=1985&&s.year<=1995?'冬は苗場、夏は湘南。':'飲み会とイベントの日々。'}`; }},
    {t:'軽音・音楽系', e:s=>{ S(s,{music:5, social:3}); addFriend(s,{tag:'軽音の'}); s.circle='軽音楽サークル'; return `部室で朝まで音を鳴らした。`; }},
    {t:'ボランティア・国際交流', e:s=>{ S(s,{kind:4, lang:3, social:3}); addFriend(s,{tag:'サークルの'}); s.circle='国際交流サークル'; return `留学生の友達ができた。`; }},
    {t:'学問系・研究会', e:s=>{ S(s,{smarts:3, curious:4, reading:2}); s.circle='研究会'; return `教授の研究室に出入りするようになった。`; }},
    {t:'どこにも入らない', e:s=>{ S(s,{social:-1}); return `授業とバイトと、ひとりの時間。`; }},
  ]});

EV({id:'u_alone', rep:true, cd:1, a:[15,20], title:'一人暮らし', w:s=>F(s,'alone')?2.5:0,
  cond:s=>F(s,'alone'),
  text:s=>`一人暮らしの部屋。${pick(['冷蔵庫には調味料しか入っていない','仕送りが届いた','実家から段ボールいっぱいの野菜が送られてきた','洗濯物が山になっている'])}。`,
  ch:[
    {t:'自炊をがんばる', e:s=>{ S(s,{cook:5, health:2, diligent:2}); M(s,10000); H(s,'junk',0); return `レパートリーが少しずつ増えた。`; }},
    {t:'コンビニ・外食ですませる', e:s=>{ Hadd(s,'junk',1,0,2); M(s,-15000); S(s,{health:-2}); return `${s.year<1975?'定食屋のおばちゃんに顔を覚えられた。':'財布と体重計がピンチだ。'}`; }},
    {t:'実家に電話する', e:s=>{ R(s,'parents',6); S(s,{happy:3}); return `「ちゃんと食べてる？」。何度目かの同じ質問に、なぜか泣きそうになった。`; }},
    {t:'友達を呼んで朝まで語る', e:s=>{ S(s,{social:4, happy:4}); const f=aFriend(s)||addFriend(s); FR(s,f,8); Hadd(s,'sleep',-1,-1,0); return `部屋は散らかったが、それも青春だ。`; }},
  ]});

EV({id:'u_study', rep:true, cd:1, a:[18,20], title:'大学の授業', w:s=>['univ','tandai','senmon'].includes(s.school.stage)?2:0,
  cond:s=>['univ','tandai','senmon'].includes(s.school.stage),
  text:s=>`${s.school.stage==='senmon'?'専門学校の実習':'大教室の講義'}。${s.year<2000&&s.school.stage==='univ'?'出席の返事は友達に頼む「代返」が横行している。':''}`,
  ch:[
    {t:'最前列でまじめに受ける', e:s=>{ S(s,{smarts:3, diligent:3}); s.school.perf+=4; return `教授に名前を覚えられた。`; }},
    {t:'代返を頼んでバイトへ', e:s=>{ M(s,30000); S(s,{diligent:-2, social:1}); s.school.perf-=4; if(chance(0.2)) return `試験前、ノートを借りる相手がいなくて青ざめた。`; return `単位はなんとかなった。`; }},
    {t:'興味のある分野をとことん追う', e:s=>{ const k=pick(['math','lang','reading','tech','art']); S(s,{[k]:6, curious:4}); return `${SKILLS[k]}にのめり込んだ。これが一生の仕事になるかもしれない。`; }},
  ]});

EV({id:'u_bubble', a:[18,20], y:[1986,1991], title:'バブルの夜', w:3,
  cond:s=>['univ','tandai','senmon','work'].includes(s.school.stage),
  text:s=>`世の中は好景気に沸いている。ディスコのお立ち台、タクシーを止めるために振られる1万円札。${s.school.stage==='work'?'会社の先輩は毎晩のように飲み歩いている。':'先輩たちは「就職は売り手市場だ」と笑っている。'}`,
  ch:[
    {t:'踊り明かす', e:s=>{ S(s,{social:5, happy:6, looks:2}); M(s,-30000); return `夜が明けるまで、ミラーボールの下にいた。`; }},
    {t:'浮かれずに貯金する', e:s=>{ M(s,50000); S(s,{diligent:3}); return `周りからは「堅いなあ」と言われた。`; }},
  ]});

EV({id:'u_gokon', a:[18,20], title:'出会い', w:s=> !s.love && ['univ','tandai','senmon','work'].includes(s.school.stage) ? 2 : 0,
  text:s=>`${s.year<1980?'友達に誘われて、ダンスパーティーへ':s.year<2010?'友達に頼まれて、合コンの人数合わせに':'友達の紹介で、マッチングアプリを試すことに'}。`,
  ch:[
    {t:'積極的に話しかける', e:s=>{ const n=randName(s.birthYear, s.sex==='m'?'f':'m'); if(chance(0.25+(s.st.looks-50)/150+(s.t.social-50)/150)){ s.love={name:n, close:55, since:s.age}; S(s,{happy:8, confident:3}); L(s,`${n}と付き合い始める`,2); return `${n}と連絡先を交換し、何度か会ううちに付き合うことになった。`; } S(s,{social:3}); return `楽しかったが、それきりだった。`; }},
    {t:'聞き役に徹する', e:s=>{ S(s,{kind:2, social:2}); addFriend(s,{close:35}); return `友達が一人増えた。`; }},
    {t:'途中で帰る', e:s=>{ S(s,{social:-1}); return `こういう場は苦手だ。`; }},
  ]});

EV({id:'u_drink', a:[18,19], title:'新歓コンパ', w:s=>['univ','tandai','senmon','work'].includes(s.school.stage)?1.6:0,
  text:s=>`${s.school.stage==='work'?'職場の歓迎会':'新入生歓迎会'}。${s.year<2005?'先輩が「一気！一気！」とはやし立てる。まだ20歳になっていない。':'「未成年はソフトドリンクで」と幹事が念を押した。'}`,
  ch:[
    {t:'ウーロン茶で通す', e:s=>{ S(s,{confident:3}); return `「ノリが悪い」と言われても、気にしなかった。`; }},
    {t:'断りきれずに飲まされる', c:s=>s.year<2005, e:s=>{ S(s,{health:-5, happy:-2}); if(chance(0.08)){ S(s,{health:-15}); L(s,'急性アルコール中毒で救急搬送',3); return `記憶がない。気がつくと病院のベッドの上だった。`; } return `翌日はひどい頭痛だった。`; }},
    {t:'場を盛り上げる側に回る', e:s=>{ S(s,{social:4}); addFriend(s,{tag:'先輩の'}); return `お酌と相づちの技術が上がった。`; }},
  ]});

EV({id:'w_firstpay', title:'初任給',
  text:s=>`初めての給料日。${s.year<1975?'茶封筒の給料袋を手渡された。':'通帳に給料が振り込まれた。'}手取りは${fmtYen(yen(s, s.age<=15?110000:170000))}。`,
  ch:[
    {t:'大半を実家に仕送りする', e:s=>{ M(s,30000); E(s,6); R(s,'parents',10); S(s,{kind:4, happy:2}); L(s,'初任給を実家に送る',2); return `${CP(s)}から「ありがとう」と短い手紙が届いた。何度も読み返した。`; }},
    {t:'両親にプレゼントを買う', e:s=>{ M(s,80000); R(s,'parents',8); S(s,{kind:3}); return `${pick(['ネクタイ','財布','温泉旅行の券','花束'])}を贈った。照れくさかった。`; }},
    {t:'自分のために使う', e:s=>{ M(s,100000); S(s,{happy:5, looks:2}); return `ずっとほしかったものを買った。大人になった気がした。`; }},
    {t:'全額貯金する', e:s=>{ M(s,150000); S(s,{diligent:3}); return `通帳を眺めるのが楽しみになった。`; }},
  ]});

EV({id:'w_life', rep:true, cd:1, a:[15,20], title:'仕事の日々', w:s=>s.school.stage==='work'?3:0,
  cond:s=>s.school.stage==='work',
  text:s=>`${s.job}での仕事。${pick(['先輩に厳しく叱られた','大きなミスをしてしまった','仕事を任されるようになってきた','同期が辞めていった','残業続きでくたくただ'])}。`,
  ch:[
    {t:'人一倍努力する', e:s=>{ S(s,{diligent:4, confident:3, health:-2}); M(s,50000); if(chance(0.2)) L(s,'職場で仕事ぶりを認められる',2); return `「お前、見どころあるな」と上司に言われた。`; }},
    {t:'職場の仲間と飲みに行く', e:s=>{ S(s,{social:4, happy:3}); addFriend(s,{tag:'職場の'}); return `仕事の愚痴で、夜が更けていった。`; }},
    {t:'転職（夢）を考える', e:s=>{ S(s,{curious:3, rebel:2}); flag(s,'jobhop',true); return `求人誌（転職サイト）を眺める時間が増えた。`; }},
    {t:'夜間の学校や資格の勉強を始める', e:s=>{ S(s,{smarts:3, diligent:4, happy:-1}); L(s,'働きながら資格の勉強を始める',2); return `疲れた体で机に向かう。いつか、きっと。`; }},
  ]});

EV({id:'w_dream', rep:true, cd:1, a:[18,20], title:'夢への道', w:s=>F(s,'dreamer')?4:0,
  cond:s=>F(s,'dreamer'),
  text:s=>`「${s.dream}」への道は険しい。${pick(['オーディション（コンテスト・新人賞）の締め切りが近い','同じ夢を追う仲間が一人、地元に帰っていった','少しだけ手応えのある反応があった'])}。`,
  ch:[
    {t:'すべてを懸けて挑む', e:s=>{ const k = {'ミュージシャン':'music','漫画家・イラストレーター':'art','スポーツ選手':'sport','作家・記者':'reading','ゲームクリエイター':'tech','料理人・パティシエ':'cook'}[s.dream] || 'confident'; S(s,{[k]:5, diligent:3}); const lvl = (s.sk[k]??s.t[k]??40); if(chance(Math.max(0.03,(lvl-50)/150))){ L(s,`「${s.dream}」として最初の一歩をつかむ`,3); S(s,{confident:8, happy:10}); flag(s,'dreamWin',true); return `ついに――チャンスをつかんだ！小さな一歩だが、確かな一歩だ。`; } S(s,{happy:-3}); return `今回も届かなかった。でも、まだ諦めない。`; }},
    {t:'現実を見て、就職を考える', e:s=>{ flag(s,'dreamer',false); S(s,{diligent:2, happy:-4}); L(s,`「${s.dream}」の夢をあきらめる`,2); startWork(s,s.age); return `夢を畳む日は、意外と静かだった。`; }},
  ]});

EV({id:'t_license', a:[18,20], title:'運転免許', w:s=> rural(s)?2:1,
  cond:s=>!F(s,'license'),
  text:s=>`${rural(s)?'車がないと生活できない土地だ。':''}教習所に通って運転免許を取ろうか。`,
  ch:[
    {t:'合宿免許で一気に取る', c:s=>s.money>=yen(s,200000)||s.home.econ>45, e:s=>{ flag(s,'license',true); M(s,-200000); S(s,{confident:3, social:2}); L(s,'運転免許を取る',1); return `2週間の合宿で、仲間もできた。`; }},
    {t:'近所の教習所にこつこつ通う', e:s=>{ flag(s,'license',true); M(s,-150000); S(s,{diligent:2}); L(s,'運転免許を取る',1); return `仮免で一度落ちたが、無事に取れた。`; }},
    {t:'まだ必要ない', e:s=>{ return `免許はまた今度。`; }},
  ]});

EV({id:'seijin', forced:true, a:[20,20], season:'正月', title:'成人式',
  text:s=>`${s.year>=2023?'「二十歳のつどい」（成人年齢は18歳に引き下げられたが、式は20歳で行われている）。':'成人式。'}${s.sex==='f'?'振袖':'スーツ（羽織袴）'}に身を包み、久しぶりに地元の同級生が集まった。${(s.pastFriends||[]).length?'\n「覚えてる？」と声をかけてきたのは、小学校の頃によく遊んだ'+pick(s.pastFriends)+'だった。':''}`,
  ch:[
    {t:'昔の仲間と朝まで語り合う', e:s=>{ S(s,{social:4, happy:6}); if(s.pastFriends&&s.pastFriends.length){ addFriend(s,{name:pick(s.pastFriends), close:45, tag:'再会した'}); } L(s,'成人式を迎える',3); return `あの頃の話は、何度しても笑えた。`; }},
    {t:'家族と記念写真を撮る', e:s=>{ R(s,'parents',8); R(s,'gp',8); S(s,{kind:2, happy:4}); L(s,'成人式を迎える',3); return `${CP(s)}が少し泣いていた。${gps(s).length?call(s,gps(s)[0])+'も「長生きはするもんだ」と笑った。':''}`; }},
    {t:'式には出ずに、いつも通り過ごす', e:s=>{ S(s,{confident:1}); L(s,'20歳になる',2); return `大人になるのに、儀式はいらない。`; }},
  ]});
