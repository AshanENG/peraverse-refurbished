"""A drag ending over an SVG building must preserve the route."""
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlparse
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-proxy-server'])
 p=b.new_page(service_workers='block')
 errors=[]
 p.route('**/*',lambda r:r.continue_() if urlparse(r.request.url).hostname in ('localhost','127.0.0.1') else r.abort())
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append(r.status) if r.status>=400 else None)
 for w,h in [(390,844),(768,1024),(1366,768),(1920,1080)]:
    p.set_viewport_size(dict(width=w,height=h))
    p.goto('http://localhost:5173/map?venue=B20')
    p.locator('[aria-label=Navigate]').click(timeout=10000)
    path=p.locator('.leaflet-route-pane path').nth(1)
    path.wait_for()
    p.wait_for_timeout(950)
    z=p.evaluate('window.map.getZoom()')
    p.locator('[aria-label="Zoom In"]:visible').first.click(timeout=4000)
    p.wait_for_timeout(900)
    assert p.evaluate('window.map.getZoom()')>z
    old=p.evaluate('window.map.getCenter().lat')
    p.mouse.move(w*.4,h*.5);p.mouse.down();p.mouse.move(w*.46,h*.57,steps=10);p.mouse.up()
    p.wait_for_timeout(800)
    assert old!=p.evaluate('window.map.getCenter().lat')
    expect(p.locator('.leaflet-route-pane path')).to_have_count(3)
    expect(p.locator('#map #b20.st0')).to_have_count(1)
    expect(p.locator('.iem-title')).to_have_count(0)
    assert path.evaluate('el=>el.getTotalLength()')>30
    print('PASS route zoom and pan',w)
 assert not errors,errors
 b.close()
