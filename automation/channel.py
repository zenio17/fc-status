from pathlib import Path
from html.parser import HTMLParser
from concurrent.futures import ThreadPoolExecutor
import json,re,subprocess,sys,html,os

root=Path(os.environ['CLUB_FEED_ROOT'])/'universe' if os.environ.get('CLUB_FEED_ROOT') else Path(__file__).resolve().parents[1]/'universe'
folder=root/'channel'
folder.mkdir(exist_ok=True)
file=root/'channel.json'

def fetch(url):
    # pythonw has no console. Do not create one for each feed or photo request.
    return subprocess.check_output(
        ['curl.exe' if os.name=='nt' else 'curl','-fsS','--max-time','25','--retry','1',url],
        creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0),
    )

class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts=[]
        self.url=''
    def handle_starttag(self,tag,attrs):
        if tag=='br': self.handle_data('\n')
        if tag=='a':
            u=dict(attrs).get('href') or ''
            if re.match(r'^https?://',u): self.url=u
    def handle_endtag(self,tag):
        if tag=='a': self.url=''
    def handle_data(self,data):
        if self.parts and self.parts[-1][1]==self.url: self.parts[-1][0]+=data
        else: self.parts.append([data,self.url])

def image(arg):
    name,url=arg
    path=folder/name
    if not path.exists():
        data=fetch(html.unescape(url))
        if not data.startswith(b'\xff\xd8') or len(data)<500: raise ValueError(name)
        tmp=path.with_suffix(f'.{os.getpid()}.tmp')
        tmp.write_bytes(data)
        tmp.replace(path)
    return name

posts={p['id']:p for p in json.loads(file.read_text('utf8'))} if file.exists() else {}
before=''
jobs=[]
fresh={}
for page in range(int(sys.argv[1]) if len(sys.argv)>1 else 20):
    raw=fetch('https://t.me/s/fcstatus'+before).decode()
    chunks=re.split(r'data-post="fcstatus/(\d+)"',raw)
    if len(chunks)<3: raise ValueError('Channel unavailable')
    for key,body in zip(chunks[1::2],chunks[2::2]):
        date=re.search(r'<time[^>]*datetime="([^"]+)"',body)[1]
        if date[:10]<'2026-12-01': continue
        parser=Text()
        for part in re.findall(r'<div class="tgme_widget_message_text [^>]+>(.*?)</div>',body,re.S):
            parser.feed(part)
        media=[]
        for kind,url in re.findall(r"""class="tgme_widget_message_(photo_wrap|video_thumb)[^>]*?background-image:url\('(https://cdn\d+\.telesco\.pe/file/[^']+)'\)""",body):
            name=f'{key}-{len(media)}.jpg'
            media.append([name,kind=='video_thumb'])
            jobs.append((name,url))
        fresh[int(key)]=dict(id=int(key),date=date,parts=parser.parts,media=media)
    if len(sys.argv)==1 and (any(int(k) in posts for k in chunks[1::2]) or date[:10]<'2026-12-01'):
        break
    before='?before='+chunks[1]
if not fresh: raise ValueError('Empty feed')
with ThreadPoolExecutor(4) as pool: list(pool.map(image,jobs))
posts.update(fresh)
data=sorted(posts.values(),key=lambda x:x['id'],reverse=True)
if file.exists() and json.loads(file.read_text('utf8'))==data: sys.exit(0)
tmp=file.with_suffix(f'.{os.getpid()}.tmp')
tmp.write_text(json.dumps(data,ensure_ascii=False,indent=1),'utf8')
tmp.replace(file)
print('Posts',len(data),'images',sum(len(p['media']) for p in data),data[-1]['date'],data[0]['date'])
