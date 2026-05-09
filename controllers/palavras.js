let palavrasCache = null;

async function carregarPalavras() {
    if (palavrasCache) return palavrasCache;

    const mod = await import("dictionary-pt");
    const dictionary = mod.default;

    if (!dictionary || !dictionary.dic) {
        throw new Error("dictionary-pt não devolveu .dic");
    }

    const conteudoDic = Buffer.isBuffer(dictionary.dic)
        ? dictionary.dic.toString("utf8")
        : new TextDecoder("utf-8").decode(dictionary.dic);

    let linhas = conteudoDic
        .split("\n")
        .map((linha) => linha.trim())
        .filter(Boolean);

    if (linhas.length > 0 && /^\d+$/.test(linhas[0])) {
        linhas = linhas.slice(1);
    }

    palavrasCache = linhas
        .map((linha) => linha.toLowerCase().split("/")[0].trim())
        .filter((palavra) => palavra.length >= 4)
        .filter((palavra) => /^[a-zà-úçãõâêô]+$/i.test(palavra));

    if (palavrasCache.length === 0) {
        throw new Error("Nenhuma palavra válida encontrada no dicionário");
    }

    return palavrasCache;
}

async function palavraAleatoria() {
    const palavras = await carregarPalavras();


    const palavra = palavras[Math.floor(Math.random() * palavras.length)];
    const palavra2 = palavra.toString();

    return palavra2;
}

module.exports = { palavraAleatoria };