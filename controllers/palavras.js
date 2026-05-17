// controllers/palavras.js
//
// Usa o pacote words-pt (lista expandida da Universidade do Minho) — inclui
// plurais, femininos, conjugações verbais, etc. já pré-computados.
// Lookup é O(1) num Set, sem bloquear o event loop.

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
                if (p.length < 6) return false;
                return /^[a-zà-úçãõâêôéíóú]+$/i.test(p);
            });

            if (palavrasPrincipais.length === 0) {
                return reject(new Error("Nenhuma palavra adequada encontrada"));
            }

            console.log(`[DICIONÁRIO] words-pt pronto. ${todas.length} palavras totais, ${palavrasPrincipais.length} candidatas a principal.`);
            resolve();
        });
    });

    return prontoPromise;
}

async function palavraAleatoria() {
    await inicializar();
    const palavra = palavrasPrincipais[Math.floor(Math.random() * palavrasPrincipais.length)];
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