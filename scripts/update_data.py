"""Daily data update. Reads the football-data.org key from the FD_KEY environment variable (a repo secret).
The key is never written to any file. Output: data/football.json"""
import json,os,time,urllib.request,datetime
K=os.environ['FD_KEY']
def g(p):
    err=None
    for i in range(3):
        try:
            r=urllib.request.Request('https://api.football-data.org/v4/'+p,headers={'X-Auth-Token':K})
            return json.load(urllib.request.urlopen(r,timeout=30))
        except Exception as e:
            err=e;time.sleep(10)
    raise SystemExit('fetch failed: '+p+' '+str(err))
comps=['PL','PD','SA','BL1','FL1','CL']
today=datetime.datetime.utcnow().date()
f=(today-datetime.timedelta(days=3)).isoformat();t=(today+datetime.timedelta(days=7)).isoformat()
out={'fetched_at':datetime.datetime.utcnow().isoformat()+'Z','source':'football-data.org','competitions':{},'matches':[]}
for c in comps:
    s=g(f'competitions/{c}/standings');time.sleep(7)
    tab=s['standings'][0]['table']
    out['competitions'][c]={'name':s['competition']['name'],'area':s['area']['name'],'season':s['season']['startDate'][:4]+'/'+s['season']['endDate'][2:4],'matchday':s['season'].get('currentMatchday'),
     'table':[{'pos':r['position'],'team':r['team']['shortName'] or r['team']['name'],'tla':r['team']['tla'],'crest':r['team'].get('crest'),'p':r['playedGames'],'w':r['won'],'d':r['draw'],'l':r['lost'],'gf':r['goalsFor'],'ga':r['goalsAgainst'],'gd':r['goalDifference'],'pts':r['points']} for r in tab] if c!='CL' else []}
m=g(f'matches?dateFrom={f}&dateTo={t}&competitions={",".join(comps)}')
for x in m.get('matches',[]):
    out['matches'].append({'id':x['id'],'comp':x['competition']['code'],'utc':x['utcDate'],'status':x['status'],'minute':x.get('minute'),'md':x.get('matchday'),
     'home':x['homeTeam']['shortName'] or x['homeTeam']['name'],'htla':x['homeTeam']['tla'],'hc':x['homeTeam'].get('crest'),'away':x['awayTeam']['shortName'] or x['awayTeam']['name'],'atla':x['awayTeam']['tla'],'ac':x['awayTeam'].get('crest'),
     'hs':x['score']['fullTime']['home'],'as':x['score']['fullTime']['away']})
if len(out['matches'])<5 or not out['competitions']['PL']['table']: raise SystemExit('data looks empty, keeping old file')
json.dump(out,open('data/football.json','w'),ensure_ascii=False)
print('ok',len(out['matches']))
