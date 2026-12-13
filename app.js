const $=s=>document.querySelector(s), dialog=$('dialog')
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let puzzles=[], savedOnly=false, type='All'
const bookmarks=new Set(JSON.parse(localStorage.getItem('twice')||'[]'))
const kind=p=>p.choices?'Quiz':'Riddle'
const colors=['#ffd46a','#bce3cd','#ffb6a6','#d1baff','#b5defb']
function render(){
 $('#heading').textContent=savedOnly?'Saved puzzles':'Puzzle library'
 $('#all').classList.toggle('active',!savedOnly)
 $('#saved').classList.toggle('active',savedOnly)
 $('#types').innerHTML=['All','Riddles','Quizzes'].map(t=>`<button class="${type===t?'active':''}">${t}</button>`).join('')
 const term=$('#search').value.trim().toLowerCase()
 $('#grid').innerHTML=puzzles.map((p,i)=>{
 if(savedOnly&&!bookmarks.has(p.id)||type!=='All'&&(type==='Quizzes')!==!!p.choices||$('#level').selectedIndex&&$('#level').value!==p.level||![p.title,p.question,...p.tags,kind(p)].join(' ').toLowerCase().includes(term))return ''
 return `<section class="card"><div class="top"><span class="icon" style="background:${colors[i%5]}">${['☀','Aa','◷','#','★','Ab','◇','✦','◷'][i%9]}</span>${kind(p)} · ${p.level}
 <button class="save" data-save="${i}" aria-label="Save ${escapeHTML(p.title).replaceAll('"','&quot;')}" aria-pressed="${bookmarks.has(p.id)}"><svg width="19" height="23" viewBox="0 0 20 24"><path d="M3 2H17V21L10 16L3 21Z" stroke="currentColor" stroke-width="2" fill="${bookmarks.has(p.id)?'#ad80ff':'none'}"/></svg></button></div>
 <h3><button data-open="${i}">${escapeHTML(p.title)}</button></h3><p>${escapeHTML(p.question)}</p><div class="tags">${p.tags.map(t=>'<button>'+escapeHTML(t)+'</button>').join('')}<b>↗</b></div></section>`
 }).join('')||'<p>No matching puzzles. '+(savedOnly?'Use the bookmark on a puzzle to save it.':'Try another search or filter.')+'</p>'
}
function reset(saved=false,term=''){
 savedOnly=saved;type='All';$('#level').selectedIndex=0;$('#search').value=term;render()
}
$('#all').onclick=()=>reset()
$('#saved').onclick=()=>reset(true)
$('#search').oninput=$('#level').onchange=render
$('#types').onclick=e=>{if(e.target.matches('button')){type=e.target.textContent;render()}}
$('#grid').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.open)location.hash=puzzles[b.dataset.open].id
 else if(b.dataset.save){
 const id=puzzles[b.dataset.save].id
 if(bookmarks.has(id))bookmarks.delete(id);else bookmarks.add(id)
 localStorage.setItem('twice',JSON.stringify([...bookmarks]));render()
 }else reset(savedOnly,b.textContent)
}
const norm=s=>s.toLowerCase().trim().replace(/^(the|a|an) /,'').replace(/[.!?]+$/,'')
function show(){
 const p=puzzles.find(x=>x.id===location.hash.slice(1))
 if(!p){dialog.close();return}
 const url='https://github.com/sramij-code/riddles/issues/'+p.issue
 $('article').innerHTML=`<strong>${kind(p)} · ${p.level}</strong><h2>${escapeHTML(p.title)}</h2><p>${escapeHTML(p.question)}</p>
 <form>${p.choices?p.choices.map(c=>'<button type="button">'+escapeHTML(c)+'</button>').join(''):'<input required aria-label="Your answer" placeholder="Your answer"><button class="dark">Check answer</button>'}</form>
 <p role="status" id="feedback"></p><details><summary>Hint</summary><p>${escapeHTML(p.hint)}</p></details>
 <details id="solution"><summary>Reveal answer</summary><p><b>${escapeHTML(p.answer.split('|')[0])}</b> — ${escapeHTML(p.why)}</p></details>
 <hr><a class="btn" target="_blank" rel="noopener" href="${url}">Comments & solutions ↗</a><button id="next">Next puzzle →</button><small>Read the discussion or sign in to GitHub to post your solution. May contain spoilers.</small>`
 function check(value){
 const ok=p.answer.split('|').map(norm).includes(norm(value))
 $('#feedback').textContent=ok?'Correct!':'Try again or take a hint.'
 $('#solution').open=ok
 }
 $('form').onsubmit=e=>{e.preventDefault();check($('form input').value)}
 if(p.choices)document.querySelectorAll('form button').forEach(b=>b.onclick=()=>check(b.textContent))
 $('#next').onclick=()=>location.hash=puzzles[(puzzles.indexOf(p)+1)%puzzles.length].id
 dialog.showModal();dialog.scrollTop=0
}
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>history.replaceState(null,'',location.pathname+location.search)
window.onhashchange=show
fetch('puzzles.json').then(r=>r.json()).then(data=>{
 puzzles=data
 const p=data.find(p=>!p.choices)
 $('#feature').textContent=p.title;$('#intro').textContent=p.question
 $('#play').onclick=()=>location.hash=p.id
 $('#random').onclick=()=>location.hash=data[Math.floor(Math.random()*data.length)].id
 render();show()
}).catch(()=>$('#grid').textContent='Could not load puzzles. Please reload the page.')
