function grid(head,body){return '<table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+body.map(r=>'<tr>'+r.map((c,i)=>'<td data-label="'+esc(head[i])+'">'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
function listing(){
 const opts=[['','Все задачи'],['draft','Черновики'],['checked','Сверенные'],['robot','На Робота при создании'],['read_error','Ошибки чтения'],['any','Есть изменения'],...fields.map((n,i)=>[String(cols[i]),n+' · изменено']),['same','Без изменений по сверенным полям'],['none','Нет сверки']];
 return `<div class="panel"><div class="controls">${exact?'<button id="reset">Встреча № '+exact+' ×</button>':''}<input id="search" placeholder="Номер, название или ФИО" value="${esc(query)}">${tab===2?'<select id="status" aria-label="Изменения">'+opts.map(([v,n])=>'<option value="'+v+'" '+(v===status?'selected':'')+'>'+n+'</option>').join('')+'</select>':''}</div><div id="results"></div></div>`
}
const label=v=>v==='yes'?'Совпало':v==='no'?'Изменено':'—';
const phase=t=>({draft:'Черновик',observed:'Сверено',approved:'Подтверждено',read_error:'Ошибка чтения',unknown_status:'Статус неизвестен',closed_review:'Закрыто без проверки',exclude:'Исключено',rejected:'Отклонено'})[t[6]]||'Старая выгрузка';
const values=t=>[t[2],t[3],t[4],date(t[5])];
const later=t=>t[11]?[t[11].title,t[11].author,t[11].assignee,date(t[11].due)]:['','','',''];
const link=(id,m=false)=>full&&!demo?`<a href="https://erp.holdingbp.ru/${m?'Conference/EditConference':'EditTicket'}/${id}" target="_blank" rel="noopener">№${id} ↗</a>`:'';
function comparison(t,i){
 const flag=t[cols[i]],a=esc(values(t)[i]||'—'),b=esc(later(t)[i]);
 if(flag==='no')return `<del>${a}</del><strong>${b||'Изменено'}</strong>`;
 return a+(flag==='yes'?'<small class="good">Совпало</small>':i===3&&t[12]===false?'<small>Вне расчёта</small>':'');
}
function listRows(){
 const is=tab===1,byId=new Map(meet.map(m=>[m[1],m]));
 const rows=(is?filtered:filteredTasks).filter(x=>{
 const hay=is?x.slice(0,4):[...x.slice(0,6),...later(x),types[byId.get(x[0])[2]]];
 if(exact&&x[0]!==exact||!hay.join(' ').toLowerCase().includes(query.trim().toLowerCase()))return false;
 if(is||!status)return true;
 const v=cols.map(i=>x[i]);
 return status==='draft'?x[6]==='draft':status==='robot'?x[4]==='Робот':status==='checked'?v.some(Boolean):status==='read_error'?x[6]==='read_error':status==='same'?v.includes('yes')&&!v.includes('no'):status==='none'?!v.some(Boolean):status==='any'?v.includes('no'):x[+status]==='no'
 });
 const head=is?['Встреча','Дата','Сверено / задач',...fields]:['Задача','Встреча',...fields.slice(1),'Проверка'];
 const stats=x=>{const ts=filteredTasks.filter(t=>t[0]===x[1]);return [date(x[0]),ts.filter(t=>cols.some(i=>t[i])).length+' / '+ts.length,...metrics(ts).map(m=>pretty(m.p))]};
 csv=is?[['№',...head],...rows.map(x=>[x[1],x[3],...stats(x)])]:[['№ задачи','№ встречи','Тип','Проверка',...fields.map(f=>f+' при создании'),...fields.map(f=>f+' после проверки'),...fields,'Сверка (ЕКБ)'],...rows.map(x=>[x[1],x[0],types[byId.get(x[0])[2]],phase(x),...values(x),...later(x),...cols.map(k=>label(x[k])),x[11]?.at||''])];
 const pages=Math.max(1,Math.ceil(rows.length/12));page=Math.max(0,Math.min(page,pages-1));
 const body=rows.slice(page*12,page*12+12).map(x=>{
 const first=link(x[1],is)+`<button class="title" data-item="${x[1]}">${is?esc(x[3]):comparison(x,0)}</button>`;
 if(is)return [first,...stats(x).map(esc)];
 const m=byId.get(x[0]);
 return [first,types[m[2]]+'<small>'+date(m[0])+' '+link(x[0],true)+'</small>',...[1,2,3].map(i=>comparison(x,i)),`<span class="pill ${x[6]==='draft'?'wait':cols.some(k=>x[k])?'ok':''}">${esc(phase(x))}</span>`]
 });
 $('#results').innerHTML=(rows.length?'<div class="scroll detailgrid">'+grid(head,body)+'</div>':'<div class="empty">Нет записей по выбранным условиям</div>')+`<div class="controls"><small>Записей · ${rows.length}</small><div class="tags"><button data-page="-1" ${!page?'disabled':''}>Назад</button>${page+1} / ${pages}<button data-page="1" ${page>=pages-1?'disabled':''}>Далее</button></div></div>`
}
function openItem(id){
 const m=tab===1,x=(m?filtered:filteredTasks).find(t=>t[1]===id);if(!x)return;
 const nums=metrics(filteredTasks.filter(t=>t[0]===(m?id:x[0])));
 const r=m?x:meet.find(v=>v[1]===x[0]);
 const top='<h2>'+esc(x[m?3:2])+'</h2><p>'+link(id,m)+' '+esc(types[r[2]])+' · '+date(r[0])+'</p>';
 if(m)return modal(top+fields.map((n,i)=>`<div class="row"><span>${n}</span><b>${frac(nums[i])}</b></div>`).join('')+`<button class="primary" data-tasks="${id}">Задачи встречи</button>`);
 modal(top+'<b>'+esc(phase(x))+'</b><p>'+(x[6]==='draft'?'Ожидает проверки. Показаны значения при создании.':x[11]?'Первая сверка после выхода из черновика · '+esc(x[11].at)+' (ЕКБ)':'Нет снимка для сравнения.')+'</p><div class="pairs"><b>При создании</b><b>После проверки</b>'+fields.map((f,i)=>`<small>${f} · ${label(x[cols[i]])==='—'?'нет сравнения':label(x[cols[i]])}</small><span>${esc(values(x)[i]||'—')}</span><span>${esc(later(x)[i]||'—')}</span>`).join('')+'</div>'+(x[12]===false?'<p>Срок не учитывается в точности. При создании не было подтверждённой даты из протокола.</p>':''))
}
function docs(){return '<div class="docs panel">'+[
 ['Коэффициент совпадения','Количество совпавших значений / количество сравнённых задач × 100%. Каждое поле считается отдельно. Пример — постановщика сохранили в 18 из 20 задач. Коэффициент равен 90%.'],
 ['Было и стало','«Стало» — выбранный период по дате встречи, «Было» — предшествующий интервал той же длины или даты, указанные вручную. Рост с 80% до 90% равен 10 процентным пунктам. Сравнение зависит от состава встреч и числа проверенных задач.'],
 ['Что именно сверяем','Сравниваем значения из отправленного в БЭК черновика с первым доступным снимком после выхода из него. Для сотрудников сравниваем ID. Назначения на Робота и организатора тоже учитываются. Обе роли совпали, если сохранились и постановщик, и исполнитель.'],
 ['Название задачи','Сравниваются заголовки без учёта регистра и лишних пробелов. Описание и служебные подсказки игнорируются. Прежние снимки без заголовка остаются вне расчёта. Сохранение названия не доказывает, что ИИ нашёл все поручения или верно понял их смысл.'],
 ['Границы выборки','Черновики, ошибки чтения, исключённые и отклонённые задачи, а также закрытые без проверки не входят в расчёт. Для срока нужны распознанная дата, отправленная без подстановки, и дата после проверки. Отсутствие пары обозначено прочерком.'],
 ['Источник','Сводка n8n по девяти типам встреч. Даты по Екатеринбургу. Сайт проверяет файл каждые пять минут. В подробной выгрузке открыты номера, заголовки, имена и сроки. Статус сверки относится к первому снимку после выхода из черновика.']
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



