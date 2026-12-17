"""Transliteration + normalisation helpers (own code; no third-party imports)."""
import re, unicodedata
WX2SLP = str.maketrans({'q':'f','Q':'F','L':'x','f':'N','F':'Y','t':'w','T':'W','d':'q','D':'Q','N':'R','w':'t','W':'T','x':'d','X':'D','R':'z','z':'~','Z':"'"})
def wx2slp(s): return s.translate(WX2SLP)
_IAST = [('ai','E'),('au','O'),('kh','K'),('gh','G'),('ch','C'),('jh','J'),('ṭh','W'),('ḍh','Q'),('th','T'),('dh','D'),('ph','P'),('bh','B'),
         ('ā','A'),('ī','I'),('ū','U'),('ṛ','f'),('ṝ','F'),('ḷ','x'),('ḹ','X'),('ṃ','M'),('ṁ','M'),('ḥ','H'),('ṅ','N'),('ñ','Y'),('ṭ','w'),('ḍ','q'),('ṇ','R'),('ś','S'),('ṣ','z'),('ḻ','L')]
def iast2slp(s):
    s = unicodedata.normalize('NFC', s.lower())
    for a, b in _IAST: s = s.replace(a, b)
    return s
V = {'a':'अ','A':'आ','i':'इ','I':'ई','u':'उ','U':'ऊ','f':'ऋ','F':'ॠ','x':'ऌ','X':'ॡ','e':'ए','E':'ऐ','o':'ओ','O':'औ'}
VS = {'a':'','A':'ा','i':'ि','I':'ी','u':'ु','U':'ू','f':'ृ','F':'ॄ','x':'ॢ','X':'ॣ','e':'े','E':'ै','o':'ो','O':'ौ'}
C = {'k':'क','K':'ख','g':'ग','G':'घ','N':'ङ','c':'च','C':'छ','j':'ज','J':'झ','Y':'ञ','w':'ट','W':'ठ','q':'ड','Q':'ढ','R':'ण','t':'त','T':'थ','d':'द','D':'ध','n':'न',
     'p':'प','P':'फ','b':'ब','B':'भ','m':'म','y':'य','r':'र','l':'ल','v':'व','S':'श','z':'ष','s':'स','h':'ह','L':'ळ'}
O = {'M':'ं','H':'ः','~':'ँ',"'":'ऽ'}
def slp2deva(s):
    out = []; i = 0; n = len(s)
    while i < n:
        ch = s[i]
        if ch in C:
            out.append(C[ch])
            nx = s[i+1] if i+1 < n else ''
            if nx in VS: out.append(VS[nx]); i += 2; continue
            out.append('्'); i += 1; continue
        if ch in V: out.append(V[ch])
        elif ch in O: out.append(O[ch])
        else: return None
        i += 1
    return unicodedata.normalize('NFC', ''.join(out))
RV = {v: k for k, v in V.items()}; RVS = {v: k for k, v in VS.items() if v}; RC = {v: k for k, v in C.items()}; RO = {v: k for k, v in O.items()}
def deva2slp(s):
    s = unicodedata.normalize('NFC', s); out = []; i = 0; n = len(s)
    while i < n:
        ch = s[i]
        if ch in RC:
            out.append(RC[ch]); nx = s[i+1] if i+1 < n else ''
            if nx == '्': i += 2; continue
            if nx in RVS: out.append(RVS[nx]); i += 2; continue
            out.append('a'); i += 1; continue
        if ch in RV: out.append(RV[ch])
        elif ch in RO: out.append(RO[ch])
        else: return None
        i += 1
    return ''.join(out)
_NAS = [('kKgG','N'),('cCjJ','Y'),('wWqQ','R'),('tTdD','n'),('pPbBm','m')]
def nkey(slp):
    """comparison key: anusvara before a stop -> class nasal, final M -> m (the platform's spellingKey idea, on SLP1)"""
    out = []
    for i, ch in enumerate(slp):
        if ch == 'M':
            nx = slp[i+1] if i+1 < len(slp) else None
            if nx is None: out.append('m'); continue
            for stops, nas in _NAS:
                if nx in stops: out.append(nas); break
            else: out.append('M')
        else: out.append(ch)
    return ''.join(out)
def lkey(slp):
    """loose join key across dictionary spelling habits (MW pattra/chattra/varttA vs current patra/chatra/vArtA)"""
    k = nkey(slp)
    k = k.replace('ttr', 'tr').replace('rtt', 'rt').replace('rmm', 'rm').replace('ryy', 'ry').replace('rvv', 'rv').replace('rRR', 'rR').replace('rgg','rg').replace('rjj','rj').replace('rdD','rD').replace('rdd','rd')
    return k
SLPOK = re.compile(r"^[aAiIuUfFxXeEoOMH~kKgGNcCjJYwWqQRtTdDnpPbBmyrlvSzshL']+$")
VOW = set('aAiIuUfFxXeEoO')
def aksharas(slp):
    return sum(1 for ch in slp if ch in VOW)
def rule_nom(stem, g):
    """nominative singular by rule ONLY for regular vowel stems; None otherwise. g in m/f/n."""
    if len(stem) < 2: return None
    e = stem[-1]
    if e == 'a': return stem + 'H' if g == 'm' else (stem + 'm' if g == 'n' else None)
    if e == 'A' and g == 'f': return stem
    if e == 'i': return stem + 'H' if g in 'mf' else stem
    if e == 'I' and g == 'f': return stem          # nadI-type only; SrI/strI-type must come from a source
    if e == 'u': return stem + 'H' if g in 'mf' else stem
    if e == 'U' and g == 'f': return stem + 'H'
    # -in masculines: nominative -ī (6.4.13 sau ca, 8.2.7 nalopaḥ): हस्तिन् -> हस्ती, वालिन् -> वाली; not पथिन् मथिन् ऋभुक्षिन् (7.1.85)
    if stem.endswith('in') and g == 'm' and len(stem) >= 4 and stem not in ('paTin', 'maTin', 'fBukzin'): return stem[:-2] + 'I'
    # round 3 (Sanskrit review, systemic cause 1): the other consonant stems whose nominative is as regular as the vowel stems'
    if len(stem) >= 4 and stem.endswith('an') and stem not in ('ahan', 'akzan', 'asTan', 'daDan', 'sakTan', 'asan', 'Asan', 'yUzan', 'dozan', 'yakan', 'Sakan', 'udan'):      # 6.1.63: the padādi substitutes have no nominative      # 7.1.75: akṣan, asthan, dadhan, sakthan have no nominative (akṣi …)          # राजन् -> राजा, कृतवर्मन् -> कृतवर्मा; n. नामन् -> नाम, पर्वन् -> पर्व
        return stem[:-1] if g == 'n' else stem[:-2] + 'A'
    if len(stem) >= 4 and re.search(r'[mv]at$', stem) and g == 'm': return stem[:-2] + 'An'       # हनुमत् -> हनुमान्, इरावत् -> इरावान्
    if g == 'm' and re.search(r'(?:vidvas|mIQvas|dASvas|[iI]vas)$', stem): return stem[:-2] + 'An'       # round 9: perfect participles in -vas: विद्वस् -> विद्वान् (7.1.70), not *विद्वाः
    if g == 'm' and len(stem) >= 4 and re.search(r'(?:Iyas|eyas|yAyas|Uyas)$', stem): return stem[:-2] + 'An'      # round 12 (Sanskrit review): comparatives in -(ī)yas: श्रेयस् -> श्रेयान्, अल्पीयस् -> अल्पीयान् (7.1.70), not *श्रेयाः
    if len(stem) >= 4 and stem.endswith('as') and stem not in ('uSanas', 'anehas', 'purudaMsas'):   # विश्रवस् -> विश्रवाः, उषस् f. -> उषाः; n. मनस् -> मनः
        return stem[:-1] + 'H' if g == 'n' else stem[:-2] + 'AH'
    if len(stem) >= 4 and stem[-2:] in ('is', 'us'): return stem[:-1] + 'H'                         # हविस् -> हविः, धनुस् -> धनुः
    if len(stem) >= 4 and stem.endswith('f') and g in 'mf': return stem[:-1] + 'A'                  # त्वष्टृ -> त्वष्टा, सवितृ -> सविता
    if len(stem) >= 4 and stem[-2:] in ('it', 'ut', 'ft'): return stem                              # परीक्षित्, अभिजित्, मरुत्, विद्युत् (a stem in -t after i/u/ṛ is its own nominative)
    return None
UNDOUBLE = re.compile(r'r([kKgGcCjJwWqQRtTdDnpPbBmyvlSzs])\1')
def undouble(slp):
    """one spelling convention (round 3): no doubled consonant after r (कर्ण्ण -> कर्ण, सूर्य्य -> सूर्य), as the platform and learners spell"""
    return UNDOUBLE.sub(r'r\1', slp) if slp else slp
