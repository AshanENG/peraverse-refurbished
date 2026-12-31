"""Run only on an exclusive disposable demo. Resets synthetic data."""
import os
if os.getenv('DISPOSABLE_DEMO')!='yes' or not __debug__:
 raise SystemExit('Requires DISPOSABLE_DEMO=yes and Python assertions')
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

def deny(token='',code=401):
 call('navigation',token=token,status=code)
 call('navigation',{},'PUT',token,status=code)
run('reset')
admin={'email':'demo@example.invalid','password':'DemoOnly-227'}
call('auth/login',dict(admin,password='wrong'),status=401)
a=call('auth/login',admin)['token']
deny()
call('export/attendance/pdf/1',status=401)
call('auth/approve/1',status=404)
call('organizers/1',{},'DELETE',a,404)
staff=dict(admin,email='staff@example.invalid',fname='Demo',lname='Staff')
call('auth/register',staff,status=201)
call('auth/login',staff,status=403)
member=call('organizers',token=a)[-1]
assert 'password_hash' not in member
path='organizers/'+str(member['organizer_id'])
call(path,dict(member,status='approved'),'PUT',a)
s=call('auth/login',staff)['token']
call('organizers',token=s,status=403)
deny(s,403)
call('export/attendance/json/1',token=s)
call(path,dict(member,status='rejected'),'PUT',a)
deny(s)
call(path,{},'DELETE',a)
guest=dict(admin,email='guest@example.invalid',name='Demo Visitor')
call('account/register',dict(guest,email='invalid'),status=400)
call('account/register',guest,status=201)
call('account/register',guest,status=409)

deny(call('account/login',guest)['token'])
print('PASS L01 anonymous, reader, revoked and visitor')
def read():return call('navigation',token=a)
g=read()
def put(op,status=200):
 global g
 result=call('navigation',dict(version=g['version'],**op),'PUT',a,status)
 if status==200:
  assert result==read()
  g=result
 else: assert g==read()
original=g
call('navigation',dict(version=0,type='remove',id=0),'PUT',a,409)
put(dict(type='remove',id=92),422)
put(dict(type='venue',id='B20',node=38,label='',zone=2),422)
assert max(n['id'] for n in g['nodes'])==97
print('Starting revision',g['version'],flush=True)
put({'type':'add','from':0,'lat':7.253123,'lng':80.591111})
put(dict(type='move',id=98,lat=7.253124,lng=80.591112))
for action in ['link','bend','unlink']:
 put({'type':action,'from':98,'to':1,'via':[[7.253,80.591]]})
put(dict(type='remove',id=98))
for node in [None,93,92]:
 put(dict(type='venue',id='B20',node=node,label='',zone=2))
 v=next(x for x in call('venues',port=3036) if x['id']=='B20')
 assert v['routable']==(node is not None) and 'node' not in v
assert all(g[key]==original[key] for key in ('nodes','edges','venues'))
for action in ('peak','normal'):
 run(action)
 assert g==read()
print('PASS L02 graph writes, readback, conflict, restoration, traffic isolation')
event=dict(event_name='Demo tour',building_id='B13',starts='11:00',ends='12:00',description='Test tour',category='Design')
call('events',event,port=3036,status=405)
call('events',dict(event,ends='10:00'),token=a,status=400)
eid=call('events',event,token=a)['event_id']
path='events/'+str(eid)
assert call(path,port=3036)['location']=='Drawing Office 2'
call(path,dict(event,building_id='B20'),'PUT',a)
assert any(row['buildingId']=='B20' for row in call('search?query=Demo%20tour',port=3036)['results'])
assert call(path,port=3036)['building_id']=='B20'
call(path,{},'DELETE',a)
call(path,port=3036,status=404)
print('PASS L03 venue change across services')
