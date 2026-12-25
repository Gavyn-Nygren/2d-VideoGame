#!/usr/bin/env python3
# Draws css/fonts/pip-one.woff2: the digit 1 of the pen-cut letters (Almendra), whose own 1 is a small capital I, so that
# "Round 1" read "Round I". One glyph of its own design, made to stand beside Almendra's old-style figures; css/fonts.css
# puts it in the place of the 1 wherever the game writes in Almendra.
# Usage: pip install fonttools brotli, then  python3 tools/quill/digit-one.py   (from the repo folder)
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
p=TTGlyphPen(None)
p.moveTo((26,-9)); p.qCurveTo((95,3),(200,2)); p.qCurveTo((305,2),(362,-8)); p.lineTo((358,16)); p.qCurveTo((318,28),(303,42)); p.qCurveTo((288,58),(286,110))
p.lineTo((288,400)); p.qCurveTo((290,480),(302,536)); p.lineTo((276,546)); p.qCurveTo((232,494),(168,452)); p.qCurveTo((104,412),(34,396)); p.lineTo((30,372)); p.qCurveTo((66,352),(100,354)); p.qCurveTo((128,357),(134,384))
p.lineTo((134,110)); p.qCurveTo((132,58),(116,42)); p.qCurveTo((96,26),(30,14)); p.closePath()
fb=FontBuilder(1000,isTTF=True); fb.setupGlyphOrder(['.notdef','one']); fb.setupCharacterMap({0x31:'one'})
q=TTGlyphPen(None); fb.setupGlyf({'.notdef':q.glyph(),'one':p.glyph()}); fb.setupHorizontalMetrics({'.notdef':(388,0),'one':(400,26)})
fb.setupHorizontalHeader(ascent=951,descent=-345); fb.setupOS2(sTypoAscender=951,sTypoDescender=-345,usWinAscent=951,usWinDescent=345,usWeightClass=700)
fb.setupNameTable({'familyName':'Pip Numerals','styleName':'Bold','copyright':'Drawn for the game Pip & Bo'}); fb.setupPost(); fb.font.flavor='woff2'; fb.save('css/fonts/pip-one.woff2')
