"""Read the candidate salt clips three times each: is the reading steady?"""
src=open(__file__.replace("reread","clips")).read().split("def one(")[0]
exec(compile(src.replace("__file__", repr(__file__)),"clips","exec"))
def rd(x):
    d=base64.b64encode(open(f"{ROOT}/{x}","rb").read()).decode()
    r,s=wait("/sign/translations/"+call("/sign/translations",{"model":"iris.5.glance","input":{"data":d,"mime_type":"video/mp4"}})["id"])
    return x,r.get("text"),s
P=["evidence/salt-tries/0.mp4","evidence/salt-tries/1.mp4","evidence/salt-tries/8.mp4","public/clips/salt-unclear.mp4"]*3
with cf.ThreadPoolExecutor(12) as ex: R=sorted(ex.map(rd,P))
json.dump(R,open(f"{ROOT}/evidence/salt-reread.json","w"),indent=1)
for r in R: print(r)
