import bpy,bmesh,os
from math import *
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,col,m=0,r=.38,a=1):
 t=bpy.data.materials.new(name);t.use_nodes=True
 n=next(n for n in t.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs
 t.diffuse_color=n['Base Color'].default_value=tuple((int(col[i:i+2],16)/255)**2.2 for i in (0,2,4))+(a,)
 n['Metallic'].default_value=m;n['Roughness'].default_value=r;n['Alpha'].default_value=a
 if a<1:t.surface_render_method='BLENDED'
 return t
P=mat('paint Alpine','e6e8e6',.30,.26);B=mat('graphite','303338',0,.53);R=mat('rubber','191c20',0,.63);D=mat('cavity','080a0e')
G=mat('glass green','486067',.12,.12,.39);C=mat('chrome','eceff0',.85,.19);L=mat('lens fluted','d7e1e4',.24,.23);A=mat('amber','ff870d',.1,.24);T=mat('ruby','be1119',.14,.21);W=mat('porcelain','f8f8f3')
def rect(x,y,w,h,r=0,k=6):
 return [(x+i*(w/2-r)+r*cos(a*pi/2),y+j*(h/2-r)+r*sin(a*pi/2)) for b,(i,j) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for a in ([b+u/k for u in range(k+1)] if r else [b])]
def linear(x,points):
 for (a,b),(c,d) in zip(points,points[1:]):
  if x<c:return b+(d-b)*max(0,(x-a)/(c-a))
 return points[-1][1]
def side(x,y,d):
 w=linear(y,[(0,.86),(.21,.86),(.31,.896),(.59,.908),(.95,.918),(1.02,.916),(1.036,.906),(1.055,.905),(1.067,.911),(1.2,.907),(1.53,.884),(1.82,.841),(1.89,.806)])
 return x-min(1,max(0,(x-2.09)/.164))*(.025+.101*max(0,y-1.08)),y,s*(w+d-.082*max(0,(-x-1.77)/.45)**3-.095*max(0,(x-1.98)/.30)**3)
def front(z,y,d):return -2.235+.079*(z/.9)**2+max(0,y-.91)*.36-d,y,z
def rear(z,y,d):return 2.275-.06*(z/.9)**2-.10*max(0,y-1.08)-d*-1,y,z
def flat(x,y,d):return x,y,d
def mesh(id,m,v,f):
 me=bpy.data.meshes.new(id);me.from_pydata([(x,-z,y) for x,y,z in v],[],f);me.update()
 if any(len(p.vertices)>4 for p in me.polygons):
  bm=bmesh.new();bm.from_mesh(me);bmesh.ops.triangulate(bm,faces=[p for p in bm.faces if len(p.verts)>4]);bm.to_mesh(me);bm.free()
 ob=bpy.data.objects.new(id+'__'+str(len(bpy.data.objects)),me);bpy.context.collection.objects.link(ob);me.materials.append(m)
 return ob
def panel(id,m,p,d,h,b=.003,F=None,q=None):
 F=F or side
 n=len(p);v=[(x,y,d+t*h/2) for t in [-1,1] for loop in ([p,q] if q else [p]) for x,y in loop];f=[]
 if q:
  for a,c in [(0,n),(n,3*n),(3*n,2*n),(2*n,0)]:
   for i in range(n):f.append((a+i,a+(i+1)%n,c+(i+1)%n,c+i))
 else:f=[list(range(n)),list(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 bm=bmesh.new();vs=[bm.verts.new(a) for a in v]
 for j in f:bm.faces.new([vs[i] for i in j])
 bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00001)
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.normal_update()
 if b:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(b,h*.45),segments=3,affect='EDGES',clamp_overlap=True)
 if F!=flat:
  for axis in (0,1):
   lo=min(a[axis] for a in p);hi=max(a[axis] for a in p)
   for l in ([.31,.59,.95,1.02,1.036,1.055,1.067,1.2,1.53,1.82] if axis and F==side else [lo+.095*i for i in range(1,ceil((hi-lo)/.095))]):
    if lo+.0001<l<hi-.0001:bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],dist=.00001,plane_co=(l,l,l),plane_no=(1-axis,axis,0))
 for a in bm.verts:a.co=F(*a.co)
 bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.000018)
 bmesh.ops.dissolve_degenerate(bm,edges=bm.edges[:],dist=.000005)
 bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
 bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.normal_update()
 if bm.calc_volume(signed=True)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
 bm.verts.index_update()
 ob=mesh(id,m,[a.co for a in bm.verts],[[a.index for a in j.verts] for j in bm.faces]);bm.free()
 for a in ob.data.polygons:a.use_smooth=True
 mod=ob.modifiers.new('Normals','WEIGHTED_NORMAL');mod.weight=35
 return ob
def box(id,m,x,y,w,h,d,t,b=.003,r=0,F=None):return panel(id,m,rect(x,y,w,h,r),d,t,b,F)
def rod(id,m,a,b,r):
 a,b=Vector(a),Vector(b);v=(b-a).normalized();u=v.orthogonal().normalized();w=v.cross(u)
 mesh(id,m,[o+r*(u*cos(i*pi/6)+w*sin(i*pi/6)) for o in [a,b] for i in range(12)],[(i,(i+1)%12,(i+1)%12+12,i+12) for i in range(12)]+[list(reversed(range(12))),list(range(12,24))])

def arch(c,r=.395):return [(c-r*cos(i*pi/48),.326+r*sin(i*pi/48)) for i in range(49)]
def win(id,outer,shape,F=None):
 panel(id,P,outer,-.027,.053,.004,F,shape(0))
 panel(id,R,shape(-.004),-.014,.041,.002,F,shape(.025))
 panel('glass' if id=='body' else id,G,shape(.022),-.016,.009,.002,F)
for s,k in [(1,'L'),(-1,'R')]:
 door='door'+k;sl='slider' if s<0 else 'body'
 a=arch(-1.46);hx=a[17][0]
 panel('body',P,[(-2.2,.32),(-1.855,.32)]+a[:18]+[(hx,1.074),(-1.84,1.074),(-2.19,.93)],-.032,.064,.005)
 panel(door,P,[(hx+.005,1.074),(hx+.005,a[17][1])]+a[18:]+[(-1.065,.295),(-.483,.295),(-.483,1.074)],-.035,.07,.005)
 box('body',P,-.005,.247,2.128,.088,-.037,.079,.01)
 box('body',R,-.005,.209,2.125,.024,-.026,.065)
 box(sl,P,.181,.684,1.317,.78,-.035,.07,.005)
 panel('body',P,[(.845,.296),(1.065,.296)]+arch(1.46)+[(1.855,.206),(2.254,.206),(2.254,1.074),(.845,1.074)],-.035,.07,.006)
 for c in [-1.46,1.46]:
  for j,l,id in ([(0,17,'body'),(17,48,door)] if c<0 else [(0,48,'body')]):
   panel(id,P,arch(c)[j:l+1]+arch(c,.429)[j:l+1][::-1],.003,.019,.004)
   def trim(r):return [(c-r*cos((i+.04 if i==j else i-.04 if i==l else i)*pi/48),.326+r*sin((i+.04 if i==j else i-.04 if i==l else i)*pi/48)) for i in range(j,l+1)]
   panel(id,R,trim(.388)+trim(.396)[::-1],-.034,.079,.001)
 def trapezoid(t):
  pts=[(-1.65+1.9*t,1.104+t),(-.54-t,1.104+t),(-.54-t,1.772-t),(-1.077+.44*t,1.772-t)]
  out=[]
  for i,v in enumerate(pts):
   v=Vector(v);a=v+(Vector(pts[i-1])-v).normalized()*.053;b=v+(Vector(pts[(i+1)%4])-v).normalized()*.053
   for j in range(7):
    u=j/6;out.append(tuple((1-u)**2*a+2*u*(1-u)*v+u*u*b))
  return out
 def subdiv(p):
  result=[]
  for i,c in enumerate(p):
   v=Vector(c);a=v+(Vector(p[i-1])-v).normalized()*.015;b=v+(Vector(p[(i+1)%4])-v).normalized()*.015
   for j in range(7):
    t=j/6;result.append(tuple(a*(1-t)**2+v*(2*t*(1-t))+b*t*t))
  return result
 win(door,subdiv([(-1.722,1.073),(-.483,1.073),(-.483,1.836),(-1.127,1.836)]),trapezoid)
 panel('body',P,[(-1.842,1.074),(-1.724,1.074),(-1.129,1.836),(-1.227,1.836)],-.046,.094,.008)
 for x,w,id in [(.181,1.317,sl),(1.5495,1.409,'body')]:
  win(id,subdiv([(x-w/2,1.073),(x+w/2,1.073),(x+w/2,1.836),(x-w/2,1.836)]) if False else rect(x,1.4545,w,.763,.019),lambda t:rect(x-(.048 if x>1 else 0),1.437,w-(.215 if x>1 else .099)-2*t,.676-2*t,.074-t))
 for x,id in [(-.62,door)]+([(-.34,sl)] if s<0 else []):
  box(id,B,x,.982,.181,.065,.001,.014,.003,.03)
  box(id,R,x,.992,.168,.032,.02,.035,.006,.01)
  box(id,C,x+.061,.991,.016,.016,.038,.004,.001,.007)
 box(door,B,-.776,.787,.49,.47,-.077,.032,.007,.044)
 box(door,R,-.776,.86,.36,.049,-.113,.068,.01,.018)
 if s<0:
  box('body',R,1.433,1.015,1.166,.042,.002,.014)
  box('body',P,1.43,1.035,1.158,.021,.015,.015)
 else:
  box('body',R,-.363,.814,.162,.175,.002,.008,.002,.025)
  box('body',P,-.363,.814,.155,.168,.009,.009,.002,.022)
 for j in range(5):box('body',B,2.147,1.689-.029*j,.089,.014,.002,.012,.002,.006)
 mir='mirror'+k
 panel(mir,R,[(-1.63,1.095),(-1.45,1.095),(-1.45,1.324)],.006,.04,.001)
 rod(mir,B,(-1.54,1.132,s*.91),(-1.52,1.177,s*1.056),.032)
 def mirror(z,y,d):return -1.52+d-.29*(z-1.056),y,s*z
 box(mir,B,1.056,1.283,.192,.232,-.002,.097,.02,.045,mirror)
 box(mir,R,1.056,1.283,.177,.215,.051,.012,.004,.038,mirror)
 box(mir,C,1.056,1.283,.167,.204,.058,.005,.002,.032,mirror)
 box('body',R,-.48,1.172,.013,1.284,-.015,.016,.002)
 if s==-1:box('body',R,.842,1.16,.013,1.319,-.017,.021,.002)
 box('body',R,hx+.0025,.868,.006,.388,-.009,.009,.001)
 box('body',A,-1.848,.861,.076,.032,.007,.018,.004,.012)
def roof(x,z,d):return x,1.943+d-.052*(z/.858)**6-.027*((x-.52)/1.735)**10,z
box('body',P,.466,0,3.375,1.71,-.036,.084,.036,.103,roof)
for s in [-1,1]:
 box('body',P,.478,1.837,3.30,.035,.003,.052,.009,.014)
for j in range(-3,4):box('body',P,.49,.18*j,3.02,.065,.006,.016,.007,.032,roof)
box('body',P,0,1.851,1.652,.053,-.078,.157,.014,.023,rear)
def wind(z,y,d):return -1.818+(y-1.145)*.906+.088*(z/.86)**2-d,y,z*(1-.102*(y-1.145))
win('windshield',rect(0,1.478,1.79,.745,.041),lambda t:rect(0,1.474,1.731-2*t,.684-2*t,.066-t),wind)
def hood(z,u,d):return -2.219+.409*u+.079*(z/.9)**2,.934+.201*u+.029*sin(pi*u)+d-.026*(z/.9)**8,z
box('hood',P,0,.5,1.759,1,.0,.055,.013,.076,hood)
box('body',R,0,1.118,1.755,.056,0,.106,.009,.026,wind)
for z in [-.23,.542]:
 rod('wipers',R,wind(z,1.15,.039),wind(z-.282,1.205,.049),.009)
 for i in range(10):rod('wipers',R,wind(z-.6+i*.062,1.18+i*.005,.049),wind(z-.538+i*.062,1.185+i*.005,.049),.01)

def plate(id,F,y,d):
 if id=='hatch':
  real=F
  F=lambda z,y,d:real(-z,y,d)
 for m,w,h,u in [(R,.545,.138,0),(W,.516,.112,.008),(D,.503,.102,.011),(W,.497,.096,.013)]:
  box(id,m,0,y,w,h,d+u,.007,.002,.009,F)
 for a,b in [((-.076,.035),(-.011,.035)),((-.044,.035),(-.044,-.035)),((.054,.036),(.014,-.012)),((.014,-.012),(.08,-.012)),((.062,.035),(.062,-.035))]:
  offset=.021 if a[0]==.062 else .018
  rod(id,D,F(a[0],y+a[1],d+offset),F(b[0],y+b[1],d+offset),.007)
def badge(id,F,y,d,r):
 def at(x,u):return F(x*r,y+u*r,d+.009)
 box(id,D,0,y,2*r,2*r,d,.014,.002,r,F)
 for j in range(48):
  a=j*pi/24;b=a+pi/24;rod(id,C,at(.94*cos(a),.94*sin(a)),at(.94*cos(b),.94*sin(b)),r*.061)
 for seq in [[(-.46,.83),(-.055,.042),(.055,.042),(.46,.83)],[(-.87,.327),(-.417,-.84),(0,-.07),(.417,-.84),(.87,.327)]]:
  for a,b in zip(seq,seq[1:]):rod(id,C,at(*a),at(*b),r*.077)
box('body',P,0,.569,1.789,.359,-.061,.119,.019,.039,front)
box('grille',D,0,.823,.984,.185,-.037,.062,.003,.01,front)
for j in range(4):box('grille',B,0,.752+.05*j,.994,.022,.005,.038,.005,.006,front)
for j in range(-4,5):
 for row in range(3):box('grille',B,j*.105,.777+row*.05,.014,.026,-.003,.015,.001,0,front)
badge('grille',front,.828,.029,.091)
for s,k in [(1,'L'),(-1,'R')]:
 id='headlight'+k
 box(id,R,s*.683,.824,.401,.183,-.036,.087,.014,.028,front)
 box(id,C,s*.632,.824,.282,.166,.012,.023,.006,.015,front)
 box(id,L,s*.632,.824,.269,.154,.022,.018,.005,.013,front)
 box(id,A,s*.831,.824,.102,.17,.004,.065,.012,.023,front)
 for j in range(24):
  z=s*(.51+j*.011)
  box(id,C,z,.824,.0017,.137,.031,.002,.0005,0,front)
 for j in range(7):box(id,A,s*(.791+j*.012),.824,.004,.136,.037,.004,.001,0,front)
 for j in range(3):box('grille',R,s*.475,.587+j*.047,.294,.027,.001,.014,.003,.011,front)
for F,sign,y in [(front,-1,.392),(rear,1,.381)]:
 box('bumper',B,0,y,1.836,.252,.002,.165,.036,.046,F)
 box('bumper',R,0,y+.054,1.841,.022,.082,.014,.005,.01,F)
 box('bumper',R,0,y-.108,1.794,.054,.015,.128,.015,.024,F)
 for s in [-1,1]:
  box('bumper',B,sign*2.066,y,.396,.246,-.021,.102,.025,.044)
  box('bumper',R,sign*2.065,y+.054,.392,.021,.031,.009,.002,.009)
plate('bumper',front,.404,.091)
box('bumper',D,0,.301,.894,.051,.086,.007,.002,.015,front)
for i in range(-7,8):box('bumper',B,i*.058,.301,.008,.05,.091,.008,.002,0,front)
box('hatch',P,0,.788,1.483,.562,-.035,.07,.009,.018,rear)
win('hatch',rect(0,1.449,1.483,.768,.019),lambda t:rect(0,1.424,1.39-2*t,.654-2*t,.07-t),rear)
for s,k in [(1,'L'),(-1,'R')]:
 box('body',P,s*.799,1.156,.107,1.363,-.045,.093,.011,.029,lambda z,y,d:rear(z-s*.065*max(0,y-1.18),y,d))
 id='tail'+k
 box(id,R,s*.826,.744,.15,.419,.002,.075,.01,.023,rear)
 for y,h,m in [(.607,.124,T),(.721,.094,L),(.819,.092,T),(.908,.077,A)]:
  box(id,m,s*.826,y,.141,h,.033,.039,.008,.013,rear)
badge('hatch',rear,.978,.015,.055)
box('hatch',B,0,.858,.546,.048,.018,.045,.009,.012,rear)
plate('hatch',rear,.756,.013)
rod('hatch',B,rear(0,1.104,-.014),rear(0,1.104,.044),.021)
rod('hatch',R,rear(0,1.104,.042),rear(.548,1.159,.042),.011)
failed=0
for ob in bpy.data.objects:
 bm=bmesh.new();bm.from_mesh(ob.data)
 if any(not e.is_manifold for e in bm.edges):failed+=1
 bm.free()
print("QA nonmanifold",failed,len(bpy.data.objects))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('T4-body.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('T4-raw.glb'),export_apply=True,export_yup=True)
