const { palavraAleatoria, existePalavra } = require("./palavras");
const User = require("../models/Users");

const salas = {};

// Duração da ronda depende do modo E da dificuldade.
// Mais difícil → menos tempo (mais pressão).
const DURACOES = {
    competitivo: { facil: 180, medio: 120, dificil: 60,  aleatorio: 90  },
    classico:    { facil: 300, medio: 240, dificil: 120, aleatorio: 180 }
};

function duracaoRondaPara(modo, dificuldade = "aleatorio") {
    const tabela = DURACOES[modo] || DURACOES.competitivo;
    return tabela[dificuldade] || tabela.aleatorio;
}

function novaEstatisticaJogador() {
    return {
        validWords: 0,
        invalidWords: 0,
        longestWord: "",
        wordLengths: { 3: 0, 4: 0, 5: 0, 6: 0, 7: 0 }
    };
}

async function criarSala(config = {}) {
    const modo = config.modo === "classico" ? "classico" : "competitivo";
    const dificuldade = config.dificuldade || "aleatorio";
    return {
        codigo: config.codigo || "",
        privacidade: config.privacidade || "privada",
        modo,
        maxJogadores: Number(config.maxJogadores) || 6,
        dificuldade,

        numeroRondas: Number(config.numeroRondas) || 3,
        rondaAtual: 0,
        jogoTerminado: false,

        palavraPrincipal: (await palavraAleatoria(dificuldade)).toLowerCase(),
        palavrasUsadas: [],                  // global (modo competitivo)
        palavrasUsadasPorJogador: {},        // {socketId: [...]} (modo clássico)
        jogadores: [],
        nomesJogadores: {},
        coresJogadores: {},
        userIds: {},
        pontuacoes: {},
        estatisticasJogadores: {},
        inicioJogo: null,
        estatisticasGuardadas: false,
        tempoRestante: duracaoRondaPara(modo, dificuldade),
        temporizador: null,
        ativa: false
    };
}

async function obterSala(codigoSala, config = null) {
    if (!salas[codigoSala]) {
        salas[codigoSala] = await criarSala({
            codigo: codigoSala,
            ...(config || {})
        });
    }

    return salas[codigoSala];
}

function procurarSala(codigoSala) {
    return salas[codigoSala] || null;
}

async function iniciarRonda(io, codigoSala) {
    const sala = await obterSala(codigoSala);

    if (sala.jogoTerminado) return;

    if (sala.temporizador) {
        clearInterval(sala.temporizador);
        sala.temporizador = null;
    }

    if (sala.rondaAtual === 0) {
        sala.inicioJogo = Date.now();
    }

    sala.rondaAtual += 1;
    sala.palavraPrincipal = (await palavraAleatoria(sala.dificuldade)).toLowerCase();
    sala.palavrasUsadas = [];
    // Limpar listas privadas de cada jogador no início de uma nova ronda
    for (const sid of Object.keys(sala.palavrasUsadasPorJogador)) {
        sala.palavrasUsadasPorJogador[sid] = [];
    }
    sala.tempoRestante = duracaoRondaPara(sala.modo, sala.dificuldade);
    sala.ativa = false;

    io.to(codigoSala).emit("nova_palavra", sala.palavraPrincipal);
    io.to(codigoSala).emit("tempo_atualizado", sala.tempoRestante);
    io.to(codigoSala).emit("estado_sala", salaPublica(sala));

    // Espera 3 segundos antes de arrancar o tempo real
    setTimeout(() => {
        const salaAtual = salas[codigoSala];
        if (!salaAtual || salaAtual.jogoTerminado) return;

        salaAtual.ativa = true;
        io.to(codigoSala).emit("estado_sala", salaPublica(salaAtual));

        salaAtual.temporizador = setInterval(async () => {
            const salaTempo = salas[codigoSala];
            if (!salaTempo) return;

            salaTempo.tempoRestante -= 1;
            io.to(codigoSala).emit("tempo_atualizado", salaTempo.tempoRestante);

            if (salaTempo.tempoRestante <= 0) {
                clearInterval(salaTempo.temporizador);
                salaTempo.temporizador = null;
                salaTempo.ativa = false;

                io.to(codigoSala).emit("ronda_terminada", salaPublica(salaTempo));

                if (salaTempo.rondaAtual >= salaTempo.numeroRondas) {
                    salaTempo.jogoTerminado = true;
                    await guardarEstatisticasFinais(salaTempo);
                    io.to(codigoSala).emit("jogo_terminado", salaPublica(salaTempo));
                    return;
                }

                setTimeout(async () => {
                    const salaSeguinte = salas[codigoSala];
                    if (salaSeguinte && salaSeguinte.jogadores.length > 0) {
                        await iniciarRonda(io, codigoSala);
                    }
                }, 3000);
            }
        }, 1000);
    }, 3000);
}

async function entrarNaSala(io, socket, payload) {
    const codigoSala = typeof payload === "string" ? payload : payload?.codigoSala;
    const nomeJogador = payload?.nomeJogador || `Jogador-${socket.id.slice(0, 4)}`;
    const modoSolicitado = payload?.modo;

    if (!codigoSala) return;

    // Se a sala ainda não existe (caso singleplayer), passa o modo na criação
    const sala = await obterSala(codigoSala, modoSolicitado ? { modo: modoSolicitado } : null);

    if (!sala.jogadores.includes(socket.id) && sala.jogadores.length >= sala.maxJogadores) {
        socket.emit("erro_sala", "Sala cheia");
        return;
    }

    socket.join(codigoSala);
    socket.codigoSala = codigoSala;

    if (!sala.jogadores.includes(socket.id)) {
        sala.jogadores.push(socket.id);
    }

    // Inicializar lista privada de palavras para o jogador
    if (!sala.palavrasUsadasPorJogador[socket.id]) {
        sala.palavrasUsadasPorJogador[socket.id] = [];
    }

    sala.nomesJogadores[socket.id] = nomeJogador;

    // Capturar cor favorita do utilizador (se ativa na sessão)
    const sessUser = socket.request?.session?.user;
    const cfg = sessUser?.configuracoes;
    if (cfg && cfg.corFavoritaAtiva && /^#[0-9a-fA-F]{6}$/.test(cfg.corFavorita || "")) {
        sala.coresJogadores[socket.id] = cfg.corFavorita;
    } else {
        delete sala.coresJogadores[socket.id];
    }

    // Associar socket → utilizador autenticado (para gravar estatísticas no fim do jogo)
    const userId = payload?.userId
        || socket.request?.session?.user?.id
        || null;
    if (userId) {
        sala.userIds[socket.id] = userId;
    }

    if (!sala.estatisticasJogadores[socket.id]) {
        sala.estatisticasJogadores[socket.id] = novaEstatisticaJogador();
    }

    if (sala.pontuacoes[socket.id] == null) {
        sala.pontuacoes[socket.id] = 0;
    }

    if (!sala.temporizador && sala.rondaAtual === 0 && !sala.jogoTerminado) {
        await iniciarRonda(io, codigoSala);
    } else {
        socket.emit("nova_palavra", sala.palavraPrincipal);
        socket.emit("tempo_atualizado", sala.tempoRestante);
        socket.emit("estado_sala", salaPublica(sala));
    }

    io.to(codigoSala).emit("estado_sala", salaPublica(sala));
}

async function pedirPalavra(io, socket) {
    const codigoSala = socket.codigoSala;
    if (!codigoSala) return;

    const sala = salas[codigoSala];
    if (!sala || sala.jogoTerminado) return;

    await iniciarRonda(io, codigoSala);
}

async function verificarPalavra(io, socket, texto) {
    const codigoSala = socket.codigoSala;
    if (!codigoSala || !salas[codigoSala]) return;

    const sala = salas[codigoSala];
    if (!sala.ativa || sala.jogoTerminado) return;

    const tentativa = (texto || "").trim().toLowerCase();

    // Lista de palavras a comparar consoante o modo:
    //   competitivo → lista global da sala (uma palavra "fica" com quem a disse primeiro)
    //   classico    → lista privada do jogador (outros podem repetir)
    const ehClassico = sala.modo === "classico";
    if (!sala.palavrasUsadasPorJogador[socket.id]) {
        sala.palavrasUsadasPorJogador[socket.id] = [];
    }
    const palavrasJaUsadas = ehClassico
        ? sala.palavrasUsadasPorJogador[socket.id]
        : sala.palavrasUsadas;

    let valida = true;
    let motivo = "";

    if (!tentativa) {
        valida = false;
        motivo = "Palavra vazia";
    } else if (tentativa.length < 3) {
        valida = false;
        motivo = "Palavra demasiado curta (mínimo 3 letras)";
    } else if (palavrasJaUsadas.includes(tentativa)) {
        valida = false;
        motivo = "Palavra repetida";
    } else if (!podeFormarPalavra(tentativa, sala.palavraPrincipal)) {
        valida = false;
        motivo = "Não pode ser formada com a palavra principal";
    } else if (!(await existePalavra(tentativa))) {
        valida = false;
        motivo = "Essa palavra não existe no dicionário";
    }

    if (sala.pontuacoes[socket.id] == null) {
        sala.pontuacoes[socket.id] = 0;
    }

    if (!sala.estatisticasJogadores[socket.id]) {
        sala.estatisticasJogadores[socket.id] = novaEstatisticaJogador();
    }
    const estJog = sala.estatisticasJogadores[socket.id];

    if (valida) {
        if (ehClassico) {
            sala.palavrasUsadasPorJogador[socket.id].push(tentativa);
        } else {
            sala.palavrasUsadas.push(tentativa);
        }
        sala.pontuacoes[socket.id] += tentativa.length;

        estJog.validWords += 1;

        const tam = tentativa.length;
        if (tam >= 3 && tam <= 6) {
            estJog.wordLengths[tam] += 1;
        } else if (tam >= 7) {
            // 7+ letras agregam no bucket dos 7
            estJog.wordLengths[7] += 1;
        }

        if (tentativa.length > (estJog.longestWord || "").length) {
            estJog.longestWord = tentativa;
        }
    } else if (motivo !== "Palavra vazia") {
        // Não contar input vazio como tentativa inválida
        estJog.invalidWords += 1;
    }

    // No modo clássico, o resultado da tentativa fica entre o jogador e o servidor —
    // os outros não veem a palavra (senão davam-lhes pistas). O placar atualiza
    // via estado_sala (que continua broadcasted), apenas pontuações.
    const destino = ehClassico ? socket : io.to(codigoSala);
    destino.emit("resultado_verificacao", {
        jogador: socket.id,
        nomeJogador: sala.nomesJogadores[socket.id] || "Jogador",
        palavraJogador: tentativa,
        valida,
        motivo,
        pontuacoes: sala.pontuacoes,
        palavrasUsadas: ehClassico
            ? sala.palavrasUsadasPorJogador[socket.id]
            : sala.palavrasUsadas
    });

    io.to(codigoSala).emit("estado_sala", salaPublica(sala));
}

function sairDaSala(io, socket) {
    const codigoSala = socket.codigoSala;
    if (!codigoSala || !salas[codigoSala]) return;

    const sala = salas[codigoSala];

    sala.jogadores = sala.jogadores.filter(id => id !== socket.id);
    delete sala.pontuacoes[socket.id];
    delete sala.nomesJogadores[socket.id];
    delete sala.coresJogadores[socket.id];
    delete sala.palavrasUsadasPorJogador[socket.id];

    if (sala.jogadores.length === 0) {
        if (sala.temporizador) {
            clearInterval(sala.temporizador);
        }
        delete salas[codigoSala];
    } else {
        io.to(codigoSala).emit("estado_sala", salaPublica(sala));
    }
}

function encontrarSalaDisponivel(filtros = {}) {
    const {
        privacidade = "publica",
        modo = null,
        dificuldade = null
    } = filtros;

    for (const codigoSala of Object.keys(salas)) {
        const sala = salas[codigoSala];
        if (!sala) continue;

        const cheia = sala.jogadores.length >= sala.maxJogadores;
        if (cheia) continue;

        if (sala.jogoTerminado) continue;
        if (privacidade && sala.privacidade !== privacidade) continue;
        if (modo && sala.modo !== modo) continue;
        if (dificuldade && dificuldade !== "aleatorio" && sala.dificuldade !== dificuldade) continue;

        return sala;
    }

    return null;
}

function podeFormarPalavra(tentativa, principal) {
    const letras = principal.split("");

    for (const letra of tentativa) {
        const i = letras.indexOf(letra);

        if (i === -1) return false;

        letras.splice(i, 1);
    }

    return true;
}

function salaPublica(sala) {
    return {
        codigo: sala.codigo,
        privacidade: sala.privacidade,
        modo: sala.modo,
        maxJogadores: sala.maxJogadores,
        dificuldade: sala.dificuldade,

        numeroRondas: sala.numeroRondas,
        rondaAtual: sala.rondaAtual,
        jogoTerminado: sala.jogoTerminado,

        palavraPrincipal: sala.palavraPrincipal,
        palavrasUsadas: sala.palavrasUsadas,
        palavrasUsadasPorJogador: sala.palavrasUsadasPorJogador,
        jogadores: sala.jogadores,
        nomesJogadores: sala.nomesJogadores,
        coresJogadores: sala.coresJogadores,
        pontuacoes: sala.pontuacoes,
        tempoRestante: sala.tempoRestante,
        ativa: sala.ativa
    };
}

async function guardarEstatisticasFinais(sala) {
    if (!sala || sala.estatisticasGuardadas) return;
    sala.estatisticasGuardadas = true; // proteger contra dupla execução

    const duracaoMs = sala.inicioJogo ? (Date.now() - sala.inicioJogo) : 0;
    const duracaoMinutos = Math.max(1, Math.round(duracaoMs / 60000));

    // Determinar vencedor(es) — quem tiver maior pontuação
    let melhorPontuacao = -1;
    let vencedores = new Set();

    for (const socketId of sala.jogadores) {
        const p = sala.pontuacoes[socketId] || 0;
        if (p > melhorPontuacao) {
            melhorPontuacao = p;
            vencedores = new Set([socketId]);
        } else if (p === melhorPontuacao) {
            vencedores.add(socketId);
        }
    }

    // Empate a 0 → ninguém vence
    if (melhorPontuacao <= 0) {
        vencedores = new Set();
    }

    for (const socketId of sala.jogadores) {
        const userId = sala.userIds[socketId];
        if (!userId) continue;

        const pontuacaoJogo = sala.pontuacoes[socketId] || 0;
        const estJogo = sala.estatisticasJogadores[socketId] || novaEstatisticaJogador();
        const ganhou = vencedores.has(socketId);

        try {
            const user = await User.findById(userId);
            if (!user) continue;

            const s = user.stats;

            s.gamesPlayed += 1;
            if (ganhou) {
                s.wins += 1;
            } else {
                s.losses += 1;
            }

            s.totalScore += pontuacaoJogo;
            if (pontuacaoJogo > s.bestScore) {
                s.bestScore = pontuacaoJogo;
            }

            s.validWords += estJogo.validWords;
            s.invalidWords += estJogo.invalidWords;
            s.totalWords = s.validWords + s.invalidWords;

            s.accuracy = s.totalWords > 0
                ? Math.round((s.validWords / s.totalWords) * 100)
                : 0;

            s.playTimeMinutes += duracaoMinutos;

            if (estJogo.longestWord && estJogo.longestWord.length > (s.longestWord || "").length) {
                s.longestWord = estJogo.longestWord;
            }

            for (const tam of [3, 4, 5, 6, 7]) {
                const inc = estJogo.wordLengths[tam] || 0;
                if (inc > 0) {
                    s.wordLengths[tam] = (s.wordLengths[tam] || 0) + inc;
                }
            }

            user.markModified("stats");
            await user.save();
        } catch (err) {
            console.error("Erro ao guardar estatísticas do utilizador", userId, err);
        }
    }
}

module.exports = {
    entrarNaSala,
    pedirPalavra,
    verificarPalavra,
    sairDaSala,
    obterSala,
    procurarSala,
    encontrarSalaDisponivel
};