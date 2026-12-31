#!/usr/bin/env python3
"""Dessine un plan de maison vectoriel (SVG) — exemple d'une maison FICTIVE.
Draws a vector floor plan (SVG) — example of a FICTIONAL house.

FR : copiez ce script et changez les listes (pièces, murs, portes, fenêtres) pour votre maison,
     ou demandez à Claude de le faire à partir d'une photo de votre plan (voir docs/guide.fr.md).
EN : copy this script and change the lists (rooms, walls, doors, windows) for your house,
     or ask Claude to do it from a picture of your plan (see docs/guide.en.md).

    python3 dessiner-plan.py            -> plan-fictif.svg (sans pastilles / no badges)
    python3 dessiner-plan.py --pastilles -> plan-fictif-pastilles.svg (aperçu / preview)
"""
import json, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
ICONS = json.loads((HERE / "mdi-icons.json").read_text())
def P(n): return ICONS[n]
AVEC_PASTILLES = "--pastilles" in sys.argv
INK='#2b3440'; FLOOR='#f8f6f1'; TERR='#e9eff3'; ARC='#8d98a5'
W,H=1400,760
s=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" font-family="Roboto, Helvetica, Arial, sans-serif">']
def icon(n,cx,cy,size,col):
    return f'<path transform="translate({cx-size/2} {cy-size/2}) scale({size/24})" d="{P(n)}" fill="{col}"/>'
# exterior zones
s.append(f'<rect x="650" y="26" width="180" height="64" fill="{TERR}" stroke="#a3acb6" stroke-width="2" stroke-dasharray="9 7"/>')
s.append(f'<text x="790" y="64" text-anchor="middle" font-size="16" fill="#8a97a6">Porche</text>')
s.append(f'<rect x="330" y="520" width="560" height="100" fill="{TERR}" stroke="#a3acb6" stroke-width="2" stroke-dasharray="9 7"/>')
s.append(f'<text x="800" y="576" text-anchor="middle" font-size="18" fill="#8a97a6">Terrasse</text>')
s.append('<rect x="420" y="642" width="300" height="74" rx="6" fill="#4fc3f7" stroke="#d6cbb5" stroke-width="7"/>')
s.append('<text x="570" y="685" text-anchor="middle" font-size="15" font-weight="700" fill="#0d47a1">Piscine</text>')
# shed
s.append(f'<rect x="110" y="610" width="120" height="80" fill="{FLOOR}" stroke="{INK}" stroke-width="7"/>')
s.append(f'<text x="170" y="720" text-anchor="middle" font-size="16" font-weight="700" fill="{INK}">Abri de jardin</text>')
# floor
outer=[(80,90),(1320,90),(1320,370),(1010,370),(1010,520),(80,520)]
s.append('<polygon points="'+' '.join(f'{x},{y}' for x,y in outer)+f'" fill="{FLOOR}"/>')
# rooms (label, icon, cx, cy)
rooms=[('Chambre 1','mdiBedDouble',180,200),('Chambre 2','mdiBed',370,200),(['Salle','de bain'],'mdiShower',520,192),('WC','mdiToilet',615,200),
('Entrée','mdiDoorOpen',740,200),('Bureau','mdiDesk',920,200),('Garage','mdiGarage',1165,215),(['Chambre','parents'],'mdiBedKing',205,420),
('Salon','mdiSofa',540,440),('Cuisine','mdiSilverwareForkKnife',795,430),('Buanderie','mdiWashingMachine',950,420)]
s.append(f'<text x="200" y="316" text-anchor="middle" font-size="14" fill="#6b7785">Couloir</text>')
# walls
INT=7
def wall(x1,y1,x2,y2,w=INT): s.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{INK}" stroke-width="{w}" stroke-linecap="square"/>')
for x in (280,460,580,650,830): wall(x,90,x,280)
wall(80,280,1010,280); wall(80,340,1010,340)
for x in (330,700,890): wall(x,340,x,520)
wall(1010,90,1010,370,10)
s.append('<polygon points="'+' '.join(f'{x},{y}' for x,y in outer)+f'" fill="none" stroke="{INK}" stroke-width="16" stroke-linejoin="miter"/>')
# openings: cut gap then draw leaf + arc
def gap_h(y,a,b,w=20): s.append(f'<line x1="{a}" y1="{y}" x2="{b}" y2="{y}" stroke="{FLOOR}" stroke-width="{w}"/>')
def gap_v(x,a,b,w=20): s.append(f'<line x1="{x}" y1="{a}" x2="{x}" y2="{b}" stroke="{FLOOR}" stroke-width="{w}"/>')
def jamb_h(y,a,b,w): 
    for x in (a,b): s.append(f'<line x1="{x}" y1="{y-w/2}" x2="{x}" y2="{y+w/2}" stroke="{INK}" stroke-width="2"/>')
def door_h(y,a,d,sdir,w=INT):
    gap_h(y,a,a+d,w+4); 
    s.append(f'<line x1="{a}" y1="{y}" x2="{a}" y2="{y+sdir*d}" stroke="{INK}" stroke-width="3"/>')
    s.append(f'<path d="M{a+d} {y} A{d} {d} 0 0 {1 if sdir>0 else 0} {a} {y+sdir*d}" fill="none" stroke="{ARC}" stroke-width="1.6" stroke-dasharray="4 3"/>')
def door_v(x,a,d,sdir,w=INT):
    gap_v(x,a,a+d,w+4)
    s.append(f'<line x1="{x}" y1="{a}" x2="{x+sdir*d}" y2="{a}" stroke="{INK}" stroke-width="3"/>')
    s.append(f'<path d="M{x} {a+d} A{d} {d} 0 0 {0 if sdir>0 else 1} {x+sdir*d} {a}" fill="none" stroke="{ARC}" stroke-width="1.6" stroke-dasharray="4 3"/>')
door_h(280,225,42,-1); door_h(280,405,42,-1); door_h(280,500,40,-1); door_h(280,595,40,-1)
gap_h(280,670,810,11)  # entrée ouverte sur le couloir
door_h(280,845,42,-1)
door_h(340,275,42,1); gap_h(340,390,530,11); door_h(340,715,42,1); door_h(340,960,40,1)
door_v(1010,293,42,1,10)
door_h(90,722,48,1,12)  # porte d'entrée
door_v(1010,467,40,-1,12) # porte buanderie -> jardin
# windows on exterior walls
def win_h(y,a,b):
    s.append(f'<rect x="{a}" y="{y-8}" width="{b-a}" height="16" fill="#fff" stroke="{INK}" stroke-width="2"/>'); s.append(f'<line x1="{a}" y1="{y}" x2="{b}" y2="{y}" stroke="#7fb2d6" stroke-width="2"/>')
def win_v(x,a,b):
    s.append(f'<rect x="{x-8}" y="{a}" width="16" height="{b-a}" fill="#fff" stroke="{INK}" stroke-width="2"/>'); s.append(f'<line x1="{x}" y1="{a}" x2="{x}" y2="{b}" stroke="#7fb2d6" stroke-width="2"/>')
win_h(90,150,210); win_v(80,150,210); win_h(90,340,400); win_h(90,495,545); win_h(90,890,950); win_v(1320,200,260)
win_v(80,400,460); win_h(520,175,235); win_h(520,360,420); win_h(520,460,600); win_h(520,765,825)
# sectional garage door
s.append(f'<line x1="1100" y1="370" x2="1260" y2="370" stroke="#fff" stroke-width="16"/><line x1="1100" y1="370" x2="1260" y2="370" stroke="{INK}" stroke-width="4" stroke-dasharray="12 6"/>')
# labels
for lab,ic,cx,cy in rooms:
    lines=lab if isinstance(lab,list) else [lab]
    s.append(icon(ic,cx,cy-30,24,'#53606e'))
    for i,l in enumerate(lines): s.append(f'<text x="{cx}" y="{cy+i*21}" text-anchor="middle" font-size="18" font-weight="700" fill="{INK}">{l}</text>')
# badges / pastilles (aperçu seulement : dans Home Assistant elles sont posées par picture-elements)
if AVEC_PASTILLES:
    R=14
    def badge(x,y,ic,col,solid=True):
        if solid: s.append(f'<circle cx="{x}" cy="{y}" r="{R}" fill="{col}" stroke="#fff" stroke-width="2.5"/>'+icon(ic,x,y,17,'#fff'))
        else: s.append(f'<circle cx="{x}" cy="{y}" r="{R}" fill="#fff" stroke="{col}" stroke-width="2.5"/>'+icon(ic,x,y,17,col))
    G='#2e7d32'; O='#ef6c00'
    def W_(x,y): badge(x,y,'mdiWindowClosedVariant',G)
    def S_(x,y): badge(x,y,'mdiWindowShutterOpen',O)
    D_=lambda x,y: badge(x,y,'mdiDoorClosed',G)
    # window badges inside, 28px from wall; shutter beside
    W_(166,118); S_(196,118)
    W_(108,180)
    W_(356,118); S_(386,118)
    W_(520,118)
    W_(920,118)
    W_(1292,230)
    W_(108,416); S_(108,446)
    W_(205,492)
    W_(390,492)
    W_(515,492); S_(545,492)
    W_(780,492); S_(810,492)
    D_(780,118)   # porte d'entrée
    D_(1038,314)  # porte garage intérieure
    D_(978,448)   # porte buanderie
    badge(1180,342,'mdiGarage',G)
    # sensors (outlined), kept in free corners
    MO='#7b1fa2'
    badge(700,250,'mdiMotionSensor',MO,False); badge(650,490,'mdiMotionSensor',MO,False); badge(305,492,'mdiMotionSensor',MO,False)
    badge(560,312,'mdiSmokeDetectorVariant','#f9a825',False); badge(1290,120,'mdiSmokeDetectorVariant','#f9a825',False); badge(860,370,'mdiSmokeDetectorVariant','#f9a825',False)
    badge(555,250,'mdiWater','#0097a7',False); badge(730,490,'mdiWater','#0097a7',False); badge(925,490,'mdiWater','#0097a7',False)
    badge(800,250,'mdiAlarmLight','#e6007e',False); badge(360,370,'mdiAlarmLight','#e6007e',False); badge(1050,120,'mdiAlarmLight','#e6007e',False)
    badge(870,600,'mdiAlarmLight','#e6007e',False)
    badge(420,370,'mdiSpeaker','#455a64',False)
    for (x,y) in [(630,48),(1345,395),(55,545),(305,640)]: badge(x,y,'mdiCctv','#2962ff',False)
    D_(230,650)

s.append('</svg>')
svg = '\n'.join(s)
nom = "plan-fictif-pastilles.svg" if AVEC_PASTILLES else "plan-fictif.svg"
(HERE / nom).write_text(svg, encoding="utf-8")
print(nom)
