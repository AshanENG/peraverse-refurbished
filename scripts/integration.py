"""Requires isolated local demo, pdftotext and Python 3. Resets demo twice."""
import csv,io,subprocess,math
import urllib.request,urllib.error,json
from types import SimpleNamespace
client=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def run(action):
 subprocess.run(['node','demo/run.cjs',action],check=True)
def call(path,data=None,method=None,token='',status=200,port=5000,raw=False):
 req=urllib.request.Request(f'http://127.0.0.1:{port}/api/'+path,method=method,data=json.dumps(data).encode() if data is not None else None,headers={'Authorization':'Bearer '+token,'Content-Type':'application/json'})
 try: response=client.open(req,timeout=15)
 except urllib.error.HTTPError as error: response=error
 content=response.read()
 r=SimpleNamespace(status_code=response.code,headers=response.headers,content=content,text=content.decode(errors='replace'),json=lambda:json.loads(content))
 assert r.status_code==status,(path,r.status_code,status)
 if raw:return r
 if status in (200,201):return r.json()
def ok(n,what): print('PASS H%02d'%n,what,flush=True)
run('reset')
admin={'email':'demo@example.invalid','password':'DemoOnly-227'}
call('auth/login',dict(admin,password='wrong'),status=401)
a=call('auth/login',admin)['token']
call('organizers',status=401)
call('export/attendance/pdf/1',status=401)
call('auth/approve/1',status=404)
call('organizers/1',{},'DELETE',a,404)
ok(1,'Admin login, denial and protected administrator')
staff=dict(admin,email='staff@example.invalid',fname='Demo',lname='Staff')
call('auth/register',staff,status=201)
call('auth/login',staff,status=403)
member=call('organizers',token=a)[-1]
assert 'password_hash' not in member
path='organizers/'+str(member['organizer_id'])
call(path,dict(member,status='approved'),'PUT',a)
s=call('auth/login',staff)['token']
call('organizers',token=s,status=403)
call('events',{},token=s,status=403)
call('export/attendance/json/1',token=s)
call(path,dict(member,status='rejected'),'PUT',a)
call('auth/session',token=s,status=401)
call(path,{},'DELETE',a)
ok(2,'Registration, approval, reader permissions, revocation and removal')
event=dict(event_name='Demo tour',building_id='B13',starts='11:00',ends='12:00',description='Test tour',category='Design')
call('events',event,port=3036,status=405)
call('events',dict(event,ends='10:00'),token=a,status=400)
eid=call('events',event,token=a)['event_id']
path='events/'+str(eid)
assert call(path,port=3036)['location']=='Drawing Office 2'
call(path,dict(event,building_id='B20'),'PUT',a)
assert any(row['buildingId']=='B20' for row in call('search?query=Demo%20tour',port=3036)['results'])
assert call(path,port=3036)['location']=='Department of Computer Engineering'
call(path,{},'DELETE',a)
call(path,port=3036,status=404)
ok(3,'Single event writer, validation, creation, move and deletion visible on 3036')
for n,status in [(2,404),(210,200),(200,200)]:
 call('buildings/B13',{'building_capacity':n},'PUT',a,status)
 if status==200:
  assert call('buildings/B13')['building_capacity']==n
  assert call('building/B13',port=3036)['building_capacity']==n
  assert next(b['capacity'] for b in call('crowd') if b['buildingId']=='B13')==n
ok(4,'Capacity guard, propagation and rollback')
guest=dict(admin,email='guest@example.invalid',name='Demo Visitor')
call('account/register',dict(guest,email='invalid'),status=400)
call('account/register',guest,status=201)
call('account/register',guest,status=409)
v=call('account/login',guest)['token']
call('events',event,token=v,status=401)
call('account',token=a,status=401)
call('account',dict(guest,preferences=['Design']),'PUT',v)
assert call('account',token=v)['preferences']==['Design']
for enabled in [True,True,False]:
 assert call('account/interests/1',{'interested':enabled},'PUT',v)['interested_count']==int(enabled)
 assert call('events/1',port=3036)['interested_count']==int(enabled)
ok(5,'Visitor account isolation, preferences and idempotent interest totals')
for rating in (4,5):
 call('account/feedback/1',dict(rating=rating,comment='Synthetic review'),'PUT',v)
assert [r['rating'] for r in call('feedback',token=a)]==[5]
for kind in ['memories','notifications']:
 post=dict(title='Demo news',message='Exhibition update')
 call(kind,post,token=v,status=401)
 key=call(kind,post,token=a)['id']
 assert call(kind)[0]['id']==key
 call(kind+'/'+str(key),{},'DELETE',a)
 assert all(r['id']!=key for r in call(kind))
memory=call('account/memories',dict(title='A demo',message='Test note'),token=v)['id']
assert all(r['id']!=memory for r in call('memories'))
call('moderation',token=v,status=401)
assert call('moderation',token=a)[0]['status']=='pending'
for state in ['approved','rejected']:
 call('moderation/'+str(memory),dict(status=state),'PUT',a)
 if state=='approved':
  for vote in [1,1,-1]:
   call(f'account/memories/{memory}/vote',dict(vote=vote),'PUT',v)
   assert call('memories')[0]['score']==vote
 else:assert all(r['id']!=memory for r in call('memories'))
ok(6,'Feedback updates and local bulletin lifecycle')
def report(fmt,day=1,query='?buildingId=B13',status=200):
 return call(f'export/attendance/{fmt}/{day}'+query,token=a,status=status,raw=True)
for fmt in ['csv','pdf']:
 report(fmt,2,status=204)
 report(fmt,query='?buildingId=B99',status=400)
report('txt',status=400)
ok(7,'Empty report and invalid filters')
for i,(action,active,visits) in enumerate([('normal',62,66),('peak',182,186),('crowded',182,186),('arrivals',72,76),('departures',62,76),('participation',62,66)]):
 run(action)
 feed=call('crowd')
 rows=report('json',query='').json()
 assert len(feed)==34 and sum(b['currentCount'] for b in feed)==sum(r['active'] for r in rows)
 assert int(call('analytics/total-checkins?buildingId=B13')['total_checkins'])==active
 assert call('analytics/total-visitors?buildingId=B13')['total_visitors']==visits
 assert call('building-history/Drawing%20Office%202')[-1]['current_count']==active
 assert call('events/2',port=3036)['participants']==(12 if action=='participation' else 0)
 assert sum(r['participants'] for r in call('events',token=a))==(12 if action=='participation' else 0)
 result=report('csv')
 assert result.headers['Content-Type'].startswith('text/csv') and 'attachment' in result.headers['Content-Disposition']
 row,=csv.DictReader(io.StringIO(result.text))
 assert (row['building'],int(row['visits']),int(row['active']))==('B13',visits,active)
 pdf=report('pdf')
 assert pdf.headers['Content-Type']=='application/pdf' and 'attachment' in pdf.headers['Content-Disposition']
 body=subprocess.check_output(['pdftotext','-','-'],input=pdf.content).decode()
 assert 'B13' in body and 'Visits '+str(visits) in body and 'Active '+str(active) in body and 'B20' not in body,body
 for b in call('estimates'):
  series=b['samples']
  assert len(series)==37 and series[-1]==next(x['currentCount'] for x in feed if x['buildingId']==b['building_id'])
  avg=sum(series[:12])/12
  for x in series[12:]:prev,avg=avg,(2*x+11*avg)/13
  assert b['estimate']==max(0,math.floor(avg+(avg-prev)/4+.5))
 ok(8+i,f'{action} B13 {active} active / {visits} visits, CSV, PDF, history, EMA for all buildings')
run('reset')
call('auth/session',token=a,status=401)
call('account',token=v,status=401)
assert len(call('events',port=3036))==4
ok(14,'Reset clears accounts, active sessions and simulated participation')
