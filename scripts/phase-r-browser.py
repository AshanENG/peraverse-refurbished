"""Use an exclusive seeded disposable demo only. Capture to fresh folders."""
import os, json, shutil, hashlib, subprocess
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

if os.getenv('DISPOSABLE_DEMO')!='yes' or not __debug__:
    raise SystemExit('Requires DISPOSABLE_DEMO=yes and Python assertions')
capture=os.getenv('CAPTURE')=='1'
out=Path('showcase/phase-r')/os.getenv('RUN_ID','take-01')
if not out.name.startswith(('take-','r2-take-')) or out.parent!=Path('showcase/phase-r'):
    raise SystemExit('Use RUN_ID=take-NN')
if capture:
    assert shutil.which('ffprobe') and shutil.which('ffmpeg')
    out.mkdir(parents=True,exist_ok=False)
    for sub in ('screenshots','recordings','clips'):
        (out/sub).mkdir()
base='http://localhost:5173'
size=dict(width=1920,height=1080)
errors=[]
routes=[]
def incoming(frame):
    if isinstance(frame,str) and frame.startswith('43') and '"routeCoords"' in frame:
        routes.append(json.loads(frame[frame.index('['):])[0]['route'])
def click(item):
    item.scroll_into_view_if_needed()
    item.hover()
    if capture:p.wait_for_timeout(450)
    item.click()
def open_page(name,admin=False):
    viewport=dict(width=390,height=844) if name=='mobile' else size
    options=dict(record_video_dir=out/'raw',record_video_size=viewport) if capture else {}
    ctx=browser.new_context(viewport=viewport,timezone_id='UTC',service_workers='block',**options)
    ctx.route('**/*',lambda r:r.continue_() if urlparse(r.request.url).hostname in ('localhost','127.0.0.1') else r.abort())
    if admin:
        ctx.add_init_script("if(location.origin==='http://localhost:5173')sessionStorage.setItem('authToken',"+json.dumps(token)+")")
    page=ctx.new_page()
    page.on('websocket',lambda ws:ws.on('framereceived',incoming))
    page.on('console',lambda m:errors.append(m.text[:120]) if m.type=='error' else None)
    page.set_default_timeout(12000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(str(r.status)) if r.status>=400 else None)
    page.on('dialog',lambda d:d.accept() if d.message in ('Save this building mapping for visitors?','Move node and update attached geometry?','Replace intermediate points?','Remove this connection?','Delete node and its remaining link?') else d.dismiss())
    return page
def finish(p,name):
    video=p.video
    p.context.close()
    if capture:
        video.save_as(out/(('clips' if name.startswith('C') else 'recordings')+'/'+name+'.webm'))
        video.delete()
def check_clearance():
    p.wait_for_timeout(750)  # Let Leaflet finish SVG transforms before measuring.
    search=p.locator('.map-search-input:visible').first.bounding_box()
    end=p.locator('.leaflet-route-pane path').last.bounding_box()
    assert end['y']>search['y']+search['height'],(end,search)
def shot(name):
    p.mouse.move(1,1)
    p.wait_for_timeout(1700 if capture else 350)
    if capture:p.screenshot(path=out/'screenshots'/(name+'.png'))
def button(text):click(p.get_by_role('button',name=text,exact=True))
def selected(key):
    expect(p.locator('#map #'+key+'.st0')).to_have_count(1)
    expect(p.locator('.iem-title').first).to_be_visible()
    expect(p.locator('.leaflet-route-pane path')).to_have_count(0)
def navigate(node=92):
    routes.clear()
    button('Navigate')
    expect(p.locator('.leaflet-route-pane path')).to_have_count(3,timeout=15000)
    assert routes and routes[-1]['path'][-1]==node
    check_clearance()
    target=next(n for n in start['nodes'] if n['id']==node)
    points=routes[-1]['routeCoords']
    assert points[-1]==[target['lat'],target['lng']] and len(points)>2
    line=p.locator('.leaflet-route-pane path').nth(1)
    assert line.evaluate('(line)=>line.getTotalLength()')>30
    end=p.locator('.leaflet-route-pane path').last.bounding_box()
    assert end and 0<end['x']<p.viewport_size['width'] and 0<end['y']<p.viewport_size['height'],end
    print('Verified rendered route',node,len(points),'points',flush=True)
def graph():
    response=api.get('/api/navigation',headers={'Authorization':'Bearer '+token})
    assert response.ok
    return response.json()
def site(g):return next(v for v in g['venues'] if v['id']=='B20')
def save(n):
    p.locator('select[name=node]').select_option(str(n))
    with p.expect_response(lambda r:r.url.endswith('/api/navigation') and r.request.method=='PUT') as saved:
        button('Save assignment')
    assert saved.value.ok and site(saved.value.json())['node']==n
    expect(p.get_by_text('B20 → b20 → '+str(n),exact=True)).to_be_visible()
    button('Test saved route')
    expect(p.get_by_text('Simulated route to B20 · node '+str(n),exact=True)).to_be_visible(timeout=15000)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-proxy-server'])
    api=pw.request.new_context(base_url='http://127.0.0.1:5000')
    token=api.post('/api/auth/login',data=dict(email='demo@example.invalid',password='DemoOnly-227')).json()['token']
    start=graph()
    assert site(start)['node']==92 and all(v['node']!=93 for v in start['venues'])
    print('Initial graph revision',start['version'],flush=True)
    p=open_page('A')
    p.goto(base+'/events')
    link=p.locator('a[href^="/map?venue=B20&event="]').first
    link.wait_for()
    shot('01-list')
    click(link)
    selected('b20')
    shot('02-selected')
    navigate()
    shot('03-route')
    finish(p,'A-visitor')
    print('PASS W01 listing to route')
    p=open_page('B',True)
    p.goto(base+'/dashboard/navigation')
    p.get_by_text('Loaded saved revision '+str(start['version']),exact=True).wait_for()
    p.locator('.leaflet-campus-background-pane svg').wait_for(state='attached')
    assert p.locator('.campus-graph .leaflet-overlay-pane path').count()>=203
    shot('04-overview')
    p.get_by_role('button',name='Focus here and use arrow keys to move the point').press('ArrowRight')
    shot('05-coordinate')
    def edit(action):
        with p.expect_response(lambda r:r.url.endswith('/api/navigation') and r.request.method=='PUT') as saved:
            button(action)
        assert saved.value.ok,action
        expect(p.get_by_text('Saved revision '+str(saved.value.json()['version']),exact=True)).to_be_visible()
    p.get_by_label('Latitude').fill('7.25231')
    p.get_by_label('Longitude').fill('80.593190')
    edit('Add connected node')
    expect(p.get_by_label('Selected node')).to_have_value('98')
    shot('05a-added')
    p.get_by_label('Latitude').fill('7.252355')
    edit('Move selected')
    button('Edges')
    edit('Connect nodes')
    p.locator('textarea').fill('[[7.25231,80.59310]]')
    edit('Save geometry')
    shot('05b-edge')
    edit('Delete edge')
    button('Nodes')
    edit('Delete node')
    assert graph()['edges']==start['edges'] and graph()['nodes']==start['nodes']
    button('Building editor')
    shot('06-original')
    save(93)
    shot('07-reassigned')
    click(p.get_by_role('link',name='View visitor destination'))
    selected('b20')
    navigate(93)
    shot('07a-visitor')
    p.go_back()
    button('Building editor')
    save(92)
    shot('08-restored')
    assert site(graph())==site(start)
    click(p.get_by_role('link',name='View visitor destination'))
    selected('b20')
    navigate()
    shot('08a-visitor')
    finish(p,'B-editor')
    print('PASS W02 assignment round trip')
    p=open_page('C')
    p.goto(base+'/events')
    p.get_by_text('Campus Robotics',exact=True).first.click()
    p.locator('.event-title').wait_for()
    shot('09-detail')
    p.locator('a[href^="/map?venue=B20&event="]').first.click()
    selected('b20')
    navigate()
    shot('10-detail-route')
    finish(p,'C-detail')
    p=open_page('C')
    p.goto(base+'/map?location=Engineering%20Workshop')
    selected('b2')
    navigate(38)
    shot('11-workshop')
    finish(p,'C-workshop')
    p=open_page('C')
    p.goto(base+'/map?location=E.O.E.')
    selected('b16')
    navigate(81)
    shot('11a-eoe')
    finish(p,'C-eoe')
    p=open_page('mobile')
    p.goto(base+'/map?venue=B10')
    selected('b10')
    p.reload()
    selected('b10')
    navigate(95)
    shot('12-library-mobile')
    finish(p,'C-mobile')
    p=open_page('checks')
    p.set_viewport_size(dict(width=390,height=844))
    p.goto(base+'/map?venue=B10')
    selected('b10')
    p.goto(base+'/map?venue=B99')
    p.get_by_text('No matching venue.',exact=False).first.wait_for()
    p.go_back()
    selected('b10')
    p.context.close()
    if capture:p.video.delete()
    browser.close()
    assert not errors,errors
    print('PASS W03 detail, legacy, narrow, reload, invalid and Back')
if capture:
    manifest=[]
    for path in sorted(out.glob('*/*')):
        if path.suffix=='.webm':
            meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)]))
            stream,=meta['streams']
            assert stream['codec_type']=='video' and (stream['width'],stream['height'])==((390,844) if path.stem=='C-mobile' else (1920,1080))
            duration=float(meta['format']['duration'])
            assert duration>1
            subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(path),'-f','null','-'],check=True)
            print(path,duration)
        if path.suffix in ('.webm','.png'):
            manifest.append(hashlib.sha256(path.read_bytes()).hexdigest()+'  '+str(path.relative_to(out)))
    (out/'SHA256SUMS').write_text('\n'.join(manifest)+'\n')
