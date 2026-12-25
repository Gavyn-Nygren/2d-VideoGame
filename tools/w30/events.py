#!/usr/bin/env python3
# Lays the pictures of people.js --events=<dir> out on sheets, nine to a sheet, with what is new in each one written under it.
#   python3 tools/w30/events.py <dir> <out-prefix> [part of the name] [wide=3] [px=640]
import sys, os
from PIL import Image, ImageDraw, ImageFont
d, out, part = sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else ''
wide = int(sys.argv[4]) if len(sys.argv) > 4 else 3
px = int(sys.argv[5]) if len(sys.argv) > 5 else 640
rows = [l.rstrip('\n').split('\t') for l in open(os.path.join(d, 'events.txt')) if part in l.split('\t')[0]]
rows.sort(key=lambda r: r[0])
h, cap, per = px * 9 // 16, 34, wide * 3
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
for n in range(0, len(rows), per):
    some = rows[n:n + per]
    im = Image.new('RGB', (px * wide, (h + cap) * ((len(some) + wide - 1) // wide)), (24, 24, 28)); g = ImageDraw.Draw(im)
    for i, (name, text) in enumerate(some):
        x, y = i % wide * px, i // wide * (h + cap)
        im.paste(Image.open(os.path.join(d, name)).convert('RGB').resize((px, h), Image.LANCZOS), (x, y + cap))
        t = name.split('-')[-1][:-4] + ' ' + text
        g.text((x + 4, y + 3), t[:100], fill=(255, 230, 160), font=font); g.text((x + 4, y + 17), t[100:200], fill=(255, 230, 160), font=font)
    im.save('%s-%02d.jpg' % (out, n // per), quality=88)
print(len(rows), 'pictures')
