// public/js/treinar.js
// Modo treino — totalmente local. Sem socket.io, sem estatísticas guardadas.

const DURACAO_TREINO = 90; // segundos

let pontuacao = 0;
let palavraPrincipal = "";
let palavrasUsadas = [];
let tempoRestante = 0;
let intervalo = null;
let emAndamento = false;

// --- UI helpers --------------------------------------------------------------

function $(id) { return document.getElementById(id); }

function atualizarTempoDisplay() {
    const el = $("tempo-atual");
    if (!el) return;
    const min = Math.floor(tempoRestante / 60);
    const seg = tempoRestante % 60;
    el.textContent = `${min}:${String(seg).padStart(2, "0")}`;
}

function atualizarPontuacaoDisplay() {
    const el = $("pontuacao-atual");
    if (el) el.textContent = pontuacao;
}

function mostrarMensagem(texto, tipo = "") {
    const el = $("mensagem-jogo");
    if (!el) return;
    el.textContent = texto;
    el.dataset.tipo = tipo;
}

function limparArea() {
    const area = $("area");
    if (area) area.innerHTML = "";
}

function limparLista() {
    const lista = $("lista-palavras");
    if (lista) lista.innerHTML = "";
}

// --- Núcleo do jogo ----------------------------------------------------------

async function carregarNovaPalavra() {
    try {
        const r = await fetch("/api/treinar/palavra");
        const data = await r.json();
        palavraPrincipal = (data.palavra || "").toLowerCase();
        palavrasUsadas = [];

        const el = $("palavra-principal");
        if (el) el.textContent = palavraPrincipal;

        limparArea();
        limparLista();
    } catch (err) {
        console.error("Erro a carregar palavra:", err);
        mostrarMensagem("Erro a obter palavra. Tenta novamente.");
    }
}

async function iniciarTreino() {
    if (emAndamento) return;
    emAndamento = true;
    atualizarBotaoTempo();

    // Se nunca jogámos antes, vai buscar palavra inicial
    if (!palavraPrincipal) {
        await carregarNovaPalavra();
    }

    tempoRestante = DURACAO_TREINO;
    atualizarTempoDisplay();
    mostrarMensagem("");

    const input = $("input");
    if (input) {
        input.disabled = false;
        input.focus();
    }

    intervalo = setInterval(() => {
        tempoRestante -= 1;
        atualizarTempoDisplay();

        if (tempoRestante <= 0) {
            pararTreino();
            mostrarMensagem(`Tempo esgotado! Pontuação final: ${pontuacao} pts`);
        }
    }, 1000);
}

function pararTreino() {
    if (intervalo) {
        clearInterval(intervalo);
        intervalo = null;
    }
    emAndamento = false;
    atualizarBotaoTempo();

    const input = $("input");
    if (input) input.disabled = true;
}

// Toggle: chamado pelo botão. Inicia se parado, para se a correr.
function alternarTempo() {
    if (emAndamento) {
        pararTreino();
        mostrarMensagem("Treino pausado.");
    } else {
        iniciarTreino();
    }
}

function atualizarBotaoTempo() {
    const btn = document.getElementById("btn-tempo");
    if (!btn) return;
    if (emAndamento) {
        btn.textContent = "Desativar tempo";
        btn.classList.remove("btn-verde");
        btn.classList.add("btn-vermelho");
    } else {
        btn.textContent = "Ativar tempo";
        btn.classList.remove("btn-vermelho");
        btn.classList.add("btn-verde");
    }
}

async function verificarPalavra() {
    if (!emAndamento) {
        mostrarMensagem('Carrega em "Ativar tempo" para começar.');
        return;
    }

    const input = $("input");
    if (!input) return;

    const tentativa = input.value.trim().toLowerCase();
    input.value = "";
    if (!tentativa) return;

    try {
        const r = await fetch("/api/treinar/verificar", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                tentativa,
                palavraPrincipal,
                palavrasUsadas
            })
        });
        const data = await r.json();

        if (data.valida) {
            pontuacao += data.pontos;
            palavrasUsadas.push(tentativa);
            atualizarPontuacaoDisplay();
            mostrarMensagem(`+${data.pontos} pts`);

            if (typeof colocarPalavra === "function") {
                colocarPalavra(tentativa);
            }
        } else {
            mostrarMensagem(data.motivo || "Inválida");
        }
    } catch (err) {
        console.error("Erro a verificar:", err);
        mostrarMensagem("Erro a verificar palavra.");
    }
}

// --- Botões do view ----------------------------------------------------------

function resetarPontuacao() {
    pararTreino();
    pontuacao = 0;
    palavrasUsadas = [];
    tempoRestante = DURACAO_TREINO;
    atualizarPontuacaoDisplay();
    atualizarTempoDisplay();
    limparArea();
    limparLista();
    mostrarMensagem("");
}

async function mudarPalavraAtual() {
    pontuacao = 0;
    atualizarPontuacaoDisplay();
    await carregarNovaPalavra();
    mostrarMensagem("Nova palavra. Carrega em \"Ativar tempo\" para começar.");
}

// --- Setup inicial -----------------------------------------------------------

window.addEventListener("DOMContentLoaded", async () => {
    // Estado inicial limpo
    pontuacao = 0;
    tempoRestante = DURACAO_TREINO;
    atualizarPontuacaoDisplay();
    atualizarTempoDisplay();

    const input = $("input");
    if (input) input.disabled = true; // só ativa quando carregar em "Ativar tempo"

    await carregarNovaPalavra();
    mostrarMensagem('Carrega em "Ativar tempo" para começar.');
});