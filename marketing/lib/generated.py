"""Guiones automáticos (quizzes de tragos estándar) a partir de una tabla de bebidas.

Así hay muchos videos distintos sin escribir cada uno a mano. Cuenta: ml × graduación × 0,789 / 10.
"""
import random

# nombre, cómo se dice, ml de alcohol que tiene (bebida × graduación), búsquedas de video
DRINKS = [
    ("una lata de cerveza", "lata de 473 al 5 %", 473 * 0.05, ["beer can", "beer pouring glass"]),
    ("un porrón", "porrón de 330 al 5 %", 330 * 0.05, ["beer bottle", "beer bottles bar"]),
    ("una pinta", "pinta de medio litro al 5 %", 500 * 0.05, ["pint beer pub", "beer tap pouring"]),
    ("un litro de cerveza", "litro al 5 %", 1000 * 0.05, ["beer bottle table", "beer glasses toast"]),
    ("una copa de vino", "copa de 150 al 12,5 %", 150 * 0.125, ["wine glass pouring", "red wine glass"]),
    ("una botella de vino", "botella de 750 al 12,5 %", 750 * 0.125, ["wine bottle", "wine bottles shelf"]),
    ("un gin tonic", "50 ml de gin al 40 %", 50 * 0.40, ["gin tonic", "cocktail bar"]),
    ("un shot de tequila", "40 ml al 40 %", 40 * 0.40, ["tequila shot", "shot glasses bar"]),
    ("un whisky", "45 ml al 40 %", 45 * 0.40, ["whiskey glass ice", "whiskey pouring"]),
    ("un vodka con energizante", "50 ml de vodka al 40 %", 50 * 0.40, ["energy drink can", "nightclub lights"]),
    ("un Campari con naranja", "60 ml al 25 %", 60 * 0.25, ["orange juice glass", "cocktail orange"]),
    ("un fernet de casa", "90 ml de fernet al 39 %", 90 * 0.39, ["cola glass ice", "dark drink ice"]),
    ("una copa de champagne", "120 ml al 12 %", 120 * 0.12, ["champagne glasses", "sparkling wine"]),
    ("una sidra", "copa de 200 al 4,5 %", 200 * 0.045, ["cider glass", "apple drink"]),
    ("un Aperol spritz", "60 ml de Aperol y 90 de espumante", 60 * 0.11 + 90 * 0.11, ["aperol spritz", "orange cocktail"]),
]


def std(ml_alcohol):
    return ml_alcohol * 0.789 / 10


def fmt(x):
    s = f"{x:.1f}"
    return (s[:-2] if s.endswith(".0") else s).replace(".", ",")


def half(x):
    return max(0.5, round(x * 2) / 2)


def videos():
    out = []
    rnd = random.Random(11)
    for i, (name, spec, ml, br) in enumerate(DRINKS):
        s = std(ml)
        right = round(s * 2) / 2 if s < 3 else round(s)
        wrong = sorted({half(right / 2), half(right * 2), right + 1, half(right - 1)} - {right})
        opts = [right] + rnd.sample(wrong, 2)
        rnd.shuffle(opts)
        out.append({
            "id": f"gen-tragos-{i:02d}",
            "tag": "Quiz",
            "hook": f"{name[0].upper() + name[1:]}: ¿cuántos tragos son?",
            "say": f"{name[0].upper() + name[1:]}. ¿Cuántos tragos estándar son? Casi nadie acierta.",
            "emoji": "🤔",
            "broll": br,
            "beats": [{
                "type": "quiz", "say": "Elegí rápido.",
                "q": f"{name[0].upper() + name[1:]} = ¿cuántos tragos estándar?",
                "options": [fmt(o) for o in opts], "answer": opts.index(right),
                "reveal": f"{fmt(right)}. Una {spec} tiene {fmt(s * 10)} gramos de alcohol, y un trago estándar son diez."
                if spec.startswith(("lata", "copa", "botella", "pinta")) else
                f"{fmt(right)}. Con {spec} son {fmt(s * 10)} gramos de alcohol, y un trago estándar son diez.",
                "broll": br + ["clock ticking"],
            }, {
                "type": "big", "say": f"O sea, tu cuerpo tarda unas {fmt(right)} horas en sacarlo.",
                "big": f"≈ {fmt(right)} HS".replace("≈ ", ""), "emoji": "⏳", "broll": ["hourglass sand", "clock"],
            }],
            "caption": "¿Acertaste? Decime qué respondiste 👇",
            "hashtags": ["#quiz", "#sabiasque", "#tragos", "#argentina"],
        })
    return out
