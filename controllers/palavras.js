const wordsPt = require("words-pt");

let prontoPromise = null;     // Promise resolvida quando o módulo está pronto
let palavrasPrincipais = null; // array filtrado para palavraAleatoria()

function inicializar() {
    if (prontoPromise) return prontoPromise;

    prontoPromise = new Promise((resolve, reject) => {
        wordsPt.init({ removeNames: true }, (err) => {
            if (err) {
                console.error("[DICIONÁRIO] Falha a inicializar words-pt:", err);
                return reject(err);
            }

            // Construir lista para "palavra principal":
            //   - 5 a 9 letras (suficiente para formar várias, sem ser impossível)
            //   - sem hífenes nem outras coisas estranhas
            const todas = wordsPt.getArray();
            palavrasPrincipais = todas.filter((p) => {
                if (typeof p !== "string") return false;
                if (p.length < 5 || p.length > 9) return false;
                return /^[a-zà-úçãõâêôéíóú]+$/i.test(p);
            });

            if (palavrasPrincipais.length === 0) {
                return reject(new Error("Nenhuma palavra adequada encontrada"));
            }

            resolve();
        });
    });

    return prontoPromise;
}

// Tamanhos por dificuldade (mais difícil = menos letras = menos opções)
const TAMANHOS_DIFICULDADE = {
    facil:     { min: 8, max: 9 },
    medio:     { min: 6, max: 7 },
    dificil:   { min: 5, max: 5 },
    aleatorio: { min: 5, max: 9 }
};

async function palavraAleatoria(dificuldade = "aleatorio") {
    await inicializar();

    const range = TAMANHOS_DIFICULDADE[dificuldade] || TAMANHOS_DIFICULDADE.aleatorio;

    const candidatas = palavrasPrincipais.filter(
        (p) => p.length >= range.min && p.length <= range.max
    );

    // Fallback: se não houver candidatas (não devia acontecer), usa a lista toda
    const lista = candidatas.length > 0 ? candidatas : palavrasPrincipais;

    const palavra = lista[Math.floor(Math.random() * lista.length)];
    return palavra.toString().toLowerCase();
}

async function existePalavra(palavra) {
    if (typeof palavra !== "string") return false;
    const limpa = palavra.trim().toLowerCase();
    if (!limpa) return false;
    if (!/^[a-zà-úçãõâêôéíóú]+$/i.test(limpa)) return false;

    await inicializar();
    return wordsPt.isWord(limpa);
}

// Pré-aquecer no arranque do módulo (não bloqueia o require, mas inicia em background)
inicializar().catch(() => {
    // erro já loggado dentro
});

module.exports = { palavraAleatoria, existePalavra };