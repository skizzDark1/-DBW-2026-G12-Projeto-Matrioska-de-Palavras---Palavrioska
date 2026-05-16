const bcrypt = require("bcrypt");
const User = require("../models/Users");
const { processarAvatar } = require("./perfilController");

const LoginGet = (req, res) => {
    if (req.session.user) {
        return res.redirect("/Palavrioska");
    }

    res.render("login", { error: null });
};

const registerGet = (req, res) => {
    if (req.session.user) {
        return res.redirect("/Palavrioska");
    }

    res.render("register", { error: null });
};

const LoginPost = async (req, res) => {
    try {
        const { username, password } = req.body;

        const cleanUsername = (username || "").trim();
        const cleanPassword = (password || "").trim();

        if (!cleanUsername || !cleanPassword) {
            return res.render("login", {
                error: "Preenche o username e a palavra-passe."
            });
        }

        const user = await User.findOne({ username: cleanUsername });

        if (!user) {
            return res.render("login", {
                error: "Utilizador não encontrado."
            });
        }

        const passwordValida = await bcrypt.compare(cleanPassword, user.passwordHash);

        if (!passwordValida) {
            return res.render("login", {
                error: "Palavra-passe incorreta."
            });
        }

        req.session.user = {
            id: user._id,
            username: user.username,
            email: user.email,
            joinedAt: user.createdAt,
            score: user.stats.score,
            gamesPlayed: user.stats.gamesPlayed,
            correctAnswers: user.stats.correctAnswers,
            wrongAnswers: user.stats.wrongAnswers,
            accuracy: user.stats.accuracy,
            errorRate: user.stats.errorRate,
            playTimeMinutes: user.stats.playTimeMinutes,
            friends: user.friends,
            avatar: user.avatar
        };

        res.redirect("/Palavrioska");

    } catch (err) {
        console.error(err);
        res.render("login", {
            error: "Erro ao iniciar sessão."
        });
    }
};

const registerPost = async (req, res) => {
    try {
        const { email, username, password, terms } = req.body;

        const cleanEmail = (email || "").trim().toLowerCase();
        const cleanUsername = (username || "").trim();
        const cleanPassword = (password || "").trim();

        // Se o multer falhou (ficheiro grande/tipo errado), reporta logo
        if (req.uploadError === "tamanho") {
            return res.render("register", {
                error: "A imagem é demasiado grande (máximo 5 MB)."
            });
        }
        if (req.uploadError === "tipo") {
            return res.render("register", {
                error: "O ficheiro tem de ser uma imagem."
            });
        }

        if (!cleanEmail || !cleanUsername || !cleanPassword) {
            return res.render("register", {
                error: "Preenche email, username e palavra-passe."
            });
        }

        if (!terms) {
            return res.render("register", {
                error: "Tens de aceitar os termos para criar conta."
            });
        }

        if (cleanUsername.length < 3) {
            return res.render("register", {
                error: "O username deve ter pelo menos 3 caracteres."
            });
        }

        if (cleanPassword.length < 4) {
            return res.render("register", {
                error: "A palavra-passe deve ter pelo menos 4 caracteres."
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { username: cleanUsername },
                { email: cleanEmail }
            ]
        });

        if (existingUser) {
            return res.render("register", {
                error: "Esse username ou email já está em uso."
            });
        }

        const passwordHash = await bcrypt.hash(cleanPassword, 10);

        const newUser = await User.create({
            email: cleanEmail,
            username: cleanUsername,
            passwordHash
        });

        // Avatar opcional — se o user enviou um ficheiro, processa e guarda
        if (req.file) {
            try {
                const buf = await processarAvatar(req.file.buffer);
                newUser.avatar = `/perfil/avatar/${newUser._id}?v=${Date.now()}`;
                newUser.avatarData = buf;
                newUser.avatarContentType = "image/jpeg";
                await newUser.save();
            } catch (e) {
                console.error("Falha a processar avatar no registo:", e);
                // Não bloqueia o registo — fica com o default
            }
        }

        req.session.user = {
            id: newUser._id,
            username: newUser.username,
            email: newUser.email,
            joinedAt: newUser.createdAt,
            avatar: newUser.avatar
        };

        res.redirect("/Palavrioska");

    } catch (err) {
        console.error(err);
        res.render("register", {
            error: "Erro ao criar conta."
        });
    }
};

module.exports = {
    registerGet,
    LoginGet,
    LoginPost,
    registerPost
};