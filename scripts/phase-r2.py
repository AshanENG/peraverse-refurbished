"""Supplemental browser checks. Requires exclusive clean synthetic seed, running launcher."""
import json, os, sys, subprocess
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

if not __debug__ or os.getenv('DISPOSABLE_DEMO')!='yes':
    raise SystemExit('Only for exclusive disposable test state with assertions enabled')
mode=sys.argv[1]
out=Path(os.environ['R2_SHOTS']) if os.getenv('R2_SHOTS') else None
base='http://localhost:5173'
admin=dict(email='demo@example.invalid',password='DemoOnly-227')
errors=[]
frames=[]
def check_clearance():
    p.wait_for_timeout(750)  # Let Leaflet finish SVG transforms before measuring.
    search=p.locator('.map-search-input:visible').first.bounding_box()
    end=p.locator('.leaflet-route-pane path').last.bounding_box()
    assert end['y']>search['y']+search['height'],(end,search)
def shot(name):
    p.wait_for_timeout(750)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),name
    if out:
        dest=out/(name+'.png')
        assert not dest.exists()
        p.screenshot(path=dest)
def req(path,data=None,method=None,key=None,status=200):
    r=api.fetch('/api/'+path,data=data,method=method or ('POST' if data else 'GET'),
                headers={'Authorization':'Bearer '+(token if key is None else key)})
    assert r.status==status,(path,r.status)
    if status==200:return r.json()
def session(auth='',visitor=''):
    p.goto(base)
    p.evaluate('''([a,v])=>{sessionStorage.clear();if(a)sessionStorage.setItem('authToken',a);
        if(v)sessionStorage.setItem('visitorToken',v)}''',[auth,visitor])
def see(text):
    expect(p.get_by_text(text,exact=False).first).to_be_visible()
def route(svg,node):
    expect(p.locator('#map #'+svg+'.st0')).to_have_count(1)
    frames.clear()
    p.locator('[aria-label=Navigate]').click()
    expect(p.locator('.leaflet-route-pane path')).to_have_count(3,timeout=15000)
    assert frames and frames[-1]['path'][-1]==node
    check_clearance()
    n=next(n for n in g['nodes'] if n['id']==node)
    assert frames[-1]['routeCoords'][-1]==[n['lat'],n['lng']]
    assert p.locator('.leaflet-route-pane path').nth(1).evaluate('el=>el.getTotalLength()')>30
def frame(data):
    if isinstance(data,str) and data.startswith('43') and '"routeCoords"' in data:
        frames.append(json.loads(data[data.index('['):])[0]['route'])
def mapping(node,label='',status=200,version=None):
    global g
    old=g
    result=req('navigation',dict(type='venue',id='B20',label=label,node=node,zone=2,
        version=version if version is not None else g['version']),method='PUT',status=status)
    g=req('navigation')
    assert g==(result if status==200 else old)
def replay(action):
    subprocess.run(['node','demo/run.cjs',action],check=True)
    assert req('navigation')==g
    p.goto(base+'/map?venue=B20')
    route('b20',93)
def editor():
    p.goto(base+'/dashboard/navigation')
    see('Loaded saved revision')
    p.get_by_role('button',name='Building editor').click()
def restrictions():
    staff=dict(admin,email='r2-reader@example.invalid',fname='Demo',lname='Reader')
    visitor=dict(admin,email='r2-visitor@example.invalid',name='Demo Visitor')
    req('account/register',visitor,status=201)
    v=req('account/login',visitor)['token']
    req('account',dict(visitor,preferences=['Design']),'PUT',v)
    for user in ('',v):
        session(visitor=user)
        p.goto(base+'/dashboard/navigation')
        p.locator('input[type=password]').wait_for()
        assert not p.locator('.navigation-panel').count()
    req('auth/register',staff,status=201)
    member=req('organizers')[-1]
    path='organizers/'+str(member['organizer_id'])
    req(path,dict(member,status='approved'),'PUT')
    reader=req('auth/login',staff)['token']
    session(reader)
    p.goto(base+'/dashboard/navigation')
    p.wait_for_url('**/dashboard/overview')
    assert not p.locator('.navigation-panel,a[href="/dashboard/navigation"]').count()
    req(path,dict(member,status='rejected'),'PUT')
    with p.expect_response(lambda r:r.url.endswith('/api/auth/session') and r.status==401):
        p.goto(base+'/dashboard/navigation')
    p.wait_for_function("!sessionStorage.getItem('authToken')")
    assert not p.locator('.navigation-panel').count()
    req(path,{},'DELETE')
    session(visitor=v)
    p.goto(base+'/events/recommended')
    p.locator('a[href^="/map?venue=B13"]').first.click()
    route('b13',20)
    session(token)
    p.goto(base+'/dashboard/events')
    def change(venue):
        p.locator('article').filter(has_text='Campus Robotics').get_by_text('Edit').click()
        p.locator('select[name=building_id]').select_option(venue)
        with p.expect_response(lambda r:'/api/events/' in r.url and r.request.method=='PUT') as saved:
            p.get_by_role('button',name='Save event').click()
        assert saved.value.ok
        return saved.value.json()['event_id']
    eid=change('B6')
    p.goto(base+f'/map?venue=B20&event={eid}')
    see('This event changed')
    assert not p.locator('[aria-label=Navigate]').count()
    p.goto(base+f'/events/{eid}')
    p.locator('a[href^="/map?venue=B6"]').click()
    route('b6',15)
    p.goto(base+'/dashboard/events')
    change('B20')
    print('PASS M02 role UI, recommendations, venue move, stale link and detail')
def responsive():
    for w,h in [(390,844),(768,1024),(1366,768),(1920,1080)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.goto(base+'/map?venue=B10')
        route('b10',95)
        shot('library-'+str(w))
    p.goto(base+'/map')
    p.locator('#map svg').first.wait_for()
    assert not p.locator('[aria-label=Navigate]').count()
    p.goto(base+'/map?venue=B17')
    see('No verified route')
    expect(p.locator('[aria-label=Navigate]')).to_be_disabled()
    for query in ['venue=B2&venue=B6','venue=bad','location=!!!']:
        p.goto(base+'/map?'+query)
        p.get_by_text('Retry',exact=True).wait_for()
        assert not p.locator('[aria-label=Navigate]').count()
    old=g['version']
    mapping(92,'Workshop')
    p.goto(base+'/map?location=Workshop')
    see('Ambiguous location')
    mapping(93,status=409,version=old)
    mapping(92)
    p.get_by_text('Retry',exact=True).click()
    route('b2',38)
    editor()
    p.on('dialog',lambda d:d.accept() if d.message=='Save this building mapping for visitors?' else d.dismiss())
    p.locator('select[name=node]').select_option('38')
    p.get_by_text('Save assignment',exact=True).click()
    see('without another assignment')
    assert req('navigation')==g
    p.locator('.campus-graph .leaflet-control-zoom-in').click()
    p.wait_for_timeout(600)
    box=p.locator('.campus-graph').bounding_box()
    p.mouse.move(box['x']+100,box['y']+150)
    p.mouse.down()
    p.mouse.move(box['x']+190,box['y']+200,steps=14)
    p.mouse.up()
    p.wait_for_timeout(800)
    assert p.locator('.campus-graph .leaflet-map-pane').evaluate("el=>el.style.transform")!='translate3d(0px, 0px, 0px)'
    print('PASS M03 responsive, unavailable, invalid, ambiguous, retry, stale write, conflict, zoom and pan')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-proxy-server'])
    api=pw.request.new_context(base_url='http://127.0.0.1:5000')
    token=req('auth/login',admin,key='')['token']
    g=req('navigation')
    assert (len(g['nodes']),len(g['edges']),len(g['venues']),sum(v['node'] is not None for v in g['venues']))==(98,105,34,23)
    p=browser.new_page(viewport=dict(width=1920,height=1080),service_workers='block')
    p.route('**/*',lambda r:r.continue_() if urlparse(r.request.url).hostname in ('localhost','127.0.0.1') else r.abort())
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('websocket',lambda ws:ws.on('framereceived',frame))
    p.set_default_timeout(12000)
    session(token)
    if mode=='before':
        mapping(93)
        replay('normal')
        replay('peak')
        print('M01 saved revision',g['version'])
    elif mode=='after':
        assert g['version']==int(sys.argv[2])
        editor()
        see('B20 → b20 → 93')
        shot('persisted-editor')
        p.goto(base+'/map?venue=B20')
        route('b20',93)
        shot('persisted-route')
        replay('normal')
        mapping(92)
        p.goto(base+'/map?venue=B20')
        route('b20',92)
        print('PASS M01 restarted, replayed and restored')
    elif mode=='roles':restrictions()
    elif mode=='views':responsive()
    else:raise ValueError(mode)
    assert not errors,errors
    browser.close()
