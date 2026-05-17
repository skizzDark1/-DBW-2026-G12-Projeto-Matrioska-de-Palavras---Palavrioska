function abrirModal() {
    const modal = document.getElementById("modal-criar");
    if (!modal) return;
    modal.classList.remove("hidden");
}

function fecharModal() {
    const modal = document.getElementById("modal-criar");
    if (!modal) return;
    modal.classList.add("hidden");
}

function abrirPopupPrivado() {
    const popup = document.getElementById("popup-privado");
    if (!popup) return;
    popup.classList.remove("hidden");
}

function fecharPopupPrivado() {
    const popup = document.getElementById("popup-privado");
    if (!popup) return;
    popup.classList.add("hidden");
}

function abrirPopupEncontrar() {
    const popup = document.getElementById("popup-encontrar");
    if (!popup) return;
    popup.classList.remove("hidden");
}

function fecharPopupEncontrar() {
    const popup = document.getElementById("popup-encontrar");
    if (!popup) return;
    popup.classList.add("hidden");
}

function abrirPopupErro(msg) {
    const popup = document.getElementById("popup-erro");
    const texto = document.getElementById("popup-mensagem");

    if (!popup || !texto) return;

    texto.textContent = msg;
    popup.classList.remove("hidden");
}

function fecharPopupErro() {
    const popup = document.getElementById("popup-erro");
    if (!popup) return;

    popup.classList.add("hidden");

    const url = new URL(window.location);
    url.searchParams.delete("erro");
    window.history.replaceState({}, "", url);
}

function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

window.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("form-sala-privada");
    const input = document.getElementById("input-codigo-sala");

    if (form && input) {
        form.addEventListener("submit", (e) => {
            const codigo = input.value.trim().toUpperCase();
            input.value = codigo;

            if (!codigo) {
                e.preventDefault();
                abrirPopupErro("Tens de inserir um código.");
                return;
            }

            if (codigo.length < 4) {
                e.preventDefault();
                abrirPopupErro("O código da sala é demasiado curto.");
                return;
            }
        });
    }

    const erro = getQueryParam("erro");

    if (erro === "sem_salas") {
        abrirPopupErro("Não existem salas disponíveis.");
    }

    if (erro === "sala_inexistente") {
        abrirPopupErro("Essa sala privada não existe.");
    }

    if (erro === "sala_cheia") {
        abrirPopupErro("Essa sala está cheia.");
    }

    if (erro === "codigo_vazio") {
        abrirPopupErro("Tens de inserir um código.");
    }

    if (erro === "sala_invalida") {
        abrirPopupErro("Esse código não pertence a uma sala privada.");
    }
    if (erro === "sala_inexistente") {
        abrirPopupErro("Código Inválido")
    }

    if (erro === "entrada_desativada") {
        abrirPopupErro("Tens a entrada em salas privadas desativada nas configurações.");
    }
});