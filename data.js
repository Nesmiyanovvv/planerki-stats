function ingest(ranges){
 const [a,b]=ranges.map(x=>x.values||[]);
 if(a?.[0]?.[1]!=='№ в БЭКе'||b?.[0]?.[1]!=='№ задачи')throw Error('Изменились заголовки листов. Сверьте выгрузку n8n.');
 const positive=x=>Number.isSafeInteger(x)&&x>0;
 const next=a.slice(1).filter(r=>r.length).map(row=>{let r=row.slice();if(!/^\d{4}-\d\d-\d\d$/.test(r[0])||!positive(r[1])||!names.includes(r[2])||r.length<19||r.slice(4,17).some(v=>!Number.isSafeInteger(v)||v<0))throw Error('Проверьте данные на листе «Планёрки».');return r}).sort((x,y)=>y[0].localeCompare(x[0]));
 const set=new Set(next.map(r=>r[1])),t=b.slice(1).filter(r=>r.length&&set.has(r[0]));
 if(set.size!==next.length||new Set(t.map(x=>x[1])).size!==t.length||t.some(v=>!positive(v[1])))throw Error('Обнаружены некорректные номера встреч или задач.');
 meet=next;tasks=t;updated=String(meet[0]?.[18]||'').replace(/[^\d: -]/g,'');demo=false
}

let full=false;
async function sync(){
 const run=++source;
 try{
 const response=await fetch(REPORT.url,{cache:'no-store',redirect:'error'});
 if(!response.ok)throw Error('Нет файла статистики');
 const data=await response.json();if(run!==source)return;
 if(data.version!==1||!Array.isArray(data.rows)||!Array.isArray(data.tasks))throw Error('Неизвестный формат');
 if(meet.length&&!data.rows.length)throw Error('Нет строк');
 ingest([{values:[['','№ в БЭКе'],...data.rows]},{values:[['','№ задачи'],...data.tasks]}]);
 full=data.full===true;
 if(!full)meet.forEach(x=>x[3]=types[x[2]]);
 info('');render()
 }catch{info(meet.length?'Не удалось обновить данные. Показана предыдущая выгрузка.':'Не удалось прочитать stats.json. Проверьте публикацию файла.')}
}
if(REPORT.demo){full=demo=true;example();render()}else{render();sync();setInterval(sync,300000)}
