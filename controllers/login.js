const { findByUsername, createUser } = require("../models/users");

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

const LoginPost = (req, res) => {
    const { username, password } = req.body;

    const cleanUsername = (username || "").trim();
    const cleanPassword = (password || "").trim();

    if (!cleanUsername || !cleanPassword) {
        return res.render("login", {
            error: "Preenche o username e a palavra-passe."
        });
    }

    const user = findByUsername(cleanUsername);

    if (!user) {
        return res.render("login", {
            error: "Utilizador não encontrado."
        });
    }

    if (user.password !== cleanPassword) {
        return res.render("login", {
            error: "Palavra-passe incorreta."
        });
    }

    req.session.user = {
        username: user.username,
        email: user.email,
        joinedAt: user.joinedAt,
        score: user.score,
        gamesPlayed: user.gamesPlayed,
        correctAnswers: user.correctAnswers,
        wrongAnswers: user.wrongAnswers,
        accuracy: user.accuracy,
        errorRate: user.errorRate,
        playTimeMinutes: user.playTimeMinutes,
        friends: user.friends,
        avatar: user.avatar,
    };

    res.redirect("/Palavrioska");
};

const registerPost = (req, res) => {
    const { email, username, password, terms } = req.body;

    const cleanEmail = (email || "").trim();
    const cleanUsername = (username || "").trim();
    const cleanPassword = (password || "").trim();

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

    const existingUser = findByUsername(cleanUsername);

    if (existingUser) {
        return res.render("register", {
            error: "Esse username já está em uso."
        });
    }

    const newUser = {
        email: cleanEmail,
        username: cleanUsername,
        password: cleanPassword,
        joinedAt: new Date().toISOString(),
        score: 0,
        gamesPlayed: 0,
        correctAnswers: 0,
        wrongAnswers: 0,
        accuracy: 0,
        errorRate: 0,
        playTimeMinutes: 0,
        friends: [],
        avatar: "/img/profile_vector.png",
    };

    createUser(newUser);

    req.session.user = {
        username: newUser.username,
        email: newUser.email,
        joinedAt: newUser.joinedAt,
        score: newUser.score,
        gamesPlayed: newUser.gamesPlayed,
        correctAnswers: newUser.correctAnswers,
        wrongAnswers: newUser.wrongAnswers,
        accuracy: newUser.accuracy,
        errorRate: newUser.errorRate,
        playTimeMinutes: newUser.playTimeMinutes,
        friends: newUser.friends,
        avatar: newUser.avatar,
    };

    res.redirect("/Palavrioska");
};


module.exports = { registerGet, LoginGet, LoginPost, registerPost};