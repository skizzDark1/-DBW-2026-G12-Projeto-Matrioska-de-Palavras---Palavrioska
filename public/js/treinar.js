
function resetarPontuacao() {
    const el = document.getElementById("pontuacao-atual");
    if (el) el.textContent = "0";

    if (typeof pararTreino === "function") {
        pararTreino();
    }

    const tempoEl = document.getElementById("tempo-atual");
    if (tempoEl) tempoEl.textContent = "1:20";

    const input = document.getElementById("input");
    if (input) input.disabled = false;
}

function mudarPalavraAtual() {
    if (typeof novaPalavra === "function") {
        novaPalavra();
    }
}
