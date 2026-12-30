"""Local reconnect regression. Forward real traffic and close one upgraded connection."""
import json
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlparse
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-proxy-server'])
    page=b.new_page(service_workers='block')
    page.route('**/*',lambda r:r.continue_() if urlparse(r.request.url).hostname in ('localhost','127.0.0.1') else r.abort())
    sockets=[]
    replies=[]
    def proxy(ws):
        assert urlparse(ws.url).hostname in ('localhost','127.0.0.1')
        server=ws.connect_to_server()
        def incoming(msg):
            if isinstance(msg,str) and msg.startswith('43') and '"routeCoords"' in msg:
                replies.append(json.loads(msg[msg.index('['):])[0]['route'])
            ws.send(msg)
        server.on_message(incoming)
        sockets.append(ws)
    page.route_web_socket('**/socket.io/**',proxy)
    page.goto('http://localhost:5173/map?venue=B20')
    button=page.locator('[aria-label=Navigate]')
    button.wait_for(timeout=12000)
    page.wait_for_timeout(1200)
    assert len(sockets)==1
    sockets[0].close(code=1001,reason='Local reconnect rehearsal')
    page.wait_for_timeout(2600)
    assert len(sockets)>=2
    button.click()
    expect(page.locator('.leaflet-route-pane path')).to_have_count(3,timeout=15000)
    assert replies[-1]['path'][-1]==92
    print('PASS reconnect and route to 92 on a new real socket')
    b.close()
