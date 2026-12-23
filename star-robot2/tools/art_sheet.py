"""마젠타(또는 투명) 배경 동작 시트(가로 4칸 × 세로 2칸)를 잘라서 b_이름_자세 그림으로 넣어요.
python3 tools/art_sheet.py 시트.png 이름 자세번호8개 몸중심8개(0~1, 시트에서 본 가로 위치)"""
import sys, json, pathlib, numpy as np
from PIL import Image
from scipy import ndimage as nd
A = pathlib.Path(__file__).parent.parent / "art"
def key(im,mag=False):
    a=np.array(im.convert('RGB')).astype(float); H,W,_=a.shape
    r,g,b=a[...,0],a[...,1],a[...,2]
    k=(np.minimum(r,b)-g) if mag else (g-np.maximum(r,b))      # 배경색 정도
    full=np.percentile(k,60)
    hard=k>full*0.62; lab,n=nd.label(hard); sz=nd.sum(hard,lab,range(n+1)); hard=np.isin(lab,np.where(sz>14)[0])&hard
    near=nd.binary_dilation(hard,iterations=3)
    al=np.where(near,1-np.clip((k-full*0.10)/(full*0.62),0,1),1.0); al[hard]=0
    # 번진 배경색 빼기
    o=a.copy(); wide=nd.binary_dilation(hard,iterations=6)
    if mag:
        m=np.minimum(r,b); ex=np.clip(m-g,0,None)*wide; o[...,0]-=ex; o[...,2]-=ex
    else:
        ex=np.clip(g-np.maximum(r,b),0,None); o[...,1]-=ex*np.where(wide,1,0.0)
    return np.dstack([np.clip(o,0,255),al*255]).astype('uint8')
def split(rgba,cols=4,rows=2,min_=40):
    """덩어리를 칸 중심에 가장 가까운 캐릭터로 묶기"""
    H,W=rgba.shape[:2]; m=rgba[...,3]>40; d=nd.binary_dilation(m,iterations=2); lab,n=nd.label(d,np.ones((3,3))); sz=nd.sum(m,lab,range(n+1)); 
    big=sorted(range(1,n+1),key=lambda k:-sz[k])[:cols*rows]; cen={k:nd.center_of_mass(lab==k) for k in big}
    order=sorted(big,key=lambda k:(round((cen[k][0])/(H/rows)-0.5),cen[k][1])); out=[]
    dt=[nd.distance_transform_edt(lab!=k) for k in order]; own={}
    for k in range(1,n+1):
        if k in big or sz[k]<min_*0.2: continue
        K=lab==k; v=[x[K].min() for x in dt]; i=int(np.argmin(v)); 
        if v[i]<70: own[k]=i
    for i,k in enumerate(order):
        M=lab==k
        for q,j in own.items():
            if j==i: M|=lab==q
        c=rgba.copy(); c[...,3]=np.where(M,c[...,3],0); ys,xs=np.where(c[...,3]>30); out.append((c[ys.min():ys.max()+1,xs.min():xs.max()+1],xs.min(),ys.min()))
    return out
if __name__ == "__main__":
    f, name, poses, cxs = sys.argv[1], sys.argv[2], sys.argv[3].split(","), [float(v) for v in sys.argv[4].split(",")]
    S = json.loads((A / "sprites.json").read_text())
    src = Image.open(f); src = np.array(src.convert("RGBA")) if src.mode == "RGBA" else key(src, True)  # 투명 배경이면 그대로 써요
    if len(sys.argv) > 5:  # 다섯째 값으로 clean을 주면 깃털 틈에 남은 분홍 점까지 지워요 (보라색 캐릭터에는 쓰지 않아요)
        q = src[..., :3].astype(int); ex = np.minimum(q[..., 0], q[..., 2]) - q[..., 1]; src[..., 3] = np.where(ex > 90, 0, src[..., 3]); m = np.where(ex > 12, ex, 0); q[..., 0] -= m; q[..., 2] -= m; src[..., :3] = q.clip(0, 255)
    for (a, _, _), p, cx in zip(split(src), poses, cxs):
        im = Image.fromarray(a, "RGBA").transpose(Image.FLIP_LEFT_RIGHT); im.save(A / f"b_{name}_{p}.webp", quality=84, method=6)
        S[f"b_{name}_{p}"] = [im.width, im.height, round(1 - cx, 3)]; print(name, p, im.size)
    (A / "sprites.json").write_text(json.dumps(S, separators=(",", ":")))
