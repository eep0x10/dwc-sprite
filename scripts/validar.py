"""Validação independente de uma folha de estudo. Python 3.10+, Pillow 9.1+."""
from PIL import Image
from pathlib import Path
import argparse, json, re, zipfile
from collections import Counter
from statistics import mean, median

def require(ok, msg):
 if not ok: raise SystemExit('ERRO: '+msg)

def rgba(f):
 with Image.open(f) as im: return im.convert("RGBA")

def boxes(f):
 im=rgba(f)
 w=im.height
 require(im.width>=2*w and im.width%w==0,'tira horizontal esperada')
 return [im.crop((x,0,x+w,w)).getchannel('A').getbbox() for x in (0,w)]

def clusters(coords,diag):
 out=[]
 while coords:
  st=[coords.pop()]
  c=[]
  while st:
   x,y=pt=st.pop()
   c.append(pt)
   for dx,dy in dirs[:8 if diag else 4]:
    n=x+dx,y+dy
    if n in coords:coords.remove(n);st.append(n)
  out.append(c)
 return sorted(out,key=len,reverse=True)
dirs=[(1,0),(-1,0),(0,1),(0,-1),(1,1),(-1,-1),(1,-1),(-1,1)]

ap=argparse.ArgumentParser()
ap.add_argument('folder',type=Path)
ap.add_argument('--referencia',type=Path,help='exigir caixas idênticas de repouso')
ap.add_argument('--base',type=Path)
ap.add_argument('--mudar',nargs='+',default=[])
ap.add_argument('--zip',type=Path)
ap.add_argument('--contorno',type=Path,help='comparar a borda do repouso com a primeira pose de uma tira horizontal')
ap.add_argument('--apenas-cor',action='store_true',help='exigir a mesma máscara em cada pose de --base')
args=ap.parse_args()
require(not args.apenas_cor or args.base,'--apenas-cor exige --base')
p=args.folder
a=json.loads((p/'atlas.json').read_text(encoding='utf8'))
file=a['file']
require(bool(re.fullmatch(r'[a-zA-Z][a-zA-Z0-9_-]*\.png',file)),'nome da folha')
w=a['size']
s=rgba(p/file)
require(s.size==(4*w,4*w) and len(a["frames"])==16,'grade 4x4')
require({v for n,v in s.getchannel('A').getcolors(256)}=={0,255},'alfa deve ser binário')
palette=a['palette']
require(1<=len(palette)<=15 and len(set(palette))==len(palette) and
 all(re.fullmatch('[0-9a-f]{6}',c) for c in palette),'paleta')
require({bytes(rgb).hex() for n,(*rgb,o) in s.getcolors(w*w*16) if o}<=set(palette),'cores sem cadastro')
poses=[];ids=set();changed=set()
for i,f in enumerate(a['frames']):
 k=f['id']
 require(re.fullmatch('[a-zA-Z][a-zA-Z0-9_-]*',k) and k.lower() not in ids,'id '+k)
 ids.add(k.lower())
 x,y=i%4*w,i//4*w
 require(f['rect']==[x,y,w,w] and f['anchor']==[w//2,w],k+' retângulo ou âncora')
 im=rgba(p/'poses'/(k+'.png'))
 poses.append(im)
 require(im.size==(w,w) and im.tobytes()==s.crop((x,y,x+w,y+w)).tobytes(), k+' recorte')
 alpha=im.getchannel('A'); box=alpha.getbbox()
 require(box and box[3]==w and min(box[:2])>0 and box[2]<w,k+' corte ou apoio '+str(box))
 fg={(u,v) for u in range(w) for v in range(w) if alpha.getpixel((u,v))}
 bg={(u,v) for u in range(-1,w+1) for v in range(-1,w+1)}-fg
 parts=clusters(fg,True);holes=clusters(bg,True)[1:]
 require(len(parts)==1,k+' parte solta '+str([q[:2] for q in parts[1:]]))
 require(all(len(q)>1 for q in holes),k+' furo de um pixel '+str([q for q in holes if len(q)==1]))
 if args.base:
  prev=rgba(args.base/'poses'/(k+'.png'))
  if args.apenas_cor:
   require(prev.size==im.size and prev.getchannel('A').tobytes()==alpha.tobytes(),k+' mudou a silhueta')
  if prev.size!=im.size or prev.tobytes()!=im.tobytes():changed.add(k)
require(len(set(im.tobytes() for im in poses))==16,'poses repetidas')
if not args.apenas_cor or args.mudar:
 require(changed==set(args.mudar),'diferenças inesperadas '+str(changed))

def edge_stats(tile):
 pixels=tile.load()
 def solid(x,y):return 0<=x<tile.width and 0<=y<tile.height and pixels[x,y][3]>0
 edge=[pixels[x,y][:3] for x in range(tile.width) for y in range(tile.height)
       if solid(x,y) and any(not solid(x+dx,y+dy) for dx,dy in dirs[:4])]
 require(edge,'borda vazia')
 levels=[round(.21*r+.72*g+.07*b) for r,g,b in edge]
 ink,n=Counter(edge).most_common(1)[0]
 return mean(levels),median(levels),sum(v<40 for v in levels)/len(edge),n/len(edge),bytes(ink).hex()

def describe(label,stats):
 avg,med,dark,ratio,ink=stats
 print(f'{label}: média {avg:.1f}, mediana {med:g}, escuros {dark:.0%}, tinta #{ink} {ratio:.0%}')

edges=list(map(edge_stats,poses))
describe('Borda em repouso',edges[0])
suspect=[f['id'] for f,(_,_,dark,ratio,_) in zip(a['frames'],edges) if dark>=.65 and ratio>=.55]
if suspect:print('REVISAR borda escura uniforme em',', '.join(suspect))
if args.contorno:
 ref=rgba(args.contorno)
 require(ref.width>=ref.height and ref.width%ref.height==0,'use uma tira de quadros quadrados para --contorno')
 model=edge_stats(ref.crop((0,0,ref.height,ref.height)))
 describe('Referência em repouso',model)
 if model[0]-edges[0][0]>20 and edges[0][2]-model[2]>.2:
  print('REVISAR contraste em relação ao modelo do mesmo estágio')
shapes={}
for f,im in zip(a['frames'],poses):
 mask=im.getchannel('A').tobytes()
 if mask in shapes:print('REVISAR gesto, mesma silhueta:',shapes[mask],f['id'])
 shapes[mask]=f['id']
for file,indices,zoom,cols in [('previa',range(16),5,4),('repouso',[0,1],1,2),('dupla',[0,1],6,2),('destaques',[0,13,5],5,3)]:
 im=rgba(p/(file+'.png'));d=w*zoom
 require(im.size==(cols*d,len(indices)//cols*d),file+' dimensão')
 for i,j in enumerate(indices):
  x=i%cols*d;y=i//cols*d
  require(im.crop((x,y,x+d,y+d)).tobytes()==poses[j].resize((d,d),Image.Resampling.NEAREST).tobytes(),file+' escala')
if (p/'contraste.png').exists():
 proof=rgba(p/'contraste.png'); d=3*w
 require(proof.size==(6*d,2*d),'dimensões de contraste')
 for side,bg in enumerate(('#e4ece8','#202439')):
  for i,j in enumerate((0,5,6,13,11,15)):
   x=(i%3+3*side)*d;y=i//3*d
   tile=Image.new('RGBA',(w,w),bg)
   tile.alpha_composite(poses[j])
   require(proof.crop((x,y,x+d,y+d)).tobytes()==tile.resize((d,d),Image.Resampling.NEAREST).tobytes(),'contraste')
b=boxes(p/'repouso.png')
if args.referencia:
 require(rgba(args.referencia).height==w and boxes(args.referencia)==b,'repouso divergente '+str(b))
if args.zip:
 with zipfile.ZipFile(args.zip) as z:
  files={f.relative_to(p).as_posix() for f in p.rglob('*') if f.is_file()}
  require(z.testzip() is None and sorted(z.namelist())==sorted(files) and
          all((p/f).read_bytes()==z.read(f) for f in files),'conteúdo do ZIP')
  print(len(files),'arquivos conferidos')
print('OK',a['file'],'16 poses, repouso',b,'cores visíveis',len(s.getcolors(w*w*16))-1)
