import * as D from './data.js';
import {t,lang,setLang,loc} from './i18n.js';
import {crests,esc,ic,badge,FavBtn,SectionHeader,MatchCard,FixtureGroup,Standings,Empty,NewsCard,isFav,toggleFav,favs} from './ui.js';
const $=s=>document.querySelector(s);const view=$('#view');
const NAV=[['home','Home','home'],['live','Live','live'],['matches','Matches','cal'],['leagues','Leagues','trophy'],['news','News','news']];
const LOGO=()=>`<i></i><span>${t('Koora')}<b>${t('Plus')}</b></span>`;
const state={day:null,filter:'all',comp:'all',favOnly:false,league:'PL',newsCat:'All'};
let loaded=false;
const route=()=>(location.hash.replace('#/','')||'home').split('/')[0];
function shell(){
 const r=route();
 $('#side').innerHTML=`<a class="lg" href="#/">${LOGO()}</a><div class="sh">${t('Main')}</div>`+
 [['home','Overview','home'],['live','Live Matches','live'],['matches','Today\u2019s Matches','cal'],['matches/up','Upcoming','clock'],['matches/fin','Finished','check']]  .map(([h,tt,i])=>`<a class="si ${h.split('/')[0]===r&&!h.includes('/')?'on':''}" href="#/${h}" data-tip="${t(tt)}">${ic(i)}<span>${t(tt)}</span></a>`).join('')+
 `<div class="sh">${t('Competitions')}</div>`+D.comps().map(c=>`<a class="si" href="#/leagues/${c.code}" data-tip="${c.n}">${ic('trophy')}<span>${c.n}</span></a>`).join('')+
 `<div class="sh">${t('Favorites')}</div>`+(favs().length?favs().map(k=>`<a class="si" href="#/matches" data-tip="${esc(k.slice(2))}">${ic('star')}<span>${esc(k.slice(2))}</span></a>`).join(''):`<div class="fav-empty">${t('Tap the star on a team to pin it.')}</div>`)+
 `<button class="si" id="col" data-tip="${t('Collapse')}">${ic('menu')}<span>${t('Collapse')}</span></button>`;
 $('#top').innerHTML=`<a class="lg" href="#/">${LOGO()}</a><nav class="nav" aria-label="Primary">${NAV.map(([h,tt])=>`<a href="#/${h}" class="${h===r?'on':''}">${t(tt)}</a>`).join('')}</nav><button class="pill lt" id="lang" aria-label="Language">${lang==='ar'?'EN':'عربي'}</button><button class="ib" id="sbtn" aria-label="${t('Search')}">${ic('search')}</button><div style="position:relative"><button class="ib" id="nbtn" aria-label="${t('Notifications')}" aria-expanded="false">${ic('bell')}</button><div class="dd" id="ndd"><b>${t('No notifications')}</b><br>${t('Match alerts are not available yet. Favorites are saved on this device.')}</div></div>`;
 $('#bn').innerHTML=NAV.map(([h,tt,i])=>`<a href="#/${h}" class="${h===r?'on':''}" ${h===r?'aria-current="page"':''}>${ic(i)}<span>${t(tt)}</span></a>`).join('');
}
const days=()=>{const ms=D.matches();const set=new Map();ms.forEach(m=>set.set(D.dayKey(m.t),m.t));return [...set.values()].sort((a,b)=>a-b)};
function todayKey(){const k=D.dayKey(Date.now()),ds=days();return ds.find(t=>D.dayKey(t)===k)?k:D.dayKey(ds.find(t=>t>=Date.now())||ds[ds.length-1])}
function pickFeatured(){const ms=D.matches(),now=Date.now();const pri=['CL','PL','PD','SA','BL1','FL1'];
 const up=ms.filter(m=>m.t>now&&D.status(m).k==='up').sort((a,b)=>a.t-b.t||pri.indexOf(a.comp)-pri.indexOf(b.comp));
 const fin=ms.filter(m=>D.status(m).k==='ft').sort((a,b)=>b.t-a.t);return up[0]||fin[0]}
const pr=(x,y)=>lang==='ar'?`${y} - ${x}`:`${x} - ${y}`;
function Hero(){
 const m=pickFeatured();if(!m)return Empty('No matches in the data','Check back after the next data update.');
 const st=D.status(m),cn={n:D.cname(m.comp),c:D.ccty(m.comp)},tb=D.table(m.comp);const row=t=>tb.find(r=>r.tla===t);const h=row(m.htla),a=row(m.atla);
 const center=st.k==='ft'||st.k==='live'?`<div class="sc"><span>${m.hs}</span><i>:</i><span>${m.as}</span></div>`:`<div class="ko"><b>${D.fmtTime(m.t)}</b><small>${D.fmtDate(m.t)}</small></div>`;
 const stat=(l,v)=>`<div><b dir="ltr">${v}</b><small>${l}</small></div>`;
 const stats=h&&a?stat(t('Table position'),pr(h.pos,a.pos))+stat(t('Points'),pr(h.pts,a.pts))+stat(t('Goal diff'),pr((h.gd>0?'+':'')+h.gd,(a.gd>0?'+':'')+a.gd)):stat(t('Competition'),cn.n)+stat(t('Matchday'),m.md||'-')+stat(t('Status'),t(st.l));
 return `<section class="hero enter" aria-label="Featured match"><div class="hmeta"><span class="cn">${ic('trophy')}${cn.n} &middot; ${cn.c}</span><span class="st ${st.k}">${t(st.l)}</span></div>
 <div class="hm"><div class="tm">${badge(m.htla,m.home,'lgx')}<b>${esc(m.home)}</b></div>${center}<div class="tm">${badge(m.atla,m.away,'lgx')}<b>${esc(m.away)}</b></div></div>
 <div class="hstats">${stats}</div><div class="hfoot"><span>${D.fmtDate(m.t)} &middot; ${D.fmtTime(m.t)} (${t('your time')}) &middot; ${t('MD')} ${m.md||'-'}</span><a class="btn" href="#/matches/${D.dayKey(m.t)}">${t('View Match')} ${ic('arrow')}</a></div></section>`}
function liveBlock(){
 const live=D.matches().filter(m=>D.status(m).k==='live');
 return SectionHeader(t('Live Matches'),`<a class="btn ghost" href="#/live">${t('View all')}</a>`,live.length)+(live.length?`<div class="mg">${live.map(MatchCard).join('')}</div>`:Empty('No live match data right now','We only show LIVE when a match is actually being played.'))}
function resultsBlock(){const fin=D.matches().filter(m=>D.status(m).k==='ft').sort((a,b)=>b.t-a.t).slice(0,6);return SectionHeader(t('Latest Results'),`<a class="btn ghost" href="#/matches/fin">${t('View all')}</a>`,fin.length)+(fin.length?`<div class="mg">${fin.map(MatchCard).join('')}</div>`:Empty('No finished matches in the data',''))}
function compPills(sel){return `<div class="pills" role="tablist" aria-label="Competition">`+[['all',t('All')]].concat(D.comps().map(c=>[c.code,c.n])).map(([k,n])=>`<button class="pill ${state.comp===k?'on':''}" data-comp="${k}" aria-pressed="${state.comp===k}">${n}</button>`).join('')+`</div>`}
function fixturesBlock(mode){
 const ds=days(),tk=todayKey();if(!state.day)state.day=tk;
 const ymd=D.dayKey(Date.now());
 const lab=tt=>{const k=D.dayKey(tt);const dd=Math.round((new Date(k.split('-').join('/')).getTime()-new Date(ymd.split('-').join('/')).getTime())/864e5);return dd===0?t('Today'):dd===-1?t('Yesterday'):dd===1?t('Tomorrow'):new Date(tt).toLocaleDateString(loc(),{weekday:'short'})};
 const datebar=`<div class="pills" aria-label="Date">`+ds.map(x=>`<button class="pill date ${D.dayKey(x)===state.day?'on':''}" data-day="${D.dayKey(x)}"><small>${lab(x)}</small><b>${new Date(x).toLocaleDateString(loc(),{day:'numeric',month:'short'})}</b></button>`).join('')+`</div>`;
 const sf=`<div class="pills" aria-label="Status">`+[['all','All'],['live','Live'],['up','Upcoming'],['ft','Finished']].map(([k,n])=>`<button class="pill ${state.filter===k?'on':''}" data-flt="${k}" aria-pressed="${state.filter===k}">${t(n)}</button>`).join('')+`<button class="pill ${state.favOnly?'on':''}" data-favonly aria-pressed="${state.favOnly}">${ic('star')} ${t('Favorites')}</button></div>`;
 let list=D.matches().filter(m=>D.dayKey(m.t)===state.day);
 if(state.filter!=='all')list=list.filter(m=>D.status(m).k===state.filter);
 if(state.comp!=='all')list=list.filter(m=>m.comp===state.comp);
 if(state.favOnly)list=list.filter(m=>isFav('t:'+m.htla)||isFav('t:'+m.atla));
 const by={};list.forEach(m=>(by[m.comp]=by[m.comp]||[]).push(m));
 const body=list.length?Object.keys(by).map(c=>FixtureGroup(c,by[c])).join(''):Empty('No matches for these filters','Try another date, competition or status.');
 return SectionHeader(t('Today\u2019s Matches'),'',list.length)+`<div class="fl">${datebar}${compPills()}${sf}</div><div id="fxl">${body}</div>`}
function leaguesBlock(){
 return SectionHeader(t('Leagues'))+`<div class="lc">`+D.comps().map(c=>`<div class="lcard ${state.league===c.code?'on':''}" data-league="${c.code}" role="button" tabindex="0" aria-label="${c.n}">${badge(c.code,c.n)}<div><b>${c.n}</b><small>${c.c} &middot; ${c.season||'2026/27'}</small></div>${FavBtn('c:'+c.code,c.n)}</div>`).join('')+`</div>`}
function tableBlock(limit){
 const c=state.league,rows=D.table(c);
 return `<section class="card rv">${SectionHeader(D.cname(c)+' '+t('table'),limit?`<a class="btn ghost" href="#/leagues/${c}">${t('View Full Table')}</a>`:'')}`+(rows.length?Standings(c,rows,limit):Empty('No table for this competition','The Champions League table is not shown here yet.'))+`</section>`}
function recaps(){
 const ar=lang==='ar',out=[];
 for(const c of ['PL','PD','SA','BL1','FL1','CL']){
  const ms=D.matches().filter(m=>m.comp===c&&D.status(m).k==='ft'&&m.hs!=null&&m.as!=null).sort((a,b)=>b.t-a.t);
  if(!ms.length)continue;
  const last=ms[0].t,d0=new Date(last).toDateString();
  const day=ms.filter(m=>new Date(m.t).toDateString()===d0).sort((a,b)=>a.t-b.t);
  const goals=day.reduce((a,m)=>a+m.hs+m.as,0),top=day.slice().sort((a,b)=>(b.hs+b.as)-(a.hs+a.as))[0];
  const tb=D.table(c),n=D.cname(c),dt=new Intl.DateTimeFormat(loc(),{weekday:'long',day:'numeric',month:'long'}).format(last);
  const B=x=>`<bdi>${esc(x)}</bdi>`;let lines=[ar?`${day.length} مباراة، ${goals} أهداف.`:`${day.length} match${day.length>1?'es':''}, ${goals} goal${goals===1?'':'s'}.`];
  let topRow='';if(top&&top.hs+top.as>0)topRow=`<div class="mg2">${ar?'أكثر مباراة أهدافاً':'Most goals'}</div><ul class="rl"><li><span>${esc(top.home)}</span><b>${top.hs} - ${top.as}</b><span>${esc(top.away)}</span></li></ul>`;
  if(tb.length>1)lines.push(ar?`المتصدر الآن: ${B(tb[0].team)} برصيد ${tb[0].pts} نقطة، بفارق ${tb[0].pts-tb[1].pts} عن ${B(tb[1].team)}.`:`Table leader now: ${B(tb[0].team)} on ${tb[0].pts} points, ${tb[0].pts-tb[1].pts} ahead of ${B(tb[1].team)}.`);
  out.push({c,title:(ar?'آخر النتائج: ':'Latest results: ')+n,date:dt,lines,topRow,rows:day.map(m=>`<li><span>${esc(m.home)}</span><b>${m.hs} - ${m.as}</b><span>${esc(m.away)}</span></li>`).join('')});
 }
 return out}
function recapBlock(n){
 const r=recaps().slice(0,n||99);if(!r.length)return '';
 return SectionHeader(t('Match Recaps'))+`<div class="rcg">${r.map(x=>`<article class="card rc"><div class="nm2"><span class="tg">${esc(x.date)}</span></div><h3>${esc(x.title)}</h3><ul class="rl">${x.rows}</ul>${x.topRow}<p>${x.lines.join(' ')}</p></article>`).join('')}</div><p class="note" style="margin:8px 0 18px">${t('Recaps are generated automatically from football-data.org results and tables. Nothing is added by hand.')}</p>`}
function newsBlock(n){
 const cats=['All','Laws','Tactics','Egypt','Africa','Guides'];
 const l=D.GUIDES.filter(g=>state.newsCat==='All'||g[2]===state.newsCat).slice(0,n||99);
 return recapBlock(n?2:0)+SectionHeader(t('News & Guides'))+`<div class="pills" style="margin-bottom:14px">`+cats.map(c=>`<button class="pill ${state.newsCat===c?'on':''}" data-nc="${c}">${t(c==='All'?'All News':c)}</button>`).join('')+`</div>`+(l.length?`<div class="ng">${l.map((g,i)=>NewsCard(g,i===0,i%6)).join('')}</div>`:Empty('Nothing here yet',''))+`<p class="note" style="margin-top:12px">${t('These are original Koora Plus guides, not breaking news. We do not publish transfer or injury news until we have an official source for it.')}</p>`}
function panel(){
 const c=state.league,tb=D.table(c).slice(0,5),now=Date.now();
 const up=D.matches().filter(m=>D.status(m).k==='up').slice(0,4);
 const fresh=D.db().fetched_at;
 $('#panel').innerHTML=`<div class="card pc"><h3>${D.cname(c)}<a href="#/leagues/${c}" style="color:var(--lime);font-size:.8rem">${t('Full table')}</a></h3>${tb.map(r=>`<div class="pr"><span class="n">${r.pos}</span>${badge(r.tla,r.team,'sm')}<span>${esc(r.team)}</span><span class="v">${r.pts}</span></div>`).join('')||'<span class="note">No table.</span>'}</div>
 <div class="card pc"><h3>${t('Next matches')}</h3>${up.map(m=>`<div class="pr">${badge(m.htla,m.home,'sm')}<span>${esc(m.htla)} v ${esc(m.atla)}</span><span class="v" style="font-size:.78rem;color:var(--tx2)">${D.fmtDate(m.t)}</span></div>`).join('')}</div>
 <div class="card pc"><h3>${t('Data')}</h3><p class="note">${t('Real results and tables from football-data.org. Last updated')} ${new Date(fresh).toLocaleString(loc(),{dateStyle:'medium',timeStyle:'short'})}. ${t('Not a live feed.')}</p></div>`}
function render(){
 const r=route();shell();window.scrollTo({top:0});
 const sub=location.hash.split('/')[1];
 if(sub&&r==='leagues'&&D.COMP_META[sub])state.league=sub;
 if(r==='matches'&&sub&&/^\d+-\d+-\d+$/.test(sub))state.day=sub;
 if(r==='matches'&&sub==='up')state.filter='up';else if(r==='matches'&&sub==='fin')state.filter='ft';
 let h='';
 if(r==='live')h=liveBlock()+`<div>${fixturesBlock()}</div>`;
 else if(r==='matches')h=`<div>${fixturesBlock()}</div><div>${resultsBlock()}</div>`;
 else if(r==='leagues')h=`<div>${leaguesBlock()}</div>${tableBlock()}`;
 else if(r==='news')h=`<div>${newsBlock()}</div>`;
 else h=Hero()+`<div>${liveBlock()}</div><div>${resultsBlock()}</div><div>${fixturesBlock()}</div><div>${leaguesBlock()}</div>${tableBlock(8)}<div>${newsBlock(4)}</div>`;
 view.innerHTML=h;panel();reveal();document.title=t('Koora Plus')+' | '+t(r==='home'?'Home':r[0].toUpperCase()+r.slice(1));
}
function reveal(){if(location.search.includes('still')){view.querySelectorAll('.rv').forEach(e=>e.classList.add('in'));return}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -5% 0px'});view.querySelectorAll('.rv').forEach(e=>io.observe(e))}
function partial(){const f=$('#fxl');if(!f)return render();const y=scrollY;render();scrollTo(0,y)}
document.addEventListener('click',e=>{
 const t=e.target.closest('button,[data-league],a');if(!t)return;
 if(t.dataset.fav){e.preventDefault();toggleFav(t.dataset.fav);t.classList.add('pop');return}
 if(t.dataset.det!==undefined){const c=t.closest('.mc');const o=c.classList.toggle('open');t.setAttribute('aria-expanded',o);return}
 if(t.dataset.cg!==undefined){const g=t.closest('.cg');g.classList.toggle('shut');t.setAttribute('aria-expanded',!g.classList.contains('shut'));return}
 if(t.dataset.day){state.day=t.dataset.day;return partial()}
 if(t.dataset.flt){state.filter=t.dataset.flt;return partial()}
 if(t.dataset.comp){state.comp=t.dataset.comp;return partial()}
 if(t.dataset.favonly!==undefined){state.favOnly=!state.favOnly;return partial()}
 if(t.dataset.nc){state.newsCat=t.dataset.nc;return partial()}
 if(t.dataset.league){state.league=t.dataset.league;return partial()}
 if(t.id==='lang'){setLang(lang==='ar'?'en':'ar');location.reload();return}
 if(t.id==='col'){document.body.classList.toggle('col');localStorage.setItem('koora-col',document.body.classList.contains('col')?1:0);return}
 if(t.id==='sbtn'||t.id==='sq')return openSearch();
 if(t.id==='nbtn'){const d=$('#ndd'),o=d.classList.toggle('open');t.setAttribute('aria-expanded',o);return}
 if(!e.target.closest('#ndd'))$('#ndd')?.classList.remove('open');
});
document.addEventListener('keydown',e=>{if(e.target.dataset?.league&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.target.click()}});
document.addEventListener('favchange',()=>{shell();document.querySelectorAll('[data-fav]').forEach(b=>{const on=isFav(b.dataset.fav);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});if(state.favOnly)partial()});
addEventListener('hashchange',()=>loaded&&render());
addEventListener('scroll',()=>$('#top').classList.toggle('sc',scrollY>8),{passive:true});
// search
let sel=0;const rk=['koora-recent'];
function openSearch(){const s=$('#so');s.classList.add('open');$('#sq').focus();doSearch('')}
function closeSearch(){$('#so').classList.remove('open');$('#sq').blur()}
function items(q){q=q.toLowerCase();const out=[];
 D.comps().forEach(c=>{if(!q||c.n.toLowerCase().includes(q))out.push(['Competitions',c.n,c.c,'#/leagues/'+c.code])});
 const seen=new Set();D.matches().forEach(m=>{[[m.home,m.htla],[m.away,m.atla]].forEach(([n,t])=>{if(q&&n.toLowerCase().includes(q)&&!seen.has(t)){seen.add(t);out.push(['Teams',n,t,'#/matches'])}})});
 if(q)D.matches().filter(m=>(m.home+' '+m.away).toLowerCase().includes(q)).slice(0,6).forEach(m=>out.push(['Matches',m.home+' v '+m.away,D.fmtDate(m.t),'#/matches/'+D.dayKey(m.t)]));
 D.GUIDES.forEach(g=>{if(q&&t(g[1]).toLowerCase().includes(q))out.push(['News',t(g[1]),t(g[2]),'guides/'+g[0]+'.html'])});
 return out.slice(0,14)}
function doSearch(q){const it=items(q);sel=0;let last='';
 $('#sres').innerHTML=(q?'':`<div class="sg">${t('Suggestions')}</div>`)+(it.length?it.map((x,i)=>{const g=x[0]!==last?`<div class="sg">${t(x[0])}</div>`:'';last=x[0];return g+`<a class="sit ${i===0?'on':''}" href="${x[3]}" data-sres>${badge('',x[1],'sm')}<span>${esc(x[1])}</span><small>${esc(x[2])}</small></a>`}).join(''):`<div class="empty" style="margin:8px"><b>${t('No results')}</b><span>${t('Try a team, league or guide name.')}</span></div>`)}
$('#sq').addEventListener('input',e=>doSearch(e.target.value));
$('#sx').addEventListener('click',()=>{const q=$('#sq');q.value='';q.focus();doSearch('')});
$('#so').addEventListener('click',e=>{if(e.target.id==='so'||e.target.closest('[data-sres]'))closeSearch()});
addEventListener('keydown',e=>{const o=$('#so').classList.contains('open');
 if(e.key==='Escape'&&o)closeSearch();
 if((e.key==='/'&&!o&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))){e.preventDefault();openSearch()}
 if(o&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();const l=[...document.querySelectorAll('.sit')];if(!l.length)return;l[sel]?.classList.remove('on');sel=(sel+(e.key==='ArrowDown'?1:-1)+l.length)%l.length;l[sel].classList.add('on');l[sel].scrollIntoView({block:'nearest'})}
 if(o&&e.key==='Enter'){const a=document.querySelectorAll('.sit')[sel];if(a){location.href=a.getAttribute('href');closeSearch()}}});
if(localStorage.getItem('koora-col')==='1')document.body.classList.add('col');
// boot
const seen=sessionStorage.getItem('koora-loaded');const L=$('#loader');
async function boot(){
 let p=0;const pc=$('#pct'),iv=setInterval(()=>{p=Math.min(95,p+9);pc.textContent=p+'%'},110);const t0=performance.now();
 try{const db=await D.load();db.matches.forEach(m=>{if(m.hc)crests[m.htla]=m.hc;if(m.ac)crests[m.atla]=m.ac});Object.values(db.competitions).forEach(c=>c.table.forEach(r=>{if(r.crest)crests[r.tla]=r.crest}));loaded=true;render()}catch(err){view.innerHTML=`<div class="empty err"><b>${t('Could not load data')}</b><span>${t('Please check your connection and reload.')}</span><button class="btn" onclick="location.reload()">${t('Retry')}</button></div>`;loaded=false}
 const wait=seen?0:Math.max(0,1300-(performance.now()-t0));setTimeout(()=>{clearInterval(iv);pc.textContent='100%';L.classList.add('out');sessionStorage.setItem('koora-loaded',1);setTimeout(()=>L.remove(),550)},wait)}
if(seen)L.style.display='none';boot();

if(location.search.includes('chk'))setTimeout(()=>{document.title='OW '+document.documentElement.scrollWidth+'/'+innerWidth},3500);
if(location.search.includes('selftest'))setTimeout(async()=>{const r=[],w=ms=>new Promise(f=>setTimeout(f,ms)),ck=(n,v)=>r.push(n+':'+(v?'ok':'FAIL'));
 document.querySelector('[data-flt="ft"]').click();await w(50);ck('filterFinished',document.querySelectorAll('#fxl .fr').length>=0&&document.querySelector('[data-flt="ft"]').classList.contains('on'));
 document.querySelector('[data-day]:not(.on)').click();await w(50);ck('dateSelect',!!document.querySelector('.date.on'));
 document.querySelector('[data-comp="PL"]').click();await w(50);ck('compFilter',[...document.querySelectorAll('#fxl .nm')].every(x=>x.textContent==='Premier League'));
 document.querySelector('[data-flt="all"]').click();await w(50);document.querySelector('[data-cg]')?.click();ck('collapse',!!document.querySelector('.cg.shut')||!document.querySelector('.cg'));
 document.querySelector('[data-league="SA"]').click();await w(50);ck('leagueSwitch',document.querySelector('.card .sech h2').textContent.includes('Serie A'));
 document.querySelector('#sbtn').click();await w(50);const q=document.querySelector('#sq');q.value='arsen';q.dispatchEvent(new Event('input'));await w(50);ck('searchOpen',document.querySelector('#so').classList.contains('open'));ck('searchResults',document.querySelectorAll('.sit').length>0);
 dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));await w(50);ck('escClose',!document.querySelector('#so').classList.contains('open'));
 const fb=document.querySelector('[data-fav]');fb.click();await w(50);ck('favToggle',isFav(fb.dataset.fav)||document.querySelector('[data-fav].on'));
 document.querySelector('#nbtn').click();ck('notif',document.querySelector('#ndd').classList.contains('open'));
 location.hash='#/news';await w(100);ck('routeNews',!!document.querySelector('.ng'));document.querySelector('[data-nc="Laws"]').click();await w(50);ck('newsFilter',document.querySelectorAll('.nc').length===3);
 location.hash='#/matches';await w(100);const d=document.querySelector('[data-det]');if(d){d.click();ck('details',d.closest('.mc').classList.contains('open'))}
 localStorage.clear();document.title='ST '+r.join(' ')},3000);

$('#sq').placeholder=t('Search teams, competitions, matches, guides');$('#sx').setAttribute('aria-label',t('Search'));
document.querySelectorAll('.foot nav a').forEach(x=>x.textContent=t(x.textContent));
const fs=document.querySelectorAll('.foot>div>span');if(fs[0])fs[0].textContent=t('Data: football-data.org. Original guides by Koora Plus.');
document.querySelector('.foot .lg').innerHTML='<i></i>'+t('Koora')+'<b>'+t('Plus')+'</b>';
