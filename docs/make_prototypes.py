# Прототипы (wireframe) пяти ключевых экранов: python3 make_prototypes.py
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch

P='#2563eb'; BG='#f8fafc'; LINE='#e2e8f0'; MUTED='#64748b'; TXT='#0f172a'; RED='#dc2626'; GRN='#16a34a'; AMB='#b45309'
OUT='prototypes/'

def canvas():
    fig=plt.figure(figsize=(12.8,8),dpi=100); ax=fig.add_axes([0,0,1,1])
    ax.set_xlim(0,128); ax.set_ylim(80,0); ax.axis('off'); ax.add_patch(FancyBboxPatch((0,0),128,80,boxstyle='square,pad=0',fc=BG,ec='none'))
    return fig,ax
def box(ax,x,y,w,h,fc='white',ec=LINE,lw=1,r=0.6):
    ax.add_patch(FancyBboxPatch((x+r,y+r),w-2*r,h-2*r,boxstyle=f'round,pad={r},rounding_size={r}',fc=fc,ec=ec,lw=lw))
def t(ax,x,y,s,size=9,color=TXT,w='normal',ha='left',va='center'):
    ax.text(x,y,s,fontsize=size,color=color,fontweight=w,ha=ha,va=va)
def btn(ax,x,y,w,h,s,primary=False,danger=False):
    if primary: box(ax,x,y,w,h,fc=P,ec=P); t(ax,x+w/2,y+h/2,s,8.5,'white','bold','center')
    else: box(ax,x,y,w,h,fc='white',ec=LINE); t(ax,x+w/2,y+h/2,s,8,RED if danger else TXT,'normal','center')
def field(ax,x,y,w,h,s,color=MUTED): box(ax,x,y,w,h,ec='#cbd5e1'); t(ax,x+1.2,y+h/2,s,8.5,color)
def check(ax,x,y,on=False):
    box(ax,x,y,2.2,2.2,fc=P if on else 'white',ec=P if on else '#94a3b8',r=0.3)
    if on: t(ax,x+1.1,y+1.15,'✓',7,'white','bold','center')
def shell(ax,active,title,user='Анна Студентова',admin=False):
    ax.add_patch(FancyBboxPatch((0,0),128,6,boxstyle='square,pad=0',fc='white',ec=LINE))
    t(ax,3,3,'Органайзер',11,P,'bold'); t(ax,98,3,user,8.5,MUTED); btn(ax,115,1.1,10,3.8,'Выйти')
    ax.add_patch(FancyBboxPatch((0,6),22,74,boxstyle='square,pad=0',fc='white',ec=LINE))
    items=['Главная','Задачи','Календарь','Заметки','Профиль']+(['Админ-панель'] if admin else [])
    for i,n in enumerate(items):
        y=9+i*5.2
        if n==active: box(ax,1.5,y,19,4.4,fc='#eff6ff',ec='#eff6ff'); t(ax,3.5,y+2.2,n,9,P,'bold')
        else: t(ax,3.5,y+2.2,n,9,MUTED)
    t(ax,25,12.5,title,15,TXT,'bold')
def label(ax,s):
    pass  # подписи рисунков оформляются в тексте отчёта

# ---------- 1. Вход ----------
fig,ax=canvas()
box(ax,44,12,40,52,r=1.2); t(ax,64,19,'Вход в Органайзер',14,TXT,'bold','center')
t(ax,48,27,'Email',8,MUTED); field(ax,48,29,32,5,'name@example.com')
t(ax,48,38.5,'Пароль',8,MUTED); field(ax,48,40.5,32,5,'••••••••')
t(ax,48,48.5,'Неверный email или пароль',8,RED)
btn(ax,48,51,32,5.5,'Войти',primary=True)
t(ax,64,60.5,'Нет аккаунта?  Зарегистрироваться',8.5,P,ha='center')
t(ax,64,70,'При регистрации добавляется поле «Имя»; ошибки показываются под полями',8.5,MUTED,ha='center')
label(ax,'Рисунок 3.3 — Прототип экрана «Вход и регистрация»')
fig.savefig(OUT+'3.3-auth.png'); plt.close(fig)

# ---------- 2. Главная ----------
fig,ax=canvas(); shell(ax,'Главная','Здравствуйте, Анна')
btn(ax,104,9.5,21,5,'+ Новая задача',primary=True)
cols=[('Просрочено',RED,[('Отправить отчёт','вчера, 12:00')]),
      ('Сегодня',TXT,[('Сдать курсовую работу','сегодня, 18:00'),('Оплатить интернет','сегодня, 20:00')]),
      ('События на неделю',TXT,[('Консультация по курсовой','завтра, 10:00 · Ауд. 305'),('Встреча с командой','25 дек, 14:00 · Zoom')])]
for i,(h,c,items) in enumerate(cols):
    x=25+i*34; box(ax,x,19,32,50)
    t(ax,x+2,23.5,h,10.5,c,'bold')
    for j,(a,b) in enumerate(items):
        y=28+j*10; box(ax,x+1.5,y,29,8.2,ec=LINE)
        if i<2: check(ax,x+2.8,y+3)
        t(ax,x+(6.5 if i<2 else 3),y+3,a,8.5,TXT,'bold'); t(ax,x+(6.5 if i<2 else 3),y+6,b,7.3,MUTED)
label(ax,'Рисунок 3.4 — Прототип экрана «Главная»: срочное видно сразу после входа')
fig.savefig(OUT+'3.4-dashboard.png'); plt.close(fig)

# ---------- 3. Задачи ----------
fig,ax=canvas(); shell(ax,'Задачи','Задачи')
btn(ax,104,9.5,21,5,'+ Новая задача',primary=True)
field(ax,25,18,32,4.6,'Поиск по задачам')
for i,s in enumerate(['Любой статус ▾','Любой приоритет ▾','Все категории ▾','По сроку ▾']):
    field(ax,59+i*17,18,15.5,4.6,s,TXT)
rows=[('Сдать курсовую работу','Высокий','В работе','до 27 дек','Учёба','#срочно #важно',False,RED),
      ('Подготовить презентацию','Средний','К выполнению','до 29 дек','Учёба','',False,AMB),
      ('Отправить отчёт','Высокий','К выполнению','просрочено','Работа','',False,RED),
      ('Оплатить интернет','Средний','К выполнению','до 24 дек','Дом','',False,AMB),
      ('Купить продукты','Низкий','Выполнено','','Дом','#дом',True,GRN)]
for i,(a,pr,st,d,cat,tg,done,pc) in enumerate(rows):
    y=25+i*9.3; box(ax,25,y,100,8.2)
    check(ax,27,y+3,done)
    t(ax,31.5,y+3,a,9.5,MUTED if done else TXT,'bold')
    t(ax,31.5,y+6.1,pr,7.5,pc,'bold'); x=31.5+len(pr)*0.78+2
    t(ax,x,y+6.1,st,7.5,MUTED); x+=len(st)*0.78+2
    if d: t(ax,x,y+6.1,d,7.5,RED if d=='просрочено' else MUTED,'bold' if d=='просрочено' else 'normal'); x+=len(d)*0.78+2
    t(ax,x,y+6.1,cat,7.5,P); t(ax,x+len(cat)*0.78+2,y+6.1,tg,7.5,P)
    btn(ax,103,y+2,10,4.2,'Изменить'); btn(ax,114,y+2,9.5,4.2,'Удалить',danger=True)
t(ax,75,75,'‹ Назад        Страница 1 из 2        Вперёд ›',8.5,MUTED,ha='center')
label(ax,'Рисунок 3.5 — Прототип экрана «Задачи»: поиск и фильтры над списком, пагинация внизу')
fig.savefig(OUT+'3.5-tasks.png'); plt.close(fig)

# ---------- 4. Календарь ----------
fig,ax=canvas(); shell(ax,'Календарь','Календарь')
btn(ax,104,9.5,21,5,'+ Новое событие',primary=True)
btn(ax,25,17,5,4.4,'‹'); t(ax,43,19.2,'декабрь 2026',10.5,TXT,'bold','center'); btn(ax,55,17,5,4.4,'›'); btn(ax,62,17,12,4.4,'Сегодня')
box(ax,102,17,23,4.4); box(ax,102,17,11.5,4.4,fc=P,ec=P); t(ax,107.7,19.2,'Месяц',8,'white','bold','center'); t(ax,119.3,19.2,'Неделя',8,TXT,ha='center')
cw=100/7
for i,d in enumerate(['Пн','Вт','Ср','Чт','Пт','Сб','Вс']):
    ax.add_patch(FancyBboxPatch((25+i*cw,23),cw,3.6,boxstyle='square,pad=0',fc='#f1f5f9',ec=LINE)); t(ax,25+i*cw+cw/2,24.8,d,8,MUTED,ha='center')
start=30
evs={24:[('Консультация','e')],25:[('Встреча','e')],22:[('Сдать курсовую','t')],27:[('Защита','t')],23:[('Отчёт','t'),('Звонок','e')]}
for r in range(5):
    for c in range(7):
        n=start-1+ (r*7+c) - 2 if False else None
for r in range(5):
    for c in range(7):
        idx=r*7+c; day=(idx-1) % 31 + 1 if idx>0 else 30
        # 30 ноя (пн) … 3 янв: 30,1..31,1,2,3
        seq=[30]+list(range(1,32))+[1,2,3]
        day=seq[idx]; other = idx==0 or idx>=32
        x=25+c*cw; y=26.6+r*8.3
        ax.add_patch(FancyBboxPatch((x,y),cw,8.3,boxstyle='square,pad=0',fc='#f8fafc' if other else 'white',ec=LINE))
        if day==22 and not other: box(ax,x+0.8,y+0.6,2.6,2.4,fc=P,ec=P,r=1); t(ax,x+2.1,y+1.8,str(day),7.5,'white','bold','center')
        else: t(ax,x+1.5,y+1.9,str(day),7.5,MUTED if other else TXT)
        if not other:
            for k,(name,kind) in enumerate(evs.get(day,[])):
                box(ax,x+0.8,y+3.3+k*2.4,cw-1.6,2.1,fc='#dbeafe' if kind=='e' else '#fef3c7',ec='none',r=0.3)
                t(ax,x+1.4,y+4.35+k*2.4,name,6.5,'#1e40af' if kind=='e' else '#92400e')
box(ax,25,68.5,100,9.5)
t(ax,27,71.5,'22 декабря, вторник',9.5,TXT,'bold')
box(ax,26.5,73.3,97,3.8); t(ax,28,75.2,'Сдать курсовую работу',8,TXT,'bold'); t(ax,60,75.2,'срок задачи · 18:00',7.5,MUTED)
label(ax,'Рисунок 3.6 — Прототип экрана «Календарь»: цвет различает события (синий) и сроки задач (жёлтый)')
fig.savefig(OUT+'3.6-calendar.png'); plt.close(fig)

# ---------- 5. Админка ----------
fig,ax=canvas(); shell(ax,'Админ-панель','Админ-панель','Администратор',admin=True)
for i,(n,v) in enumerate([('Пользователи','12'),('Заблокировано','1'),('Задачи','148'),('События','37'),('Заметки','52')]):
    x=25+i*20.4; box(ax,x,17,19,10); t(ax,x+2,21.3,v,14,TXT,'bold'); t(ax,x+2,25,n,8,MUTED)
field(ax,25,30,40,4.6,'Поиск по имени или email')
box(ax,25,37,100,36)
ax.add_patch(FancyBboxPatch((25,37),100,5,boxstyle='square,pad=0',fc='#f1f5f9',ec=LINE))
for x,h in [(27,'ID'),(33,'Имя'),(55,'Email'),(85,'Роль'),(94,'Статус')]: t(ax,x,39.5,h,8,MUTED,'bold')
users=[('1','Администратор','admin@example.com','admin','Активен',False),('2','Анна Студентова','user@example.com','user','Активен',False),
       ('3','Иван Петров','ivan@example.com','user','Заблокирован',True),('4','Мария Сидорова','maria@example.com','user','Активен',False),('5','Олег Смирнов','oleg@example.com','user','Активен',False)]
for i,(a,b,c,d,e,bl) in enumerate(users):
    y=42+i*6.2
    ax.plot([25,125],[y,y],color=LINE,lw=0.8)
    for x,s in [(27,a),(33,b),(55,c),(85,d)]: t(ax,x,y+3.1,s,8.2)
    t(ax,94,y+3.1,e,8.2,RED if bl else TXT,'bold' if bl else 'normal')
    if i==0: btn(ax,104,y+1,10,4.2,'—'); btn(ax,115,y+1,9,4.2,'—')
    else: btn(ax,104,y+1,10.5,4.2,'Разблок.' if bl else 'Заблок.'); btn(ax,115.5,y+1,8.5,4.2,'Удалить',danger=True)
t(ax,75,75.5,'‹ Назад        Страница 1 из 2        Вперёд ›',8.5,MUTED,ha='center')
label(ax,'Рисунок 3.7 — Прототип экрана «Админ-панель»: статистика и управление пользователями (кнопки для своей записи отключены)')
fig.savefig(OUT+'3.7-admin.png'); plt.close(fig)
print('ok')
