const profiles = [
    {
        username: 'User1',
        password: '123456', // ⚠️ usar hash em produção
        email: 'user1@email.com',

        joinedAt: '2024-03-12',
        avatar: '/img/user1.png',

        score: 590,
        gamesPlayed: 24,

        correctAnswers: 45,
        wrongAnswers: 15,

        accuracy: 80,     // %
        errorRate: 20,    // %

        playTimeMinutes: 150,
        friends: 12,
        bestStreak: 12,
        avgCorrectPerGame: 1.9,
        avgTimePerGame: 6, // minutos
        lastPlayed: '2025-03-10',
        currentStreakDays: 3,
        level: 5,
        ranking: 42,
        wordLengths: {
            3: 5,
            4: 12,
            5: 18,
            6: 16
        }
    },{
        username: 'User2',
        password: '123456', // ⚠️ usar hash em produção
        email: 'user2@email.com',

        joinedAt: '2024-03-12',
        avatar: '/img/user1.png',

        score: 890,
        gamesPlayed: 73,

        correctAnswers: 415,
        wrongAnswers: 125,

        accuracy: 80,     // %
        errorRate: 20,    // %

        playTimeMinutes: 240,
        friends: 12,
        bestStreak: 12,
        avgCorrectPerGame: 1.9,
        avgTimePerGame: 6, // minutos
        lastPlayed: '2025-03-10',
        currentStreakDays: 3,
        level: 5,
        ranking: 42,
        wordLengths: {
            3: 5,
            4: 12,
            5: 18,
            6: 10,
            7: 6
        }
    }
];

// Adicionar perfil
const addProfile = (profile) => {
    profiles.push(profile);
};

// Encontrar utilizador por username
const findByUsername = (username) => {
    return profiles.find(p => p.username === username);
};

// Atualizar estatísticas
const updateStats = (username, newStats) => {
    const user = findByUsername(username);
    if (!user) return null;

    user.score += newStats.score || 0;
    user.gamesPlayed += 1;
    user.correctAnswers += newStats.correctAnswers || 0;
    user.wrongAnswers += newStats.wrongAnswers || 0;
    user.playTimeMinutes += newStats.playTimeMinutes || 0;

    // recalcular automaticamente
    const total = user.correctAnswers + user.wrongAnswers;
    user.accuracy = total ? Math.round((user.correctAnswers / total) * 100) : 0;
    user.errorRate = 100 - user.accuracy;

    return user;
};
function createUser(userData) {
    profiles.push(userData);
    return userData;
}


module.exports = {
    createUser,
    profiles,
    addProfile,
    findByUsername,
    updateStats
};