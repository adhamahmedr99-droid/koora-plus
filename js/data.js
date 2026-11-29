// Data layer. Real data only: data/football.json is a snapshot from football-data.org (see fetched_at).
// To go live later, replace load() with a call to a server-side proxy. Never put an API key in this file.
import {t,loc} from './i18n.js';
let DB=null;
export const COMP_META={PL:{n:'Premier League',c:'England'},PD:{n:'La Liga',c:'Spain'},SA:{n:'Serie A',c:'Italy'},BL1:{n:'Bundesliga',c:'Germany'},FL1:{n:'Ligue 1',c:'France'},CL:{n:'Champions League',c:'Europe'}};
export async function load(){const r=await fetch('data/football.json',{cache:'no-cache'});if(!r.ok)throw new Error('Data unavailable');DB=await r.json();DB.matches.forEach(m=>{m.t=Date.parse(m.utc)});DB.matches.sort((a,b)=>a.t-b.t);return DB}
export const db=()=>DB;
export const matches=()=>DB.matches;
export const comps=()=>Object.keys(COMP_META).map(k=>({code:k,n:t(COMP_META[k].n),c:t(COMP_META[k].c),season:DB.competitions[k]?.season,hasTable:!!DB.competitions[k]?.table?.length}));
export const table=c=>DB.competitions[c]?.table||[];
// status shown to the user. The snapshot is not live, so LIVE/HT only appear if the data itself says so.
export function status(m,now=Date.now()){
 const s=m.status;
 if(s==='IN_PLAY')return{k:'live',l:'LIVE'};if(s==='PAUSED')return{k:'live',l:'HT'};
 if(s==='FINISHED'||s==='AWARDED')return{k:'ft',l:'FT'};
 if(s==='POSTPONED'||s==='SUSPENDED'||s==='CANCELLED')return{k:'pp',l:'POSTPONED'};
 if(m.t>now)return{k:'up',l:'UPCOMING'};
 return{k:'pp',l:'RESULT PENDING'}}
const cols=['#B9F43A','#65D8A1','#7fb3ff','#ffb84d','#ff8fa3','#c3a6ff','#5ee0e0','#f2e36b'];
export function color(s){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return cols[h%cols.length]}
export const fmtDate=x=>new Intl.DateTimeFormat(loc(),{weekday:'short',day:'numeric',month:'short'}).format(x);
export const fmtTime=x=>new Date(x).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'});
export const dayKey=x=>{const d=new Date(x);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
export const GUIDES=[
['read-league-table','How to read a league table','Guides','What each column means: played, won, drawn, lost, goals and goal difference.'],
['offside-rule','The offside rule, simply explained','Laws','The rule behind the most argued moment in every match.'],
['var-explained','VAR: how video review works','Laws','What the video assistant referee can and cannot check.'],
['formations','Formations: 4-4-2, 4-3-3 and more','Tactics','How to read the numbers that describe a team shape.'],
['cairo-derby','The Cairo derby: Al Ahly vs Zamalek','Egypt','A guide to the biggest fixture in Egyptian football.'],
['caf-champions-league','CAF Champions League','Africa','The continental competition and where Egyptian clubs fit.'],
['football-positions','Player positions','Guides','From goalkeeper to striker, and what each role does.'],
['cards-rules','Yellow and red cards','Laws','When a card is shown and what the punishment is.'],
['egypt-national-team','Egypt at the Africa Cup of Nations','Egypt','A short introduction to the national team.'],
['follow-matches','How to follow matches legally','Guides','Official broadcasters and platforms, and how to avoid pirate sites.']];

export const cname=c=>t(COMP_META[c].n),ccty=c=>t(COMP_META[c].c);
