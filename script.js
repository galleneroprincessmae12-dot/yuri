const $=id=>document.getElementById(id);
let tasks=[],view='overview';
try{tasks=JSON.parse(localStorage.getItem('db-tasks'))||[]}catch(e){}
function save(){try{localStorage.setItem('db-tasks',JSON.stringify(tasks))}catch(e){}draw()}
function el(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
function days(d){const [y,m,a]=d.split('-').map(Number),n=new Date();return Math.round((Date.UTC(y,m-1,a)-Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()))/864e5)}
function nice(d){const [y,m,a]=d.split('-').map(Number);return new Date(y,m-1,a).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function check(t){const b=el('button',t.done?'✓':'','check');b.type='button';b.setAttribute('aria-label',(t.done?'Undo ':'Finish ')+t.name);b.onclick=()=>{t.done=!t.done;save()};return b}
function draw(){
  const now=new Date(),h=now.getHours();
  $('hello').textContent=`Good ${h<12?'morning':h<18?'afternoon':'evening'}!`;
  $('today-date').textContent='✧ '+now.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}).toUpperCase();
  $('today-label').textContent=now.toLocaleDateString('en-US',{weekday:'long',month:'long',year:'numeric'}).toUpperCase();
  const left=tasks.filter(t=>!t.done),done=tasks.length-left.length;
  const statData=[['▤',left.length,'Tasks left'],['✓',done,'Completed'],['▦',left.filter(t=>days(t.date)>=0&&days(t.date)<=2).length,'Due soon']];
  $('stats').replaceChildren(...statData.map(([icon,n,label])=>{const s=el('div','','stat');s.append(el('span',icon,'stat-icon'));const c=el('div','','stat-copy');c.append(el('strong',n),el('small',label));s.append(c);return s}));
  const top=[...left].sort((a,b)=>a.date.localeCompare(b.date))[0];
  const tag=el('div','','priority-label');tag.append(el('span','✦'),el('span','DO THIS FIRST!','tag'));
  const row=el('div','','priority-row');
  if(top){row.append(check(top),el('span',top.name,'name'),el('span','▦  '+nice(top.date),'due'))}
  else row.append(el('span',tasks.length?'Everything is complete. Beautiful work!':'Your first little win starts here.'));
  $('first').replaceChildren(tag,row);
  const key=$('sort').value;
  const source=view==='completed'?tasks.filter(t=>t.done):view==='tasks'?tasks.filter(t=>!t.done):tasks;
  const shown=[...source].sort((a,b)=>a.done-b.done||a[key].localeCompare(b[key]));
  $('heading').textContent=view==='completed'?'Completed tasks':view==='tasks'?'My tasks':'My tasks';
  $('list').replaceChildren(...shown.map(t=>{
    const late=!t.done&&days(t.date)<0,li=el('li','',t.done?'done':late?'late':'');
    const ok=el('button',t.done?'✓ Undo':'✓ Done'),del=el('button','♧');ok.type=del.type='button';
    ok.onclick=()=>{t.done=!t.done;save()};
    del.setAttribute('aria-label','Delete '+t.name);
    del.onclick=()=>{if(del.dataset.sure){tasks=tasks.filter(x=>x!==t);save()}else{del.dataset.sure=1;del.textContent='Sure?'}};
    li.append(check(t),el('span',t.name,'name'),el('span','▦  '+nice(t.date),'pill day'),el('span',t.done?'Completed':late?'Overdue':'Pending','pill status'),ok,del);
    return li}));
  if(!shown.length)$('list').append(el('li',view==='completed'?'No completed tasks yet. Your wins will appear here.':'No tasks yet. Add one above to get started.','empty-state'));
  const p=tasks.length?Math.round(done/tasks.length*100):0;
  $('ring').style.setProperty('--p',p+'%');$('pct').textContent=p+'%';
  $('count').textContent=`${done} of ${tasks.length} tasks completed`;
  document.querySelector('.app').dataset.view=view;
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===view));
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{view=b.dataset.v;draw()});
$('sort').onchange=draw;
$('clear').onclick=e=>{const b=e.target;if(b.dataset.sure){tasks=tasks.filter(t=>!t.done);delete b.dataset.sure;b.textContent='Delete completed tasks';save()}else{b.dataset.sure=1;b.textContent='Tap again to delete'}};
$('f').onsubmit=e=>{e.preventDefault();const name=$('name').value.trim(),date=$('date').value;if(!name||!date)return;tasks.push({name,date,done:false});e.target.reset();save()};
const localToday=new Date();localToday.setMinutes(localToday.getMinutes()-localToday.getTimezoneOffset());$('date').value=localToday.toISOString().slice(0,10);
draw();
