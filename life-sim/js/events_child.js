'use strict';
// ============================================================
//  0〜11歳：乳幼児期・幼児期・小学生
// ============================================================

const LESSONS = {
  piano:   {n:'ピアノ', sk:'music', cost:2},
  swim:    {n:'スイミング', sk:'sport', y0:1968, cost:1},
  shuji:   {n:'習字', sk:'art', cost:1},
  soroban: {n:'そろばん', sk:'math', y1:2010, cost:1},
  english: {n:'英会話', sk:'lang', y0:1978, cost:2},
  kumon:   {n:'公文式', sk:'math', y0:1972, cost:1},
  ballet:  {n:'バレエ', sk:'sport', y0:1960, cost:3},
  baseball:{n:'少年野球', sk:'sport', cost:1, age:7},
  soccer:  {n:'サッカー少年団', sk:'sport', y0:1968, cost:1, age:6},
  karate:  {n:'空手', sk:'sport', cost:1},
  kendo:   {n:'剣道', sk:'sport', cost:1},
  kaiga:   {n:'絵画教室', sk:'art', cost:1},
  violin:  {n:'バイオリン', sk:'music', cost:3},
  prog:    {n:'プログラミング教室', sk:'tech', y0:2015, cost:2},
  dance:   {n:'ダンス教室', sk:'sport', y0:2005, cost:2},
  juku:    {n:'学習塾', sk:'math', y0:1970, cost:2, age:9},
};
function lessonOK(s,k){ const l=LESSONS[k]; return (!l.y0||s.year>=l.y0)&&(!l.y1||s.year<=l.y1)&&(!l.age||s.age>=l.age) && !s.lessons.includes(k) && !(k==='juku'&&F(s,'juku')); }
function startLesson(s,k){
  if(k==='juku'){ flag(s,'juku',true); Hadd(s,'study',1); }
  s.lessons.push(k); E(s, -LESSONS[k].cost*1.5);
  S(s,{[LESSONS[k].sk]:5});
  L(s, `${LESSONS[k].n}を習い始める`, 1);
}
function quitLesson(s,k){ s.lessons = s.lessons.filter(x=>x!==k); if(k==='juku') flag(s,'juku',false); L(s, `${LESSONS[k].n}をやめる`, 1); }

// ---------------- 0〜2歳 ----------------
EV({id:'i_birth', forced:true, a:[0,0], season:'正月', title:'誕生',
  text:s=>`${s.year}年${s.month}月${s.day}日。${s.pref}の${s.areaDesc}で、${s.surname}家の${s.sex==='m'?'男の子':'女の子'}が生まれた。名前は「${s.name}」。\n${s.okinawaUS?'このころの沖縄はアメリカの統治下にあり、通貨はドルだった。\n':''}${s.con==='weak'?'予定より早く、小さく生まれた。保育器の中で何日かを過ごした。':s.con==='tough'?'産声の大きさに、助産師さんも笑った。':'ごく普通のお産だった。'}`,
  ch:[
    {t:'大きな声で泣く', e:s=>{ S(s,{confident:3, health:2}); return `元気な産声が病室に響いた。`; }},
    {t:'静かに目をあけて、まわりを見る', e:s=>{ S(s,{curious:4}); return `「この子、もう何か見てるみたい」と${CM(s)}が笑った。`; }},
    {t:'すぐに眠ってしまう', e:s=>{ S(s,{kind:2, happy:3}); return `おっとりした寝顔だった。`; }},
  ]});

EV({id:'i_nightcry', a:[0,0], title:'夜泣き', w:2,
  text:s=>`毎晩のように夜中に目を覚ます${s.name}。${hasM(s)?CM(s)+'は寝不足でふらふらだ。':''}${hasF(s)&&fa(s).busy>75?CF(s)+'は仕事で疲れていて起きない。':''}`,
  ch:[
    {t:'朝まで泣き続ける', e:s=>{ HM(s,-4); S(s,{confident:1, social:1}); return `ご近所から「元気な赤ちゃんね」と言われたが、たぶん皮肉だった。`; }},
    {t:'抱っこされるとすぐ泣きやむ', e:s=>{ R(s,'parents',3); S(s,{social:2}); return `抱っこひもが手放せない日々。`; }},
    {t:'ほとんど夜泣きしない', e:s=>{ HM(s,2); S(s,{kind:1, happy:2}); return `「育てやすい子」と言われた。`; }},
  ]});

EV({id:'i_first_word', forced:true, a:[1,1], title:'はじめての言葉',
  text:s=>`${s.name}が初めて意味のある言葉をしゃべった。その言葉は――`,
  ch:[
    {t:'「ママ」（「かあちゃん」）', c:s=>hasM(s), e:s=>{ R(s,'mother',8); S(s,{social:1}); L(s,'はじめての言葉は「ママ」',1); return `${CM(s)}は涙ぐんで、何度も呼ばせようとした。`; }},
    {t:'「パパ」（「とうちゃん」）', c:s=>hasF(s), e:s=>{ R(s,'father',8); L(s,'はじめての言葉は「パパ」',1); return `${CF(s)}は会社でさんざん自慢したらしい。`; }},
    {t:'「まんま」', e:s=>{ S(s,{health:1, happy:2}); L(s,'はじめての言葉は「まんま」',1); return `食いしん坊になりそうだ、とみんなが笑った。`; }},
    {t:'「ばあば」「じいじ」', c:s=>gps(s).length>0, e:s=>{ R(s,'gp',10); L(s,'はじめての言葉は「ばあば」',1); return `祖父母は大喜びで、近所じゅうに言いふらした。`; }},
    {t:'「わんわん」「にゃーにゃ」', e:s=>{ S(s,{curious:3, kind:1}); L(s,'はじめての言葉は「わんわん」',1); return `動物が大好きな子になりそうだ。`; }},
    {t:'「これ、なに？」', e:s=>{ S(s,{curious:4, smarts:1}); L(s,'はじめての言葉は「これなに？」',1); return `それ以来、質問攻めの毎日が始まった。`; }},
  ]});

EV({id:'i_erabitori', forced:true, a:[1,1], title:'一升餅と選び取り',
  cond:s=>parentsHome(s).length>0 || gpsHome(s).length>0,
  text:s=>`1歳の誕生日。一升餅を背負わされた${s.name}の前に、いくつかの品物が並べられた。最初に手に取ったものが、その子の将来を占うという。`,
  ch:[
    {t:'筆', e:s=>{ S(s,{reading:3, art:2}); s.erabitori='筆'; return `「字の上手な子になる」と${pick(['祖母','父','母'])}がうなずいた。`; }},
    {t:'そろばん', e:s=>{ S(s,{math:3}); s.erabitori='そろばん'; return `「商売上手になるぞ」と大人たちは笑った。`; }},
    {t:'お金（お札）', e:s=>{ s.erabitori='お金'; M(s,1000); S(s,{confident:1}); return `「お金に困らない子になる」。お札はそのままお祝いになった。`; }},
    {t:'ボール', e:s=>{ S(s,{sport:3}); s.erabitori='ボール'; return `「運動選手だな」と${CF(s)}が目を輝かせた。`; }},
    {t:'絵本', e:s=>{ S(s,{reading:3, curious:2}); s.erabitori='絵本'; return `「本好きになるわね」。`; }},
    {t:'おもちゃの楽器', e:s=>{ S(s,{music:3}); s.erabitori='楽器'; return `力いっぱい鳴らした。音楽家かもしれない。`; }},
    {t:'何も取らずに、餅の重さで転がる', e:s=>{ S(s,{happy:2}); s.erabitori='なし'; return `ころんと転がって大泣き。それはそれで縁起がいいらしい。`; }},
  ]});

EV({id:'i_illness', a:[0,2], title:'高い熱', w:s=> (s.con==='weak'||s.con==='asthma')?3:1.2,
  pre:s=>({ill: s.year<1970 ? pick(['はしか','百日咳','高熱','ひどい下痢']) : pick(['突発性発疹','RSウイルス','ひどい中耳炎','高熱','肺炎'])}),
  text:(s,c)=>`${s.name}が${c.ill}にかかった。${s.year<1965?'近所の医者まで、母が背負って夜道を走った。':'夜間の救急外来に駆け込んだ。'}`,
  e:(s,c)=>{ const d = rnd(4,12) + (s.year<1965?6:0); S(s,{health:-d}); R(s,'parents',3); if(s.year<1965 && s.st.health<35 && chance(0.25)){ die(s, c.ill+'の悪化'); return '必死の看病もむなしく、小さな命の火は消えた。'; } return `数日うなされたが、なんとか持ち直した。${s.st.health<45?'それからも体の弱さは心配の種になった。':''}`; }});

EV({id:'i_hitomishiri', a:[0,1], title:'人見知り', w:1.5,
  text:s=>`親戚のおじさんが「抱っこさせて」と手を伸ばしてきた。`,
  ch:[
    {t:'ギャン泣きする', e:s=>{ S(s,{social:-2, kind:1}); return `おじさんはしょんぼりしていた。`; }},
    {t:'にこにこ笑う', e:s=>{ S(s,{social:3, happy:2}); return `「愛想のいい子だねえ」と褒められた。`; }},
    {t:'じっと顔を観察する', e:s=>{ S(s,{curious:2}); return `おじさんのひげを、不思議そうに引っぱった。`; }},
  ]});

EV({id:'i_walk', a:[1,1], title:'はじめの一歩', w:2,
  text:s=>`つかまり立ちができるようになった${s.name}。今にも歩き出しそうだ。`,
  ch:[
    {t:'転んでもすぐ立ち上がる', e:s=>{ S(s,{sport:2, confident:2}); return `何度転んでも泣かずに挑戦した。`; }},
    {t:'慎重に、ゆっくり', e:s=>{ S(s,{diligent:2}); return `ずいぶん時間がかかったが、転ばずに歩き出した。`; }},
    {t:'ハイハイの方が速いので歩かない', e:s=>{ S(s,{rebel:2, curious:1}); return `家じゅうをすごい速さでハイハイしている。`; }},
  ]});

EV({id:'i_book', a:[1,2], title:'読み聞かせ', w:1.5,
  cond:s=>parentsHome(s).length>0 || gpsHome(s).length>0,
  pre:s=>({who: (gpsHome(s).length&&chance(0.4)) ? call(s,gpsHome(s)[0]) : CP(s)}),
  text:(s,c)=>`寝る前に、${c.who}が絵本を読んでくれる。`,
  ch:[
    {t:'「もう一回！」と何度もせがむ', e:(s,c)=>{ S(s,{reading:3, curious:2}); Hadd(s,'reading',1,0,2); return `同じ本を毎晩10回。表紙がぼろぼろになった。`; }},
    {t:'絵本をかじる・破る', e:s=>{ S(s,{rebel:1, happy:1}); return `本は食べ物ではない、と学ぶのはもう少し先の話。`; }},
    {t:'途中で寝てしまう', e:s=>{ S(s,{health:1}); return `すやすや。`; }},
  ]});

EV({id:'i_tv', a:[1,3], y:[1960,2030], title:'テレビの前で', w:1.2,
  text:s=>`${s.year<1970?'家に来たばかりのテレビ':s.year<2010?'テレビ':'タブレットの動画'}に、${s.name}は釘づけだ。${s.year<1975?'子ども番組の歌に合わせて体を揺らしている。':''}`,
  ch:[
    {t:'歌って踊る', e:s=>{ S(s,{music:2, happy:2}); return `家族の前で踊ってみせて、大喝采を浴びた。`; }},
    {t:'一日中見ている', e:s=>{ Hadd(s,'game',1,0,3); S(s,{curious:1}); return `「ちょっと見せすぎかしら」と${CP(s)}が心配した。`; }},
    {t:'すぐ飽きて外に出たがる', e:s=>{ S(s,{sport:2, health:1}); return `窓の外の犬のほうが気になるらしい。`; }},
  ]});

EV({id:'i_picky', a:[1,3], title:'好き嫌い', w:1.2,
  text:s=>`離乳食から普通のごはんへ。${s.name}の目の前にはにんじんが。`,
  ch:[
    {t:'なんでもよく食べる', e:s=>{ S(s,{health:3}); H(s,'junk',0); return `「食べっぷりがいいね」と褒められた。`; }},
    {t:'口から出す', e:s=>{ S(s,{health:-1, rebel:1}); return `にんじんは床に落ちた。好き嫌いの多い子になりそうだ。`; }},
    {t:'甘いものしか食べない', e:s=>{ Hadd(s,'junk',1,0,2); S(s,{happy:1}); return `祖父母がお菓子をあげすぎたせいかもしれない。`; }},
  ]});

EV({id:'i_iyaiya', a:[2,2], title:'イヤイヤ期', w:2,
  text:s=>`2歳。何を言われても「イヤ！」。靴を履くのもイヤ、帰るのもイヤ。`,
  ch:[
    {t:'スーパーの床で大の字になって泣く', e:s=>{ S(s,{rebel:3, confident:2}); R(s,'parents',-1); return `周りの視線が痛かった、とのちに${CP(s)}は語った。`; }},
    {t:'わりと素直に言うことを聞く', e:s=>{ S(s,{kind:2, diligent:2}); return `「この子、イヤイヤ期あった？」と言われるくらい穏やかだった。`; }},
    {t:'自分でやりたがる（時間がかかる）', e:s=>{ S(s,{confident:3, diligent:1}); return `ボタンを一つ留めるのに10分。でも、自分でできた。`; }},
  ]});

EV({id:'i_park', a:[1,3], title:'公園デビュー', w:1.2,
  cond:s=>!rural(s),
  text:s=>`近所の公園の砂場に、同じくらいの年の子が何人かいる。`,
  ch:[
    {t:'自分から近寄っていく', e:s=>{ S(s,{social:3}); addFriend(s,{close:30, tag:'近所の'}); return `いつの間にか一緒に砂山を作っていた。`; }},
    {t:'スコップを取られて泣く', e:s=>{ S(s,{confident:-1}); return `世の中の厳しさを知った。`; }},
    {t:'一人で黙々と穴を掘る', e:s=>{ S(s,{curious:2, craft:1}); return `ずいぶん深い穴ができた。`; }},
  ]});

EV({id:'i_gp_babysit', a:[0,3], title:'祖父母の子守り', w:2,
  cond:s=>gpsHome(s).length>0,
  pre:s=>({gp: pick(gpsHome(s)).id}),
  text:(s,c)=>`親が忙しいとき、${s.name}の面倒を見るのは${call(s,c.gp)}の役目だ。${call(s,c.gp)}は${gpDesc(fam(s,c.gp))}。`,
  ch:[
    {t:'べったりなつく', e:(s,c)=>{ R(s,c.gp,10); S(s,{kind:2, happy:2}); return `${call(s,c.gp)}の背中は、${s.name}のいちばんの特等席になった。`; }},
    {t:'昔の遊びを教わる', e:(s,c)=>{ R(s,c.gp,6); S(s,{craft:3, curious:2}); return `お手玉、あやとり、竹とんぼ。`; }},
    {t:'親がいないと泣く', e:(s,c)=>{ R(s,'parents',3); S(s,{social:-1}); return `${call(s,c.gp)}は困り顔で、外を散歩して回った。`; }},
  ]});

EV({id:'i_nursery', a:[0,2], title:'保育園へ', w:3,
  cond:s=>s.school.stage==='home' && hasM(s) && !['housewife','helper'].includes(mo(s).job) && gpsHome(s).length===0,
  text:s=>`${CM(s)}が仕事に戻るため、${s.name}を保育園に預けることになった。${s.year>=2005&&s.year<=2020&&urban(s)?'待機児童が多く、入れる園を探すのにずいぶん苦労したらしい。':''}`,
  ch:[
    {t:'初日から大泣きする', e:s=>{ setSchool(s,'nursery','ひまわり保育園'); S(s,{social:1, happy:-2}); return `一週間泣き続けたが、二週目にはけろっとしていた。`; }},
    {t:'すぐに慣れて遊びだす', e:s=>{ setSchool(s,'nursery','ひまわり保育園'); S(s,{social:4}); return `お迎えに来た${CM(s)}のほうが、少しさみしそうだった。`; }},
  ]});

// ---------------- 3〜5歳 ----------------
EV({id:'p_kinder', forced:true, a:[3,4], season:'春', title:'入園',
  cond:s=>s.school.stage==='home' && (s.age===4 || chance(0.5)),
  pre:s=>({none: s.year<1965 && rural(s) && chance(0.5)}),
  text:(s,c)=>{ if(c.none) return `${s.name}の村には幼稚園がない。${s.age}歳の春、近所の子どもたちに混じって、田んぼのあぜ道や神社の境内を走り回って過ごすことになった。`; return `${s.age}歳の春、${s.name}は${s.townName}幼稚園に入園した。${s.year<1970?'':'名前入りのスモックと黄色い帽子。'}門の前で${CP(s)}の手を離す瞬間がやってきた。`; },
  ch:[
    {t:'しがみついて大泣きする', c:(s,c)=>!c.none, e:s=>{ setSchool(s,'kinder', s.townName+'幼稚園'); S(s,{social:-1, happy:-2}); R(s,'mother',2); return `先生に抱えられて連れて行かれた。お迎えの時間まで、ずっと窓の外を見ていた。`; }},
    {t:'振り返らずに走っていく', c:(s,c)=>!c.none, e:s=>{ setSchool(s,'kinder', s.townName+'幼稚園'); S(s,{social:4, confident:3}); addFriend(s,{close:35}); return `その日のうちに友達ができた。`; }},
    {t:'隅っこで一人、積み木をする', c:(s,c)=>!c.none, e:s=>{ setSchool(s,'kinder', s.townName+'幼稚園'); S(s,{craft:3, curious:2, social:-2}); return `先生は少し心配そうに見守っていた。`; }},
    {t:'年上の子たちについて回る', c:(s,c)=>c.none, e:s=>{ S(s,{social:3, sport:3, health:2}); addFriend(s,{close:40, tag:'近所の年上の'}); return `川で魚をつかむ方法を教わった。`; }},
    {t:'家の手伝いをしながら過ごす', c:(s,c)=>c.none, e:s=>{ S(s,{diligent:3, craft:2}); R(s,'parents',3); return `小さな手で、できることを探した。`; }},
  ]});

EV({id:'p_friend', a:[3,5], title:'なかよし', w:2,
  text:s=>`${s.school.stage==='home'?'近所':s.school.stage==='nursery'?'保育園':'幼稚園'}で、${pick(['いつも走り回っている元気な子','静かに絵を描いている子','虫が大好きな子','おままごとが好きな子'])}が気になる。`,
  ch:[
    {t:'「いっしょにあそぼ」と声をかける', e:s=>{ const f=addFriend(s,{close:50}); S(s,{social:4, confident:2}); flag(s,'osananajimi',f.id); L(s,`幼なじみの${f.name}と出会う`,2); return `${f.name}とは、それから毎日のように遊ぶようになった。`; }},
    {t:'遠くから見ている', e:s=>{ S(s,{social:-1, curious:1}); return `声をかける勇気が出なかった。`; }},
    {t:'その子のまねをする', e:s=>{ const f=addFriend(s,{close:35}); S(s,{social:2}); return `気づけば${f.name}と同じ遊びをしていた。`; }},
  ]});

EV({id:'p_toy', a:[3,5], title:'おもちゃの取り合い', w:1.5,
  text:s=>`お気に入りのおもちゃを、ほかの子が使っている。`,
  ch:[
    {t:'「かして」と言って待つ', e:s=>{ S(s,{kind:3, diligent:2}); return `しばらくして、ちゃんと貸してもらえた。`; }},
    {t:'力ずくで取り返す', e:s=>{ S(s,{confident:2, kind:-3, rebel:2}); return `相手は泣き、${s.name}は先生に叱られた。`; }},
    {t:'先生に言いつける', e:s=>{ S(s,{social:-1, diligent:1}); return `先生が「順番ね」と言ってくれた。`; }},
    {t:'別のおもちゃで遊ぶ', e:s=>{ S(s,{curious:2, kind:1}); return `新しい遊びを発見した。`; }},
  ]});

EV({id:'p_753', a:[3,5], title:'七五三',
  cond:s=> (s.sex==='f' && s.age===3) || (s.sex==='m' && s.age===5),
  w:6, season:'秋',
  text:s=>`七五三のお参り。${s.sex==='f'?'小さな着物を着せてもらった。':'羽織袴を着せてもらった。'}${s.home.econ>65?'写真館で記念写真も撮るらしい。':''}`,
  ch:[
    {t:'すまして写真に写る', e:s=>{ S(s,{looks:2, confident:2}); R(s,'parents',3); L(s,'七五三のお参り',1); return `その写真は長いあいだ居間に飾られた。`; }},
    {t:'千歳飴ばかり気にしている', e:s=>{ S(s,{happy:3}); L(s,'七五三のお参り',1); return `写真はどれも、飴をくわえた顔だった。`; }},
    {t:'窮屈で泣き出す', e:s=>{ S(s,{rebel:2}); L(s,'七五三のお参り',1); return `泣き顔の記念写真が残った。`; }},
  ]});

EV({id:'p_undokai', a:[3,5], title:'はじめての運動会', w:1.5, season:'秋',
  cond:s=>s.school.stage!=='home',
  text:s=>`運動会のかけっこ。${parentsHome(s).length?CP(s)+'が':'家族が'}ビデオ${s.year<1985?'（8ミリ）':''}カメラを構えている。`,
  ch:[
    {t:'全力で走る', e:s=>{ const w=chance(0.3+s.sk.sport/150); S(s,{sport:3, confident: w?4:0, happy: w?4:1}); return w?`1等賞！金色のメダル（紙）をもらった。`:`がんばったけど、3着だった。`; }},
    {t:'途中で転んで泣く', e:s=>{ S(s,{confident:-2, happy:-2}); return `それでも最後まで走りきると、大きな拍手が起きた。`; }},
    {t:'手を振りながらのんびり走る', e:s=>{ S(s,{happy:3, social:1}); return `ビリだったが、本人はとても楽しそうだった。`; }},
  ]});

EV({id:'p_draw', a:[3,6], title:'お絵かき', w:1.5,
  text:s=>`クレヨンと画用紙。${s.name}は何を描こうか。`,
  ch:[
    {t:'家族の顔を描く', e:s=>{ S(s,{art:4, kind:2}); R(s,'parents',3); return `冷蔵庫に貼られた。${CP(s)}の顔がやけに大きい。`; }},
    {t:'見たことのない怪獣を描く', e:s=>{ S(s,{art:3, curious:3}); return `名前と必殺技まで考えてある。`; }},
    {t:'壁に描く', e:s=>{ S(s,{art:3, rebel:3}); R(s,'parents',-2); return `ふすまは大作になった。こっぴどく叱られた。`; }},
    {t:'絵より外で遊びたい', e:s=>{ S(s,{sport:2, health:1}); return `クレヨンを放り出して、外へ走っていった。`; }},
  ]});

EV({id:'p_lessons', rep:true, cd:2, a:[4,10], title:'習い事',
  cond:s=>s.lessons.length<3 && s.home.econ>=22,
  w:s=> 1 + (hasPol(s,'eager')?1.5:0) + (hasPol(s,'art')?1:0) + (hasPol(s,'sport')?1:0) - s.lessons.length*0.5,
  pre:s=>{ let ks = Object.keys(LESSONS).filter(k=>lessonOK(s,k)); if(rural(s)) ks = ks.filter(k=>!['ballet','violin','english','prog','dance'].includes(k)||chance(0.3)); if(s.home.econ<40) ks=ks.filter(k=>LESSONS[k].cost<=1); return {opts: shuffle(ks).slice(0,3), p: (aParent(s)||{}).id}; },
  text:(s,c)=>{ const p=c.p?fam(s,c.p):null; return `${p?call(s,p):'家の人'}が「何か習い事をしてみない？」と言ってきた。${p&&p.policy==='eager'?'近所の子はみんな何かしら習っているらしい。':''}${p&&p.policy==='sport'?'できれば体を動かすものを、と言いたげだ。':''}${p&&p.policy==='art'?'ピアノや絵の教室のチラシを並べている。':''}`; },
  ch:[0,1,2].map(i=>({ t:(s,c)=> c.opts[i] ? `${LESSONS[c.opts[i]].n}を習う` : '', c:(s,c)=>!!c.opts[i], e:(s,c)=>{ const k=c.opts[i]; startLesson(s,k); R(s,'parents',2); return `${s.name}は${LESSONS[k].n}を習い始めた。${s.talents.includes(LESSONS[k].sk)?'先生が「筋がいい」と目を丸くした。':''}`; } })).concat([
    {t:'習い事はやりたくない', e:(s,c)=>{ S(s,{happy:2, rebel:1}); if(c.p && ['eager','sparta','over'].includes(fam(s,c.p).policy)){ R(s,c.p,-3); return `「もったいない」と小言を言われた。`; } return `放課後は自由に遊ぶことにした。`; }},
  ])});

EV({id:'p_hero', a:[3,6], title:'ごっこ遊び', w:1.3,
  text:s=>`${s.year<1966?'チャンバラごっこ':'テレビのヒーロー（ヒロイン）ごっこ'}が大流行している。`,
  ch:[
    {t:'主役をやりたがる', e:s=>{ S(s,{confident:3, social:2}); return `「変身！」の声がいちばん大きかった。`; }},
    {t:'悪役を引き受ける', e:s=>{ S(s,{kind:3, social:2}); return `やられ役の演技がうまいと評判になった。`; }},
    {t:'おままごとの方が好き', e:s=>{ S(s,{kind:2, cook:1, social:1}); return `泥だんごのごちそうを、心を込めて作った。`; }},
  ]});

EV({id:'p_lost', a:[3,6], title:'迷子', w:0.8,
  text:s=>`${pick(['デパート','お祭りの人ごみ','遊園地','商店街'])}で、気がつくと家族の姿が見えない。`,
  ch:[
    {t:'その場で大泣きする', e:s=>{ S(s,{confident:-2}); return `店員さんに保護され、迷子のアナウンスが流れた。`; }},
    {t:'自分で探して歩き回る', e:s=>{ S(s,{confident:3, curious:2}); return `ずいぶん遠くで見つかった。めちゃくちゃ叱られた。`; }},
    {t:'近くの大人に助けを求める', e:s=>{ S(s,{social:3, smarts:1}); return `「えらいね」と褒められた。`; }},
  ]});

EV({id:'p_bug', a:[3,9], title:'生き物', w:1.3,
  text:s=>`${rural(s)?'田んぼで':'公園で'}${pick(['カエル','ザリガニ','カブトムシ','ダンゴムシ','トカゲ','オタマジャクシ'])}をつかまえた。`,
  ch:[
    {t:'家で飼う', e:s=>{ S(s,{curious:3, diligent:1}); R(s,'mother',-1); return `${CM(s)}は悲鳴をあげたが、飼うことは許してくれた。`; }},
    {t:'観察してから逃がしてあげる', e:s=>{ S(s,{curious:2, kind:3}); return `元いた場所に戻すと、すぐに見えなくなった。`; }},
    {t:'友達に見せびらかす', e:s=>{ S(s,{social:3, confident:1}); return `ちょっとしたヒーローになった。`; }},
  ]});

EV({id:'p_lie', a:[4,8], title:'割れたお皿', w:1.2,
  text:s=>`台所で遊んでいたら、大事なお皿を割ってしまった。${sibsHome(s).length?'近くには'+call(s,pick(sibsHome(s)))+'もいる。':'まだ誰も気づいていない。'}`,
  ch:[
    {t:'正直に言う', e:s=>{ S(s,{diligent:3, kind:1}); R(s,'parents',2); return `「正直に言えてえらい」。怒られなかった。`; }},
    {t:'破片を隠す', e:s=>{ S(s,{rebel:2, diligent:-2}); if(chance(0.6)){ R(s,'parents',-4); return `すぐにばれて、二重に叱られた。`; } return `誰にも気づかれなかった。胸がずっとちくちくした。`; }},
    {t:'きょうだいのせいにする', c:s=>sibsHome(s).length>0, e:s=>{ const b=pick(sibsHome(s)); S(s,{kind:-3, rebel:2}); R(s,b,-6); return `${call(s,b)}が叱られた。目を合わせられなかった。`; }},
  ]});

EV({id:'p_snow', a:[3,10], title:'雪の日', w:2, season:'冬',
  cond:s=>s.snowy,
  text:s=>`一晩で大人の背丈ほど雪が積もった。${hasF(s)?CF(s)+'は朝から雪かきだ。':''}`,
  ch:[
    {t:'かまくらを作る', e:s=>{ S(s,{craft:3, happy:4, health:1}); return `中で食べたお餅の味は忘れられない。`; }},
    {t:'雪かきを手伝う', e:s=>{ S(s,{diligent:3, health:2}); R(s,'parents',3); return `腰が痛くなった。`; }},
    {t:'そり遊びに夢中', e:s=>{ S(s,{sport:2, happy:4}); if(chance(0.1)){ S(s,{health:-5}); return `木に激突して、額を切った。`; } return `日が暮れるまで滑った。`; }},
  ]});

EV({id:'p_sea', a:[3,11], title:'海', w:1.6, season:'夏',
  cond:s=>s.coastal && (s.area==='fishing'||s.area==='town'||chance(0.4)),
  text:s=>`夏の海。${s.area==='fishing'?'港の子どもたちはみんな泳ぎがうまい。':'砂浜は海水浴客でいっぱいだ。'}`,
  ch:[
    {t:'沖まで泳いでみる', e:s=>{ S(s,{sport:3, confident:3}); if(chance(0.06)){ S(s,{health:-8}); return `足がつって溺れかけ、大人に助けられた。水が少し怖くなった。`; } return `どこまでも泳げる気がした。`; }},
    {t:'磯で生き物を探す', e:s=>{ S(s,{curious:4}); return `ヤドカリ、イソギンチャク、ウニ。`; }},
    {t:'砂のお城を作る', e:s=>{ S(s,{craft:3, art:1}); return `波が来るまでの、短い王国。`; }},
  ]});

EV({id:'p_dagashi', a:[4,10], y:[1950,2005], title:'駄菓子屋', w:1.4,
  text:s=>`学校帰りの${s.year<1970?'駄菓子屋には、くじやメンコがずらりと並んでいる。':'駄菓子屋。10円玉を握りしめて、何を買うか真剣に悩む。'}`,
  ch:[
    {t:'当たりくじに全財産をかける', e:s=>{ const w=chance(0.15); S(s,{happy:w?6:-1}); M(s,w?300:-50); return w?`大当たり！友達に囲まれた。`:`はずれ。世の中は甘くない。`; }},
    {t:'安いお菓子をたくさん買う', e:s=>{ S(s,{happy:3, math:1}); Hadd(s,'junk',1,0,2); return `お釣りの計算がうまくなった。`; }},
    {t:'店のおばあちゃんと話し込む', e:s=>{ S(s,{social:3, kind:2}); return `おまけをひとつもらった。`; }},
  ]});

EV({id:'p_help', a:[4,9], title:'お手伝い', w:1.2,
  cond:s=>parentsHome(s).length>0,
  text:s=>`「ちょっと手伝ってくれる？」と${CP(s)}。${pick(['洗濯物をたたむ','お風呂を洗う','お使いに行く','玄関を掃く'])}のを頼まれた。`,
  ch:[
    {t:'張り切ってやる', e:s=>{ S(s,{diligent:3, kind:2}); R(s,'parents',3); M(s,100); return `お駄賃をもらった。`; }},
    {t:'はじめてのお使いに挑戦', c:s=>s.age<=6, e:s=>{ S(s,{confident:4, social:2}); R(s,'parents',3); L(s,'はじめてのお使い',1); return `握りしめたメモはしわくちゃになっていたが、ちゃんと全部買えた。`; }},
    {t:'「あとで」と言って忘れる', e:s=>{ S(s,{diligent:-2}); R(s,'parents',-2); return `「もう頼まない」と言われた。`; }},
  ]});

EV({id:'p_bedtime', a:[3,9], title:'夜ふかし', w:1,
  text:s=>`寝る時間になったが、まだ全然眠くない。`,
  ch:[
    {t:'布団の中でこっそり本を読む', e:s=>{ S(s,{reading:2, curious:1}); Hadd(s,'reading',1,0,2); return `懐中電灯の光で、物語の続きを追いかけた。`; }},
    {t:'ちゃんと寝る', e:s=>{ S(s,{health:2}); H(s,'sleep',0); return `寝る子は育つ。`; }},
    {t:'遅くまでテレビを見る', c:s=>s.year>=1960, e:s=>{ Hadd(s,'sleep',-1,-1,0); S(s,{happy:1}); return `翌朝、なかなか起きられなかった。`; }},
  ]});

// ---------------- 6〜11歳（小学生） ----------------
EV({id:'e_enter', forced:true, a:[6,6], season:'春', title:'小学校入学',
  text:s=>{ const g = gps(s).find(g=>g.rel>50); let r = `${s.name}は${s.townName}小学校に入学した。`; r += s.year>=2005 ? `${g?call(s,g)+'が買ってくれた':''}${pick(['水色','キャメル','ラベンダー','黒','赤','紺'])}のランドセルを背負って。` : `${g?call(s,g)+'が買ってくれた':''}${s.sex==='m'?'黒':'赤'}いランドセルを背負って。`; if(s.month<=3) r += '\n早生まれなので、クラスの中ではまだ体が小さい。'; if(s.year<1965) r+='\n一クラス50人を超える、すし詰めの教室だった。'; return r+'\n入学式のあと、教室で自己紹介をすることになった。'; },
  ch:[
    {t:'大きな声ではきはきと', e:s=>{ setSchool(s,'elem', s.townName+'小学校', 50, true); keepOsana(s); S(s,{confident:3, social:3}); addFriend(s); L(s,'小学校に入学',2); return `「元気がいいね」と担任の先生に褒められた。`; }},
    {t:'緊張して小さな声で', e:s=>{ setSchool(s,'elem', s.townName+'小学校', 50, true); keepOsana(s); S(s,{social:-1, kind:1}); L(s,'小学校に入学',2); return `名前しか言えなかったが、隣の席の子が「よろしくね」と笑ってくれた。`; }},
    {t:'ウケを狙ってふざける', e:s=>{ setSchool(s,'elem', s.townName+'小学校', 50, true); keepOsana(s); S(s,{social:4, rebel:2}); addFriend(s,{tag:'おもしろい'}); L(s,'小学校に入学',2); return `クラスは爆笑。先生は苦笑い。`; }},
  ]});
// 幼なじみを同じ学校へ
function keepOsana(s){ const o=F(s,'osananajimi'); const f=o&&frOf(s,o); if(f){ f.where='elem'+s.school.name; f.close+=10; } }

EV({id:'e_newstudent', a:[6,17], title:'転校生として', w:8, rep:true, cd:1,
  cond:s=>F(s,'newStudent')!=null && s.age - F(s,'newStudent') <= 1,
  text:s=>`新しい学校。黒板の前に立たされ、「${s.pref}に引っ越してきた${s.surname}${s.name}さんです」と紹介された。${kansai(s)?'みんなの関西弁が新鮮だ。':''}教室じゅうの視線が集まる。`,
  ch:[
    {t:'自分から話しかけまくる', e:s=>{ flag(s,'newStudent',null); S(s,{social:4, confident:2}); addFriend(s); addFriend(s); return `一週間もしないうちに、昔からいたような顔をしていた。`; }},
    {t:'様子を見ながら少しずつ', e:s=>{ flag(s,'newStudent',null); S(s,{social:1}); addFriend(s,{close:30}); return `一人、気の合いそうな子を見つけた。`; }},
    {t:'前の学校のほうがよかったと思う', e:s=>{ flag(s,'newStudent',null); S(s,{happy:-4, social:-2}); if(chance(0.35)) s.school.bullied=1; return `方言や持ち物の違いをからかわれた。${s.school.bullied?'それはだんだんひどくなった。':''}`; }},
  ]});

EV({id:'e_after', rep:true, cd:1, a:[6,11], title:'放課後', w:2.5,
  pre:s=>{ const y=s.year, o=[];
    o.push(['外で鬼ごっこ・缶けり',{sport:3, social:2, health:2},'外遊び']);
    if(y<1990||rural(s)) o.push(['空き地で野球',{sport:3, social:2},'草野球']);
    if(y<1985) o.push(['メンコやビー玉で勝負',{social:2, math:1, craft:1},'メンコ']);
    if(y>=1983) o.push(['友達の家でテレビゲーム',{social:2, tech:2, happy:2},'ゲーム']);
    if(y>=1999) o.push(['公園でカードゲーム',{social:2, math:2},'カードゲーム']);
    if(y>=2010) o.push(['タブレットで動画を見る',{curious:1, happy:2},'動画']);
    o.push(['図書室で本を読む',{reading:4, curious:2},'読書']);
    o.push(['家でテレビ・漫画',{happy:2, reading:1},'漫画']);
    if(rural(s)) o.push(['山や川で秘密基地づくり',{craft:3, curious:2, social:2},'秘密基地']);
    if(hasF(s)&&fa(s).biz) o.push(['家の仕事を手伝う',{diligent:3, craft:1},'手伝い']);
    if(s.school.bullied) o.push(['まっすぐ家に帰る（学校にいたくない）',{happy:-1, reading:1},'帰宅']);
    return {opts: shuffle(o).slice(0,4)};
  },
  text:s=>`チャイムが鳴った。今日の放課後は何をしよう？${F(s,'latchkey')?'家に帰っても誰もいない。':''}`,
  ch:[0,1,2,3].map(i=>({t:(s,c)=>c.opts[i]?c.opts[i][0]:'', c:(s,c)=>!!c.opts[i], e:(s,c)=>{ const o=c.opts[i]; S(s,o[1]);
    if(o[2]==='ゲーム'){ Hadd(s,'game',1,0,3); } if(o[2]==='読書') Hadd(s,'reading',1,0,2); if(o[2]==='外遊び'||o[2]==='草野球') Hadd(s,'exercise',1,0,2);
    if(o[1].social && s.friends.length) FR(s,aFriend(s),4); else if(o[1].social && chance(0.5)) addFriend(s);
    if(!s.hobbies.includes(o[2]) && chance(0.25) && !['帰宅','手伝い','外遊び'].includes(o[2])){ s.hobbies.push(o[2]); }
    return pick(['気づけば夕焼けのチャイムが鳴っていた。','あっという間に暗くなった。','「ごはんよー」の声で家に帰った。','明日も同じことをしようと思った。']); }}))
  });

EV({id:'e_lesson_quit', rep:true, cd:2, a:[6,15], title:'習い事をやめたい', w:s=>s.lessons.length*1.2,
  cond:s=>s.lessons.length>0,
  pre:s=>({l: pick(s.lessons)}),
  text:(s,c)=>`${LESSONS[c.l].n}、最近つまらない。${pick(['練習が厳しい','先生が怖い','友達と遊ぶ時間がない','上達しない','ほかにやりたいことがある'])}。`,
  ch:[
    {t:'続ける', e:(s,c)=>{ S(s,{diligent:4, [LESSONS[c.l].sk]:4}); return `やめたい気持ちを飲み込んで、通い続けた。`; }},
    {t:'やめる', e:(s,c)=>{ quitLesson(s,c.l); S(s,{happy:3}); if(hasPol(s,'eager')||hasPol(s,'sparta')){ R(s,'parents',-4); return `「根性がない」と言われた。`; } return `解放感でいっぱいだった。`; }},
    {t:'親に相談する', c:s=>parentsHome(s).length>0, e:(s,c)=>{ if(hasPol(s,'free')||hasPol(s,'neglect')){ quitLesson(s,c.l); return `「好きにしなさい」とあっさり言われ、やめることになった。`; } R(s,'parents',2); S(s,{diligent:2}); return `「あと半年だけ頑張ってみたら？」。とりあえず続けることにした。`; }},
  ]});

EV({id:'e_recital', rep:true, cd:2, a:[6,15], title:'発表会・大会', w:s=>s.lessons.length?1.3:0,
  cond:s=>s.lessons.some(l=>l!=='juku'),
  pre:s=>({l: pick(s.lessons.filter(l=>l!=='juku'))}),
  text:(s,c)=>`${LESSONS[c.l].n}の${LESSONS[c.l].sk==='music'?'発表会':LESSONS[c.l].sk==='sport'?'大会':'展覧会・検定'}の日がやってきた。`,
  ch:[
    {t:'本番に向けて猛練習する', e:(s,c)=>{ const k=LESSONS[c.l].sk; S(s,{[k]:4, diligent:2}); const ok = chance(s.sk[k]/90); if(ok){ S(s,{confident:5, happy:4}); R(s,'parents',3); L(s,`${LESSONS[c.l].n}で入賞`,2); return `入賞した！${CP(s)}がいちばん喜んだ。`; } S(s,{confident:1}); return `入賞は逃したが、自分なりにやりきった。`; }},
    {t:'ぶっつけ本番', e:(s,c)=>{ const k=LESSONS[c.l].sk; const ok=chance(s.sk[k]/140); if(ok){ S(s,{confident:4}); return `なぜかうまくいった。才能かもしれない。`; } S(s,{confident:-3, happy:-2}); return `頭が真っ白になった。`; }},
  ]});

EV({id:'e_test', rep:true, cd:1, a:[7,11], title:'テストが返ってきた', w:1.5,
  pre:s=>({sc: clamp(Math.round(s.school.perf + rnd(-15,15)),5,100), subj: pick(['算数','国語','理科','社会'])}),
  text:(s,c)=>`${c.subj}のテストが返ってきた。点数は――${c.sc}点。`,
  ch:[
    {t:'家族に見せる', e:(s,c)=>{ const sc=c.sc; if(sc>=85){ R(s,'parents',3); S(s,{confident:3}); return `「すごいじゃない！」`; } if(sc<50 && (hasPol(s,'eager')||hasPol(s,'sparta'))){ R(s,'parents',-3); S(s,{confident:-2}); Hadd(s,'study',1); return `その日から、夕食後は机に向かうことになった。`; } S(s,{diligent:1}); return `「次は頑張ろうね」。`; }},
    {t:'ランドセルの奥に隠す', e:s=>{ S(s,{rebel:2}); if(chance(0.5)){ R(s,'parents',-4); return `数週間後、くしゃくしゃのテストが見つかった。`; } return `テストは闇に消えた。`; }},
    {t:'間違えたところを解き直す', e:s=>{ S(s,{smarts:2, diligent:3}); return `わからなかったところが、少しわかった。`; }},
  ]});

EV({id:'e_summer', rep:true, cd:1, a:[6,11], title:'夏休みの宿題', w:1.4, season:'夏',
  text:s=>`夏休みも残り1週間。宿題の山がまったく減っていない。`,
  ch:[
    {t:'最後の3日で泣きながら片づける', e:s=>{ S(s,{diligent:-1, happy:-2}); Hadd(s,'sleep',-1,-1,0); return `絵日記の天気は、全部「はれ」にした。`; }},
    {t:'実は7月中に終わらせていた', e:s=>{ S(s,{diligent:4, smarts:1}); return `余裕の表情で8月を過ごした。`; }},
    {t:'きょうだいや親に手伝わせる', c:s=>sibsHome(s).length||parentsHome(s).length, e:s=>{ S(s,{social:1, diligent:-2}); return `自由研究の工作が、やけに大人びた出来になった。`; }},
    {t:'自由研究に本気を出す', e:s=>{ const k=pick(['math','craft','art','reading']); S(s,{[k]:5, curious:4}); const w=chance(0.15+s.t.curious/300); if(w){ S(s,{confident:4}); L(s,'自由研究が市のコンクールで入賞',2); return `市のコンクールで入賞した！`; } return `先生から「よく調べたね」と花丸をもらった。`; }},
  ]});

EV({id:'e_undokai', rep:true, cd:2, a:[6,11], title:'運動会', w:1.2, season:'秋',
  text:s=>`運動会。${s.sk.sport>35?'リレーの選手に選ばれた。':'徒競走の順番が近づいてくる。'}${parentsHome(s).length?'':'見に来る家族はいない。'}`,
  ch:[
    {t:'全力で走る', e:s=>{ const w=chance(0.15 + s.sk.sport/90); S(s,{sport:3, confident:w?5:0, happy:w?4:0}); if(w && s.sk.sport>35) L(s,'運動会のリレーで活躍',1); return w?`ゴールテープを切った。大歓声。`:`抜かれてしまった。悔しかった。`; }},
    {t:'応援団に立候補する', e:s=>{ S(s,{social:4, confident:3}); return `声がかれるまで叫んだ。`; }},
    {t:'お昼のお弁当が楽しみ', e:s=>{ S(s,{happy:3}); R(s,'parents',2); return `重箱いっぱいのいなり寿司と卵焼き。`; }},
  ]});

EV({id:'e_ijime_see', a:[7,14], title:'いじめを見た', w:1.4,
  text:s=>`クラスの${randName(s.birthYear,pick(['m','f']))}が、${pick(['持ち物を隠されている','無視されている','ばい菌扱いされている','からかわれて泣いている'])}。みんな見て見ぬふりをしている。`,
  ch:[
    {t:'「やめなよ」と止めに入る', e:s=>{ S(s,{kind:5, confident:3}); if(chance(0.3)){ s.school.bullied=1; S(s,{happy:-4}); return `次の標的は${s.name}になった。それでも、後悔はしていない。`; } addFriend(s,{close:45, tag:'恩を感じている'}); return `その子とは、そのあと仲良くなった。`; }},
    {t:'こっそり先生に伝える', e:s=>{ S(s,{kind:3, diligent:2}); return `学級会が開かれた。少しだけ、空気が変わった。`; }},
    {t:'見て見ぬふりをする', e:s=>{ S(s,{kind:-2, happy:-2}); flag(s,'guilt',true); return `自分が標的にならなくてよかった、と思ってしまった。`; }},
    {t:'一緒になってからかう', e:s=>{ S(s,{kind:-6, social:2, rebel:2}); flag(s,'bully',true); return `みんなと同じことをしていれば安心だった。`; }},
  ]});

EV({id:'e_ijime', a:[7,15], title:'標的', w:s=> 0.5 + (s.t.social<40?1:0) + (s.st.looks<35?0.8:0) + (s.t.confident<35?0.8:0) + (F(s,'newStudent')?1:0),
  cond:s=>!s.school.bullied,
  text:s=>`ある日から、クラスの何人かが${s.name}を${pick(['無視する','「菌」と呼ぶ','上履きを隠す','聞こえるように悪口を言う'])}ようになった。理由はわからない。`,
  ch:[
    {t:'親に打ち明ける', c:s=>parentsHome(s).length>0, e:s=>{ s.school.bullied=1; const p=aParent(s); if(p.policy==='neglect'||p.pers==='workaholic'){ S(s,{happy:-5}); R(s,p,-4); return `「あんたにも原因があるんじゃないの」。それ以来、相談するのをやめた。`; } R(s,p,8); s.school.bullied=0; S(s,{happy:-2}); return `${call(s,p)}は学校に乗り込んでくれた。いじめはぴたりと止んだ。`; }},
    {t:'じっと耐える', e:s=>{ s.school.bullied=2; S(s,{happy:-8, confident:-5, diligent:2}); L(s,'いじめを受ける',2); return `何もなかったように振る舞った。家では明るくしていた。`; }},
    {t:'やり返す', e:s=>{ const w=chance(0.3+s.sk.sport/200+s.t.confident/300); if(w){ S(s,{confident:6, rebel:3}); return `取っ組み合いのけんかの後、誰も手を出してこなくなった。`; } s.school.bullied=2; S(s,{happy:-6}); return `多勢に無勢だった。`; }},
    {t:'学校に行かなくなる', c:s=>s.year>=1980, e:s=>{ s.school.bullied=1; flag(s,'futoko',true); S(s,{happy:-3, social:-4}); L(s,'学校に行けなくなる',2); return `朝になるとお腹が痛くなる。${s.name}は布団から出られなくなった。`; }},
    {t:'仲のいい友達のそばを離れない', c:s=>s.friends.some(f=>f.close>50), e:s=>{ const f=bestFriend(s); FR(s,f,10); s.school.bullied=1; S(s,{happy:-2}); return `${f.name}がずっとそばにいてくれた。それだけで救われた。`; }},
  ]});

EV({id:'e_futoko', rep:true, cd:1, a:[7,17], title:'学校に行けない日々', w:6,
  cond:s=>F(s,'futoko'),
  text:s=>`学校を休みはじめて、どのくらいたっただろう。${hasM(s)?CM(s)+'は毎朝、部屋のドアの前で何か言いかけてやめる。':''}`,
  ch:[
    {t:'保健室登校から始めてみる', e:s=>{ S(s,{confident:3, social:1}); if(chance(0.6)){ flag(s,'futoko',false); s.school.bullied=0; L(s,'学校に戻る',2); return `養護の先生はただ「おはよう」と言ってくれた。少しずつ、教室に戻れるようになった。`; } return `行けた日も、行けなかった日もあった。`; }},
    {t:'フリースクールに通う', c:s=>s.year>=1990 && s.home.econ>=30, e:s=>{ flag(s,'futoko',false); s.school.bullied=0; S(s,{curious:3, happy:4, social:2}); E(s,-4); addFriend(s,{tag:'フリースクールの'}); L(s,'フリースクールに通う',2); return `年齢も事情もばらばらの子たちがいた。ここでは息ができた。`; }},
    {t:'家で好きなことに没頭する', e:s=>{ const k=pick(['reading','art','tech','music','craft']); S(s,{[k]:6, curious:2, social:-2}); Hadd(s,'game',1,0,3); return `${SKILLS[k]}だけは誰にも負けない気がした。`; }},
    {t:'無理やり登校する', e:s=>{ S(s,{diligent:3, happy:-5}); if(chance(0.5)){ flag(s,'futoko',false); return `歯を食いしばって通った。いつの間にか、それが日常に戻った。`; } S(s,{health:-4}); return `校門の前で、足が動かなくなった。`; }},
  ]});

EV({id:'e_lunch', a:[6,11], title:'給食', w:1.2,
  text:s=>`給食に${s.year<1975?'脱脂粉乳（ミルク）と鯨の竜田揚げ':pick(['レバーの煮物','グリーンピースごはん','ほうれん草のおひたし','魚の煮つけ'])}が出た。${s.name}の苦手なやつだ。${s.year<1995?'食べ終わるまで昼休みはない。':''}`,
  ch:[
    {t:'鼻をつまんで一気に飲み込む', e:s=>{ S(s,{diligent:2, health:1}); return `やればできる。`; }},
    {t:'こっそり友達に食べてもらう', e:s=>{ S(s,{social:2}); const f=aFriend(s); if(f) FR(s,f,3); return `持つべきものは友。`; }},
    {t:'牛乳瓶のふたを集める方に夢中', c:s=>s.year<2000, e:s=>{ S(s,{happy:2}); return `ふたでメンコ勝負をして、先生に没収された。`; }},
    {t:'残して掃除の時間まで座っている', e:s=>{ S(s,{rebel:3}); return `机ごと教室の後ろに下げられて掃除が始まった。`; }},
  ]});

EV({id:'e_manga', a:[7,13], title:'漫画との出会い', w:1.6,
  text:s=>`${s.year<1965?'貸本屋の漫画':s.year<1995?'友達が貸してくれた週刊漫画雑誌':s.year<2015?'友達が貸してくれた漫画の単行本':'スマホの漫画アプリ'}。夢中になって読みふけった。`,
  ch:[
    {t:'自分でも描いてみる', e:s=>{ S(s,{art:5, curious:2}); if(!s.hobbies.includes('漫画を描く')) s.hobbies.push('漫画を描く'); L(s,'漫画を描き始める',1); return `ノートの最後のページは、自作の漫画でびっしり埋まった。`; }},
    {t:'全巻そろえる', e:s=>{ M(s,-3000); S(s,{reading:3, happy:4}); if(!s.hobbies.includes('漫画')) s.hobbies.push('漫画'); return `本棚がひとつ、漫画で埋まった。`; }},
    {t:'漫画ばかり読むなと取り上げられる', c:s=>hasPol(s,'eager')||hasPol(s,'over'), e:s=>{ S(s,{rebel:4, happy:-3}); R(s,'parents',-3); return `押し入れの奥に隠れて読むようになった。`; }},
    {t:'あまりピンとこない', e:s=>{ S(s,{curious:-1}); return `外で遊ぶ方が性に合っている。`; }},
  ]});

EV({id:'e_book', a:[7,12], title:'図書室の一冊', w:1.4,
  text:s=>`図書室で、ふと一冊の本を手に取った。`,
  ch:[
    {t:'偉人の伝記', e:s=>{ S(s,{reading:3, diligent:2, confident:2}); s.dream = s.dream || pick(['科学者','医者','発明家','政治家']); return `「こんな人になりたい」。将来の夢ができた。`; }},
    {t:'推理小説', e:s=>{ S(s,{reading:4, smarts:2, curious:2}); Hadd(s,'reading',1,0,2); if(!s.hobbies.includes('読書')) s.hobbies.push('読書'); return `犯人がわかったとき、鳥肌が立った。`; }},
    {t:'図鑑', e:s=>{ S(s,{curious:4, math:2}); return `恐竜、星、昆虫。世界は知らないことだらけだ。`; }},
    {t:'ファンタジーの冒険もの', e:s=>{ S(s,{reading:4, curious:3, art:1}); Hadd(s,'reading',1,0,2); if(!s.hobbies.includes('読書')) s.hobbies.push('読書'); return `何度も物語の世界に逃げ込んだ。`; }},
  ]});

EV({id:'e_game', a:[6,14], y:[1983,2040], title:'ゲーム機がほしい', w:2,
  cond:s=>!F(s,'hasConsole'),
  text:s=>`クラスの話題は${s.year<1990?'あのテレビゲーム機':s.year<2000?'新しい家庭用ゲーム機':s.year<2012?'携帯ゲーム機':'人気のゲーム機'}のことばかり。持っていないのは${s.name}くらいだ。`,
  ch:[
    {t:'親に必死でねだる', c:s=>parentsHome(s).length>0, e:s=>{ if((hasPol(s,'eager')||hasPol(s,'sparta')||hasPol(s,'over')) && chance(0.7)){ S(s,{happy:-4, rebel:2}); R(s,'parents',-3); return `「ゲームなんて頭が悪くなる」。却下された。`; } if(s.home.econ<30){ S(s,{happy:-2, kind:1}); return `${CP(s)}の困った顔を見て、それ以上言えなかった。`; } flag(s,'hasConsole',true); Hadd(s,'game',1,0,3); S(s,{happy:6, tech:3}); L(s,'ゲーム機を手に入れる',1); return `クリスマスの朝、枕元に箱があった！`; }},
    {t:'お年玉を貯めて自分で買う', c:s=>s.money>=yen(s,20000), e:s=>{ M(s,-20000); flag(s,'hasConsole',true); Hadd(s,'game',1,0,3); S(s,{happy:5, tech:3, diligent:2}); L(s,'貯金でゲーム機を買う',1); return `自分のお金で買ったゲーム機は、特別だった。`; }},
    {t:'友達の家でやらせてもらう', e:s=>{ S(s,{social:3, tech:1}); const f=aFriend(s)||addFriend(s); FR(s,f,5); return `${f.name}の家に入り浸るようになった。`; }},
    {t:'別にいらない', e:s=>{ S(s,{confident:2, curious:1}); return `話題についていけないこともあったが、気にしなかった。`; }},
  ]});

EV({id:'e_gaming', rep:true, cd:2, a:[7,18], title:'ゲームに夢中', w:2,
  cond:s=>F(s,'hasConsole'),
  text:s=>`新作ゲームが発売された。${s.year<1995?'発売日には店に長い行列ができたらしい。':''}寝る時間を過ぎても、やめどきが見つからない。`,
  ch:[
    {t:'徹夜でクリアする', e:s=>{ Hadd(s,'game',1,0,3); Hadd(s,'sleep',-1,-1,0); S(s,{tech:3, happy:4, health:-2}); return `エンディングを見たとき、窓の外は明るくなっていた。`; }},
    {t:'1日1時間と決めて守る', e:s=>{ H(s,'game',1); S(s,{diligent:4}); return `自分で決めたルールを守れたことが、ちょっと誇らしい。`; }},
    {t:'ゲームを作る側に興味を持つ', c:s=>s.age>=10, e:s=>{ S(s,{tech:5, curious:4, math:2}); if(!s.hobbies.includes('プログラミング')&&s.year>=1982){ s.hobbies.push('プログラミング'); L(s,'プログラミングに興味を持つ',2); } return `${s.year<1995?'パソコン雑誌のプログラムを打ち込んでみた。':'無料の開発ツールで、簡単なゲームを作ってみた。'}`; }},
    {t:'親にゲーム機を隠される', c:s=>parentsHome(s).length>0, e:s=>{ H(s,'game',0); S(s,{rebel:3, happy:-3}); R(s,'parents',-2); return `ゲーム機は${CP(s)}のタンスの奥へと消えた。`; }},
  ]});

EV({id:'e_card', a:[7,13], y:[1999,2040], title:'カードゲーム', w:1.3,
  text:s=>`トレーディングカードゲームが大流行。休み時間はみんなデッキを見せ合っている。`,
  ch:[
    {t:'お小遣いをつぎこむ', e:s=>{ M(s,-4000); S(s,{social:3, math:2, happy:3}); return `レアカードが出た瞬間、教室がどよめいた。`; }},
    {t:'大会に出てみる', e:s=>{ S(s,{math:3, confident:3, social:2}); return chance(0.25)?`地区大会で準優勝！`:`初戦で負けたが、大人の参加者に戦略を教わった。`; }},
    {t:'興味がない', e:s=>{ return `カードの話題には入れなかったが、別に困らなかった。`; }},
  ]});

EV({id:'e_tvhero', a:[6,11], y:[1955,1975], title:'街頭テレビ・プロレス', w:1.4,
  text:s=>`${s.year<1962?'駅前の街頭テレビに人だかりができている。プロレス中継だ。':'近所でテレビのある家に、子どもたちが集まっている。'}`,
  ch:[
    {t:'人をかき分けて最前列へ', e:s=>{ S(s,{confident:2, happy:4, sport:1}); return `空手チョップに町じゅうが沸いた。`; }},
    {t:'帰ってから友達と真似をする', e:s=>{ S(s,{sport:2, social:3}); if(chance(0.1)) S(s,{health:-4}); return `布団の上で技をかけ合った。`; }},
  ]});

EV({id:'e_baseball', a:[6,14], title:'スポーツ観戦', w:1,
  text:s=>`${s.year<1993?'テレビのナイター中継。家じゅうが野球に夢中だ。':s.year<2002?'プロサッカーリーグが開幕して、クラスはサッカーの話題で持ちきりだ。':'日本代表の試合を家族で観戦した。'}`,
  ch:[
    {t:'自分もやってみたいと思う', e:s=>{ S(s,{sport:3, happy:2}); Hadd(s,'exercise',1,0,2); return `次の日から、壁に向かってボールを投げ（蹴り）続けた。`; }},
    {t:'選手の記録を全部覚える', e:s=>{ S(s,{math:3, reading:1}); if(!s.hobbies.includes('スポーツ観戦')) s.hobbies.push('スポーツ観戦'); return `打率や得点の計算が、なぜか得意になった。`; }},
    {t:'チャンネル争いに負ける', e:s=>{ S(s,{happy:-1}); return `見たかったアニメは見られなかった。`; }},
  ]});

EV({id:'e_crush', a:[9,11], title:'気になるあの子', w:1.3,
  pre:s=>({name: randName(s.birthYear, s.sex==='m'?'f':(chance(0.92)?'m':'f'))}),
  text:(s,c)=>`同じクラスの${c.name}のことが、なんだか気になる。目が合うとどきっとする。`,
  ch:[
    {t:'手紙を書いて渡す', e:(s,c)=>{ const ok=chance(0.3 + (s.st.looks-50)/200 + (s.t.social-50)/200); if(ok){ S(s,{happy:6, confident:4}); L(s,`${c.name}と両想いになる`,2); return `「わたしも」と返事が来た。何をすればいいのかはわからなかった。`; } S(s,{confident:-3, happy:-3}); if(chance(0.4)) return `手紙がクラスに回され、からかわれた。最悪の一週間だった。`; return `返事は来なかった。`; }},
    {t:'わざとちょっかいを出す', e:(s,c)=>{ S(s,{rebel:2, social:1}); return `「やめてよ！」と怒られた。なぜか、それでもうれしかった。`; }},
    {t:'胸にしまっておく', e:(s,c)=>{ S(s,{kind:1}); s.firstCrush=c.name; return `この気持ちに名前があることを、${s.name}はまだ知らない。`; }},
  ]});

EV({id:'e_allowance', a:[6,11], title:'お小遣いの使い道', w:1.2,
  text:s=>`お小遣いは月${fmtYen(yen(s, s.age<9?500:1000)*(s.home.econ>60?2:1))}。今月は何に使おう？`,
  ch:[
    {t:'全部貯金する', e:s=>{ M(s,3000); S(s,{diligent:3, math:1}); return `ブタの貯金箱がずっしり重くなった。`; }},
    {t:'お菓子とジュース', e:s=>{ Hadd(s,'junk',1,0,2); S(s,{happy:3}); return `一瞬でなくなった。`; }},
    {t:s=>s.year<1980?'プラモデル':'文房具やおもちゃ', e:s=>{ S(s,{craft:3, happy:2}); return `組み立てるのに夢中になった。`; }},
    {t:'友達におごる', e:s=>{ S(s,{social:3, kind:1}); const f=aFriend(s); if(f) FR(s,f,4); return `ちょっといい気分になった。`; }},
  ]});

EV({id:'e_wallet', a:[7,15], title:'落とし物', w:0.9,
  text:s=>`道ばたで財布を拾った。中には${fmtYen(yen(s,10000))}が入っている。`,
  ch:[
    {t:'交番に届ける', e:s=>{ S(s,{kind:3, diligent:3}); if(chance(0.4)){ M(s,1000); return `落とし主からお礼の手紙とお礼金が届いた。`; } return `おまわりさんに褒められた。`; }},
    {t:'中身だけもらう', e:s=>{ M(s,10000); S(s,{kind:-4, rebel:3, happy:1}); flag(s,'stole',true); return `その夜、なかなか眠れなかった。`; }},
    {t:'親に相談する', c:s=>parentsHome(s).length>0, e:s=>{ R(s,'parents',2); S(s,{diligent:2}); return `一緒に交番に行った。`; }},
  ]});

EV({id:'e_manbiki', a:[9,15], title:'悪い誘い', w:1,
  text:s=>`友達グループの一人が「あの店、簡単に万引きできるぜ」と言い出した。みんなが${s.name}を見ている。`,
  ch:[
    {t:'きっぱり断る', e:s=>{ S(s,{confident:3, diligent:2}); if(chance(0.4)){ for(const f of s.friends) if(chance(0.3)) f.close-=10; return `「ノリ悪いな」。そのグループとは疎遠になった。`; } return `「だよな、やめとこう」と誰かが言った。`; }},
    {t:'みんなを止める', e:s=>{ S(s,{kind:3, confident:3, social:1}); return `しらけた空気になったが、誰もやらなかった。`; }},
    {t:'やってしまう', e:s=>{ S(s,{rebel:6, diligent:-4}); flag(s,'stole',true); if(chance(0.4)){ R(s,'parents',-12); A(s,-6); S(s,{happy:-8, confident:-4}); L(s,'万引きで補導される',3); return `店員に腕をつかまれた。迎えに来た${CP(s)}は、店主に何度も頭を下げていた。`; } return `ばれなかった。でも、ポケットの中のものがやけに重かった。`; }},
  ]});

EV({id:'e_juku', a:[9,11], y:[1970,2040], title:'塾に通う？', w:s=> (hasPol(s,'eager')?3:0.8) + (urban(s)?1:0),
  cond:s=>!F(s,'juku') && s.home.econ>=30,
  text:s=>`「クラスの半分は塾に行ってるらしいわよ」と${CP(s)}。${urban(s)&&s.year>=1975?'駅前には進学塾の看板が並んでいる。':''}`,
  ch:[
    {t:'進学塾に通う', e:s=>{ startLesson(s,'juku'); S(s,{smarts:2, happy:-2}); addFriend(s,{tag:'塾の', where:'juku'}); return `夜9時、塾のビルから出てくる子どもたちの列に${s.name}も加わった。`; }},
    {t:'近所の個人塾に通う', e:s=>{ startLesson(s,'juku'); S(s,{smarts:1}); return `おじいさん先生の塾は、勉強より雑談の方が長かった。`; }},
    {t:'行かない', e:s=>{ S(s,{happy:2}); if(hasPol(s,'eager')){ R(s,'parents',-3); return `「後悔しても知らないわよ」。`; } return `放課後の自由は守られた。`; }},
  ]});

EV({id:'e_chuju', forced:true, a:[11,11], season:'春', title:'中学受験',
  cond:s=> s.year>=1972 && (urban(s) || s.home.econ>65) && (hasPol(s,'eager') || s.home.econ>60 || s.school.perf>70) && s.home.econ>=35,
  text:s=>`「中学受験、してみない？」${hasPol(s,'eager')?CP(s)+'の目は真剣だ。':''}私立の中高一貫校に入れば、高校受験はない。ただし、これからの1年は勉強漬けになる。`,
  ch:[
    {t:'受験する', e:s=>{ flag(s,'chuju',true); if(!F(s,'juku')) startLesson(s,'juku'); H(s,'study',2); H(s,'game',0); S(s,{happy:-4, diligent:4}); R(s,'parents',3); L(s,'中学受験を決める',2); return `夏休みも冬休みも、塾の自習室で過ごすことになった。`; }},
    {t:'地元の公立中学に行きたい', e:s=>{ S(s,{happy:2, confident:1}); if(hasPol(s,'eager')) R(s,'parents',-6); const f=bestFriend(s); return f?`${f.name}と同じ中学に行ける。それが何より大事だった。`:`みんなと同じ中学に行くことにした。`; }},
  ]});

EV({id:'e_ghost', a:[7,12], title:'学校の怪談', w:1,
  text:s=>`「夜の音楽室で、ピアノがひとりでに鳴るらしい」。クラスで噂が広まっている。`,
  ch:[
    {t:'確かめに忍び込む', e:s=>{ S(s,{confident:3, curious:3, rebel:2}); const f=aFriend(s); if(f) FR(s,f,6); return chance(0.5)?`警備員に見つかって大目玉。でも、最高の思い出になった。`:`ピアノは鳴らなかった。でも、帰り道は全力疾走だった。`; }},
    {t:'怖い話をさらに盛って広める', e:s=>{ S(s,{social:3, reading:2}); return `噂は学校じゅうに広まり、下級生が泣いた。`; }},
    {t:'怖いのでトイレに一人で行けなくなる', e:s=>{ S(s,{happy:-1}); return `しばらくは友達についてきてもらった。`; }},
  ]});

EV({id:'e_otoshidama', forced:true, rep:true, cd:1, a:[3,19], season:'正月', title:'お年玉',
  pre:s=>{ const n = parentsHome(s).length + gps(s).length + (s.home.econ>55?2:0) + rnd(0,2); return {amt: yen(s, (s.age<6?1000:s.age<12?3000:s.age<15?5000:8000) * Math.max(1,n) * (0.6+s.home.econ/100))}; },
  text:(s,c)=>`新年あけましておめでとう。親戚から集まったお年玉は、合計${fmtYen(c.amt)}。`,
  ch:[
    {t:'全部貯金する', e:(s,c)=>{ s.money+=c.amt; fx(s,'所持金',c.amt); S(s,{diligent:1}); return `通帳の数字が増えていくのが楽しい。`; }},
    {t:'ほしかったものを買う', e:(s,c)=>{ s.money+=Math.round(c.amt*0.3); fx(s,'所持金',Math.round(c.amt*0.3)); S(s,{happy:4}); return `正月早々、${pick(s.year<1980?['おもちゃ屋','本屋','模型屋']:['おもちゃ屋','ゲーム屋','本屋','服屋'])}へ走った。`; }},
    {t:'「預かっておくね」と親に回収される', c:s=>parentsHome(s).length>0 && s.age<13, e:s=>{ if(s.home.econ<35){ E(s,2); } S(s,{rebel:1}); return `あのお年玉がどこへ行ったのか、知る者はいない。`; }},
  ]});

EV({id:'e_sick', rep:true, cd:2, a:[3,15], title:'病気で寝込む', w:s=> 0.6 + (s.st.health<50?1.5:0) + (s.con==='asthma'?1:0),
  text:s=>`${s.con==='asthma'&&chance(0.5)?'夜中にぜんそくの発作が起きた。ひゅうひゅうと喉が鳴る。':pick(['インフルエンザで高熱が出た','おたふくかぜにかかった','水ぼうそうになった','ひどい風邪で寝込んだ'])}。`,
  ch:[
    {t:'おとなしく寝て治す', e:s=>{ S(s,{health:2}); return `数日で元気になった。`; }},
    {t:'看病してもらって甘える', c:s=>parentsHome(s).length||gpsHome(s).length, e:s=>{ R(s,'parents',3); S(s,{happy:2}); return `すりおろしたりんごと、${s.year<1980?'缶詰の桃':'アイスクリーム'}。病気の日だけの特別メニュー。`; }},
    {t:'治りきらないうちに遊びに出る', e:s=>{ S(s,{health:-5, rebel:1}); return `ぶり返して、結局一週間寝込んだ。`; }},
  ]});

EV({id:'e_injury', a:[6,17], title:'けが', w:s=> 0.5 + s.t.rebel/100 + (s.temper.id==='active'?0.5:0),
  text:s=>`${pick(['木登り','自転車','鉄棒','階段','部活'])}で派手に転んで、${pick(['腕の骨を折った','足首をひねった','額を何針も縫った'])}。`,
  ch:[
    {t:'ギプスに寄せ書きしてもらう', e:s=>{ S(s,{health:-6, social:3}); return `ギプスは友達の落書きでいっぱいになった。`; }},
    {t:'痛みを我慢して平気な顔をする', e:s=>{ S(s,{health:-6, confident:2}); return `本当はものすごく痛かった。`; }},
  ]});

EV({id:'e_teacher', rep:true, cd:2, a:[6,14], season:'春', title:'新しい担任', w:1,
  pre:s=>({t: pick(s.year<1995 ? ['熱血','こわい','やさしい','無気力','えこひいきする'] : ['熱血','やさしい','若くて頼りない','ベテランの厳しい','えこひいきする'])}),
  text:(s,c)=>`新学年。担任は${c.t}先生だった。${c.t==='こわい'&&s.year<1990?'忘れ物をすると竹の物差しが飛んでくるという噂だ。':''}`,
  ch:[
    {t:'先生と仲良くなる', e:(s,c)=>{ if(c.t==='熱血'||c.t==='やさしい'){ S(s,{confident:4, diligent:3, happy:3}); L(s,`${c.t}先生との出会い`,1); return `この先生のおかげで、学校が好きになった。`; } S(s,{social:2}); return `案外悪い人じゃなかった。`; }},
    {t:'目をつけられないよう静かにする', e:(s,c)=>{ S(s,{diligent:1, confident:-1}); return `目立たない一年だった。`; }},
    {t:'反発する', e:(s,c)=>{ S(s,{rebel:4}); if(c.t==='こわい'||c.t==='ベテランの厳しい'){ S(s,{happy:-3}); return s.year<1995?`廊下に立たされた。それでも謝らなかった。`:`職員室に何度も呼ばれた。`; } return `先生とは最後まで反りが合わなかった。`; }},
  ]});

EV({id:'e_school_trip_e', forced:true, a:[11,11], season:'秋', title:'修学旅行（小学校）',
  cond:s=>s.school.stage==='elem',
  pre:s=>({to: pick(['日光','京都・奈良','伊勢','広島','鎌倉・箱根','長崎'].filter(x=>!s.pref.startsWith(x.slice(0,2))))}),
  text:(s,c)=>`小学校の修学旅行は${c.to}。${s.home.econ<25?'積立金を払うのは、家にとって楽ではなかったはずだ。':''}`,
  ch:[
    {t:'夜、布団の中で好きな人の話', e:(s,c)=>{ S(s,{social:4, happy:4}); for(const f of s.friends.slice(0,3)) FR(s,f,4); L(s,`修学旅行で${c.to}へ`,1); return `先生の見回りの足音に、全員が寝たふりをした。`; }},
    {t:'お土産選びに全力を注ぐ', e:(s,c)=>{ M(s,-2000); R(s,'parents',3); S(s,{kind:2}); L(s,`修学旅行で${c.to}へ`,1); return `家族全員分のお土産を買って、お小遣いはゼロになった。`; }},
    {t:'史跡や資料館を熱心に見て回る', e:(s,c)=>{ S(s,{curious:4, reading:2, smarts:1}); L(s,`修学旅行で${c.to}へ`,1); return `${c.to==='広島'||c.to==='長崎'?'原爆資料館で見たものは、一生忘れないと思った。':'感想文を3枚も書いた。'}`; }},
  ]});

EV({id:'e_eyes', a:[8,15], title:'視力の低下', w:s=> 0.4 + (s.hab.reading||0)*0.5 + (s.hab.game||0)*0.4,
  text:s=>`黒板の字がぼやけて見える。健康診断で「要精密検査」の紙をもらった。`,
  ch:[
    {t:'メガネをかける', e:s=>{ S(s,{looks:-2, smarts:1}); flag(s,'glasses',true); return `世界がくっきりした。あだ名が「メガネ」になった。`; }},
    {t:'気のせいだと放っておく', e:s=>{ S(s,{health:-2}); return `目を細めるクセがついた。`; }},
  ]});

EV({id:'e_hometown', a:[8,13], title:'ふるさとの行事', w:1,
  pre:s=>({m: rural(s)?pick(['村祭りの神輿','盆踊り','獅子舞','太鼓']):pick(['夏祭りの神輿','花火大会','盆踊り','商店街の祭り'])}),
  text:(s,c)=>`今年は地域の${c.m}に子ども代表として参加しないかと誘われた。`,
  ch:[
    {t:'参加する', e:(s,c)=>{ S(s,{social:4, confident:2, music:c.m.includes('太鼓')||c.m.includes('踊り')?3:0}); return `近所の大人たちに顔と名前を覚えてもらった。`; }},
    {t:'見物する側でいい', e:(s,c)=>{ S(s,{happy:2}); return `屋台の焼きそばを食べながら眺めた。`; }},
  ]});

EV({id:'e_phone_kid', a:[8,12], y:[2005,2040], title:'スマホがほしい', w:1.8,
  cond:s=>!F(s,'phone'),
  text:s=>`クラスで${s.year<2012?'キッズケータイ':'スマホ'}を持っている子が増えてきた。グループのやり取りに入れない。`,
  ch:[
    {t:'買ってもらう（ルール付き）', c:s=>s.home.econ>=30, e:s=>{ flag(s,'phone',true); H(s,'phone',1); S(s,{social:3, tech:2}); L(s,'スマホを持つ',1); return `「夜9時以降はリビングに置く」。紙に書いた約束が冷蔵庫に貼られた。`; }},
    {t:'中学生まで我慢する', e:s=>{ S(s,{diligent:2, social:-2}); return `話についていけないこともあった。`; }},
  ]});

EV({id:'e_youtube', a:[7,13], y:[2010,2040], title:'動画の世界', w:1.4,
  text:s=>`動画配信者に憧れる子が多い。${s.name}も、好きな配信者の動画を毎日見ている。`,
  ch:[
    {t:'自分でも動画を作ってみる', e:s=>{ S(s,{tech:4, confident:3, art:2}); if(!s.hobbies.includes('動画制作')) s.hobbies.push('動画制作'); return `再生回数は12回。うち8回は自分だった。`; }},
    {t:'見るのは1日30分と決める', e:s=>{ S(s,{diligent:3}); return `自分で決めた時間を守った。`; }},
    {t:'気づけば何時間も見ている', e:s=>{ Hadd(s,'phone',1,0,3); Hadd(s,'sleep',-1,-1,0); S(s,{happy:2}); return `「おすすめ」は止まらない。`; }},
  ]});

EV({id:'e_class_role', a:[8,14], title:'学級委員', w:1,
  text:s=>`学級委員を決めることになった。誰も手を挙げない。`,
  ch:[
    {t:'立候補する', e:s=>{ S(s,{confident:4, diligent:3, social:2}); L(s,'学級委員になる',1); return `面倒なことも多かったが、みんなの前で話すのに慣れた。`; }},
    {t:'推薦されて渋々引き受ける', e:s=>{ S(s,{diligent:3, social:1, happy:-1}); return `案外、向いていたかもしれない。`; }},
    {t:'目立たないように下を向く', e:s=>{ return `じゃんけんで決まった誰かが、気の毒そうに前に出た。`; }},
  ]});

EV({id:'e_gp_war', a:[8,14], title:'祖父母の話', w:1.2,
  cond:s=>gps(s).some(g=>g.by<1935 && g.rel>40),
  pre:s=>({gp: pick(gps(s).filter(g=>g.by<1935 && g.rel>40)).id}),
  text:(s,c)=>`夏休みの宿題で「おじいさん・おばあさんに戦争の話を聞く」という課題が出た。${call(s,c.gp)}に聞いてみる。`,
  ch:[
    {t:'じっくり話を聞く', e:(s,c)=>{ R(s,c.gp,8); S(s,{kind:3, reading:2, curious:2}); return `${call(s,c.gp)}は、空襲の夜のこと、${pick(['疎開先のひもじさ','戦地から帰らなかった兄のこと','焼け跡の闇市のこと'])}をぽつりぽつりと話してくれた。途中で、何度か言葉を詰まらせた。`; }},
    {t:'教科書を写して済ませる', e:(s,c)=>{ S(s,{diligent:-1}); return `${call(s,c.gp)}は少しさみしそうだった。`; }},
  ]});
