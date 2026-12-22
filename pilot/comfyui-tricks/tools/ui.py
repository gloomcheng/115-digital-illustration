import json
OI=json.load(open('/private/tmp/claude-501/s/942498452076/scratchpad/w/oi.json'))
WT={"INT","FLOAT","STRING","BOOLEAN","COMBO","COLOR"}
def spec(ct):
    i=OI[ct]["input"]; return [(k,v) for s in("required","optional") for k,v in i.get(s,{}).items()]
def to_ui(api,layout,notes=(),groups=()):
    """api: API-format prompt; layout: id -> (x,y,w,h,title[,color]); returns UI-format workflow."""
    nodes,links,lid={},[],0
    for nid,n in api.items():
        x,y,w,h,title=layout[nid][:5]
        o=OI[n["class_type"]]
        nodes[nid]={"id":int(nid),"type":n["class_type"],"pos":[x,y],"size":[w,h],"flags":{},"order":len(nodes),"mode":0,"inputs":[],
          "outputs":[{"name":nm,"type":t,"links":[],"slot_index":i} for i,(t,nm) in enumerate(zip(o["output"],o.get("output_name") or o["output"]))],
          "title":title,"properties":{"Node name for S&R":n["class_type"]},"widgets_values":[]}
        if len(layout[nid])>5: nodes[nid].update(color=layout[nid][5][0],bgcolor=layout[nid][5][1])
    for nid,n in api.items():
        u=nodes[nid]
        for k,v in spec(n["class_type"]):
            t=v[0]; isw=isinstance(t,list) or t in WT
            val=n["inputs"].get(k); linked=isinstance(val,list)
            if linked or not isw:
                if t=="IMAGECOMPARE": continue
                e={"name":k,"type":"COMBO" if isinstance(t,list) else t,"link":None}
                if isw: e["widget"]={"name":k}
                if linked:
                    lid+=1; src=nodes[val[0]]; ty=src["outputs"][val[1]]["type"]
                    e["link"]=lid; src["outputs"][val[1]]["links"].append(lid)
                    links.append([lid,int(val[0]),val[1],int(nid),len(u["inputs"]),ty])
                u["inputs"].append(e)
            if isw:
                opt=v[1] if len(v)>1 else {}
                d=opt.get("default"); 
                if d is None and isinstance(t,list) and t: d=t[0]
                if d is None and opt.get("options"): d=opt["options"][0]
                u["widgets_values"].append((d if d is not None else "") if linked or val is None else val)
                if k in("seed","noise_seed"): u["widgets_values"].append("fixed")
                if n["class_type"]=="LoadImage" and k=="image": u["widgets_values"].append("image")
    out=list(nodes.values()); mid=max(int(i) for i in nodes)
    for i,(x,y,w,h,title,text) in enumerate(notes):
        mid+=1
        out.append({"id":mid,"type":"MarkdownNote","pos":[x,y],"size":[w,h],"flags":{},"order":len(out),"mode":0,"inputs":[],"outputs":[],"title":title,"properties":{},"widgets_values":[text],"color":"#432","bgcolor":"#653"})
    return {"id":"class-"+str(mid),"revision":0,"last_node_id":mid,"last_link_id":lid,"nodes":out,"links":links,
      "groups":[{"id":i+1,"title":t,"bounding":b,"color":c,"font_size":28,"flags":{}} for i,(t,b,c) in enumerate(groups)],"config":{},"extra":{"ds":{"scale":0.6,"offset":[1640,20]}},"version":0.4}
