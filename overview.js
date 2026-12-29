const fields=['Название задачи','Постановщик','Исполнитель','Срок'],cols=[10,7,8,9];
const ratio=(a,b)=>b?100*a/b:null,decimal=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:1}),pretty=n=>n==null?'—':decimal(n)+'%',rate=(n,d)=>pretty(ratio(n,d));
const metrics=r=>cols.map(k=>{let yes=0,no=0;for(const t of r){yes+=+(t[k]==='yes');no+=+(t[k]==='no')}return {yes,no,total:yes+no,p:ratio(yes,yes+no)}});
let baseline=[],startAt='',endAt='',from='',to='';
function periods(start,end){
 startAt=period===0?filtered.at(-1)?.[0]||today():start;endAt=end;
 if(period===0)endAt=filtered[0]?.[0]||end;
 const custom=$('#custom').checked;
 if(!custom){$('#before').value=shift(startAt,-1);$('#since').value=shift(startAt,-1-Math.round((Date.parse(endAt)-Date.parse(startAt))/day))}
 from=$('#since').value;to=$('#before').value;
 const prevIds=new Set(meet.filter(r=>r[0]>=from&&r[0]<=to&&(!$('#type').value||r[2]===+$('#type').value)).map(r=>r[1]));
 baseline=tasks.filter(t=>prevIds.has(t[0]))
}
const frac=m=>m.total?num(m.yes)+' из '+num(m.total):'нет сравнений';
function delta(b,a){
 if(a.p==null||b.p==null)return '—';
 let diff=Math.round((a.p-b.p)*10)/10;
 return `<span class="${diff<0?'down':diff>0?'up':''}">${diff>0?'+':''}${decimal(diff)} п. п.</span>`
}
function overview(){
 const dates=(s,e)=>date(s)+' — '+date(e);
 const valid=from&&to&&from<=to&&to<startAt;
 if(!valid)baseline=[];
 const now=metrics(filteredTasks),old=metrics(baseline);
 const focus=filteredTasks.filter(t=>[7,8].every(i=>['yes','no'].includes(t[i])));
 const both=focus.filter(t=>t[7]==='yes'&&t[8]==='yes').length;
 return `<div class="compare"><div><b>Было</b> ${valid?dates(from,to):'Выберите более ранние даты'}</div><div><b>Стало</b> ${dates(startAt,endAt)}</div>
 <label><input id="switch" type="checkbox" ${$('#custom').checked?'checked':''}> Свой период сравнения</label></div>
 <div class="progressline"><button data-status="">Задач <b>${filteredTasks.length}</b></button>
 <button data-status="draft">Черновиков <b>${full?filteredTasks.filter(t=>t[6]==='draft').length:'—'}</b></button>
 <button data-status="checked">Сверено <b>${focus.length}</b></button>
 <button data-status="robot">На Робота <b>${sum(filtered,16)}</b></button>
 ${sum(filtered,15)?'<button data-status="read_error">Ошибок чтения <b>'+sum(filtered,15)+'</b></button>':''}</div>
 ${!full?'<p>Старая выгрузка без реквизитов задач. Обновите отчёт n8n.</p>':!focus.length&&filteredTasks.some(t=>t[6]==='draft')?'<p class="explain">Черновики ждут проверки. Проценты появятся при первой сверке после выхода задач из черновика.</p>':''}
 <section class="overview4">${now.map((m,i)=>`<article>
 <h2>${fields[i]}</h2>
 <div class="current"><strong>${pretty(m.p)}</strong>${delta(old[i],m)}</div>
 <div class="prior">Было <b>${pretty(old[i].p)}</b> · ${frac(old[i])}</div>
 <div class="matches">${m.total?'Совпало '+frac(m):'Нет сравнений'}${m.no?`<button data-status="${cols[i]}">Правки (${num(m.no)}) ${icon('arrow',13)}</button>`:''}</div>
 </article>`).join('')}</section>
 <div class="totals"><span>Встреч <b>${num(filtered.length)}</b></span><span>Обе роли совпали <b>${rate(both,focus.length)}</b> ${focus.length?'('+both+' из '+focus.length+')':''}</span></div>
 <section class="breakdown"><div class="heading"><h2>Точность по типам планёрок</h2><button data-tab="1">Все встречи ${icon('arrow',16)}</button></div>
 <p class="explain">Было → стало · Изменение в процентных пунктах. Точность показывает, как часто поле осталось без изменений при первой сверке после выхода из черновика.</p>
 <div id="summary">${summary()}</div></section>
 <p class="source">${demo?'Демонстрационные данные.':'Источник — БЭК, сверка n8n.'} Прочерк означает, что данных для сравнения нет. Период определяется по дате встречи.</p>`
}
function summary(){
 const head=['Тип планёрки',...fields];
 const byType=new Map(meet.map(r=>[r[1],r[2]]));
 const rows=names.filter(i=>!$('#type').value||i===+$('#type').value).map(id=>{
 const [b,a]=[baseline,filteredTasks].map(arr=>metrics(arr.filter(t=>byType.get(t[0])===id)));
 return {id,b,a,sort:[types[id],...a.map(m=>m.p)]}});
 rows.sort((a,b)=>a.sort[order]==null?b.sort[order]==null?0:1:b.sort[order]==null?-1:(desc?-1:1)*(order===0?a.sort[0].localeCompare(b.sort[0],'ru'):a.sort[order]-b.sort[order]));
 csv=[['Тип планёрки','Поле','Было с','Было по','Период с','Период по','Было','Стало','Разница, п. п.','Ранее совпало','Ранее сравнено','Совпало','Сравнено','Изменено'],...rows.flatMap(({id,a,b})=>a.map((m,i)=>[types[id],fields[i],from,to,startAt,endAt,pretty(b[i].p),pretty(m.p),m.total&&b[i].total?decimal(m.p-b[i].p):'—',b[i].yes,b[i].total,m.yes,m.total,m.total?m.no:'—']))];
 return `<table class="matrix"><thead><tr>${head.map((h,i)=>`<th><button data-sort="${i}">${h} ${order===i?desc?'↓':'↑':''}</button></th>`).join('')}</tr></thead><tbody>
 ${rows.map(({id,b,a})=>`<tr><th><button data-type="${id}" class="title">${types[id]}</button>${filtered.some(r=>r[2]===id)?' <small>'+a[1].total+' / '+filteredTasks.filter(t=>byType.get(t[0])===id).length+' сверено</small>':''}</th>${a.map((m,i)=>`<td data-field="${fields[i]}" title="Было — ${frac(b[i])}. Стало — ${frac(m)}"><div><span>${pretty(b[i].p)}</span>→<b>${pretty(m.p)}</b><small>${delta(b[i],m).replace(' п. п.','')}</small></div></td>`).join('')}</tr>`).join('')}
 </tbody></table>`
}
function graph(){}

document.addEventListener('change',e=>{
 if(e.target.id==='switch'){$('#custom').checked=e.target.checked;$('#compareDates').hidden=!e.target.checked}
 if(['switch','since','before'].includes(e.target.id))render();
 $('#compareDates').hidden=tab!==0||!$('#custom').checked
});

