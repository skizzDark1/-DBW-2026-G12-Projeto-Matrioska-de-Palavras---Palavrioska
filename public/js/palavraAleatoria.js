const socket = io();

const body = document.body;
const codigoSala = body.dataset.codigoSala || "sala1";
const nomeJogador = body.dataset.jogador || "Jogador";
const tipo = body.dataset.tipo || "singleplayer";

let meuSocketId = null;


socket.on("connect", () => {
    meuSocketId = socket.id;

    if (tipo === "multiplayer") {
        socket.emit("entrar_na_sala", {
            codigoSala,
            nomeJogador
        });
    } else {
        socket.emit("entrar_na_sala", {
            codigoSala: `singleplayer_${socket.id}`,
            nomeJogador
        });
    }
});

function novaPalavra() {
    socket.emit("pedir_palavra");
}

socket.on("nova_palavra", (palavra) => {
    console.log("Palavra recebida:", palavra);

    const elPrincipal = document.getElementById("palavra-principal");
    if (elPrincipal) {
        elPrincipal.textContent = palavra;
    }

    const area = document.getElementById("area");
    if (area) {
        area.innerHTML = "";
    }

    const listaPalavras = document.getElementById("lista-palavras");
    if (listaPalavras) {
        listaPalavras.innerHTML = "";
    }

    const mensagem = document.getElementById("mensagem-jogo");
    if (mensagem) {
        mensagem.textContent = "";
    }
});

socket.on("tempo_atualizado", (segundos) => {
    const elTempo = document.getElementById("tempo-atual");
    if (!elTempo) return;

    const min = Math.floor(segundos / 60);
    const seg = segundos % 60;
    elTempo.textContent = `${min}:${String(seg).padStart(2, "0")}`;
});

function verificarPalavra() {
    const input = document.getElementById("input");
    if (!input) return;

    const texto = input.value.trim();
    if (!texto) return;

    socket.emit("verificar_palavra", texto);
    input.value = "";
}

// --- Som ao acertar uma palavra (controlado pela config musicaJogo) -------

const musicaLigada = document.body.dataset.musica !== "off";
let audioCtx = null;

function tocarBeepValida() {
    if (!musicaLigada) return;
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.22);
    } catch (e) {
        // Web Audio pode falhar no primeiro tick antes de interação — ignora
    }
}

socket.on("resultado_verificacao", (dados) => {
    console.log("Resultado:", dados);

    const mensagem = document.getElementById("mensagem-jogo");

    if (dados.valida) {
        colocarPalavra(dados.palavraJogador);
        tocarBeepValida();

        if (mensagem) {
            const nome = dados.nomeJogador || "Jogador";
            mensagem.textContent = `${nome} jogou "${dados.palavraJogador}"`;
        }
    } else {
        if (mensagem) {
            mensagem.textContent = dados.motivo;
        } else {
            alert(dados.motivo);
        }
    }
});

socket.on("estado_sala", (estado) => {
    console.log("Estado da sala:", estado);

    renderPlacar(estado);
    renderListaPalavras(estado);
    atualizarMeusPontos(estado);
    atualizarRonda(estado);
});

socket.on("ronda_terminada", (estado) => {
    const mensagem = document.getElementById("mensagem-jogo");
    if (mensagem) {
        mensagem.textContent = "Ronda terminada. Nova ronda em breve...";
    }

    renderPlacar(estado);
});
function atualizarMeusPontos(estado) {
    const meusPontosEl = document.getElementById("meus-pontos");
    if (!meusPontosEl || !meuSocketId) return;

    const pontos = estado?.pontuacoes?.[meuSocketId] || 0;
    meusPontosEl.textContent = `${pontos} pts`;
}

function renderListaPalavras(estado) {
    const lista = document.getElementById("lista-palavras");
    if (!lista) return;

    // No modo clássico, mostra apenas as palavras do próprio jogador;
    // no competitivo, mostra a lista global da sala.
    let palavras = [];
    if (estado.modo === "classico" && meuSocketId) {
        palavras = (estado.palavrasUsadasPorJogador || {})[meuSocketId] || [];
    } else {
        palavras = estado.palavrasUsadas || [];
    }

    lista.innerHTML = palavras
        .map(palavra => `<li>${palavra}</li>`)
        .join("");
}
function renderPlacar(estado) {
    const placar = document.getElementById("placar");
    if (!placar) return;

    const pontuacoes = estado.pontuacoes || {};
    const nomesJogadores = estado.nomesJogadores || {};
    const coresJogadores = estado.coresJogadores || {};

    const ranking = Object.entries(pontuacoes)
        .map(([socketId, pontos]) => ({
            socketId,
            nome: nomesJogadores[socketId] || "Jogador",
            pontos
        }))
        .sort((a, b) => b.pontos - a.pontos);

    placar.innerHTML = `
        <div class="ranking-lista">
            ${ranking.map((jogador, index) => {
        const classeCor = jogador.socketId === meuSocketId
            ? "eu"
            : `jogador-${index + 1}`;

        const nomeMostrado = jogador.socketId === meuSocketId ? "Você" : jogador.nome;
        const cor = obterCorRanking(jogador.socketId, index, coresJogadores);

        return `
                    <div class="ranking-item ${classeCor}">
                        <svg class="ranking-avatar" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <circle cx="32" cy="32" r="25" stroke="${cor}" stroke-width="6"/>
                            <circle cx="32" cy="24" r="9" fill="${cor}"/>
                            <path d="M17 46C17 38.268 23.268 32 31 32H33C40.732 32 47 38.268 47 46V49H17V46Z" fill="${cor}"/>
                        </svg>

                        <div class="ranking-info">
                            <div class="ranking-nome" style="color: ${cor};">${nomeMostrado}</div>
                            <div class="ranking-pontos" style="color: ${cor};">${jogador.pontos} pts</div>
                        </div>
                    </div>
                `;
    }).join("")}
        </div>
    `;

    const meusPontosEl = document.getElementById("meus-pontos");
    if (meusPontosEl && meuSocketId && estado.pontuacoes) {
        const pontos = estado.pontuacoes[meuSocketId] || 0;
        meusPontosEl.textContent = `${pontos} pts`;
    }
}

function obterCorRanking(socketId, index, coresJogadores) {
    // Se o jogador tem cor favorita ativa, usa-a — independentemente da posição
    if (coresJogadores && coresJogadores[socketId]) {
        return coresJogadores[socketId];
    }

    if (socketId === meuSocketId) return "#8b4bbb";

    const cores = [
        "#8b4bbb", // o jogador
        "#e4b300", // amarelo
        "#4c9b53", // verde
        "#3d57d8", // azul
        "#d94aa7", // rosa
        "#df2b2b"  // vermelho
    ];

    return cores[index + 1] || "#6b6b6b";
}
function atualizarRonda(estado) {
    const rondaAtualEl = document.getElementById("ronda-atual");
    const totalRondasEl = document.getElementById("total-rondas");

    if (rondaAtualEl) {
        rondaAtualEl.textContent = estado?.rondaAtual || 1;
    }

    if (totalRondasEl) {
        totalRondasEl.textContent = estado?.numeroRondas || 1;
    }
}
socket.on("jogo_terminado", (estado) => {
    mostrarPopupFimJogo(estado);
});

function mostrarPopupFimJogo(estado) {
    const popup = document.getElementById("popup-fim-jogo");
    const texto = document.getElementById("popup-fim-texto");

    if (!popup || !texto) return;

    const ranking = Object.entries(estado.pontuacoes || {})
        .map(([id, pontos]) => ({
            id,
            nome: estado.nomesJogadores?.[id] || "Jogador",
            pontos
        }))
        .sort((a, b) => b.pontos - a.pontos);

    if (ranking.length === 0) {
        texto.textContent = "O jogo terminou.";
    } else if (ranking.length === 1) {
        texto.textContent = `Terminaste com ${ranking[0].pontos} pontos!`;
    } else {
        const vencedor = ranking[0];
        if (vencedor.id === socket.id) {
            texto.textContent = `Parabéns! Venceste com ${vencedor.pontos} pontos!`;
        } else {
            texto.textContent = `${vencedor.nome} venceu com ${vencedor.pontos} pontos.`;
        }
    }

    popup.classList.remove("hidden");
}

// Copiar o código da sala para a clipboard
function copiarCodigoSala() {
    const el = document.getElementById("codigo-sala-texto");
    const dica = document.getElementById("codigo-sala-dica");
    if (!el || !dica) return;

    const codigo = el.textContent.trim();
    if (!codigo) return;

    const reset = () => {
        setTimeout(() => { dica.textContent = "Clica para copiar"; }, 1500);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(codigo).then(() => {
            dica.textContent = "Copiado!";
            reset();
        }).catch(() => {
            dica.textContent = "Erro ao copiar";
            reset();
        });
    } else {
        // Fallback para browsers antigos
        const aux = document.createElement("textarea");
        aux.value = codigo;
        document.body.appendChild(aux);
        aux.select();
        try {
            document.execCommand("copy");
            dica.textContent = "Copiado!";
        } catch {
            dica.textContent = "Erro ao copiar";
        }
        document.body.removeChild(aux);
        reset();
    }
}