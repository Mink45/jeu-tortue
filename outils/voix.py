"""Fabrique les voix du jeu à partir de donnees.js.
  python3 voix.py modele_supertonic dossier_whisper dossier_cache i n [clé…]   -> enregistre la part i sur n (reprend où il en était)
  python3 voix.py assemble dossier_cache dossier_jeu                           -> écrit voix-*.mp3 et voix.json
Chaque prise est réécoutée par reconnaissance vocale ; on garde la plus nette.
Voix : Supertonic 3 (Supertone, modèle sous licence OpenRAIL-M)."""
import sys, os, re, json, glob, subprocess, unicodedata, difflib
ICI = os.path.dirname(os.path.abspath(__file__))
s = open(ICI + "/../donnees.js").read(); D = json.loads(s[s.index("=") + 1:].strip().rstrip(";"))
TORTUE = (3, .95, 1.07)  # voix, vitesse, hauteur
C = {}  # clé -> (banque, texte, voix, vitesse, hauteur)
def c(b, k, t, v=TORTUE): C[k] = (b, t, *v)

def nb(n):
    u = "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf".split()
    d = {2: "vingt", 3: "trente", 4: "quarante", 5: "cinquante", 6: "soixante"}
    if n < 20: return u[n]
    if n == 100: return "cent"
    if n >= 80: return "quatre-vingts" if n == 80 else "quatre-vingt-" + u[n - 80]
    b, r = ("soixante", n - 60) if n >= 60 else (d[n // 10], n % 10)
    return b + ("" if r == 0 else (" et " if r in (1, 11) else "-") + u[r])
maj = lambda t: t[0].upper() + t[1:]

for k, t in D["phrases"].items(): c("a", k, t)
for a, (nom, v, vit, h, t) in D["amis"].items():
    c("a", "f_" + a, t, (v, vit, h)); c("a", "a_" + a, maj(nom) + " !")
    c("a", "ou_" + a, [f"Oh ! Où est passé {nom} ?", f"Mais… où se cache {nom} ?"][len(nom) % 2] if not nom.startswith("la ") else f"Mais… où se cache {nom} ?")
for k, t in D["lieux"].items():
    if k.split("_")[0] in ("derriere", "dans") or k == "sous_bateau": c("a", "ici_" + k, f"Regarde… {t} !")
    if k.endswith("_coffre"): c("a", "qui_" + k, f"Qui est {t} ?")
for n in range(1, 101):
    c("n", f"n{n}", maj(nb(n)) + " !")
    c("n", f"cn{n}", [f"Où est le {nb(n)} ?", f"Trouve le {nb(n)} !", f"Cherche le {nb(n)} !"][n % 3])
    c("n", f"an{n}", [f"Ah, ça, c'est le {nb(n)}.", f"Ça, c'est le {nb(n)}."][n % 2])
for n in range(10, 100, 10): c("n", f"nid{n}", f"Encore dix bébés tortues ! Tu sais compter jusqu'à {nb(n)} !")
NOM = dict(E="eux", H="ache", Y="i grec", W="double vé", É="é, avec un accent aigu", Â="a, avec un chapeau", È="è, avec un accent grave", Ê="ê, avec un chapeau", Ë="eux, avec deux petits points", Ï="i, avec deux petits points", Î="i, avec un chapeau", Ô="o, avec un chapeau", Ç="c, avec une cédille")
c("l", "l-", "Le trait d'union !"); c("l", "cl-", "Où est le trait d'union ?"); c("l", "al-", "Ça, c'est le trait d'union.")
for l in "ABCDEFGHIJKLMNOPQRSTUVWXYZÉÂÈÊËÏÎÔÇ":
    t = NOM.get(l, l)
    c("l", "l" + l, f"La lettre {t} !"); c("l", "cl" + l, f"Où est la lettre {t} ?"); c("l", "al" + l, f"Ça, c'est la lettre {t}.")
for m, (nom, _, son) in D["mots"].items():
    c("m", "m_" + m, maj(nom) + " !"); mot = nom.split(" ")[-1].split("'")[-1]
    c("m", "am_" + m, f"Ah, ça, c'est {nom}."); c("m", "em_" + m, f"Tu as écrit : {mot} ! Bravo !")
    c("m", "tm_" + m, f"On va écrire : {mot} !")
    for x in son.split("-"): c("m", "s_" + x, x + ".", (TORTUE[0], .85, TORTUE[2]))

N = lambda t: re.sub("[^a-z0-9]", "", unicodedata.normalize("NFD", t.lower().replace("œ", "oe")).encode("ascii", "ignore").decode())

# phrases que la voix articule mal : on les tourne autrement
for k, t in {"n20": "Voilà le vingt !", "n21": "Voilà le vingt et un !", "n29": "Et vingt-neuf !", "cn20": "Trouve le vingt !", "cn90": "Cherche le quatre-vingt-dix !", "cn99": "Cherche le quatre-vingt-dix-neuf !", "bravo9": "Youpi, bravo !", "decollage": "Et zéro ! Décollage !",
             "tm_SEAU": "On va écrire le mot seau !", "tm_LAPIN": "On va écrire le mot lapin !", "m_RAIE": "Voici la raie !", "an63": "Non, ça, c'est le soixante-trois.", "ou_RAIE": "Oh ! Où est passée la raie ?",
             "cent": "Tu as compté jusqu'à cent ! Voilà cent bébés tortues dans la mer, grâce à toi ! Bravo, Juline !"}.items(): C[k] = (C[k][0], t, *C[k][2:])

# les mêmes phrases sans prénom, pour les autres enfants
for k, t in D["neutres"].items(): C["_" + k] = ("a", t, *C[k][2:])

# syllabes : un vrai mot qui se prononce pareil est bien mieux dit que la syllabe seule
DIT = dict(pin="pain", quin="quint", can="camp", man="ment", an="en", fo="faux", cho="chaud", to="tôt", bo="beau", do="dos", lo="l'eau", ro="rôt", mo="mot", vé="V", pé="P", té="T", né="né", son="son", mi="mi", li="lit", pi="pie", lu="lu", tu="tu", rou="roue", mou="mou", teu="te", queu="que", neu="ne", leu="le", seu="se", reu="re")
def variante(k, t, e):  # quand on refait un clip : autres ponctuations, débits et graphies
    if k.startswith("s_"): t = (DIT.get(k[2:], k[2:]) if e % 2 == 0 else k[2:]) + "."
    u = re.sub(r"[.!?]$", "", t).strip()
    if e % 4 in (1, 3): u = re.sub(r"(vingt|soixante|quatre|dix)-", r"\1 ", u)
    return u + [" !", ".", "…", " !", ","][e % 5] if not t.endswith("?") else u + " ?"

def enregistre(modele, whisper, cache, i, n, cles):
    import numpy as np, sherpa_onnx as S
    g = lambda d, p: glob.glob(f"{d}/**/{p}", recursive=True)[0]
    m = S.OfflineTtsSupertonicModelConfig(**{k: g(modele, f) for k, f in dict(duration_predictor="duration_predictor*.onnx", text_encoder="text_encoder*.onnx", vector_estimator="vector_estimator*.onnx", vocoder="vocoder*.onnx", tts_json="tts.json", unicode_indexer="unicode_indexer.bin", voice_style="voice.bin").items()})
    T = S.OfflineTts(S.OfflineTtsConfig(model=S.OfflineTtsModelConfig(supertonic=m, num_threads=1)))
    R = S.OfflineRecognizer.from_whisper(encoder=g(whisper, "*encoder.int8.onnx"), decoder=g(whisper, "*decoder.int8.onnx"), tokens=g(whisper, "*tokens.txt"), language="fr", num_threads=1)
    def asr(x, sr):
        r = R.create_stream(); r.accept_waveform(sr, np.concatenate([np.zeros(sr // 4, np.float32), x, np.zeros(sr // 2, np.float32)])); R.decode_stream(r); return r.result.text
    os.makedirs(cache, exist_ok=True); num = {N(nb(k)): str(k) for k in range(1, 101)}
    for k in [k for k in C if not cles or k in cles][i::n]:
        f = f"{cache}/{k}.mp3"
        if os.path.exists(f) and not cles: continue
        b, t, v, vit, h = C[k]; best = (-1,); essais = 14 if cles else 5 if k.startswith("s_") else 4 if len(t) > 14 else 3
        attendu = {N(t)}
        if k.startswith("s_") and k[2:] in DIT: attendu.add(N(DIT[k[2:]]))
        for q, d in num.items():
            if N(t).endswith(q) and re.match(r"(n|cn|an|nid)\d+$", k) and d == re.sub(r"\D", "", k): attendu.add(N(t)[:-len(q)] + d)
        for e in range(essais):
            gc = S.GenerationConfig(); gc.sid = v; gc.num_steps = 16 if cles else 10; gc.speed = vit * [1, .95, 1.04, .9, .85][e % 5]; gc.extra = {"lang": "fr"}
            dit = variante(k, t, e) if cles else t; a = T.generate(dit.replace("Juline", "Jullinne"), gc); x = np.array(a.samples, np.float32); lu = asr(x, a.sample_rate)
            q = max(difflib.SequenceMatcher(None, re.sub('jol[ei]ne|jolyne|julinne|julline|jeline|juleen', 'juline', N(lu)), w).ratio() for w in attendu)
            if q > best[0]: best = (q, x, a.sample_rate, lu)
            if q >= .97: break
        q, x, sr, lu = best
        flt = (f"asetrate={int(sr * h)},aresample={sr},atempo={1 / h:.4f}," if h != 1 else "") + "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,adelay=25,apad=pad_dur=0.07,loudnorm=I=-17:TP=-1.5"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", flt, "-ar", "24000", "-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", f], input=x.astype(np.float32).tobytes(), check=True)
        print(f"{q:.2f}|{k}|{t}|{lu.strip()}", flush=True)

def assemble(cache, jeu):
    idx = {}; data = {}
    for k, (b, t, *_) in C.items():
        o = open(f"{cache}/{k}.mp3", "rb").read(); d = data.setdefault(b, bytearray()); idx[k] = [b, len(d), len(o), t]; d += o
    for b, d in data.items(): open(f"{jeu}/voix-{b}.mp3", "wb").write(d)
    json.dump(idx, open(f"{jeu}/voix.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(len(idx), "clips", {b: len(d) // 1024 for b, d in data.items()}, "Ko")

if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "assemble": assemble(a[1], a[2])
    elif a[0] == "liste": print(len(C)); [print(k, *v) for k, v in C.items()]
    else: enregistre(a[0], a[1], a[2], int(a[3]), int(a[4]), set(a[5:]))
