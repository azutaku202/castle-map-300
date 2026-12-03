"use strict";
(()=>{
const RULES={"12月11日〜4月9日":{"ranges":[["12-11","04-09"]],"complete":true},"12月1日〜3月31日":{"ranges":[["12-01","03-31"]],"complete":true},"12月1日〜3月第2水曜の水曜、12月29日〜1月3日。それ以外は無休。":{"ranges":[["12-29","01-03"]],"winterWednesday":true,"complete":true},"12月24〜26日、1月1日。悪天候で臨時閉鎖あり。":{"ranges":[["12-24","12-26"],["01-01","01-01"]],"complete":true},"12月28日〜1月1日":{"ranges":[["12-28","01-01"]],"complete":true},"12月29日〜1月1日、催事等による変更あり":{"ranges":[["12-29","01-01"]],"complete":true},"12月29日〜1月3日":{"ranges":[["12-29","01-03"]],"complete":true},"12月29日〜1月3日、展示替え（展示室のみ閉鎖の場合あり）":{"ranges":[["12-29","01-03"]],"complete":true},"12月29日〜1月3日、臨時休館あり":{"ranges":[["12-29","01-03"]],"complete":true},"12月29日〜1月3日（荒天などで臨時休館あり）":{"ranges":[["12-29","01-03"]],"complete":true},"12月29日〜31日":{"ranges":[["12-29","12-31"]],"complete":true},"12月29日・30日":{"ranges":[["12-29","12-30"]],"complete":true},"12月31日〜1月1日":{"ranges":[["12-31","01-01"]],"complete":true},"12月第2水曜日、12月31日〜1月1日":{"ranges":[["12-31","01-01"]],"nth":[{"month":12,"weekday":3,"n":2}],"complete":true},"三重櫓・矢之門：12月29日〜1月3日":{"ranges":[["12-29","01-03"]],"complete":true},"公園は随時入園可。博物館・櫓：水曜、祝日の翌日、年末年始（櫓は冬期休館もあり）":{"weekly":[{"weekday":3,"shift":"none"}],"afterHoliday":true,"complete":false},"公園休園日12月29日〜31日":{"ranges":[["12-29","12-31"]],"complete":true},"冬期（12月〜3月第2週）水曜、12月29日〜1月3日。11月30日までは無休。":{"ranges":[["12-29","01-03"]],"winterWednesday":true,"complete":false,"possible":true},"名古屋城に準じる（公式案内で確認）":{"complete":false},"城全体12月29〜31日。二の丸御殿は1・7・8・12月の火曜（祝日は翌日）、12月26〜28日、1月1〜3日。本丸御殿は原則第3月曜・翌日、12月26〜28日、1月1〜3日。":{"ranges":[["12-29","12-31"]],"complete":false},"大手門：なし":{"complete":true},"天守閣12月28日〜1月1日":{"ranges":[["12-28","01-01"]],"complete":true},"天守閣博物館：無休":{"complete":true},"天守：12月第3水曜":{"nth":[{"month":12,"weekday":3,"n":3}],"complete":true},"定休なし。警報・点検・工事等で臨時休館あり。":{"complete":true},"定休日なし。駐車場には夜間閉鎖あり。":{"complete":true},"年中無休":{"complete":true},"年中無休（催事で変更あり）":{"complete":true},"年中無休（臨時変更あり）":{"complete":true},"年末年始（年度別日程を公式案内で確認）":{"complete":false},"御隅櫓：12月1日〜3月31日":{"ranges":[["12-01","03-31"]],"complete":true},"日付別開館情報を公式サイトで確認。館内一部の臨時閉鎖あり。":{"complete":false},"月曜、祝日の翌日、12月29日〜1月3日、臨時休館":{"ranges":[["12-29","01-03"]],"weekly":[{"weekday":1,"shift":"none"}],"afterHoliday":true,"complete":true},"月曜・祝日（企画展開催中は開館の場合あり）、年末年始・資料整理期間":{"possible":true,"weekly":[{"weekday":1,"shift":"none"}],"holidays":true,"complete":false},"月曜・祝日（月曜が祝日の場合は翌日も休館）、12月29日〜1月3日":{"ranges":[["12-29","01-03"]],"weekly":[{"weekday":1,"shift":"none"},{"weekday":1,"shift":"next"}],"holidays":true,"complete":true},"月曜日（休日なら翌日）、12月29日〜1月3日":{"ranges":[["12-29","01-03"]],"weekly":[{"weekday":1,"shift":"next"}],"complete":true},"月曜日（祝休日は翌平日）、12月29日〜1月3日、展示替え等":{"ranges":[["12-29","01-03"]],"weekly":[{"weekday":1,"shift":"weekday"}],"complete":true},"月曜日（祝休日は翌平日）、年末年始・臨時休館":{"weekly":[{"weekday":1,"shift":"weekday"}],"complete":false},"月曜日（祝休日は翌日）、12月28日〜1月4日、臨時休館あり":{"ranges":[["12-28","01-04"]],"weekly":[{"weekday":1,"shift":"next"}],"complete":true},"月曜（休日なら原則翌火曜）、年末年始、展示替え等":{"weekly":[{"weekday":1,"shift":"next"}],"possible":true,"complete":false},"月曜（休日なら翌日）、第4金曜（休日除く）、12月29日〜1月3日":{"ranges":[["12-29","01-03"]],"weekly":[{"weekday":1,"shift":"next"},{"weekday":5,"n":4,"shift":"skip"}],"complete":true},"月曜（休日なら翌日）、第4金曜（休日除く）、12月29日〜1月3日、臨時休館あり":{"ranges":[["12-29","01-03"]],"weekly":[{"weekday":1,"shift":"next"},{"weekday":5,"n":4,"shift":"skip"}],"complete":true},"月曜（祝休日なら次の休日でない日）、12月29日〜1月3日":{"ranges":[["12-29","01-03"]],"weekly":[{"weekday":1,"shift":"nonholiday"}],"complete":true},"月曜（祝休日は営業）、12月29日〜1月3日":{"ranges":[["12-29","01-03"]],"weekly":[{"weekday":1,"shift":"skip"}],"complete":false},"月曜（祝日なら次の平日）、12月29日〜1月3日、展示替え等":{"ranges":[["12-29","01-03"]],"weekly":[{"weekday":1,"shift":"weekday"}],"complete":true},"月曜（祝日なら翌日）、その他は公式日程を確認":{"weekly":[{"weekday":1,"shift":"next"}],"complete":false},"月曜（祝日なら翌日）、祝日の翌日、年末年始":{"weekly":[{"weekday":1,"shift":"next"}],"afterHoliday":true,"complete":false},"月曜（祝日は翌平日）、祝日の翌日、年末年始":{"weekly":[{"weekday":1,"shift":"weekday"}],"afterHoliday":true,"complete":false},"月曜（祝日は翌平日）、通常12月29日〜1月1日":{"ranges":[["12-29","01-01"]],"weekly":[{"weekday":1,"shift":"weekday"}],"complete":true},"月曜（祝日は開館）、祝日の翌日、12月28日〜1月4日。展示替え等あり。":{"ranges":[["12-28","01-04"]],"weekly":[{"weekday":1,"shift":"skip"}],"afterHoliday":true,"complete":true},"月曜（祝日は開館）、祝日の翌日（土日は開館）、原則第4金曜、年末年始、臨時休館":{"weekly":[{"weekday":1,"shift":"skip"}],"afterHoliday":true,"afterHolidaySkipWeekend":true,"possibleNth":[{"weekday":5,"n":4}],"complete":false},"月曜（第1月曜・祝日を除く）、祝日の翌日、12月27日〜1月4日":{"ranges":[["12-27","01-04"]],"weekly":[{"weekday":1,"shift":"skip","exceptFirst":true}],"afterHoliday":true,"afterHolidaySkipWeekend":false,"complete":true},"月曜（第1月曜・祝日を除く）、祝日の翌日（土日を除く）、12月27日〜1月4日、臨時休館あり":{"ranges":[["12-27","01-04"]],"weekly":[{"weekday":1,"shift":"skip","exceptFirst":true}],"afterHoliday":true,"afterHolidaySkipWeekend":true,"complete":true},"有料施設：月曜（祝休日は営業・振替休館なし）、12月29日〜1月3日":{"ranges":[["12-29","01-03"]],"weekly":[{"weekday":1,"shift":"skip"}],"complete":true},"案内所は年末年始休業。歴史ガイドは別日程。":{"complete":false},"水曜、祝日の翌日、年末年始（例外は公式日程を確認）":{"weekly":[{"weekday":3,"shift":"none"}],"afterHoliday":true,"complete":false},"水曜（祝日は開館）、祝日の翌日、年末年始":{"weekly":[{"weekday":3,"shift":"skip"}],"afterHoliday":true,"complete":false},"無休":{"complete":true},"第3火曜（祝休日なら翌日）、12月31日〜1月1日":{"ranges":[["12-31","01-01"]],"weekly":[{"weekday":2,"n":3,"shift":"next"}],"complete":true},"資料館：12月11日〜4月9日は冬季閉館":{"ranges":[["12-11","04-09"]],"complete":true}};
const JP={"source":"https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html","checked":"2026-12-03","years":[2026,2027],"days":{"2026-01-01":"元日","2026-01-12":"成人の日","2026-02-11":"建国記念の日","2026-02-23":"天皇誕生日","2026-03-20":"春分の日","2026-04-29":"昭和の日","2026-05-03":"憲法記念日","2026-05-04":"みどりの日","2026-05-05":"こどもの日","2026-05-06":"振替休日","2026-07-20":"海の日","2026-08-11":"山の日","2026-09-21":"敬老の日","2026-09-22":"国民の休日","2026-09-23":"秋分の日","2026-10-12":"スポーツの日","2026-11-03":"文化の日","2026-11-23":"勤労感謝の日","2027-01-01":"元日","2027-01-11":"成人の日","2027-02-11":"建国記念の日","2027-02-23":"天皇誕生日","2027-03-21":"春分の日","2027-03-22":"振替休日","2027-04-29":"昭和の日","2027-05-03":"憲法記念日","2027-05-04":"みどりの日","2027-05-05":"こどもの日","2027-07-19":"海の日","2027-08-11":"山の日","2027-09-20":"敬老の日","2027-09-23":"秋分の日","2027-10-11":"スポーツの日","2027-11-03":"文化の日","2027-11-23":"勤労感謝の日"}};
const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
const date=d=>new Date(d+'T00:00:00Z');
const move=(d,n)=>{const x=date(d);x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const weekday=d=>date(d).getUTCDay();
const nth=d=>Math.ceil(Number(d.slice(-2))/7);
const covered=d=>JP.years.includes(Number(d.slice(0,4)));
const holiday=(d,jp)=>jp&&covered(d)?(JP.days[d]||''):null;
const within=(d,a,b)=>a<=b?d>=a&&d<=b:d>=a||d<=b;
function evaluate(o,d,jp){
 if(!valid(d))return {state:'unknown',reason:'日付が不正です',active:[],hours:null,closed:null};
 const active=(Array.isArray(o.temporary)?o.temporary:[]).filter(p=>valid(p.start)&&valid(p.end)&&p.start<=d&&d<=p.end);
 const value=k=>active.reduce((v,p)=>typeof p.values?.[k]==='string'&&p.values[k]?p.values[k]:v,o[k]||null);
 const closed=value('closed'),hours=value('hours'),rule=Object.hasOwn(RULES,closed)?RULES[closed]:null,md=d.slice(5),wd=weekday(d),month=Number(d.slice(5,7));
 const result=(state,reason)=>({state,reason,active,hours,closed});
 if(active.some(p=>p.kind==='closure'))return result('closed','臨時・長期休館の対象期間（予定を含む）');
 let hit=false,uncertain=false,maybe=false;
 if(rule){
  if(rule.ranges?.some(([a,b])=>within(md,a,b)))hit=true;
  const matches=(r,s)=>weekday(s)===r.weekday&&(!r.n||nth(s)===r.n)&&(!r.exceptFirst||nth(s)!==1)&&(!r.month||Number(s.slice(5,7))===r.month);
  if(rule.nth?.some(r=>matches(r,d)))hit=true;
  if(rule.possibleNth?.some(r=>matches(r,d)))maybe=true;
  if(rule.winterWednesday&&wd===3&&(month===12||month<=2||month===3&&nth(d)<=2))hit=true;
  for(const r of rule.weekly||[]){
   if(r.shift==='none'){if(matches(r,d))hit=true;continue;}
   const max=r.shift==='weekday'||r.shift==='nonholiday'?7:r.shift==='next'?1:0;
   for(let i=0;i<=max;i++){
    const base=move(d,-i);if(!matches(r,base))continue;
    const h=holiday(base,jp);if(h===null){uncertain=true;continue;}
    if(!h){if(i===0)hit=true;continue;}
    if(r.shift==='skip')continue;
    if(r.shift==='next'){if(i===1)hit=true;continue;}
    let shifted=null;
    for(let j=1;j<=7;j++){
     const s=move(base,j),sh=holiday(s,jp);if(sh===null){uncertain=true;break;}
     if(!sh&&(r.shift==='nonholiday'||![0,6].includes(weekday(s)))){shifted=s;break;}
    }
    if(shifted===d)hit=true;
   }
  }
  if(rule.holidays){const h=holiday(d,jp);if(h===null)uncertain=true;else if(h)hit=true;}
  if(rule.afterHoliday&&(!rule.afterHolidaySkipWeekend||![0,6].includes(wd))){const h=holiday(move(d,-1),jp);if(h===null)uncertain=true;else if(h)hit=true;}
  if(rule.possible&&hit){maybe=true;hit=false;}
 }
 if(hit)return result('closed','登録された定休日・季節休館の条件に該当');
 if(maybe)return result('warning','休館の可能性あり（例外・原則規則）');
 if(o.notice&&/休館|閉館|閉鎖|非公開|運休|通行規制|公開休止|掲載内容に差|事前予約/.test(o.notice))return result('warning','別施設・時間帯の規制、休館等の注意あり');
 if(active.some(p=>['restriction','hours','transport','schedule'].includes(p.kind)))return result('warning','期間限定の規制・営業時間・交通案内あり');
 if(!rule?.complete||uncertain)return result('unknown',uncertain?'祝日・振替休館の判定資料が不足':'日付別の定休日が未確認、または例外条件あり');
 return result('clear','登録済みの休館条件には該当なし（営業保証ではありません）');
}
window.CASTLE_CALENDAR={evaluate,valid,weekday,holiday,covered,move,source:JP.source,years:JP.years};

})();
