const area = document.getElementById("area");
const palavras = [];
const popupPreparacao = document.getElementById("popup-preparacao");
const popupCountdown = document.getElementById("popup-countdown");
const inputPalavra = document.getElementById("input");
const botaoVerificar = document.querySelector(".acoes button");

let jogoDesbloqueado = false;
let countdownEmCurso = false;

function adicionar() {
    const input = document.getElementById("input");
    const texto = input.value.trim();

    if (!texto) return;

    colocarPalavra(texto);
    input.value = "";
}

function colocarPalavra(texto) {
    const tamanhos = [48, 40, 34];

    for (let tamanho of tamanhos) {
        const el = document.createElement("span");
        el.className = "palavra";
        el.textContent = texto;
        el.style.fontSize = tamanho + "px";
        el.style.visibility = "hidden";
        el.style.position = "absolute";

        area.appendChild(el);

        const pos = encontrarPosicao(el);

        if (pos) {
            el.style.left = pos.x + "px";
            el.style.top = pos.y + "px";
            el.style.visibility = "visible";

            palavras.push({
                el: el,
                x: pos.x,
                y: pos.y,
                w: el.offsetWidth,
                h: el.offsetHeight
            });

            return;
        }

        area.removeChild(el);
    }

    removerMaisAntiga();
    colocarPalavra(texto);
}

function encontrarPosicao(el) {
    const areaW = area.clientWidth;
    const areaH = area.clientHeight;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const margemBorda = 12;

    if (w >= areaW || h >= areaH) return null;

    for (let i = 0; i < 300; i++) {
        const x = margemBorda + Math.random() * (areaW - w - margemBorda * 2);
        const y = margemBorda + Math.random() * (areaH - h - margemBorda * 2);

        const nova = { x, y, w, h };
        const colide = palavras.some(p => colisao(nova, p));

        if (!colide) return { x, y };
    }

    return null;
}

function colisao(a, b) {
    const margem = 18;

    return !(
        a.x + a.w + margem < b.x ||
        a.x > b.x + b.w + margem ||
        a.y + a.h + margem < b.y ||
        a.y > b.y + b.h + margem
    );
}

function removerMaisAntiga() {
    if (palavras.length === 0) return;

    const antiga = palavras.shift();
    antiga.el.style.opacity = "0";

    setTimeout(() => {
        antiga.el.remove();
    }, 200);
}
function bloquearJogo() {
    document.body.classList.add("jogo-bloqueado");

    if (inputPalavra) inputPalavra.disabled = true;
    if (botaoVerificar) botaoVerificar.disabled = true;

    jogoDesbloqueado = false;
}

function desbloquearJogo() {
    document.body.classList.remove("jogo-bloqueado");

    if (inputPalavra) {
        inputPalavra.disabled = false;
        inputPalavra.focus();
    }

    if (botaoVerificar) botaoVerificar.disabled = false;

    jogoDesbloqueado = true;
}

function iniciarCountdownPreparacao() {
    if (!popupPreparacao || !popupCountdown || countdownEmCurso) return;

    countdownEmCurso = true;
    bloquearJogo();
    popupPreparacao.classList.remove("hidden");

    const estados = ["3", "2", "1"];
    let i = 0;

    popupCountdown.textContent = estados[i];

    const intervalo = setInterval(() => {
        i++;

        if (i >= estados.length) {
            clearInterval(intervalo);

            popupPreparacao.classList.add("hidden");
            desbloquearJogo();
            countdownEmCurso = false;
            return;
        }

        popupCountdown.textContent = estados[i];
    }, 1000);
}
window.addEventListener("load", () => {
    iniciarCountdownPreparacao();
});
