const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    avatar: {
        type: String,
        default: "/img/profile_vector.png"
    },
    avatarData: { type: Buffer },           // ← este
    avatarContentType: { type: String },    // ← e este
    stats: {
        gamesPlayed: { type: Number, default: 0 },
        wins: { type: Number, default: 0 },
        losses: { type: Number, default: 0 },

        totalScore: { type: Number, default: 0 },
        bestScore: { type: Number, default: 0 },

        totalWords: { type: Number, default: 0 },
        validWords: { type: Number, default: 0 },
        invalidWords: { type: Number, default: 0 },

        accuracy: { type: Number, default: 0 },

        playTimeMinutes: { type: Number, default: 0 },

        averageResponseTime: { type: Number, default: 0 },

        longestWord: { type: String, default: "" },

        wordLengths: {
            3: { type: Number, default: 0 },
            4: { type: Number, default: 0 },
            5: { type: Number, default: 0 },
            6: { type: Number, default: 0 },
            7: { type: Number, default: 0 }
        }
    },

    configuracoes: {
        tema: { type: String, default: "claro" },
        som: { type: Boolean, default: true },
        musicaJogo: { type: Boolean, default: true },
        corFavoritaAtiva: { type: Boolean, default: false },
        corFavorita: { type: String, default: "#f5ec31" },
        entradaSalasPrivadas: { type: Boolean, default: true },
        perfilPublico: { type: Boolean, default: true },
        permitirMultijogador: { type: Boolean, default: true },
        mostrarEstatisticas: { type: Boolean, default: true }
    },

    amigos: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);