// controllers/perfilController.js
const User = require("../models/Users");

const getPerfil = async (req, res) => {
    try {
        if (!req.session.user) {
            return res.redirect("/login");
        }

        const username = req.session.user.username;

        const user = await User.findOne({ username }).lean();

        if (!user) {
            return res.status(404).send("Utilizador não encontrado");
        }

        const stats = user.stats || {};
        const friends = user.friends || [];

        const score = stats.score || 0;
        const gamesPlayed = stats.gamesPlayed || 0;
        const correctAnswers = stats.correctAnswers || 0;
        const wrongAnswers = stats.wrongAnswers || 0;
        const playTimeMinutes = stats.playTimeMinutes || 0;

        const hours = Math.floor(playTimeMinutes / 60);
        const minutes = playTimeMinutes % 60;

        const totalAnswers = correctAnswers + wrongAnswers;

        const accuracy = totalAnswers > 0
            ? Math.round((correctAnswers / totalAnswers) * 100)
            : 0;

        const errorRate = totalAnswers > 0
            ? Math.round((wrongAnswers / totalAnswers) * 100)
            : 0;

        const avgCorrectPerGame = gamesPlayed > 0
            ? (correctAnswers / gamesPlayed).toFixed(1)
            : 0;

        const avgTimePerGame = gamesPlayed > 0
            ? Math.round(playTimeMinutes / gamesPlayed)
            : 0;

        const level = Math.floor(score / 100) + 1;

        const wordLengths = stats.wordLengths || {};

        const labels = ["3 letras", "4 letras", "5 letras", "6+ letras"];
        const values = [
            wordLengths[3] || 0,
            wordLengths[4] || 0,
            wordLengths[5] || 0,
            (wordLengths[6] || 0) + (wordLengths[7] || 0)
        ];

        res.render("perfil", {
            user: {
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

                friendsCount: friends.length,

                bestStreak: stats.bestStreak || 0,
                avgCorrectPerGame,
                avgTimePerGame,
                ranking: stats.ranking || "-",
                level,
                lastPlayed: stats.lastPlayed
                    ? new Date(stats.lastPlayed).toLocaleDateString("pt-PT")
                    : "Nunca"
            },
            loggedIn: "Logout",
            wordStats: { labels, values }
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Erro ao carregar perfil");
    }
};

module.exports = { getPerfil };