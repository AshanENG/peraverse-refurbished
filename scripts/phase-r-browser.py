"""Use an exclusive seeded disposable demo only. Capture to fresh folders."""
import os, json, shutil, hashlib, subprocess
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

if os.getenv('DISPOSABLE_DEMO')!='yes' or not __debug__:
    raise SystemExit('Requires DISPOSABLE_DEMO=yes and Python assertions')
capture=os.getenv('CAPTURE')=='1'
out=Path('showcase/phase-r')/os.getenv('RUN_ID','take-01')
if not out.name.startswith('take-') or out.parent!=Path('showcase/phase-r'):
    raise SystemExit('Use RUN_ID=take-NN')
if capture:
    assert shutil.which('ffprobe') and shutil.which('ffmpeg')
    out.mkdir(parents=True,exist_ok=False)
    for sub in ('screenshots','recordings','clips'):
        (out/sub).mkdir()
base='http://localhost:5173'
size=dict(width=1920,height=1080)
errors=[]
def open_page(name,admin=False):
    options=dict(record_video_dir=out/'raw',record_video_size=size) if capture else {}
    ctx=browser.new_context(viewport=size,timezone_id='UTC',service_workers='block',**options)
    ctx.route('**/*',lambda r:r.continue_() if urlparse(r.request.url).hostname in ('localhost','127.0.0.1') else r.abort())
    if admin:
        ctx.add_init_script("if(location.origin==='http://localhost:5173')sessionStorage.setItem('authToken',"+json.dumps(token)+")")
    page=ctx.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('response',lambda r:errors.append(str(r.status)) if r.status>=400 else None)
    page.on('dialog',lambda d:d.accept() if d.message=='Save this building mapping for visitors?' else d.dismiss())
    return page
def finish(p,name):
    video=p.video
    p.context.close()
    if capture:
        video.save_as(out/(('clips' if name.startswith('C') else 'recordings')+'/'+name+'.webm'))
        video.delete()
def shot(name):
    p.mouse.move(1,1)
    p.wait_for_timeout(1700 if capture else 350)
    if capture:p.screenshot(path=out/'screenshots'/(name+'.png'))
def button(text):p.get_by_role('button',name=text,exact=True).click()
def selected(key):
    expect(p.locator('#map #'+key+'.st0')).to_have_count(1)
    expect(p.locator('.iem-title').first).to_be_visible()
    expect(p.locator('.leaflet-route-pane path')).to_have_count(0)
def navigate():
    button('Navigate')
    expect(p.locator('.leaflet-route-pane path')).to_have_count(3,timeout=15000)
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
    link.click()
    selected('b20')
    shot('02-selected')
    navigate()
    shot('03-route')
    finish(p,'A-visitor')
    print('PASS W01 listing to route')
    p=open_page('B',True)
    p.goto(base+'/dashboard/navigation')
    p.get_by_text('Loaded saved revision '+str(start['version']),exact=True).wait_for()
    p.locator('.navigation-panel svg').first.wait_for(state='attached')
    shot('04-overview')
    p.get_by_role('button',name='Focus here and use arrow keys to move the point').press('ArrowRight')
    shot('05-coordinate')
    button('Building editor')
    shot('06-original')
    save(93)
    shot('07-reassigned')
    save(92)
    shot('08-restored')
    assert site(graph())==site(start)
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
    navigate()
    shot('11-workshop')
    finish(p,'C-workshop')
    p=open_page('C')
    p.set_viewport_size(dict(width=390,height=844))
    p.goto(base+'/map?venue=B10')
    selected('b10')
    p.reload()
    selected('b10')
    navigate()
    shot('12-library-mobile')
    p.goto(base+'/map?venue=B99')
    p.get_by_text('No matching venue.',exact=False).first.wait_for()
    p.go_back()
    selected('b10')
    finish(p,'C-mobile')
    browser.close()
    assert not errors,errors
    print('PASS W03 detail, legacy, narrow, reload, invalid and Back')
if capture:
    manifest=[]
    for path in sorted(out.glob('*/*')):
        if path.suffix=='.webm':
            meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)]))
            stream,=meta['streams']
            assert stream['codec_type']=='video' and (stream['width'],stream['height'])==(1920,1080)
            duration=float(meta['format']['duration'])
            assert duration>1
            subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(path),'-f','null','-'],check=True)
            print(path,duration)
        if path.suffix in ('.webm','.png'):
            manifest.append(hashlib.sha256(path.read_bytes()).hexdigest()+'  '+str(path.relative_to(out)))
    (out/'SHA256SUMS').write_text('\n'.join(manifest)+'\n')
