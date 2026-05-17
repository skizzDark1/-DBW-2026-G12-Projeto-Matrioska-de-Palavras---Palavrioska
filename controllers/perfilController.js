const multer = require("multer");
const sharp = require("sharp");
const User = require("../models/Users");

// --- Setup do upload de avatar (em memória, não escrevemos no disco) -----------

const uploadAvatarMiddleware = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB no upload; depois comprimimos com sharp
    fileFilter: (req, file, cb) => {
        if (!/^image\//.test(file.mimetype)) {
            return cb(new Error("Apenas ficheiros de imagem são permitidos"));
        }
        cb(null, true);
    }
}).single("avatar");

// Wrapper que NÃO bloqueia o request em caso de erro — para uso em formulários
// onde o avatar é opcional (ex: registo). Coloca o erro em `req.uploadError`.
const uploadAvatarOpcional = (req, res, next) => {
    uploadAvatarMiddleware(req, res, (err) => {
        if (err) {
            req.uploadError = err.code === "LIMIT_FILE_SIZE" ? "tamanho" : "tipo";
        }
        next();
    });
};

// Processa um buffer de imagem: auto-roda por EXIF, redimensiona 256x256, comprime JPEG ~q85
async function processarAvatar(buffer) {
    return await sharp(buffer)
        .rotate() // sem argumento → auto-roda conforme EXIF e remove o metadado
        .resize(256, 256, { fit: "cover", position: "center" })
        .jpeg({ quality: 85 })
        .toBuffer();
}

// --- Helper partilhado: monta o objeto que o view consome --------------------

async function construirDadosPerfil(user) {
    const stats = user.stats || {};
    const amigos = user.amigos || [];

    const score = stats.totalScore || 0;

    // Calcular ranking: posição entre todos os utilizadores (1 = melhor)
    // Utilizadores empatados ficam todos com a mesma posição.
    const melhores = await User.countDocuments({
        "stats.totalScore": { $gt: score }
    });
    const totalUsers = await User.countDocuments({});
    const rankingPos = melhores + 1;
    const rankingTexto = score === 0 ? "—" : `${rankingPos}`;

    const gamesPlayed = stats.gamesPlayed || 0;
    const correctAnswers = stats.validWords || 0;
    const wrongAnswers = stats.invalidWords || 0;
    const playTimeMinutes = stats.playTimeMinutes || 0;

    const hours = Math.floor(playTimeMinutes / 60);
    const minutes = playTimeMinutes % 60;

    const totalAnswers = correctAnswers + wrongAnswers;

    const accuracy = stats.accuracy != null
        ? stats.accuracy
        : (totalAnswers > 0 ? Math.round((correctAnswers / totalAnswers) * 100) : 0);

    const errorRate = totalAnswers > 0
        ? Math.round((wrongAnswers / totalAnswers) * 100)
        : 0;

    const avgCorrectPerGame = gamesPlayed > 0 ? (correctAnswers / gamesPlayed).toFixed(1) : 0;
    const avgTimePerGame = gamesPlayed > 0 ? Math.round(playTimeMinutes / gamesPlayed) : 0;

    const level = Math.floor(score / 100) + 1;

    const wordLengths = stats.wordLengths || {};
    const labels = ["3 letras", "4 letras", "5 letras", "6+ letras"];
    const values = [
        wordLengths[3] || 0,
        wordLengths[4] || 0,
        wordLengths[5] || 0,
        (wordLengths[6] || 0) + (wordLengths[7] || 0)
    ];

    return {
        userView: {
            id: user._id ? user._id.toString() : null,
            username: user.username,
            email: user.email,
            avatar: user.avatar || "/img/profile_vector.png",
            joinedAt: user.createdAt
                ? new Date(user.createdAt).toLocaleDateString("pt-PT")
                : "Desconhecido",

            score,
            gamesPlayed,
            correctAnswers,
            wrongAnswers,
            accuracy,
            errorRate,
            playTimeMinutes,
            playTimeFormatted: `${hours}h ${minutes}m`,

            friendsCount: amigos.length,

            bestStreak: stats.wins || 0,
            avgCorrectPerGame,
            avgTimePerGame,
            ranking: rankingTexto,
            level,
            lastPlayed: user.updatedAt
                ? new Date(user.updatedAt).toLocaleDateString("pt-PT")
                : "Nunca"
        },
        wordStats: { labels, values }
    };
}

// --- Handlers ------------------------------------------------------------------

const getPerfil = async (req, res) => {
    try {
        if (!req.session.user) return res.redirect("/login");

        // Exclui os bytes da imagem por defeito — não os queremos no render do perfil
        const user = await User.findOne({ username: req.session.user.username })
            .select("-avatarData")
            .lean();
        if (!user) return res.status(404).send("Utilizador não encontrado");

        const { userView, wordStats } = await construirDadosPerfil(user);

        res.render("perfil", {
            user: userView,
            wordStats,
            isOwnProfile: true,
            isFriend: false,
            erroAvatar: req.query.erro_avatar || null,
            loggedIn: "Logout"
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Erro ao carregar perfil");
    }
};

const getPerfilDe = async (req, res) => {
    try {
        if (!req.session.user) return res.redirect("/login");

        const meuId = req.session.user.id;
        const username = req.params.username;

        if (username === req.session.user.username) {
            return res.redirect("/perfil");
        }

        const user = await User.findOne({ username })
            .select("-avatarData")
            .lean();
        if (!user) return res.status(404).send("Utilizador não encontrado");

        const cfg = user.configuracoes || {};
        const amigosIds = (user.amigos || []).map(id => id.toString());
        const isFriend = amigosIds.includes(meuId.toString());

        // Perfil privado → só amigos podem ver
        if (cfg.perfilPublico === false && !isFriend) {
            return res.render("perfil_privado", {
                username: user.username,
                avatar: user.avatar || "/img/profile_vector.png",
                loggedIn: "Logout"
            });
        }

        const { userView, wordStats } = await construirDadosPerfil(user);

        // Estatísticas escondidas → zerar campos visíveis para qualquer pessoa (incluindo amigos)
        if (cfg.mostrarEstatisticas === false) {
            userView.score = 0;
            userView.gamesPlayed = 0;
            userView.correctAnswers = 0;
            userView.wrongAnswers = 0;
            userView.accuracy = 0;
            userView.errorRate = 0;
            userView.playTimeFormatted = "—";
            userView.bestStreak = 0;
            userView.avgCorrectPerGame = 0;
            userView.avgTimePerGame = 0;
            userView.level = 1;
            userView.lastPlayed = "—";
            userView.ranking = "—";
            wordStats.values = [0, 0, 0, 0];
        }

        res.render("perfil", {
            user: userView,
            wordStats,
            isOwnProfile: false,
            isFriend,
            erroAvatar: null,
            loggedIn: "Logout"
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Erro ao carregar perfil");
    }
};

const postAvatar = (req, res) => {
    uploadAvatarMiddleware(req, res, async (err) => {
        if (err) {
            console.error("Erro no upload de avatar:", err.message);
            const motivo = err.code === "LIMIT_FILE_SIZE"
                ? "tamanho"
                : "tipo";
            return res.redirect(`/perfil?erro_avatar=${motivo}`);
        }
        if (!req.file) return res.redirect("/perfil");

        try {
            const userId = req.session.user.id;

            // Redimensiona para 256×256 e comprime — fica ~20-40 KB
            const bufferComprimido = await processarAvatar(req.file.buffer);

            // URL com timestamp → invalida cache do browser quando trocas a foto
            const url = `/perfil/avatar/${userId}?v=${Date.now()}`;

            await User.findByIdAndUpdate(userId, {
                avatar: url,
                avatarData: bufferComprimido,
                avatarContentType: "image/jpeg"
            });

            req.session.user.avatar = url;

            res.redirect("/perfil");
        } catch (e) {
            console.error("Erro ao gravar avatar na DB:", e);
            res.redirect("/perfil?erro_avatar=tipo");
        }
    });
};

// Endpoint que serve os bytes da imagem
const getAvatar = async (req, res) => {
    try {
        // Sem .lean() — para garantir que avatarData vem como Buffer nativo
        const user = await User.findById(req.params.userId)
            .select("avatarData avatarContentType");

        if (!user || !user.avatarData) {
            return res.redirect("/img/profile_vector.png");
        }

        // Defesa em profundidade: se o driver devolver um Binary em vez de Buffer
        let buf = user.avatarData;
        if (!Buffer.isBuffer(buf)) {
            if (buf.buffer) {
                buf = Buffer.from(buf.buffer);          // mongodb Binary
            } else if (typeof buf.value === "function") {
                buf = buf.value();                       // outra variante
            } else {
                buf = Buffer.from(buf);                  // ArrayBuffer / Uint8Array
            }
        }

        res.set("Content-Type", user.avatarContentType || "image/png");
        res.set("Content-Length", buf.length);
        res.set("Cache-Control", "public, max-age=3600");
        res.end(buf);
    } catch (err) {
        console.error("Erro a servir avatar:", err);
        res.redirect("/img/profile_vector.png");
    }
};

module.exports = {
    getPerfil,
    getPerfilDe,
    postAvatar,
    getAvatar,
    uploadAvatarOpcional,
    processarAvatar
};