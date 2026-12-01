"""Draw four original woodcut-style plates, each with its own landscape."""
from pathlib import Path
from random import Random
from math import sin
root=Path(__file__).resolve().parents[1]/'art'
root.mkdir(exist_ok=True)
def path(d,fill,extra=''):
    return f'<path d="{d}" fill="{fill}" {extra}/>'
def stroke(d,color,width=1):
    return path(d,'none',f'stroke="{color}" stroke-width="{width}" stroke-linecap="round"')
def circle(x,y,r,color):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{color}"/>'
def plate(name,bg,draw):
    rng=Random(name)
    grit=''.join(stroke(f'M{rng.randrange(640)} {rng.randrange(260)}l{rng.randrange(1,5)} 0','#433922',.65) for _ in range(480))
    (root/(name+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 260"><rect width="640" height="260" fill="{bg}"/>{draw}<g opacity=".13">{grit}</g></svg>')
r=Random(176)
# Spring: a flowering bough, viewed close enough to see the stamens.
spring=circle(480,91,66,'#e4b7bf')
spring+=path('M0 237Q100 183 183 180T350 132Q460 103 551 24Q470 116 357 143T181 191Q100 205 0 262Z','#624747')
for k in range(20):
    x=30+k*24;y=226-k*8 + 11*sin(k*.4);dx=r.randrange(12,80)*(-1 if k%3==0 else 1);dy=-r.randrange(17,66)
    spring+=stroke(f'M{x} {y}q{dx*.6:.0f} -7 {dx} {dy}','#694c48',2)
    for j in range(5):
        bx=x+dx+r.randrange(-14,15);by=y+dy+r.randrange(-12,13);scale=r.uniform(.47,1.04)
        spring+=f'<g transform="translate({bx} {by}) scale({scale:.2f})">'+''.join(path('M0 1Q-8 -1 -6 -8Q-5 -11 -2 -9L0 -7Q4 -11 6 -7Q8 -2 0 1Z',r.choice(['#f6e3db','#e9b4b4','#d9929c']),f'transform="rotate({n*72})" stroke="#a06b73" stroke-width=".7"') for n in range(5))+circle(0,0,1.75,'#986845')+'</g>'
plate('primavera','#f5e2e4',spring)
# Summer: gold sunlight on a river bordered by meadow grasses.
summer=circle(460,80,51,'#e4bd66')+path('M0 148Q80 91 158 122T331 114T480 122T640 95V260H0Z','#96a282')+path('M0 169Q90 124 192 145T371 141T640 130V260H0Z','#677e60')+path('M445 135Q305 153 384 164T315 193Q233 205 350 220T422 260H149Q105 228 227 205T279 178Q234 158 415 143Z','#d4d3ac')
for j in range(110):
    x=r.randrange(640);y=r.randrange(209,265);length=r.randrange(12,69)
    if 190<x<445:continue
    summer+=stroke(f'M{x} {y}q2 -15 {length//4} -{length}','#465e49',1.6)
    summer+=path(f'M{x+length//4} {y-length}q-8 0 -6 9q7 -1 6 -9Z','#bba76b')
plate('verano','#e7ebd8',summer)
# Autumn: a receding lane between copper trunks and falling leaves.
fall=circle(336,119,32,'#e3b181')+path('M0 152Q119 123 222 149T420 141T640 145V260H0Z','#b59a76')+path('M301 151Q391 159 318 174T305 205T433 260H177Q122 226 232 196T290 170Q354 157 301 151Z','#dfc49a')
for x in [16,85,140,206,419,477,549,612]:
    height=abs(x-317)*.76;bottom=154+abs(x-317)*.28;top=bottom-height
    fall+=path(f'M{x-5} {bottom}q7 -{height*.42:.0f} 1 -{height:.0f}q15 {height*.52:.0f} 13 {height:.0f}Z','#695447')
    for j in range(8):
        dx=r.randrange(-51,52);dy=r.randrange(7,47);y=top+r.randrange(2,50)
        fall+=stroke(f'M{x+1} {y+24}q{dx//2} -5 {dx} -{dy}','#71594a',2)
        for n in range(8):
            a=x+dx+r.randrange(-18,18);b=y+24-dy+r.randrange(-15,15)
            fall+=path(f'M{a} {b}q7 -8 13 -4q-4 8 -13 4Z',r.choice(['#ad6746','#bc8050','#c3935d','#926747']))
plate('otono','#efd8c7',fall)
# Winter: a moon above layered ridges, cut with fine lines of snow.
night=circle(504,60,27,'#ebe0c5')
for i in range(64):
    night+=circle(r.randrange(640),r.randrange(6,148),r.choice([.6,.9,1.2]),'#e0ded3')
for d,c in [('M0 175L101 125L158 149L250 91L316 145L402 111L452 143L548 94L640 146V260H0Z','#727f89'),('M0 189L115 157L203 171L311 129L405 167L522 136L640 170V260H0Z','#516675'),('M0 218Q114 168 236 201T448 178T640 192V260H0Z','#384c59'),('M0 233Q163 204 291 232T525 211T640 214V260H0Z','#bbc2c0')]:night+=path(d,c)
for i in range(78):
    x=r.randrange(640);y=r.randrange(230,259);night+=stroke(f'M{x} {y}l{r.randrange(3,24)} -2','#819297',.7)
plate('invierno','#344450',night)
