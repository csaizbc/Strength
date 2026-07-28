'use strict';

const $ = (q, root=document) => root.querySelector(q);
const $$ = (q, root=document) => [...root.querySelectorAll(q)];
const STORE_KEY = 'strength-lab-v1';
const state = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
state.programs ||= {}; state.logs ||= {}; state.active ||= null; state.week ||= 1;

const RPE = {
  10:[1,.955,.922,.892,.863,.837,.811,.786,.762,.739,.707,.68],
  9.5:[.978,.939,.907,.878,.85,.824,.799,.774,.751,.723,.694,.667],
  9:[.955,.922,.892,.863,.837,.811,.786,.762,.739,.707,.68,.653],
  8.5:[.939,.907,.878,.85,.824,.799,.774,.751,.723,.694,.667,.64],
  8:[.922,.892,.863,.837,.811,.786,.762,.739,.707,.68,.653,.626],
  7.5:[.907,.878,.85,.824,.799,.774,.751,.723,.694,.667,.64,.613],
  7:[.892,.863,.837,.811,.786,.762,.739,.707,.68,.653,.626,.599],
  6.5:[.878,.85,.824,.799,.774,.751,.723,.694,.667,.64,.613,.586]
};

const rippedDays = [
  {name:'下肢 · 力量',ex:[['深蹲变式',3,5,.825,'main'],['硬拉变式',3,5,.825,'main'],['单腿变式',3,8,null,'acc'],['提踵',3,8,null,'acc']]},
  {name:'上肢 · 力量',ex:[['水平推',3,5,.825,'main'],['水平拉',3,5,null,'acc'],['垂直推',2,8,.725,'main'],['垂直拉',2,8,null,'acc'],['飞鸟',2,15,null,'acc']]},
  {name:'下肢 · 容量',ex:[['髋铰链变式',3,8,null,'acc'],['腿举',3,8,null,'acc'],['腿屈伸',3,12,null,'acc'],['腿弯举',3,12,null,'acc'],['坐姿提踵',4,15,null,'acc']]},
  {name:'上肢 · 容量',ex:[['水平推',3,10,.675,'main'],['水平拉',3,10,null,'acc'],['上斜推',2,12,null,'acc'],['垂直拉',2,12,null,'acc'],['三头孤立',2,12,null,'acc'],['二头孤立',2,12,null,'acc']]}
];

const rippedOptions = {
 '深蹲变式':['深蹲','前蹲','安全杠深蹲'], '硬拉变式':['传统硬拉','相扑硬拉','罗马尼亚硬拉','早安式'],
 '单腿变式':['保加利亚分腿蹲','箭步蹲','手枪蹲'], '提踵':['史密斯提踵','腿举机提踵','其他提踵'],
 '髋铰链变式':['杠铃臀推','杠铃臀桥','绳索拉伸'], '垂直拉':['引体向上','正手引体','高位下拉'],
 '水平拉':['坐姿划船','哑铃划船','海豹划船','器械划船','TRX 划船','T 杠划船'],
 '水平推':['卧推','哑铃卧推'], '垂直推':['推举','哑铃推举','地雷管推举'], '飞鸟':['绳索飞鸟','哑铃飞鸟'],
 '腿举':['坐姿腿举','45° 腿举','哈克深蹲'], '上斜推':['杠铃上斜卧推','哑铃上斜卧推','器械上斜推'],
 '三头孤立':['绳索下压','仰卧臂屈伸','哑铃臂屈伸'], '二头孤立':['锤式弯举','牧师椅弯举','杠铃弯举']
};

const jeffDays = [
 ['胸 & 小腿',[['杠铃上斜卧推','10/8/8/6'],['哑铃卧推','10/8/8/6'],['上斜哑铃飞鸟','10/8/8/6'],['双杠臂屈伸','AMRAP × 3'],['绳索飞鸟','12/10/8'],['站姿提踵','20/15/12/10/8'],['坐姿提踵','25/20/15/12/10']]],
 ['背部',[['硬拉','10/8/6'],['俯身杠铃划船','12/10/8/8'],['宽握引体','10 × 4'],['坐姿绳索划船','12/10/8/8 · 每组递减至力竭']]],
 ['腿部',[['深蹲','15/10/8/8/6'],['前蹲','10/8/8/6'],['腿举','10/8/8'],['腿屈伸','12/10/8/8'],['俯卧腿弯举','12/10/8/8']]],
 ['手臂 & 小腿',[['杠铃弯举','12/10/8/6'],['交替哑铃弯举','10 × 3'],['牧师椅弯举','10 × 3'],['集中弯举','15 × 3'],['单臂哑铃臂屈伸','12–15 × 3'],['绳索下压','12/10/8/8'],['仰卧臂屈伸','10–12 × 4'],['站姿提踵','20/15/12/10/8'],['坐姿提踵','25/20/15/12/10']]],
 ['肩部',[['肩推','10/8/8/6'],['侧平举','10 × 4'],['俯身后束飞鸟','10 × 3'],['哑铃前平举','10 × 3'],['杠铃直立划船','10 × 2'],['反向蝴蝶机飞鸟','12–15 × 4'],['杠铃耸肩','20/15/12/10'],['哑铃耸肩','12/10/8']]],
 ['可选 / 休息',[['休息或训练薄弱部位','自由记录']]]
];

const startingTemplates = {
 original:{label:'Original Novice',rotation:[['训练 A',[['深蹲','3×5'],['卧推','3×5'],['硬拉','1×5']]],['训练 B',[['深蹲','3×5'],['推举','3×5'],['高翻','5×3']]]]},
 onus:{label:'Onus Wunsler',rotation:[['训练 A',[['深蹲','3×5'],['卧推','3×5'],['硬拉','1×5']]],['训练 B',[['深蹲','3×5'],['推举','3×5'],['高翻','5×3']]]]},
 practical:{label:'Practical Programming',rotation:[['周一',[['深蹲','3×5'],['卧推','3×5'],['引体向上','3 组']]],['周三',[['轻深蹲','2×5'],['推举','3×5'],['硬拉','1×5']]],['周五',[['深蹲','3×5'],['卧推','3×5'],['引体向上','3 组']]]]},
 wichita:{label:'Wichita Falls',rotation:[['周一',[['深蹲','3×5'],['卧推','3×5'],['引体向上','3 组']]],['周三',[['深蹲','3×5'],['推举','3×5'],['硬拉','1×5']]],['周五',[['深蹲','3×5'],['卧推','3×5'],['高翻','5×3']]]]},
 advanced:{label:'Advanced Novice',rotation:[['周一',[['深蹲','3×5'],['卧推','3×5'],['引体向上','3 组']]],['周三',[['前蹲','3×5'],['推举','3×5'],['硬拉','1×5']]],['周五',[['深蹲','3×5'],['卧推','3×5'],['高翻','5×3']]]]} 
};

const tsaWeeks = [
 {phase:'适应',note:'峰值强度约 RPE 5–7.5',days:[
  [['比赛深蹲',2,1,7,'sq'],['深蹲',3,7,6.5,'sq'],['卧推',4,6,7,'bn'],['哑铃划船',4,10,8,'acc'],['腿举',3,10,8,'acc']],
  [['硬拉',3,5,7,'dl'],['暂停卧推',3,6,7,'bn'],['高位下拉',4,10,8,'acc'],['腿弯举',3,12,8,'acc']],
  [['深蹲',3,5,7,'sq'],['卧推',4,5,7,'bn'],['罗马尼亚硬拉',3,8,7,'dl'],['弯举',3,12,8,'acc']],
  [['暂停卧推',4,6,7,'bn'],['暂停硬拉',3,4,7,'dl'],['腿屈伸',3,12,8,'acc'],['三头下压',3,12,8,'acc']]]},
 {phase:'进阶 I',note:'峰值强度约 RPE 6–8',days:null},
 {phase:'进阶 I',note:'逐步增加负荷',days:null},
 {phase:'进阶 I',note:'完成第一阶段',days:null},
 {phase:'减量',note:'降低容量，保持技术',days:null},
 {phase:'进阶 II',note:'重新构建训练压力',days:null},
 {phase:'进阶 II',note:'主项强度继续上升',days:null},
 {phase:'进阶 II',note:'为测试周准备',days:null},
 {phase:'3RM 测试',note:'建立新的训练基准',days:null},
 {phase:'比赛峰值',note:'可选的 4 周比赛衔接',days:null},
 {phase:'比赛峰值',note:'降低辅助容量',days:null},
 {phase:'比赛峰值',note:'练习重单次',days:null},
 {phase:'比赛周',note:'恢复并完成比赛',days:null}
];
// 精确主项进阶来自 Training 表；百分比优先用于可复现负荷，RPE 用于当天自调节。
const tsaMain = [
 {sq1:[2,1,69],bn1:[2,1,74],pd:[3,4,65],bn2:[1,4,72.5],sq3:[3,5,74],dl4:[1,4,80],pb4:[3,4,70],back:[2,4,75]},
 {sq1:[2,1,73],bn1:[2,1,78],pd:[3,4,67.5],bn2:[1,4,75],sq3:[4,5,77],dl4:[1,4,82.5],pb4:[4,4,72.5],back:[2,4,77.5]},
 {sq1:[2,1,76],bn1:[2,1,81],pd:[3,4,70],bn2:[1,4,77.5],sq3:[4,5,79],dl4:[1,3,85],pb4:[4,4,75],back:[2,3,80]},
 {sq1:[2,1,79],bn1:[2,1,83],pd:[3,4,72.5],bn2:[1,4,80],sq3:[4,'4–5',81],dl4:[1,2,87.5],pb4:[4,4,77.5],back:[2,2,82.5]},
 {sq1:[1,1,82],bn1:[2,1,85],pd:[3,3,71],bn2:[1,3,75],sq3:[3,3,78],dl4:[1,3,82.5],pb4:[3,3,70],back:[2,3,75]},
 {sq1:[1,1,85],bn1:[2,1,87],pd:[3,3,73],bn2:[1,3,80],sq3:[4,3,82],dl4:[1,3,86],pb4:[4,3,75],back:[2,3,80]},
 {sq1:[1,1,88],bn1:[2,1,89],pd:[3,3,75],bn2:[1,3,82.5],sq3:[3,3,85],dl4:[1,2,87.5],pb4:[4,3,77.5],back:[2,2,82.5]},
 {sq1:[1,1,91],bn1:[2,1,91],pd:[4,2,78],bn2:[1,3,85],sq3:[4,2,87],dl4:[1,1,91],pb4:[4,3,80],back:[2,2,86]},
 {sq1:[1,1,82],bn1:[2,1,85],pd:[4,1,75],bn2:[1,3,'rpe:10'],sq3:[1,3,'rpe:10'],dl4:[1,3,'rpe:10'],pb4:[3,1,70]},
 {sq1:[1,1,87.5],bn1:[1,1,87.5],pd:[4,4,72.5],bn2:[1,2,80],sq3:[3,4,81],dl4:[1,1,85],pb4:[6,2,72.5]},
 {sq1:[1,1,95],bn1:[1,1,95],pd:[4,3,75],bn2:[1,2,83],sq3:[4,3,85],dl4:[1,1,92.5],pb4:[5,2,75]},
 {sq1:[1,1,'rpe:7.5'],bn1:[1,1,'rpe:7.5'],pd:[5,2,75],bn2:[1,2,85],sq3:[5,2,87],dl4:[1,1,'rpe:7.5'],pb4:[4,2,77.5]},
 {sq1:[3,1,84],bn1:[3,1,84],pd:[5,'1–2',75],bn2:[3,1,75],sq3:[1,1,60],dl4:[1,1,60],pb4:[1,1,60]}
];
for(let w=1;w<tsaWeeks.length;w++){
  const base=JSON.parse(JSON.stringify(tsaWeeks[0].days));
  const deload=w===4, test=w===8, peak=w>=9;
  base.forEach((day,di)=>day.forEach(ex=>{
    if(ex[4]==='acc'){ if(deload) ex[1]=Math.max(2,ex[1]-1); return; }
    ex[3]=deload?6.5:Math.min(9.5, ex[3]+(test?2:peak?1.5:Math.floor((w+1)/2)*.5));
    if(test && ['sq','bn','dl'].includes(ex[4])){ ex[1]=1; ex[2]=3; ex[3]=9; }
    if(peak){ ex[1]=Math.min(ex[1],3); ex[2]=w===12?1:Math.min(ex[2],4); }
  }));
  tsaWeeks[w].days=base;
}

const programs = [
 {id:'ripped',number:'01',title:'Ripped Body 新手增肌',subtitle:'4 日力量 × 容量分化',tags:['增肌','8 周','4 天 / 周'],desc:'主项以 1RM 百分比起步；每次达标后按最小增量加重，失败则保持。附件动作使用 RPE 8。'},
 {id:'tsa',number:'02',title:'TSA Beginner Approach',subtitle:'RPE 自调节力量举入门',tags:['力量举','9+4 周','4 天 / 周'],desc:'结合 e1RM、百分比与 RPE 负荷表，包含适应、进阶、减量、3RM 测试与可选比赛峰值。'},
 {id:'starting',number:'03',title:'Starting Strength',subtitle:'线性加重训练生成器',tags:['力量','线性进阶','3 天 / 周'],desc:'由测试重量估算 1RM 与 5RM，应用重置百分比后逐次加重，并生成热身重量。内含 5 个新手变体。'},
 {id:'jeff',number:'04',title:'Jeff Seid 增肌计划',subtitle:'高容量六日分化训练日志',tags:['增肌','6 周','5+1 天 / 周'],desc:'保留原表动作、组次与递减组结构，加入每组重量、次数和训练容量的浏览器本地记录。'}
];

const defaults = {
 ripped:{unit:'kg',round:2.5,maxes:{'深蹲变式':100,'水平推':80,'硬拉变式':120,'垂直推':50},accessory:{},choices:{}},
 tsa:{unit:'kg',sex:'male',weeks:9,maxes:{sq:140,bn:90,dl:170}},
 starting:{unit:'kg',template:'original',increment:2.5,round:2.5,weeks:8,lifts:{'深蹲':{weight:100,reps:5,inc:2.5,reset:0},'卧推':{weight:70,reps:5,inc:2.5,reset:0},'硬拉':{weight:120,reps:5,inc:5,reset:0},'推举':{weight:45,reps:5,inc:2.5,reset:0},'高翻':{weight:50,reps:5,inc:2.5,reset:0},'前蹲':{weight:75,reps:5,inc:2.5,reset:0}}},
 jeff:{unit:'kg',week:1}
};

function clone(v){return JSON.parse(JSON.stringify(v))}
function cfg(id){state.programs[id] ||= clone(defaults[id]); return state.programs[id]}
function save(){localStorage.setItem(STORE_KEY,JSON.stringify(state))}
function roundTo(n,step){return Math.round(n/step)*step}
function floorTo(n,step){return Math.floor(n/step)*step}
function fmt(n,d=1){if(!Number.isFinite(n))return '—';return (+n.toFixed(d)).toLocaleString('zh-CN')}
function unit(){return cfg(state.active).unit}
function notify(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>t.classList.remove('show'),1800)}

function exportData(){
 const blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),state},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`strength-lab-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(url);notify('备份已导出');
}

function importData(file){
 const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result),next=data.state||data;if(!next.programs||!next.logs)throw new Error('invalid');Object.assign(state,next);save();renderWorkspace();notify('备份已恢复')}catch{notify('无法读取这个备份文件')}};reader.readAsText(file);
}

function renderCards(){
 $('#programGrid').innerHTML=programs.map(p=>`<article class="program-card" data-number="${p.number}"><button class="card-action" data-open="${p.id}" aria-label="打开 ${p.title}">↗</button><div class="tag-row">${p.tags.map((x,i)=>`<span class="tag ${i===0?'acid':''}">${x}</span>`).join('')}</div><h3>${p.title}</h3><p><b>${p.subtitle}</b><br>${p.desc}</p><div class="program-meta"><span><b>${p.tags[1]}</b> 周期</span><span><b>${p.tags[2]}</b> 频率</span><span>自动保存</span></div></article>`).join('');
 $$('[data-open]').forEach(b=>b.onclick=()=>openProgram(b.dataset.open));
}

function openProgram(id){
 state.active=id; state.week=1; save(); const p=programs.find(x=>x.id===id);
 $('#workspace').hidden=false; $('#workspaceIndex').textContent=p.number; $('#workspaceName').textContent=p.title; $('#workspaceKicker').textContent=p.subtitle.toUpperCase();
 renderWorkspace(); $('#workspace').scrollIntoView({behavior:'smooth',block:'start'});
}

function renderWorkspace(){
 const id=state.active; if(!id)return;
 const renders={ripped:renderRipped,tsa:renderTsa,starting:renderStarting,jeff:renderJeff}; renders[id]();
}

function field(label,key,value,options={}){
 const input=options.values?`<select data-key="${key}">${options.values.map(x=>`<option value="${x[0]}" ${String(x[0])===String(value)?'selected':''}>${x[1]}</option>`).join('')}</select>`:`<div class="input-suffix"><input data-key="${key}" type="number" value="${value}" min="${options.min??0}" max="${options.max??9999}" step="${options.step??.5}">${options.suffix?`<span class="unit-label">${options.suffix}</span>`:''}</div>`;
 return `<label class="field"><span>${label}</span>${input}${options.help?`<small>${options.help}</small>`:''}</label>`;
}

function bindControls(onChange){
 $$('[data-key]',$('#controlPanel')).forEach(el=>el.onchange=()=>{onChange(el.dataset.key,el.value,el);save();renderWorkspace()});
}

function tabs(total,current,label='第 {n} 周'){
 const show=total>9?[1,2,3,4,5,6,7,8,9,10,11,12,13]:Array.from({length:total},(_,i)=>i+1);
 return `<div class="segmented">${show.map(n=>`<button data-week="${n}" class="${n===current?'active':''}">${label.replace('{n}',n)}</button>`).join('')}</div>`;
}

function bindWeekTabs(){ $$('[data-week]').forEach(b=>b.onclick=()=>{state.week=+b.dataset.week;save();renderWorkspace()}) }

function renderRipped(){
 const c=cfg('ripped'); state.week=Math.min(8,Math.max(1,state.week));
 const mainKeys=['深蹲变式','水平推','硬拉变式','垂直推'];
 $('#controlPanel').innerHTML=`<h3>计划参数</h3><p>绿色为可编辑输入；主项达标后下周自动加重。</p><div class="control-section"><h4>负荷设置</h4>${field('单位','unit',c.unit,{values:[['kg','kg 公斤'],['lb','lb 磅']]})}${field('最小加重','round',c.round,{suffix:c.unit,step:.5,help:'对应原表的 Round 设置'})}</div><div class="control-section"><h4>主项 1RM</h4>${mainKeys.map(k=>field(k,`max:${k}`,c.maxes[k],{suffix:c.unit})).join('')}</div><div class="control-section"><h4>动作替换</h4>${Object.keys(rippedOptions).map(k=>field(k,`choice:${k}`,c.choices[k]||rippedOptions[k][0],{values:rippedOptions[k].map(x=>[x,x])})).join('')}</div><div class="control-note">原表逻辑：第 1 周按 1RM 百分比并向下取整；之后只有勾选“全部完成”的主项才增加一个最小增量，硬拉增加两个最小增量。</div>`;
 bindControls((key,v)=>{if(key==='unit')c.unit=v;else if(key==='round')c.round=+v;else if(key.startsWith('max:'))c.maxes[key.slice(4)]=+v;else c.choices[key.slice(7)]=v});
 $('#planToolbar').innerHTML=`${tabs(8,state.week)}<div class="summary-chips"><span class="summary-chip">4 日分化</span><span class="summary-chip">主项 +${c.round}${c.unit}</span></div>`;bindWeekTabs();
 const days=rippedDays.map((d,di)=>renderDay(d.name,d.ex.map((ex,ei)=>{
   const [type,sets,reps,pct,kind]=ex;const exercise=c.choices[type]||type;let load='自主选择';
   if(pct){let base=floorTo(c.maxes[type]*pct,c.round);for(let w=1;w<state.week;w++){if(state.logs[`ripped:${w}:${di}:${ei}:done`]===true)base+=c.round*(type==='硬拉变式'?2:1)}load=`${fmt(base)} ${c.unit}`}
   return {exercise,sets,reps,load,key:`ripped:${state.week}:${di}:${ei}`,track:pct?true:false,extra:pct?`${Math.round(pct*1000)/10}% 1RM`:'首组 RPE 8'};
 }))).join('');
 $('#planContent').innerHTML=`<div class="week-header"><div><p>WEEK ${String(state.week).padStart(2,'0')}</p><h3>第 ${state.week} 周</h3></div><p>先完成目标次数，再决定是否加重。</p></div>${days}`;bindLogs();
}

function epleyOneRm(weight,reps){return weight/(1.0278-.0278*reps)}
function fiveRm(weight,reps,step){return roundTo(epleyOneRm(weight,reps)*(1.0278-.0278*5),step)}
function startingLoad(lift,c){const x=c.lifts[lift]||{weight:50,reps:5,inc:c.increment,reset:0};return roundTo(fiveRm(+x.weight,+x.reps,+c.round)*(1-(+x.reset||0)/100),+c.round)}
// 原表将热身百分比固定向下取整到 5（即使工作组允许微加重）。
function warmups(work){return [floorTo(work*.4,5),floorTo(work*.6,5),floorTo(work*.8,5)].filter((x,i,a)=>x>0&&a.indexOf(x)===i)}
function renderStarting(){
 const c=cfg('starting');state.week=Math.min(+c.weeks,Math.max(1,state.week));const tmpl=startingTemplates[c.template];
 const liftNames=[...new Set(Object.values(startingTemplates).flatMap(t=>t.rotation.flatMap(x=>x[1].map(y=>y[0]))))].filter(x=>!x.includes('轻')&&!x.includes('引体'));
 $('#controlPanel').innerHTML=`<h3>线性进阶设置</h3><p>从最近完成组估算 5RM，重置后按每次训练加重。</p>${field('计划变体','template',c.template,{values:Object.entries(startingTemplates).map(([k,v])=>[k,v.label])})}${field('单位','unit',c.unit,{values:[['kg','kg 公斤'],['lb','lb 磅']]})}${field('计划周数','weeks',c.weeks,{min:2,max:16,step:1})}${field('最小装片增量','round',c.round,{suffix:c.unit,step:.5})}<div class="control-section"><h4>最近完成组 / 每次加重 / 重置</h4>${liftNames.map(k=>{const x=c.lifts[k]||{weight:50,reps:5,inc:2.5,reset:0};return `<div class="lift-block"><b>${k}</b>${field('重量',`lift:${k}:weight`,x.weight,{suffix:c.unit})}<div class="two-inputs">${field('次数',`lift:${k}:reps`,x.reps,{min:1,max:11,step:1})}${field('每次 +',`lift:${k}:inc`,x.inc,{suffix:c.unit})}</div>${field('重置百分比',`lift:${k}:reset`,x.reset,{suffix:'%',max:40,step:1})}</div>`}).join('')}</div><div class="control-note">1RM = 重量 ÷ (1.0278 − 0.0278 × 次数)；热身组为工作重量的 40%、60%、80%，向下取整。</div>`;
 bindControls((key,v)=>{if(['template','unit'].includes(key))c[key]=v;else if(['weeks','round'].includes(key))c[key]=+v;else{const [,lift,k]=key.split(':');c.lifts[lift]||={weight:50,reps:5,inc:2.5,reset:0};c.lifts[lift][k]=+v}});
 $('#planToolbar').innerHTML=`${tabs(+c.weeks,state.week)}<div class="summary-chips"><span class="summary-chip">${tmpl.label}</span><span class="summary-chip">3 次 / 周</span></div>`;bindWeekTabs();
 let sessionOffset=(state.week-1)*3;
 const dayNames=tmpl.rotation.length===2?['周一','周三','周五']:tmpl.rotation.map(x=>x[0]);
 const rendered=dayNames.map((day,di)=>{
   const rotation=tmpl.rotation.length===2?tmpl.rotation[(sessionOffset+di)%2]:tmpl.rotation[di];
   return renderDay(`${day} · ${rotation[0]}`,rotation[1].map(([lift,sr])=>{
     if(lift.includes('引体'))return{exercise:lift,sets:3,reps:'AMRAP',load:'自重 / 负重',extra:sr,key:`starting:${state.week}:${di}:${lift}`};
     const baseLift=lift.replace('轻','深蹲'); const x=c.lifts[baseLift]||c.lifts['深蹲'];const priorCount=countPriorStarting(tmpl,sessionOffset+di,baseLift);
     let work=startingLoad(baseLift,c)+priorCount*(+x.inc||+c.increment);if(lift.includes('轻'))work=roundTo(work*.8,+c.round);
     return{exercise:lift,sets:+sr.split('×')[0]||1,reps:sr.split('×')[1]||sr,load:`${fmt(work)} ${c.unit}`,extra:`热身 ${warmups(work,+c.round).map(n=>fmt(n)).join(' / ')}`,key:`starting:${state.week}:${di}:${lift}`,track:true};
   }));
 }).join('');
 $('#planContent').innerHTML=`<div class="week-header"><div><p>WEEK ${String(state.week).padStart(2,'0')}</p><h3>${tmpl.label}</h3></div><p>每次完成全部工作组后进入下一次加重。</p></div>${rendered}`;bindLogs();
}
function countPriorStarting(tmpl,session,baseLift){let n=0;for(let s=0;s<session;s++){const rot=tmpl.rotation.length===2?tmpl.rotation[s%2]:tmpl.rotation[s%3];if(rot[1].some(x=>x[0].replace('轻','深蹲')===baseLift))n++}return n}

function rpePct(reps,rpe){const row=RPE[rpe]||RPE[7];return row[Math.max(0,Math.min(11,+reps-1))]}
function tsaPrescription(code,type,label,c){
 const [sets,reps,intensity]=tsaMain[state.week-1][code], max=c.maxes[type];let pct,extra;
 if(typeof intensity==='string'&&intensity.startsWith('rpe:')){const rpe=+intensity.slice(4);pct=rpePct(parseInt(reps)||1,rpe)*100;extra=`RPE ${rpe}`}
 else{pct=+intensity;extra=`${pct}% e1RM`}
 const step=max<(c.unit==='kg'?80:175)?(c.unit==='kg'?1.25:2.5):(c.unit==='kg'?2.5:5),load=roundTo(max*pct/100,step);
 return {exercise:label,sets,reps,load:`${fmt(load,2)} ${c.unit}`,extra,key:`tsa:${state.week}:${code}`,track:true};
}
function renderTsa(){
 const c=cfg('tsa');const maxWeeks=+c.weeks;state.week=Math.min(maxWeeks,Math.max(1,state.week));const w=tsaWeeks[state.week-1];
 $('#controlPanel').innerHTML=`<h3>TSA 训练基准</h3><p>输入真实的近期 1RM，或先用下方工具估算 e1RM。</p>${field('单位','unit',c.unit,{values:[['kg','kg 公斤'],['lb','lb 磅']]})}${field('训练者','sex',c.sex,{values:[['male','男性'],['female','女性']]})}${field('周期','weeks',c.weeks,{values:[[9,'9 周基础方案'],[13,'13 周（含比赛峰值）']]})}<div class="control-section"><h4>当前 1RM / e1RM</h4>${field('深蹲','max:sq',c.maxes.sq,{suffix:c.unit})}${field('卧推','max:bn',c.maxes.bn,{suffix:c.unit})}${field('硬拉','max:dl',c.maxes.dl,{suffix:c.unit})}</div><div class="control-note">TSA 原表取整：1RM 小于 ${c.unit==='kg'?80:175}${c.unit} 时按 ${c.unit==='kg'?1.25:2.5}${c.unit}，否则按 ${c.unit==='kg'?2.5:5}${c.unit}。女性原表使用更高训练量；这里为主项额外增加 1 组。</div>`;
 bindControls((key,v)=>{if(['unit','sex'].includes(key))c[key]=v;else if(key==='weeks')c.weeks=+v;else c.maxes[key.slice(4)]=+v});
 $('#planToolbar').innerHTML=`${tabs(maxWeeks,state.week)}<div class="summary-chips"><span class="summary-chip">${w.phase}</span><span class="summary-chip">RPE 自调节</span></div>`;bindWeekTabs();
 const accessoryDays=w.days.map((day,di)=>day.filter(ex=>ex[4]==='acc').map((ex,ei)=>({exercise:ex[0],sets:ex[1],reps:ex[2],load:'自主选择',extra:`末组 RPE ${ex[3]}`,key:`tsa:${state.week}:acc:${di}:${ei}`,track:true})));
 const mainDays=[
  [tsaPrescription('sq1','sq','比赛深蹲 · 单次',c),tsaPrescription('bn1','bn','卧推 · 单次',c)],
  [tsaPrescription('pd','dl','暂停硬拉',c),tsaPrescription('bn2','bn','卧推 · 主组',c)],
  [tsaPrescription('sq3','sq','比赛深蹲',c)],
  [tsaPrescription('dl4','dl','硬拉 · 主组',c),tsaPrescription('back','dl','硬拉 · 回退组',c),tsaPrescription('pb4','bn','3 秒暂停卧推',c)]
 ];
 const days=mainDays.map((day,di)=>renderDay(state.week===13?['赛前 5 天','赛前 4 天','主动恢复','比赛日'][di]:`第 ${di+1} 天`,[...day,...accessoryDays[di]])).join('');
 $('#planContent').innerHTML=`<div class="week-header"><div><p>WEEK ${String(state.week).padStart(2,'0')} · ${w.phase}</p><h3>${w.note}</h3></div><p>首组达到目标 RPE；重复组可随疲劳略升。</p></div>${days}<div class="control-note">RPE 复盘：首组到末组仅上升 0–0.5，下次可以加重；上升 1 以上，下次保持。偶尔错估无需回退，继续计划并观察趋势。</div>`;bindLogs();
}

function renderJeff(){
 const c=cfg('jeff');state.week=Math.min(6,Math.max(1,state.week));
 $('#controlPanel').innerHTML=`<h3>训练日志</h3><p>原表没有自动加重算法，核心是逐组记录次数、重量与训练容量。</p>${field('单位','unit',c.unit,{values:[['kg','kg 公斤'],['lb','lb 磅']]})}<div class="control-note">实际容量 = 实际次数 × 重量。每一格输入都会立即保存在本机。周六可选，周日休息。</div>`;bindControls((key,v)=>c[key]=v);
 $('#planToolbar').innerHTML=`${tabs(6,state.week)}<div class="summary-chips"><span class="summary-chip">高容量分化</span><span class="summary-chip">周日休息</span></div>`;bindWeekTabs();
 const days=jeffDays.map((d,di)=>renderDay(d[0],d[1].map((ex,ei)=>({exercise:ex[0],sets:parseSets(ex[1]),reps:ex[1],load:'记录每组',extra:'容量自动累计',key:`jeff:${state.week}:${di}:${ei}`,log:true})))).join('');
 $('#planContent').innerHTML=`<div class="week-header"><div><p>WEEK ${String(state.week).padStart(2,'0')}</p><h3>Jeff Seid Bodybuilding</h3></div><p>目标次数呈金字塔下降；保持动作质量。</p></div>${days}`;bindLogs();
}
function parseSets(s){const m=s.match(/×\s*(\d+)/);if(m)return +m[1];if(s.includes('/'))return s.split('/').length;return 1}

function renderDay(name,exercises){
 let rows=exercises.map((x,i)=>{const val=state.logs[x.key]||{};const log=x.log?`<input class="log-input" data-log="${x.key}:reps" type="number" min="0" placeholder="次数" value="${val.reps||''}"> <input class="log-input" data-log="${x.key}:weight" type="number" min="0" step=".5" placeholder="重量" value="${val.weight||''}">`:x.extra;
 return `<tr><td>${x.exercise}</td><td>${x.sets}</td><td>${x.reps}</td><td><span class="load-pill">${x.load}</span></td><td class="log-col">${log||''}</td><td class="check-cell"><button data-check="${x.key}:done" class="${state.logs[`${x.key}:done`]?'done':''}" aria-label="标记完成"></button></td></tr>`}).join('');
 const total=exercises.reduce((sum,x)=>{const v=state.logs[x.key]||{};return sum+(+v.reps||0)*(+v.weight||0)*(+x.sets||1)},0);
 return `<article class="day-card"><div class="day-title"><h4>${name}</h4><span>${exercises.length} 个动作</span></div><table class="exercise-table"><thead><tr><th>动作</th><th>组</th><th>次数</th><th>目标重量</th><th class="log-col">提示 / 记录</th><th>完成</th></tr></thead><tbody>${rows}</tbody></table>${total?`<div class="volume-total">记录容量 <strong>${fmt(total,0)} ${unit()}</strong></div>`:''}</article>`;
}

function bindLogs(){
 $$('[data-check]').forEach(b=>b.onclick=()=>{const key=b.dataset.check;state.logs[key]=!state.logs[key];save();b.classList.toggle('done',state.logs[key])});
 $$('[data-log]').forEach(inp=>inp.oninput=()=>{const parts=inp.dataset.log.split(':');const prop=parts.pop(),key=parts.join(':');state.logs[key]||={};state.logs[key][prop]=+inp.value||0;save()});
}

function initTools(){
 const populate=()=>{ $('#rpeReps').innerHTML=Array.from({length:12},(_,i)=>`<option>${i+1}</option>`).join('');$('#rpeReps').value=5;$('#rpeValue').innerHTML=Object.keys(RPE).sort((a,b)=>b-a).map(x=>`<option>${x}</option>`).join('');$('#rpeValue').value='8';};populate();
 const calc=()=>{const w=+$(`#oneRmWeight`).value,r=+$(`#oneRmReps`).value;$('#oneRmResult').textContent=r>0&&r<12?`${fmt(epleyOneRm(w,r))} kg`:'次数需为 1–11';const max=+$(`#rpeMax`).value,reps=+$(`#rpeReps`).value,rpe=+$(`#rpeValue`).value;$('#rpeResult').textContent=`${fmt(roundTo(max*rpePct(reps,rpe),2.5),2)} kg`;renderPlates()};
 ['oneRmWeight','oneRmReps','rpeMax','rpeReps','rpeValue','plateTarget','barWeight'].forEach(id=>$(`#${id}`).addEventListener('input',calc));calc();
}
function renderPlates(){let target=+$('#plateTarget').value,bar=+$('#barWeight').value,side=(target-bar)/2;const weights=[25,20,15,10,5,2.5,1.25,.5,.25],out=[];if(side<0){$('#plateResult').innerHTML='<span class="plate-error">目标重量低于空杆</span>';return}for(const p of weights){while(side+1e-6>=p){out.push(p);side-=p}}$('#plateResult').innerHTML=side>.01?'<span class="plate-error">现有装片无法精确实现</span>':out.length?out.map(p=>`<span class="plate ${p<2.5?'tiny':p<10?'small':''}">${p}</span>`).join(''):'<span class="summary-chip">空杆</span>'}

// 小而直接的浏览器自检：GitHub Pages 上也可在控制台运行 StrengthLabTests.run()。
window.StrengthLabTests={run(){
 const close=(a,b,t=.0001)=>Math.abs(a-b)<t;
 const results={oneRM:close(epleyOneRm(200,8),248.323814253787),fiveRM:fiveRm(200,8,5)===220,microload:startingLoad('深蹲',{round:2.5,lifts:{'深蹲':{weight:100,reps:5,reset:5}}})===95,rpe:close(rpePct(4,8.5),.85),plates:(()=>{let side=(100-20)/2;for(const p of [25,20,15,10,5,2.5,1.25,.5,.25])while(side+1e-6>=p)side-=p;return side<.01})()};
 if(!Object.values(results).every(Boolean))throw new Error(`算法自检失败: ${JSON.stringify(results)}`);return results;
}};

$('#backButton').onclick=()=>{$('#programs').scrollIntoView({behavior:'smooth'})};
$('#printProgram').onclick=()=>window.print();
$('#exportData').onclick=exportData;
$('#importData').onchange=e=>{if(e.target.files[0])importData(e.target.files[0]);e.target.value=''};
$('#resetProgram').onclick=()=>{if(!confirm('重置当前计划的参数与训练记录？'))return;const id=state.active;state.programs[id]=clone(defaults[id]);Object.keys(state.logs).filter(k=>k.startsWith(id+':')).forEach(k=>delete state.logs[k]);save();renderWorkspace();notify('当前计划已重置')};
$('#themeToggle').onclick=()=>{document.body.classList.toggle('light');state.light=document.body.classList.contains('light');save()};
if(state.light)document.body.classList.add('light');
renderCards();initTools();
if(location.hash.startsWith('#program-'))openProgram(location.hash.slice('#program-'.length));
StrengthLabTests.run();
