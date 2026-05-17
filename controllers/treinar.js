const { palavraAleatoria, existePalavra } = require("./palavras");

const getComoFunciona = (req, res) => {
    if (req.session.user) {
        res.render("como-funciona", {
            user: req.session.user, loggedIn: "Logout"
        });
    }
};

// GET /api/treinar/palavra — devolve uma palavra principal aleatória
const apiPalavraTreino = async (req, res) => {
    try {
        const palavra = (await palavraAleatoria()).toLowerCase();
        res.json({ palavra });
    } catch (err) {
        console.error("Erro a obter palavra de treino:", err);
        res.status(500).json({ erro: "Erro a obter palavra" });
    }
};

// POST /api/treinar/verificar — verifica uma tentativa
//   body: { tentativa, palavraPrincipal, palavrasUsadas: [] }
const apiVerificarTreino = async (req, res) => {
    try {
        const tentativa = (req.body.tentativa || "").trim().toLowerCase();
        const palavraPrincipal = (req.body.palavraPrincipal || "").trim().toLowerCase();
        const palavrasUsadas = Array.isArray(req.body.palavrasUsadas)
            ? req.body.palavrasUsadas.map(p => String(p).toLowerCase())
            : [];

        if (!tentativa) {
            return res.json({ valida: false, motivo: "Palavra vazia" });
        }
        if (tentativa.length < 3) {
            return res.json({ valida: false, motivo: "Palavra demasiado curta (mínimo 3 letras)" });
        }
        if (palavrasUsadas.includes(tentativa)) {
            return res.json({ valida: false, motivo: "Palavra repetida" });
        }
        if (!podeFormarPalavra(tentativa, palavraPrincipal)) {
            return res.json({ valida: false, motivo: "Não pode ser formada com a palavra principal" });
        }
        if (!(await existePalavra(tentativa))) {
            return res.json({ valida: false, motivo: "Essa palavra não existe no dicionário" });
        }

        return res.json({ valida: true, pontos: tentativa.length });
    } catch (err) {
        console.error("Erro a verificar palavra de treino:", err);
        res.status(500).json({ erro: "Erro a verificar" });
    }
};

function podeFormarPalavra(tentativa, principal) {
    const letras = principal.split("");
    for (const letra of tentativa) {
        const i = letras.indexOf(letra);
        if (i === -1) return false;
        letras.splice(i, 1);
    }
    return true;
}

module.exports = { getComoFunciona, apiPalavraTreino, apiVerificarTreino };