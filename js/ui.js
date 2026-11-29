import {color,status,fmtTime,fmtDate,dayKey,COMP_META,cname,ccty} from './data.js';
import {t} from './i18n.js';
export const crests={};
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const ic=(n,c='')=>`<svg class="ico ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
// favorites (local only)
const FK='koora-fav';let fav=new Set(JSON.parse(localStorage.getItem(FK)||'[]'));
export const isFav=k=>fav.has(k);
export function toggleFav(k){fav.has(k)?fav.delete(k):fav.add(k);localStorage.setItem(FK,JSON.stringify([...fav]));document.dispatchEvent(new Event('favchange'))}
export const favs=()=>[...fav];
export const badge=(tla,name,cls='')=>{const cr=crests[tla];return `<span class="badge ${cls} ${cr?'cr':''}" style="--c:${color(name)}" aria-hidden="true">${esc(tla||name.slice(0,3).toUpperCase())}${cr?`<img src="${esc(cr)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.remove('cr');this.remove()">`:''}</span>`};
export const FavBtn=(k,label)=>`<button class="fv ${isFav(k)?'on':''}" data-fav="${esc(k)}" aria-pressed="${isFav(k)}" aria-label="${t('Favorites')} ${esc(label)}">${ic('star')}</button>`;
export const SectionHeader=(t,extra='',count)=>`<div class="sech"><h2>${t}${count!=null?`<span class="cnt">${count}</span>`:''}</h2>${extra}</div>`;
export function MatchCard(m,i=0){
 const st=status(m),done=st.k==='ft',up=st.k==='up',cn=cname(m.comp)||m.comp;
 const mid=done||st.k==='live'?`<div class="ms">${m.hs??0}<span style="color:var(--tx2);font-weight:400"> : </span>${m.as??0}</div>`:`<div class="ms t">${up?fmtTime(m.t):'-'}<small>${up?t('kick-off'):t('no score yet')}</small></div>`;
 const win=done?(m.hs>m.as?m.home:m.hs<m.as?m.away:null):null;
 return `<article class="mc rv" style="--i:${i%6}" data-id="${m.id}"><div class="mt"><span>${esc(cn)} &middot; ${m.md?t('MD')+' '+m.md:''}</span><span class="st ${st.k}">${t(st.l)}</span></div>
 <div class="mm"><div class="tm">${badge(m.htla,m.home)}<b>${esc(m.home)}</b></div>${mid}<div class="tm">${badge(m.atla,m.away)}<b>${esc(m.away)}</b></div></div>
 <div class="mb"><span>${fmtDate(m.t)} &middot; ${fmtTime(m.t)}</span><span style="display:flex;gap:4px;align-items:center">${FavBtn('t:'+m.htla,m.home)}<button class="fv" data-det aria-expanded="false" aria-label="${t('Matches')}">${ic('chev')}</button></span></div>
 <div class="det"><span><b>${t('Competition:')}</b> ${esc(cn)}</span><span><b>${t('Date:')}</b> ${fmtDate(m.t)}, ${fmtTime(m.t)} (${t('your time')})</span><span><b>${t('Status:')}</b> ${t(st.l)}${win?' &middot; '+esc(win)+' '+t('won'):done?' &middot; '+t('draw'):''}</span><span style="color:var(--tx2)">${t('Possession and shot stats are not in the free data feed, so we do not show them.')}</span></div></article>`}
export function FixtureGroup(code,list){
 const cm={n:cname(code),c:ccty(code)};
 return `<section class="cg rv"><button class="cgh" data-cg aria-expanded="true">${ic('trophy')}<span class="nm">${esc(cm.n)}</span><small>${cm.c}</small>${ic('chev','ch')}</button><div class="cgb">${list.map(m=>{const st=status(m);const sc=st.k==='ft'||st.k==='live'?`${m.hs} - ${m.as}`:'v';return `<div class="fr"><span class="t">${st.k==='up'?fmtTime(m.t):t(st.l)}</span><span class="h">${esc(m.home)}</span><span class="s">${sc}</span><span>${esc(m.away)}</span></div>`}).join('')}</div></section>`}
export function Standings(code,rows,limit){
 const n=rows.length,r=limit?rows.slice(0,limit):rows;
 const z=p=>code==='CL'?'':p<=4?'cl':p<=6&&(code==='PL'||code==='PD'||code==='SA'||code==='BL1')?'el':p>n-3?'rl':'';
 return `<div class="tw"><table><thead><tr><th>#</th><th class="l">${t('Club')}</th><th>${t('P')}</th><th>${t('W')}</th><th>${t('D')}</th><th>${t('L')}</th><th>${t('GF')}</th><th>${t('GA')}</th><th>${t('GD')}</th><th>${t('Pts')}</th></tr></thead><tbody>${r.map(x=>`<tr class="${isFav('t:'+x.tla)?'favr':''}"><td><span class="z ${z(x.pos)}"></span>${x.pos}</td><td class="l team">${badge(x.tla,x.team,'sm')}<span>${esc(x.team)}</span></td><td>${x.p}</td><td>${x.w}</td><td>${x.d}</td><td>${x.l}</td><td>${x.gf}</td><td>${x.ga}</td><td>${x.gd>0?'+':''}${x.gd}</td><td class="pts">${x.pts}</td></tr>`).join('')}</tbody></table></div><div class="leg"><span><i style="background:var(--lime)"></i>${t('Top 4')}</span><span><i style="background:var(--mint)"></i>${t('Europa places')}</span><span><i style="background:#c9534f"></i>${t('Bottom 3')}</span></div>`}
export const Empty=(a,b)=>`<div class="empty"><b>${t(a)}</b><span>${t(b)}</span></div>`;
export const NewsCard=(g,feat,i)=>`<a class="nc rv ${feat?'feat':''}" style="--i:${i}" href="guides/${g[0]}.html"><div class="im" style="--c:${color(g[2]+g[0])}33"></div><div class="nb"><div class="nm2"><span class="tg">${esc(t(g[2]))}</span><span>${t('Koora Plus')}</span></div><h3>${esc(t(g[1]))}</h3><p>${esc(t(g[3]))}</p></div></a>`;
