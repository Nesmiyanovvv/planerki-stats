function grid(head,body){return '<table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
function listing(){
 const opts=[['','Все задачи'],['any','Есть изменения'],...fields.map((n,i)=>[String(cols[i]),n+' · изменено']),['same','Без изменений по сверенным полям'],['none','Нет сверки']];
 return `<div class="panel"><div class="controls">${exact?'<button id="reset">Встреча № '+exact+' ×</button>':''}<input id="search" placeholder="Поиск по номеру или названию" value="${esc(query)}">${tab===2?'<select id="status" aria-label="Изменения">'+opts.map(([v,n])=>'<option value="'+v+'" '+(v===status?'selected':'')+'>'+n+'</option>').join('')+'</select>':''}</div><div id="results"></div></div>`
}
const label=v=>v==='yes'?'Совпало':v==='no'?'Изменено':'—';
function listRows(){
 const is=tab===1,rows=(is?filtered:filteredTasks).filter(x=>{
 if(exact&&x[0]!==exact||!x.join(' ').toLowerCase().includes(query.trim().toLowerCase()))return false;
 if(is||!status)return true;
 const v=cols.map(i=>x[i]);
 return status==='same'?v.includes('yes')&&!v.includes('no'):status==='none'?!v.some(Boolean):status==='any'?v.includes('no'):x[+status]==='no'
 });
 const head=[is?'Встреча':'Задача',is?'Дата':'Встреча',...fields];
 const data=rows.map(x=>is?[x[3],date(x[0]),...metrics(filteredTasks.filter(t=>t[0]===x[1])).map(m=>pretty(m.p))]:[x[2],types[meet.find(m=>m[1]===x[0])?.[2]],...cols.map(i=>label(x[i]))]);
 csv=[head,...data];const pages=Math.max(1,Math.ceil(rows.length/12));page=Math.max(0,Math.min(page,pages-1));
 $('#results').innerHTML=(rows.length?'<div class="scroll">'+grid(head,data.slice(page*12,page*12+12).map(([name,...rest],i)=>[`<button class="title" data-item="${rows[page*12+i][1]}">${esc(name)}</button>`,...rest.map(x=>x==='Изменено'?'<b class="down">Изменено</b>':esc(x))]))+'</div>':'<div class="empty">Нет записей по выбранным условиям</div>')+`<div class="controls"><small>Записей · ${rows.length}</small><div class="tags"><button data-page="-1" ${!page?'disabled':''}>Назад</button>${page+1} / ${pages}<button data-page="1" ${page>=pages-1?'disabled':''}>Далее</button></div></div>`
}
function openItem(id){
 const m=tab===1,x=(m?filtered:filteredTasks).find(t=>t[1]===id);if(!x)return;
 const nums=metrics(filteredTasks.filter(t=>t[0]===(m?id:x[0])));
 const r=m?x:meet.find(v=>v[1]===x[0]);
 modal('<h2>'+esc(x[m?3:2])+'</h2><p>'+esc(types[r[2]])+' · '+date(r[0])+'</p>'+fields.map((n,i)=>`<div class="row"><span>${n}</span><b>${m?frac(nums[i]):label(x[cols[i]])}</b></div>`).join('')+(m?`<button class="primary" data-tasks="${id}">Задачи встречи</button>`:'<p>Сравнение исходного черновика с первым снимком после выхода из него. Прочерк — нет пары для сравнения.</p>'))
}
function docs(){return '<div class="docs panel">'+[
 ['Коэффициент совпадения','Количество совпавших значений / количество сравнённых задач × 100%. Каждое поле считается отдельно. Пример — постановщика сохранили в 18 из 20 задач. Коэффициент равен 90%.'],
 ['Было и стало','«Стало» — выбранный период по дате встречи, «Было» — предшествующий интервал той же длины или даты, указанные вручную. Рост с 80% до 90% равен 10 процентным пунктам. Сравнение зависит от состава встреч и числа проверенных задач.'],
 ['Что именно сверяем','Сравниваем значения из отправленного в БЭК черновика с первым доступным снимком после выхода из него. Для сотрудников сравниваем ID. Назначения на Робота и организатора тоже учитываются. Обе роли совпали, если сохранились и постановщик, и исполнитель.'],
 ['Название задачи','Сравниваются заголовки без учёта регистра и лишних пробелов. Описание и служебные подсказки игнорируются. Прежние снимки без заголовка остаются вне расчёта. Сохранение названия не доказывает, что ИИ нашёл все поручения или верно понял их смысл.'],
 ['Границы выборки','Черновики, ошибки чтения, исключённые и отклонённые задачи, а также закрытые без проверки не входят в расчёт. Для срока нужны распознанная дата, отправленная без подстановки, и дата после проверки. Отсутствие пары обозначено прочерком.'],
 ['Источник','Сводка n8n по девяти типам встреч. Даты по Екатеринбургу. Сайт проверяет файл каждые пять минут. В публичной версии номера условные, содержание и имена не публикуются.']
 ].map(([a,b])=>'<h3>'+a+'</h3><p>'+b+'</p>').join('')+'</div>'}

function modal(html){$('#detail').innerHTML=html;$('dialog').showModal()}
let exact=0;
function go(i){tab=i;$("#compareDates").hidden=i!==0||!$("#custom").checked;page=exact=0;status=query='';render();window.scrollTo(0,0)}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;
 if('tab'in d)go(+d.tab);
 if('week'in d){weekly=!!+d.week;render()}
 if('sort'in d){desc=order===+d.sort?!desc:true;order=+d.sort;$('#summary').innerHTML=summary()}
 if('page'in d){page+=+d.page;listRows()}
 if('type'in d){$('#type').value=d.type;go(1)}
 if('status'in d){go(2);status=d.status;render()}
 if('item'in d)openItem(+d.item);
 if('tasks'in d){$('dialog').close();go(2);exact=+d.tasks;render()}
 if(b.id==='close')$('dialog').close();
 if(b.id==='reset'){exact=0;render()}
});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;page=0;listRows()}});
document.addEventListener('change',e=>{if(e.target.id==='status'){status=e.target.value;page=0;listRows()}else if(['period','start','end','type'].includes(e.target.id)){period=+$('#period').value;exact=page=0;render()}});
window.onresize=graph;
$('#export').onclick=()=>{const s=csv.map(row=>row.map(v=>'"'+String(v).replace(/^\s*[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',s],{type:'text/csv;charset=utf-8'}));a.download=choices[tab]+'-'+today()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};


