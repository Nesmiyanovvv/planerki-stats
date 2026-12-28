'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const paths={calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1',layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',tasks:'M9 5H4v16h16V5h-5M9 3h6v4H9zM8 14l3 3 5-6',target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 1v3h3',bot:'M3 8h18v12H3zM12 8V4m-1 0h2M8 12v2m8-2v2m-6 3h4M1 13h2m18 0h2',x:'M6 6l12 12M6 18 18 6',arrow:'M4 12h16m-6-6 6 6-6 6',user:'M19 21a7 7 0 0 0-14 0M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0',car:'M4 10l2-6h12l2 6M3 10h18v8H3zM6 18v2m12-2v2M7 14h1m8 0h1',chart:'M4 20V8m6 12V4m6 16v-8m5 8H2',case:'M3 7h18v13H3zM9 7V4h6v3M3 12l9 2 9-2m-9 0v4'};
const icon=(n,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/></svg>`;
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const types={17:'Продажи · ДС',104:'Продажи · Икарус',33:'АТП',16:'Маркетинг',80:'Мир · Итоги недели',72:'Найм водителей',56:'Операционная эффективность',71:'Такси ПДЗ',68:'Юридический отдел'},names=Object.keys(types).map(Number),colors=['#684af2','#1bb999','#368af4','#f39b39','#ed6588','#99a2b9'];
const choices=['Обзор','Встречи','Задачи','Методика'],state={approved:'Принято',rejected:'Отклонено',exclude:'Исключено',draft:'Черновик',observed:'После черновика',closed_review:'Закрыто',read_error:'Ошибка чтения',unknown_status:'Нет статуса'};
const badge=(n,i)=>`<span class="icon" style="--ink:${colors[i]};--bg:${colors[i]}19">${icon(n)}</span>`;
let tab=0,meet=[],tasks=[],filtered=[],filteredTasks=[],period=30,query='',status='',page=0,order=2,desc=false,weekly=false,demo=false,updated='',csv=[],source=0;
const day=86400000,today=()=>new Date(Date.now()+5*3600000).toISOString().slice(0,10),shift=(d,n)=>new Date(Date.parse(d)+day*n).toISOString().slice(0,10),date=d=>d?d.split('-').reverse().join('.'):'—',pct=(v,n)=>n?Math.round(100*v/n)+'%':'—',sum=(r,i)=>r.reduce((a,x)=>a+x[i],0),num=n=>n.toLocaleString('ru-RU');
for(let n of names)$('#type').add(new Option(types[n],n));
$('#start').value=shift(today(),-29);$('#end').value=today();
function example(){
 let seed=1031,id=0;const rnd=n=>{seed=seed*16807%2147483647;return seed%n};
 const people=['Алексей Смирнов','Мария Кузнецова','Ирина Лебедева','Андрей Орлов','Олег Волков'];
 for(let i=0;i<90;i++){
 const d=shift(today(),-i),count=1+rnd(5);
 for(let j=0;j<count;j++){
 const type=names[(j+i*4)%9],mid=5000+meet.length,n=rnd(8),r=[d,mid,type,types[type],n,n,0,0,0,0,0,0,0,0,0,0,0,'',''];
 for(let k=0;k<n;k++){
 let a=rnd(100),s=a<56?'approved':a<65?'rejected':a<68?'exclude':a<82?'observed':'draft',seen=['approved','observed'].includes(s),robot=rnd(12)===0;
 r[{approved:11,rejected:12,exclude:14}[s]||13]++;if(robot)r[16]++;
 const flags=[rnd(100)<94,!robot&&rnd(100)<90,rnd(100)<83].map((x,l)=>seen&&(l!==2||rnd(4))?(x?'yes':'no'):'');
 if(seen){r[6]++;flags.forEach((x,l)=>r[7+l]+=+(x==='yes'));if(flags[2])r[10]++}
 tasks.push([mid,++id,['Подготовить отчёт за неделю','Проверить график смен','Согласовать план работ','Уточнить сроки поставки','Обновить список клиентов','Подвести итоги месяца','Собрать предложения'][k],people[0],robot?'Робот':people[1+rnd(4)],shift(d,3),s,...flags,seen?(id%9?'yes':'no'):''])
 }meet.push(r)
 }}}
function info(str){$('#alert').hidden=!str;$('#alert').textContent=str}
function render(){
 const end=period===-1?$('#end').value:today(),start=period===-1?$('#start').value:period?shift(end,1-period):'0000-01-01';
 filtered=meet.filter(r=>r[0]>=start&&r[0]<=end&&(!$('#type').value||r[2]===+$('#type').value));
 if(tab===0&&filtered.length)periods(start,end);
 let ids=new Set(filtered.map(r=>r[1]));filteredTasks=tasks.filter(r=>ids.has(r[0]));
 $$('nav button').forEach((b,i)=>b.classList.toggle('active',i===tab));
 $('h1').textContent=['Точность черновиков','Встречи','Задачи','Методика расчёта'][tab];
 $('#mode').textContent=demo?'Демо-данные':updated?'Данные n8n':'Нет выгрузки';$('#mode').className=updated?'live':'';
 $('#info').textContent=demo?'Демонстрационный пример · данные вымышлены':updated?'Сверка n8n · '+updated+' (ЕКБ)':'Ожидаем первую выгрузку n8n';
 $('.filters').hidden=tab===3;$('#dates').hidden=period!==-1||tab===3;
 $('#view').innerHTML=tab===3?docs():!filtered.length?'<div class="panel empty">'+(!demo&&!updated?'Статистика появится после первой выгрузки.':start>end?'Проверьте диапазон дат.':'За выбранный период встреч нет.')+'</div>':tab===0?overview():listing();
 $('#export').disabled=!filtered.length;if(tab===0&&filtered.length)graph();if((tab===1||tab===2)&&filtered.length)listRows()
}

