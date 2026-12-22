# Перерисовка ER-диаграммы: python3 make_er.py (нужен matplotlib)
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

LINE = 0.46
tables = {
 'users': (0.5, 15.5, 4.6, [('PK','id','SERIAL'),('UQ','email','VARCHAR(255)'),('','password_hash','VARCHAR(100)'),('','name','VARCHAR(100)'),('','role','VARCHAR(10)'),('','is_blocked','BOOLEAN'),('','created_at','TIMESTAMPTZ')]),
 'categories': (6.2, 15.5, 4.6, [('PK','id','SERIAL'),('FK','user_id','INT'),('UQ','name','VARCHAR(50)'),('','color','CHAR(7)')]),
 'tags': (11.9, 15.5, 4.6, [('PK','id','SERIAL'),('FK','user_id','INT'),('UQ','name','VARCHAR(30)')]),
 'events': (0.5, 9.8, 4.6, [('PK','id','SERIAL'),('FK','user_id','INT'),('FK','category_id','INT NULL'),('','title','VARCHAR(200)'),('','description','TEXT'),('','location','VARCHAR(255)'),('','starts_at','TIMESTAMPTZ'),('','ends_at','TIMESTAMPTZ')]),
 'tasks': (6.2, 9.8, 4.6, [('PK','id','SERIAL'),('FK','user_id','INT'),('FK','category_id','INT NULL'),('','title','VARCHAR(200)'),('','description','TEXT'),('','status','VARCHAR(12)'),('','priority','SMALLINT'),('','due_date','TIMESTAMPTZ'),('','created_at','TIMESTAMPTZ'),('','updated_at','TIMESTAMPTZ')]),
 'task_tags': (11.9, 9.8, 4.6, [('PK,FK','task_id','INT'),('PK,FK','tag_id','INT')]),
 'notes': (0.5, 4.9, 4.6, [('PK','id','SERIAL'),('FK','user_id','INT'),('FK','category_id','INT NULL'),('','title','VARCHAR(200)'),('','content','TEXT'),('','created_at','TIMESTAMPTZ'),('','updated_at','TIMESTAMPTZ')]),
}
def box(name):
    x,y,w,f = tables[name]; h = LINE*(len(f)+1)+0.1
    return x,y,w,h

fig, ax = plt.subplots(figsize=(17.5, 17.8), dpi=110)
ax.set_xlim(-0.2, 17); ax.set_ylim(0.8, 17.4); ax.axis('off')
ax.text(8.4, 17.1, 'ER-диаграмма базы данных «Органайзер»', ha='center', va='center', fontsize=18, fontweight='bold')

for name,(x,y,w,f) in tables.items():
    _,_,_,h = box(name)
    ax.add_patch(Rectangle((x,y-h),w,h,fc='white',ec='#334155',lw=1.6,zorder=3))
    ax.add_patch(Rectangle((x,y-LINE-0.05),w,LINE+0.05,fc='#2563eb',ec='#334155',lw=1.6,zorder=4))
    ax.text(x+w/2,y-LINE/2-0.02,name,ha='center',va='center',color='white',fontsize=13,fontweight='bold',zorder=5)
    for i,(key,col,typ) in enumerate(f):
        ty = y-LINE-0.05-LINE*(i+0.55)
        ax.text(x+0.12,ty,key,fontsize=9,color='#b45309',fontweight='bold',va='center',zorder=5)
        ax.text(x+1.05,ty,col,fontsize=10.5,va='center',zorder=5)
        ax.text(x+w-0.12,ty,typ,fontsize=9.5,color='#475569',va='center',ha='right',zorder=5)

def link(pts, c, dashed=False, one=None, many=None):
    xs,ys = zip(*pts)
    ax.plot(xs,ys,color=c,lw=1.8,ls='--' if dashed else '-',zorder=2)
    for p,t in ((one,'1'),(many,'N')):
        if p: ax.text(p[0],p[1],t,fontsize=12,fontweight='bold',color=c,zorder=6,ha='center',va='center',bbox=dict(fc='white',ec='none',pad=0.5))

B='#2563eb'; O='#d97706'; G='#16a34a'
link([(5.1,14.6),(6.2,14.6)],B,one=(5.35,14.85),many=(5.95,14.85))
link([(2.8,15.5),(2.8,16.6),(14.2,16.6),(14.2,15.5)],B,one=(2.8,16.05),many=(14.2,16.05))
link([(5.1,12.9),(5.6,12.9),(5.6,9.2),(6.2,9.2)],B,one=(5.35,13.15),many=(5.95,9.45))
link([(2.0,15.5-LINE*8-0.1),(2.0,9.8)],B,one=(2.0,11.55),many=(2.0,10.1))
link([(0.5,13.4),(0.1,13.4),(0.1,4.0),(0.5,4.0)],B,one=(0.3,13.65),many=(0.3,4.25))
link([(8.5,15.5-LINE*5-0.1),(8.5,9.8)],O,True,one=(8.5,13.0),many=(8.5,10.1))
link([(6.2,13.9),(5.85,13.9),(5.85,8.6),(5.1,8.6)],O,True,one=(6.0,14.15),many=(5.35,8.85))
link([(6.2,13.4),(5.5,13.4),(5.5,3.9),(5.1,3.9)],O,True,one=(5.9,13.65),many=(5.3,4.15))
link([(14.2,15.5-LINE*4-0.1),(14.2,9.8)],G,one=(14.2,13.4),many=(14.2,10.1))
link([(10.8,8.9),(11.9,8.9)],G,one=(11.05,9.15),many=(11.65,9.15))

# легенда справа от notes, чтобы не перекрывать таблицы
ly = 3.6
for text,color in [('1 — N  связь «один-ко-многим» (владелец записи)',B),
                   ('- - -  необязательная связь (ON DELETE SET NULL)',O),
                   ('1 — N  теги задач: многие-ко-многим через task_tags',G),
                   ('PK — первичный ключ, FK — внешний ключ, UQ — уникальность','#475569')]:
    ax.text(6.4,ly,text,color=color,fontsize=11.5); ly -= 0.55
fig.savefig('er-diagram.png',bbox_inches='tight',facecolor='white')
fig.savefig('er-diagram.svg',bbox_inches='tight',facecolor='white')
