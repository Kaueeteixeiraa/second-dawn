"""Generate loopable decor textures; movement is handled entirely in CSS."""
import numpy as np
from PIL import Image
from pathlib import Path
W,H=672,448
Y,X=np.mgrid[-1:1:H*1j,-1:1:W*1j]
def noise(seed,gw,gh):
    rng=np.random.default_rng(seed)
    grid=rng.random((gh,gw),dtype=np.float32)
    return np.asarray(Image.fromarray(grid).resize((W,H),Image.Resampling.BICUBIC))
def mist(seed,name):
    f=sum(noise(seed+i,8<<i,6<<i)*a for i,a in enumerate([.44,.25,.15,.095,.05,.031]))
    w1=noise(seed+35,7,7)-.5
    w2=noise(seed+36,16,15)-.5
    w3=noise(seed+47,4,6)-.5
    center=Y + .25*X + .12*np.sin(X*7.8+seed) + .58*w1 + .20*w2
    body=np.exp(-(center/(.23+.27*np.maximum(0,w3)))**2)
    branch=np.exp(-((center-.31-.26*w1)/.15)**2)*.42
    veil=np.exp(-(center/.55)**2)*.21
    edge=np.clip(1-(X/.99)**10,0,1)*np.clip(1-(Y/.91)**10,0,1)
    t=np.clip((f-.26)*2.45,0,1)**1.65
    density=(body+branch+veil)*edge*t
    turbulence=np.clip(f*1.75-.48,0,1)
    red=np.clip(92+145*turbulence,0,255)
    green=1+15*turbulence**2
    blue=8+28*turbulence**1.5
    alpha=np.clip((density**1.38)*1.94,0,1)*255
    rgba=np.stack([red,green,blue,alpha],axis=-1).astype(np.uint8)
    Image.fromarray(rgba,'RGBA').save(Path('public')/name,'WEBP',quality=82,method=6)
mist(41,'mist-ember.webp')
mist(97,'mist-crimson.webp')
