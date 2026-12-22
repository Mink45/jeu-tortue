"""Fabrique les voix du jeu à partir de donnees.js.
  python3 voix.py dit dossier_prises nombre [clé…]                    -> enregistre plusieurs prises de chaque phrase
  python3 voix.py porte dossier_prises nombre clé…                    -> pareil pour des sons très courts, dits au bout d'une phrase puis découpés
  python3 voix.py choisit dossier_prises whisper dossier_cache [clé…] -> garde la meilleure prise et l'anime
  python3 voix.py assemble dossier_cache dossier_jeu                  -> écrit voix-*.mp3 et voix.json
  python3 voix.py dossier dossier_kit                                 -> prépare la liste des phrases pour un autre studio ou un autre agent (voir voix-kit/CONSIGNES.md)
  python3 voix.py importe dossier_sons dossier_jeu [essai]            -> met dans le jeu des sons faits ailleurs (un fichier par clé, ffmpeg nécessaire)
Voix : Kyutai TTS 1.6B, voix françaises « developpeuse-3 » (la tortue) et « fabieng », puis mélodie amplifiée avec WORLD.
Chaque prise est réécoutée deux fois : les sons (wav2vec2 phonétique) et les mots (Whisper). Parmi les prises bien dites, on garde la plus chantante.
pip install moshi pyworld librosa sherpa-onnx "transformers<5" espeakng-loader phonemizer-fork "setuptools<80" "numpy<2.3" ; NO_TORCH_COMPILE=1 sans carte graphique"""
import sys, os, re, json, glob, subprocess, unicodedata, difflib
ICI = os.path.dirname(os.path.abspath(__file__))
s = open(ICI + "/../donnees.js").read(); D = json.loads(s[s.index("=") + 1:].strip().rstrip(";"))
TORTUE = ("e", 1, 1.12, 1)  # voix, timbre (plus grand = plus petite bouche), vitesse, hauteur
VOIX = dict(e="unmute-prod-website/developpeuse-3.wav", f="unmute-prod-website/fabieng-enhanced-v2.wav")
MELODIE = 1.5  # 1 = telle que le modèle la dit
MP3 = "-ar 24000 -b:a 48k -write_xing 0 -id3v2_version 0 -f mp3".split()
C = {}  # clé -> (banque, texte, voix, timbre, vitesse, hauteur)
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
for a, (nom, *v, t) in D["amis"].items():
    c("a", "f_" + a, t, v); c("a", "a_" + a, maj(nom) + " !")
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
    for x in son.split("-"): c("m", "s_" + x, x + ".", ("e", 1, .95, 1))

N = lambda t: re.sub("[^a-z0-9]", "", unicodedata.normalize("NFD", t.lower().replace("œ", "oe")).encode("ascii", "ignore").decode())

# phrases que la voix articule mal : on les tourne autrement
for k, t in {"n1": "Et un !", "n20": "Voilà le vingt !", "n21": "Voilà le vingt et un !", "n29": "Et vingt-neuf !", "cn20": "Trouve le vingt !", "cn90": "Cherche le quatre-vingt-dix !", "cn99": "Cherche le quatre-vingt-dix-neuf !", "bravo9": "Youpi, bravo !", "decollage": "Et zéro ! Décollage !",
             "tm_SEAU": "On va écrire le mot seau !", "tm_LAPIN": "On va écrire le mot lapin !", "m_RAIE": "Voici la raie !", "an63": "Non, ça, c'est le soixante-trois.", "ou_RAIE": "Oh ! Où est passée la raie ?",
             "cent": "Tu as compté jusqu'à cent ! Voilà cent bébés tortues dans la mer, grâce à toi ! Bravo, Juline !"}.items(): C[k] = (C[k][0], t, *C[k][2:])

# les mêmes phrases sans prénom, pour les autres enfants
for k, t in D["neutres"].items(): C["_" + k] = ("a", t, *C[k][2:])

# syllabes : un vrai mot qui se prononce pareil est bien mieux dit que la syllabe seule
DIT = dict(pin="pain", quin="quint", can="camp", man="ment", an="an", fo="faux", cho="chaud", to="tôt", bo="beau", do="dos", lo="lot", ro="rôt", mo="mot", vé="V", pé="P", té="T", né="né", son="son", mi="mi", li="lit", pi="pie", lu="lu", tu="tu", rou="roue", mou="mou", teu="te", queu="queue", neu="nœud", leu="le", seu="ceux", reu="re",
    lion="lion", ours="ours", po="peau", va="va", fu="fût", sa="ça", ca="cas", bou="boue", si="si", sou="sous", go="go", ni="nid", a="ah", i="I", o="eau", é="É", ra="rat", mé="mes", sin="sain", meu="meuh", gueu="gueux", freu="freux", creu="creux", beu="bœufs", tron="tronc", zé="Z", frè="frais", mè="mais", lè="lait", vè="vais", mor="mort", tor="tort", mar="mare", cal="cale", raie="raie", pel="pelle")
def variante(k, t, e):  # autres ponctuations et graphies d'une prise à l'autre
    if k.startswith("s_"): return DIT.get(k[2:], k[2:]).capitalize() + [".", " !"][e % 2]
    t = t.replace("…", [".", ","][e % 2] if e % 4 > 1 else "…").replace(" :", ",")
    return t[:-2] + "." if e % 3 == 2 and t.endswith(" !") and len(t) < 40 else t

# un son très court est mieux dit au bout d'une phrase : on enregistre la phrase entière (prises « clé@pN »), puis on ne garde que la fin
PORTE = ["Écoute bien… {} !", "Et maintenant, on dit… {}.", "Répète après moi : {} !", "Alors, c'est… {} !"]
def fin(x, sr, librosa, np):
    e = librosa.feature.rms(y=x, frame_length=512, hop_length=128)[0]; bas = e < e.max() * .035; n = len(bas); i = n - 1
    while i > 0:  # dernier silence d'au moins 80 ms suivi d'au moins 150 ms de voix
        if bas[i]:
            a = i
            while a > 0 and bas[a - 1]: a -= 1
            if (i - a) * 128 / sr >= .08 and (n - i) * 128 / sr >= .15 and a > n * .25: return x[max(0, i * 128 - sr // 50):]
            i = a
        i -= 1
    return x[:0]

def dit(prises, nombre, cles, porte=False):
    import torch, moshi.modules.transformer as T; lent = T.RingKVCache.complete
    def complete(self, k, v, m):  # même calcul, sans recopier tout l'historique à chaque pas : vingt fois plus rapide sur processeur
        p, n = int(self.end_offset[0]), k.shape[2]
        if p + n > self.capacity or not bool(m.all()) or not bool((self.end_offset == p).all()): return lent(self, k, v, m)
        self.cache[0][:, :, p:p + n] = k; self.cache[1][:, :, p:p + n] = v; self.end_offset += n
        return T.KVCacheResult(self.cache[0][:, :, :p + n], self.cache[1][:, :, :p + n], torch.arange(p + n).expand(len(self.end_offset), -1))
    if not torch.cuda.is_available(): T.RingKVCache.complete = complete
    os.makedirs(prises, exist_ok=True); L = []
    for k, (b, t, v, *_) in C.items():
        if cles and k not in cles: continue
        d = len(glob.glob(f"{prises}/{glob.escape(k)}@{'p' if porte else '[0-9]'}*.wav"))
        if porte:
            m = DIT.get(k[2:], k[2:]) if k.startswith("s_") else t[0].lower() + t[1:].rstrip(" !.")
            for e in range(d, d + nombre): L.append(dict(turns=[PORTE[e % 4].format(m)], voices=[VOIX[v]], id=f"{k}@p{e}"))
            continue
        for e in range(d, d + nombre if cles else nombre): L.append(dict(turns=[variante(k, t, e)], voices=[VOIX[v]], id=f"{k}@{e}"))
    L.sort(key=lambda l: len(l["turns"][0])); open(f"{prises}/liste.jsonl", "w").write("".join(json.dumps(l, ensure_ascii=False) + "\n" for l in L)); print(len(L), "prises", flush=True)
    from moshi.run_tts import main
    sys.argv = ["tts", "--device", "cuda" if torch.cuda.is_available() else "cpu", "--batch-size", "48", "--only-wav", "--temp", "0.8", "--out-folder", prises, f"{prises}/liste.jsonl"]; main()

def choisit(prises_, whisper, cache, cles, n=4):  # « clé@3 » impose la prise 3
    impose = {c.split("@")[0]: c for c in cles if "@" in c}; cles = [c.split("@")[0] for c in cles]
    import numpy as np, torch, librosa, pyworld as pw, sherpa_onnx as S, espeakng_loader as E
    from phonemizer.backend.espeak.wrapper import EspeakWrapper as W; W.set_library(E.get_library_path()); W.set_data_path(E.get_data_path())
    from phonemizer import phonemize; from transformers import Wav2Vec2ForCTC; from huggingface_hub import hf_hub_download as hf
    torch.set_num_threads(1); g = lambda d, p: glob.glob(f"{d}/**/{p}", recursive=True)[0]
    O = "facebook/wav2vec2-lv-60-espeak-cv-ft"; voc = {v: k for k, v in json.load(open(hf(O, "vocab.json"))).items()}; M = Wav2Vec2ForCTC.from_pretrained(O).eval().to(torch.bfloat16)
    i = 0  # les ouvriers partagent la mémoire des modèles
    for j in range(1, n):
        if os.fork() == 0: i = j; break
    R = S.OfflineRecognizer.from_whisper(encoder=g(whisper, "*encoder.int8.onnx"), decoder=g(whisper, "*decoder.int8.onnx"), tokens=g(whisper, "*tokens.txt"), language="fr", num_threads=1)
    num = {N(nb(k)): str(k) for k in range(1, 101)}; os.makedirs(cache, exist_ok=True)
    def mots(x):
        r = R.create_stream(); r.accept_waveform(16000, np.concatenate([np.zeros(4000, np.float32), x, np.zeros(8000, np.float32)])); R.decode_stream(r); return r.result.text
    proche = str.maketrans("ɛɔɑœøəɹrɡãõ", "eoaeeeʁʁgɑo")
    simple = lambda t: re.sub(r"(.)\1+", r"\1", re.sub(r"[\sːˈˌ.‿-]", "", t).replace("dʒ", "ʒ").replace("tʃ", "ʃ").replace("ɑ̃", "ɔ̃").translate(proche))
    def sons(x):
        x = np.concatenate([np.zeros(3200, np.float32), x, np.zeros(4800, np.float32)]); x = (x - x.mean()) / (x.std() + 1e-7)
        with torch.no_grad(): r = M(torch.tensor(x)[None].to(torch.bfloat16)).logits[0].argmax(-1).tolist()
        return "".join(voc[a] for a, b in zip(r, [None] + r) if a != b and not voc[a].startswith("<"))
    for k in [k for k in C if (k in cles if cles else not os.path.exists(f"{cache}/{k}.mp3")) and glob.glob(f"{prises_}/{glob.escape(k)}@*.wav")][i::n]:
        f = f"{cache}/{k}.mp3"
        b, t, _, timbre, vit, h = C[k]; attendu = {N(t)}; prises = []
        if k.startswith("s_") and k[2:] in DIT: attendu.add(N(DIT[k[2:]]))
        for q, d in num.items():
            if N(t).endswith(q) and re.match(r"(n|cn|an|nid)\d+$", k) and d == re.sub(r"\D", "", k): attendu.add(N(t)[:-len(q)] + d)
        voulu = simple(phonemize([DIT.get(k[2:], t) if k.startswith("s_") else t], language="fr-fr", backend="espeak", strip=True)[0])
        for w in sorted(glob.glob(f"{prises_}/{glob.escape(impose.get(k, k + '@'))}{'' if k in impose else '*'}.wav")):
            x, sr = librosa.load(w, sr=None); x, _ = librosa.effects.trim(x, top_db=38, frame_length=1024, hop_length=256)
            if "@p" in w: x = fin(x, sr, librosa, np)
            if len(x) < sr // 6: continue
            y = librosa.resample(x, orig_sr=sr, target_sr=16000); ph = sons(y)
            p = difflib.SequenceMatcher(None, simple(ph), voulu, autojunk=False).ratio()
            z = x.astype(np.float64); f0, tt = pw.harvest(z, sr, f0_floor=65, f0_ceil=600); f0 = pw.stonemask(z, f0, tt, sr); v = f0 > 0
            if v.sum() < 8: continue
            m = np.median(f0[v]); u = 12 * np.log2(f0[v] / m); vie = float(np.std(u)); vie = vie if vie < 5.5 else 0
            prises.append((p, vie, ph, z, f0, tt, v, m, u, y))
        top = max(r[0] for r in prises); prises.sort(key=lambda r: (r[0] < top - .04, -r[1] if r[0] >= top - .04 else -r[0])); best = (-1,)
        for r in prises[:4]:  # les mots, seulement pour les meilleures prises
            lu = mots(r[-1]); q = max(difflib.SequenceMatcher(None, re.sub("jol[ei]ne|jolyne|julinne|julline|jeline|juleen|julien|julie", "juline", N(lu)), w).ratio() for w in attendu)
            if .4 * q + .6 * r[0] > best[0] + .02: best = (.4 * q + .6 * r[0], q, lu, r)
            if q >= .95: break
        haut, q, lu, (p, vie, ph, z, f0, tt, v, m, u, _) = best
        sec = lambda: subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"atempo={max(1, vit)},adelay=25,apad=pad_dur=0.09,loudnorm=I=-17:TP=-1.5", *MP3, f], input=z.astype(np.float32).tobytes(), check=True)
        def relit():
            y = librosa.load(f, sr=16000)[0]; return difflib.SequenceMatcher(None, simple(sons(y)), voulu, autojunk=False).ratio()
        if k.startswith("s_"): sec(); print(f"{haut:.2f}|{k}|{t}|{lu.strip()}|{q:.2f}|{p:.2f}|{vie:.1f}|{len(prises)}|{ph}|{voulu}|brut", flush=True); continue  # amplifier la mélodie abîme les sons très courts
        sp = pw.cheaptrick(z, f0, tt, sr); ap = pw.d4c(z, f0, tt, sr); F = f0.copy(); F[v] = h * m * 2 ** (np.clip(np.where(u > 0, u * MELODIE, u * (1 + (MELODIE - 1) * .6)), -9, 12) / 12)
        if timbre != 1:  # déplace les résonances : une bouche plus petite ou plus grande
            c0 = np.arange(sp.shape[1]); sp = np.exp(np.array([np.interp(c0 / timbre, c0, l) for l in np.log(sp)])).copy(order="C"); ap = np.array([np.interp(c0 / timbre, c0, l) for l in ap]).copy(order="C")
        x = pw.synthesize(F, sp, ap, sr, 5 / vit)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", "adelay=25,apad=pad_dur=0.09,loudnorm=I=-17:TP=-1.5", *MP3, f], input=x.astype(np.float32).tobytes(), check=True)
        apres = relit()
        if timbre == 1 and h == 1 and apres < p - (.04 if len(t) < 25 else .12):  # la mélodie amplifiée a flouté les sons : on garde la prise d'origine si elle est plus nette
            m1 = open(f, "rb").read(); sec()
            if relit() <= apres: open(f, "wb").write(m1)
            else: apres = -apres
        print(f"{haut:.2f}|{k}|{t}|{lu.strip()}|{q:.2f}|{p:.2f}|{vie:.1f}|{len(prises)}|{ph}|{voulu}|{apres:.2f}", flush=True)
    while i == 0:  # attend la fin des autres ouvriers
        try: os.wait()
        except ChildProcessError: break

def assemble(cache, jeu):
    idx = {}; data = {}
    for k, (b, t, *_) in C.items():
        o = open(f"{cache}/{k}.mp3", "rb").read(); d = data.setdefault(b, bytearray()); idx[k] = [b, len(d), len(o), t]; d += o
    for b, d in data.items(): open(f"{jeu}/voix-{b}.mp3", "wb").write(d)
    json.dump(idx, open(f"{jeu}/voix.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(len(idx), "clips", {b: len(d) // 1024 for b, d in data.items()}, "Ko")

# ───────── Travailler avec d'autres voix : liste des phrases, puis retour des sons ─────────
AMI = dict(CRABE="petit crabe vif et rigolo", POISSON="petit poisson joyeux, un peu fier de sa maison", ÉTOILE="voix douce, tranquille", MÉDUSE="rêveuse, lente, vaporeuse", RAIE="élégante, voix posée, émerveillée", POULPE="malin, farceur", HIPPOCAMPE="papa tendre et fier", HOMARD="bougon mais gentil", DAUPHIN="très joyeux, plein d'énergie", CREVETTE="toute petite voix pétillante", BERNARD="petit bonhomme pressé et content", OURSIN="un peu grognon, drôle", MOUETTE="bavarde, sautillante",
    REQUIN="voix grave et rassurante, jamais effrayante", PHOQUE="ensommeillé, commence par un bâillement", DIODON="petite voix inquiète puis fière", PÉLICAN="gentil grand-père, content de lui", LOUTRE="chuchote presque, câline", CALMAR="cachottier, complice", MANCHOT="petit sportif enthousiaste", MORSE="grosse voix lente et bonhomme", NARVAL="noble et mystérieux, puis amusé", ORQUE="voix grave, chaleureuse, amusée", BALEINE="très grave, très lente, maternelle")
TON = [(r"_?bravo", "félicitation spontanée, vraie joie, chaque variante différente"), (r"n\d+$", "annonce joyeuse et très nette du nombre"), (r"cn", "question curieuse, l'accent sur le nombre"), (r"an", "corrige avec douceur, sans déception, l'accent sur le nombre"), (r"nid", "fière de l'enfant, l'accent sur le dernier nombre"),
    (r"cl", "question curieuse, le nom de la lettre bien détaché"), (r"al(?!bum)", "corrige avec douceur, le nom de la lettre bien détaché"), (r"l.$", "annonce joyeuse, le nom de la lettre très net"), (r"s_", "la syllabe seule, tenue une demi-seconde, voix neutre et chaleureuse, sans intonation de question, rien avant ni après"), (r"am_", "corrige avec douceur, l'accent sur le mot"), (r"_?em_", "fière, enthousiaste"), (r"_?tm_", "donne envie, complice"), (r"m_", "le mot très net, joyeux"),
    (r"_?f_", "l'ami se présente et raconte, comme dans un livre audio pour enfants"), (r"a_", "la tortue nomme son ami, ravie"), (r"ou_", "cherche, faux suspense"), (r"ici_", "donne un indice, l'accent sur le lieu"), (r"qui_", "question, l'accent sur la position"), (r"_?(g_|combien|on_compte|ecoute|tableau|colorier|atelier|album)", "consigne claire et enjouée, pas trop vite"), (r"presque|non_vide|inconnu", "encourage, jamais de reproche"), (r"_?(grandi|cent|cadeau|decollage)", "grande émotion, émerveillement"), (r"dodo", "ensommeillée, bâille"), (r"t\d$", "confidence, comme un secret partagé"), (r"sac", "petit dégoût drôle, puis explique"), (r"", "naturelle, chaleureuse, comme une copine")]
def dossier(d):
    import csv; os.makedirs(d, exist_ok=True); ex = {}
    for m, (nom, syl, son) in D["mots"].items():
        for a, b in zip(syl.split("-"), son.split("-")): ex.setdefault(b, []).append(f"{a} dans {m} ({nom})")
    with open(f"{d}/phrases.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.writer(f, delimiter=";"); w.writerow(["cle", "fichier", "personnage", "texte", "ton", "precision"])
        for k, (b, t, *_) in C.items():
            a = re.sub("^_?f_", "", k) if re.match("_?f_", k) else ""; note = ""
            if k.startswith("s_"): note = "Dire comme : " + " ; ".join(ex[k[2:]][:3]) + (f". Même son que « {DIT[k[2:]]} »" if k[2:] in DIT else "")
            elif b == "l" and k[-1] != "-": note = f"Nom de la lettre {k[-1]} en français"
            elif a: note = "Voix du personnage : " + AMI[a]
            w.writerow([k, k + ".wav", a or "TORTUE", t, next(x for e, x in TON if re.match(e, k)), note])
    print(len(C), "phrases dans", f"{d}/phrases.csv")

def importe(sons, jeu, essai=False):  # remplace seulement les phrases fournies ; les autres gardent leur voix actuelle
    nfc = lambda t: unicodedata.normalize("NFC", t); idx = json.load(open(f"{jeu}/voix.json")); vieux = {b: open(f"{jeu}/voix-{b}.mp3", "rb").read() for b in {v[0] for v in idx.values()}}
    F = {nfc(os.path.splitext(os.path.basename(f))[0]): f for f in glob.glob(f"{glob.escape(sons)}/**/*", recursive=True) if f.lower().endswith((".wav", ".mp3", ".m4a", ".flac", ".ogg", ".aif", ".aiff"))}
    for k in sorted(set(F) - set(C)): print("INCONNU :", F[k])
    neufs = {}
    for k in [k for k in C if k in F]:
        r = subprocess.run(["ffmpeg", "-v", "error", "-i", F[k], "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,adelay=25,apad=pad_dur=0.09,loudnorm=I=-17:TP=-1.5", "-ar", "24000", "-ac", "1", "-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", "-map_metadata", "-1", "-f", "mp3", "-"], capture_output=True)
        d = len(r.stdout) / 6000; n = len(C[k][1])  # 48 kbit/s
        if r.returncode or d < .2: print("ILLISIBLE OU VIDE, ignoré :", F[k], r.stderr.decode()[:120]); continue
        if d > 1.5 + n * .14 or d < n * .03: print(f"DURÉE ÉTRANGE ({d:.1f} s) à réécouter : {k} | {C[k][1]}")
        neufs[k] = r.stdout
    manque = [k for k in C if k not in neufs]; perdu = [k for k in manque if k not in idx or idx[k][3] != C[k][1]]
    print(len(neufs), "sons remplacés,", len(manque), "gardent la voix actuelle")
    if perdu: print("SANS SON À JOUR :", " ".join(perdu))
    if essai or not neufs or any(k not in idx for k in perdu): return print("Rien n'a été écrit.")
    data = {}; out = {}
    for k, (b, t, *_) in C.items():
        o = neufs.get(k) or vieux[idx[k][0]][idx[k][1]:idx[k][1] + idx[k][2]]; d = data.setdefault(b, bytearray()); out[k] = [b, len(d), len(o), t if k in neufs else idx[k][3]]; d += o
    for b, d in data.items(): open(f"{jeu}/voix-{b}.mp3", "wb").write(d)
    json.dump(out, open(f"{jeu}/voix.json", "w"), ensure_ascii=False, separators=(",", ":")); print("Voix du jeu mises à jour. Augmenter CACHE dans sw.js avant de mettre en ligne.")

if __name__ == "__main__":
    a = sys.argv[1:]
    if a[0] == "assemble": assemble(a[1], a[2])
    elif a[0] == "liste": print(len(C)); [print(k, *v) for k, v in C.items()]
    elif a[0] == "dossier": dossier(a[1])
    elif a[0] == "importe": importe(a[1], a[2], a[3:] == ["essai"])
    elif a[0] in ("dit", "porte"): dit(a[1], int(a[2]), a[3:], a[0] == "porte")
    else: choisit(a[1], a[2], a[3], a[4:])
