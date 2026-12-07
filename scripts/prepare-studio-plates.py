"""Offline photo editing, not part of the web runtime. PIL, NumPy, OpenCV.
Reads original photographs from /tmp/florea-specimens and writes lightweight
alpha WebP plates. The stem, leaves, petals, paper and ribbons are photographic.
"""
import os, math
import numpy as np
import cv2 as cv
from PIL import Image, ImageOps, ImageEnhance, ImageFilter, ImageDraw, ImageFont
cv.setNumThreads(2)
SRC='/tmp/florea-specimens/'; OUT='public/studio/'; os.makedirs(OUT,exist_ok=True)
R=Image.Resampling.LANCZOS

def source(n):
 return ImageOps.exif_transpose(Image.open(SRC+n+'.jpg')).convert('RGB')
def largest(mask):
 n,lab,stats,_=cv.connectedComponentsWithStats((mask>0).astype(np.uint8),8)
 return (255*(lab==int(np.argmax(stats[1:,4])+1))).astype(np.uint8) if n>1 else mask

def grab(n,box,poly=None,center=None,keep=True):
 im=np.array(source(n));h,w=im.shape[:2];x,y,x1,y1=[int(v*[w,h,w,h][i]) for i,v in enumerate(box)]
 mask=np.zeros((h,w),np.uint8);mask[y:y1,x:x1]=cv.GC_PR_FGD
 if poly:
  mask[:]=0;cv.fillPoly(mask,[np.array([[a*w,b*h] for a,b in poly],np.int32)],cv.GC_PR_FGD)
 if center:
  a,b,rx,ry=center;cv.ellipse(mask,(int(a*w),int(b*h)),(max(1,int(rx*w)),max(1,int(ry*h))),0,0,360,cv.GC_FGD,-1)
 bg=np.zeros((1,65),np.float64);fg=np.zeros((1,65),np.float64)
 cv.grabCut(cv.cvtColor(im,cv.COLOR_RGB2BGR),mask,None,bg,fg,5,cv.GC_INIT_WITH_MASK)
 a=np.where((mask==1)|(mask==3),255,0).astype('uint8')
 if keep:a=largest(a)
 a=cv.GaussianBlur(a,(3,3),.6);p=Image.fromarray(im).convert('RGBA');p.putalpha(Image.fromarray(a));return p.crop(p.getbbox())
def polygon(n,points):
 p=source(n).convert('RGBA');w,h=p.size;a=Image.new('L',p.size);ImageDraw.Draw(a).polygon([(int(x*w),int(y*h)) for x,y in points],fill=255);p.putalpha(a.filter(ImageFilter.GaussianBlur(.65)));return p.crop(p.getbbox())
def grade(p,sat=.77,bright=1.06):
 a=p.getchannel('A');p=ImageEnhance.Color(p.convert('RGB')).enhance(sat);p=ImageEnhance.Brightness(p).enhance(bright);p=p.convert('RGBA');p.putalpha(a);return p

def save(p,name):
 p.save(OUT+name+'.part','WEBP',quality=92,method=5);os.replace(OUT+name+'.part',OUT+name+'.webp')
def silhouette(im,extent):
 p=im.copy();p.thumbnail(extent,R);return p
# A real stem with leaves. Use a matte based on chroma on the white sweep;
# its lower internode is extended with pixels sampled from the photographed stalk.
g=source('goldenrose'); rgb=np.array(g);h,w=rgb.shape[:2]
# Clean, living leaves from the top of the photographed rose, not old basal foliage.
freshleaf=grab('rose',(.238,.729,.511,.988),center=(.359,.85,.04,.04)).rotate(134,Image.Resampling.BICUBIC,expand=True)
freshleaf=freshleaf.crop(freshleaf.getbbox());lf=np.array(freshleaf);lum=cv.cvtColor(lf[:,:,:3],cv.COLOR_RGB2GRAY).astype(float);mid=np.median(lum[lf[:,:,3]>190]);v=np.clip(91+(lum-mid)*2.15,39,169)
for c,r in enumerate([.89,1.03,.81]):lf[:,:,c]=np.uint8(np.clip(v*r,0,255))
freshleaf=Image.fromarray(lf)

strip=Image.new('RGBA',(24,670));pixels=np.array(strip)
for row in range(670):
 y=int(h*(.744+.1*row/670));zone=rgb[y,int(w*.559):int(w*.599)].astype(float)
 fg=zone[(zone.max(1)-zone.min(1)>25)&(zone.max(1)<224)]
 if len(fg)==0:fg=np.array([[89,108,57],[117,135,75],[62,88,47]],dtype=np.uint8)
 rw=round(16-row/670*4)
 seg=np.array(Image.fromarray(np.uint8(fg)[None,:,:]).resize((rw,1),R))[0].astype(float)
 lum=seg@np.array([.24,.60,.16]);col=np.stack([lum*.84+9,lum*1.03+14,lum*.63+8],axis=1)
 left=(24-rw)//2;pixels[row,left:left+rw,:3]=np.uint8(np.clip(col,0,255));pixels[row,left:left+rw,3]=255;pixels[row,left,3]=170;pixels[row,left+rw-1,3]=170
strip=Image.fromarray(pixels)
# Select individual intact blossoms, not thumbnails cropped into disks.
heads={
 'garden-rose':grab('leafrose',(.202,.24,.77,.589),center=(.48,.415,.12,.069)),
 'garden-rose-b':grab('rose',(.35,.385,.77,.66),center=(.55,.51,.09,.07)),
 'velvet-rose':grab('red',(.25,.175,.78,.42),center=(.51,.28,.08,.048)),
 'peony':grab('peony',(.15,.26,.85,.665),center=(.52,.45,.16,.09)),
 'ranunculus':grab('ranunculus',(.11,.45,.54,.72),poly=[(.12,.50),(.25,.45),(.41,.46),(.5,.50),(.54,.59),(.48,.68),(.35,.71),(.20,.686),(.12,.63)],center=(.32,.586,.115,.068)),
 'tulip':grab('tulip',(.22,.183,.81,.535),center=(.53,.35,.12,.07)),
 'anemone':grab('anemone',(.30,.276,.655,.45),center=(.51,.36,.045,.025)),
 'hydrangea':grab('hydrangea',(.02,.025,.985,.982),center=(.5,.54,.22,.25)),
 'anthurium':grab('anthurium',(.24,.32,.84,.723),center=(.50,.50,.14,.06)),
}
for k,im in heads.items():
 im=grade(im,.72 if k not in ['peony','velvet-rose'] else .55,1.1 if k!='velvet-rose' else 1.32)
 # Crop only the alpha padding. Macro pictures for palette; full stem for the worktop.
 wide={'garden-rose-b':259,'hydrangea':273,'garden-rose':244,'peony':260,'tulip':186,'anemone':207,'ranunculus':230,'anthurium':210,'velvet-rose':230}[k]
 head=im.resize((wide,round(im.height*wide/im.width)),R);head= silhouette(head,(wide,238));
 pw=356;ph=880;cx=178;headTop=60 if k not in ('peony','garden-rose') else 46;join=headTop+head.height-13
 canvas=Image.new('RGBA',(pw,ph));stemHeight=850-join;canvas.alpha_composite(strip.resize((24,stemHeight+7),R),(cx-12,join-7));
 # Leaf group retained from real foliage, with its photographed stem aligned to the new one.
 if k in ('garden-rose','garden-rose-b','velvet-rose','peony','hydrangea','ranunculus'):
  for idx,(width,side,offset) in enumerate([(119,-1,28),(105,1,105)]):
   lf=silhouette(freshleaf,(width,96));lf=lf.rotate(18+idx*3,Image.Resampling.BICUBIC,expand=True);lf=ImageOps.mirror(lf) if side<0 else lf
   canvas.alpha_composite(lf,(cx-lf.width+5 if side<0 else cx-6,join+offset))
 elif k=='tulip':
  leaf=grab('tulip',(.0,.19,.54,.998),poly=[(.005,.20),(.15,.27),(.3,.44),(.35,.60),(.47,.67),(.55,.92),(.49,.999),(.04,.999),(.11,.90),(.24,.84),(.21,.6),(.12,.39)],center=(.25,.56,.018,.031));leaf=silhouette(grade(leaf,.75,1.06),(142,355));canvas.alpha_composite(leaf,(cx-leaf.width+15,join+8))
 if k=='garden-rose':
  cc=np.array(head);cc[:,:,1]=np.clip(cc[:,:,1].astype(float)*.92,0,255);cc[:,:,2]=np.clip(cc[:,:,2].astype(float)*1.01,0,255);head=Image.fromarray(cc)
 canvas.alpha_composite(head,(cx-head.width//2,headTop));save(canvas,k)
 preview=Image.new('RGBA',(300,270));pic=silhouette(im,(248,224));preview.alpha_composite(pic,((300-pic.width)//2,(270-pic.height)//2));save(preview,k+'-head')
# Three types of botanical accents. Eucalyptus is isolated from a single full photographed branch.
p=source('foliage').convert('RGBA');a=np.array(p);h,w=a.shape[:2];v=a[:,:,:3].max(2).astype(float);ys,xs=np.indices((h,w));area=(xs<w*.354)&(ys>h*.055)&(ys<h*.883);am=(np.clip((v-22)/20,0,1)*255*area).astype(np.uint8);am=largest(am);p.putalpha(Image.fromarray(am));euc=grade(p.crop(p.getbbox()),.65,1.25)
fern=grab('fern',(.03,.037,.957,.81),center=(.52,.40,.034,.18));fern=grade(fern,.4,1.35)
lag=grab('grass',(.132,.07,.946,.813),center=(.48,.477,.022,.12));lag=grade(lag,.59,.99)
for k,pic,size in [('eucalyptus',euc,(250,660)),('fern',fern,(260,570)),('lagurus',lag,(200,550))]:
 canvas=Image.new('RGBA',(356,880));pic=silhouette(pic,size);canvas.alpha_composite(strip.resize((13,620),R),(172,228));canvas.alpha_composite(pic,((356-pic.width)//2,48));save(canvas,k);save(silhouette(pic,(200,210)),k+'-head')
# Trim a photographed satin bow with both its loops and its two tails.
bow=polygon('bow2',[(.105,.18),(.23,.15),(.42,.195),(.52,.27),(.64,.187),(.786,.115),(.89,.093),(.95,.22),(.969,.344),(.944,.462),(.893,.526),(.775,.523),(.61,.423),(.581,.40),(.629,.57),(.72,.69),(.906,.766),(.953,.82),(.931,.933),(.833,.995),(.723,.998),(.789,.855),(.711,.817),(.573,.722),(.50,.585),(.478,.493),(.441,.638),(.344,.811),(.254,.972),(.18,.972),(.194,.86),(.271,.674),(.36,.501),(.442,.335),(.328,.388),(.228,.414),(.157,.388),(.108,.265)])
sil=grade(bow,.58,1.15);save(silhouette(sil,(390,340)),'ribbon-ivory');a=np.array(sil);lum=cv.cvtColor(a[:,:,:3],cv.COLOR_RGB2GRAY).astype(float);a[:,:,0]=np.clip(lum*.68,0,255);a[:,:,1]=np.clip(lum*.80,0,255);a[:,:,2]=np.clip(lum*.62,0,255);save(silhouette(Image.fromarray(a),(390,340)),'ribbon-sage')
seal=grab('seal',(.50,.20,.66,.336),center=(.583,.272,.029,.021));save(silhouette(grade(seal,.76,1.02),(180,180)),'wax-seal')
tag=polygon('tag',[(.302,.372),(.426,.265),(.475,.254),(.485,.219),(.648,.169),(.792,.170),(.999,.259),(.999,.274),(.792,.184),(.651,.182),(.51,.23),(.507,.262),(.598,.269),(.692,.367),(.695,.746),(.302,.743)]);save(silhouette(grade(tag,.68,1.03),(220,235)),'paper-tag')
# Actual photographed paper collar: exclude flower petals, knot and tabletop.
wrap=polygon('wrap3',[(.176,.446),(.262,.445),(.29,.484),(.383,.529),(.47,.575),(.53,.589),(.60,.543),(.68,.494),(.782,.453),(.866,.440),(.868,.48),(.695,.606),(.644,.641),(.603,.674),(.625,.750),(.642,.748),(.365,.748),(.374,.718),(.41,.665),(.387,.624),(.315,.60),(.20,.492)])
a=np.array(wrap);l=cv.cvtColor(a[:,:,:3],cv.COLOR_RGB2GRAY).astype(float);l=np.clip(l*1.5,0,170);
for name,color in [('kraft',(1.0,.78,.55)),('vellum',(1.03,1.02,.94))]:
 ar=a.copy();val=(l*.69+110) if name=='kraft' else (l*.82+146)
 for j in range(3):ar[:,:,j]=np.clip(val*color[j],0,255)
 save(silhouette(Image.fromarray(ar),(540,520)),name)
save(silhouette(strip,(20,220)),'bare')
# Atlas for quality review only.
files=[*heads,'eucalyptus','fern','lagurus','ribbon-ivory','ribbon-sage','wax-seal','paper-tag','kraft','vellum'];sheet=Image.new('RGB',(8*125,3*270),'#1b2a20');d=ImageDraw.Draw(sheet)
for i,n in enumerate(files):
 if i>=24:break
 im=Image.open(OUT+n+'.webp');im.thumbnail((117,235),R);x=i%8*125;y=i//8*270;sheet.paste(im,(x+(125-im.width)//2,y+10),im);d.text((x+5,y+245),n,fill='#e5e7da')
sheet.save('.studio-review/plates.jpg',quality=92)
print('Prepared full-length photographic stems, transparent silk, wax, tag and wrapping plates.')
