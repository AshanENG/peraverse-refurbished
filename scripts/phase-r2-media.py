"""Build silent review copies for a fresh Phase R2 take. Keep raw WebM files unchanged."""
import subprocess as sp
from pathlib import Path
import sys,hashlib,json,struct
root=Path(sys.argv[1])
raw=sorted(root.glob('recordings/*.webm'))+sorted(root.glob('clips/*.webm'))
assert len(raw)==6 and __debug__
copies=root/'review'
copies.mkdir()
def probe(path):
    metadata=json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',path]))
    stream,=metadata['streams']
    assert stream['codec_type']=='video'
    w,h=stream['width'],stream['height']
    assert (w,h)==((390,844) if path.stem=='C-mobile' else (1920,1080))
    frames=json.loads(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','frame=best_effort_timestamp_time','-of','json',path]))['frames']
    times=[float(f['best_effort_timestamp_time']) for f in frames]
    gaps=[b-a for a,b in zip(times,times[1:])]
    assert len(times)>25 and min(gaps)>0 and max(gaps)<0.10
    sp.run(['ffmpeg','-nostdin','-v','error','-xerror','-i',path,'-f','null','-'],check=True)
    duration=float(metadata['format']['duration'])
    print(path.name,stream['codec_name'],w,h,duration,len(times),round(max(gaps),3),flush=True)
    return duration,len(times)
for path in raw:
    copy=copies/(path.stem+'.mp4')
    sp.run(['ffmpeg','-nostdin','-n','-v','error','-xerror','-i',path,'-map','0:v:0','-an','-c:v','libx264','-threads','2','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',copy],check=True)
    duration,count=probe(path)
    new,n=probe(copy)
    assert abs(duration-new)<0.1 and count==n
files=sorted(p for p in root.glob('*/*') if p.suffix in ('.webm','.mp4','.png'))
for p in files:
    if p.suffix=='.png':
        data=p.read_bytes()
        assert data.startswith(b'\x89PNG') and b'IEND' in data[-12:]
        print(p.name,*struct.unpack('>II',data[16:24]))
with (root/'MEDIA-SHA256SUMS').open('x') as index:
    for p in files:
        print(hashlib.sha256(p.read_bytes()).hexdigest(),p.relative_to(root),sep='  ',file=index)
