"""Look for a 'salt' clip that IRIS 5 reads back as salt. Every try is kept in evidence/salt-tries.json."""
import sys, json, base64, urllib.request, concurrent.futures as cf
sys.argv=[sys.argv[0]]
src=open(__file__.replace("salt_tries","clips")).read().split("with cf.ThreadPoolExecutor")[0]
exec(compile(src.replace("__file__", repr(__file__)),"clips","exec"))
T=[("Can you pass the salt?",a,"slg.3.md") for a in ("v2-subject-1","v2-subject-3")]
T+=[(t,a,"slg.3.md") for t in ("Please pass the salt.","Give me the salt, please.","I want salt. Please give me.") for a in ("v2-subject-1","v2-subject-2")]
T+=[("Can you pass the salt?","v2-subject-2","slg.3.sm"),("Salt and pepper, please.","v2-subject-2","slg.3.md")]
def t1(i):
    n,(t,a,m)=i
    try:
        g,_=wait("/sign/generations/"+call("/sign/generations",{"model":m,"input":{"text":t},"avatar":a})["id"])
        p=f"{ROOT}/evidence/salt-tries/{n}.mp4"; urllib.request.urlretrieve(g["output"].get("download_url") or g["output"].get("url"),p)
        d=base64.b64encode(open(p,"rb").read()).decode()
        r,s=wait("/sign/translations/"+call("/sign/translations",{"model":"iris.5.glance","input":{"data":d,"mime_type":"video/mp4"}})["id"])
        return dict(n=n,line=t,avatar=a,model=m,read=r.get("text"))
    except BaseException as e: return dict(n=n,line=t,error=str(e)[:200])
with cf.ThreadPoolExecutor(10) as ex: R=list(ex.map(t1,enumerate(T)))
json.dump(R,open(f"{ROOT}/evidence/salt-tries.json","w"),indent=1)
for r in R: print(r)
