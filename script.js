(function () {
  function iniciarApp() {
    const campoBusca = document.getElementById("campo-busca");
    const resultadosBusca = document.getElementById("resultados-busca");
    const btnToggleForm = document.getElementById("btn-toggle-form");
    const btnCancelarForm = document.getElementById("btn-cancelar-form");
    const btnBuscarApi = document.getElementById("btn-buscar-api");
    const statusApi = document.getElementById("status-api");
    const formNovoJogo = document.getElementById("form-novo-jogo");
    const mainContainer = document.querySelector("main.container");

    const CAPA_PADRAO =
      "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iMjI1IiB2aWV3Qm94PSIwIDAgNDAwIDIyNSI+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIyMjUiIGZpbGw9IiMxZTI5M2IiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZG9taW5hbnQtYmFzZWxpbmU9Im1pZGRsZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzM4YmRmOCIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjAiIGZvbnQtd2VpZ2h0PSJib2xkIj5Ob3ZvIEpvZ288L3RleHQ+PC9zdmc+";

    function escaparTexto(texto) {
      return String(texto || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function atualizarVisibilidadeSecoes(termo) {
      document.querySelectorAll(".categoria-secao").forEach((secao) => {
        const cards = Array.from(secao.querySelectorAll(".card"));
        if (cards.length === 0) {
          secao.classList.add("secao-oculta");
          return;
        }
        if (!termo) {
          secao.classList.remove("secao-oculta");
          return;
        }
        const algumVisivel = cards.some((card) => card.style.display !== "none");
        secao.classList.toggle("secao-oculta", !algumVisivel);
      });
    }

    function esconderSugestoes() {
      if (!resultadosBusca) return;
      resultadosBusca.classList.add("oculto");
      resultadosBusca.innerHTML = "";
    }

    function irParaCard(card) {
      if (!card) return;
      const secao = card.closest(".categoria-secao");
      if (secao) secao.classList.remove("secao-oculta");
      card.style.display = "";

      esconderSugestoes();
      document.querySelectorAll(".card.card-destaque").forEach((c) => {
        c.classList.remove("card-destaque");
      });

      card.scrollIntoView({ behavior: "smooth", block: "center" });
      card.classList.add("card-destaque");
      setTimeout(() => card.classList.remove("card-destaque"), 2000);
    }

    function mostrarSugestoes(termo) {
      if (!resultadosBusca) return;
      if (!termo) {
        esconderSugestoes();
        return;
      }

      const cards = Array.from(document.querySelectorAll(".card"));
      const encontrados = cards.filter((card) => {
        const titulo = (card.querySelector("h3")?.textContent || "").toLowerCase();
        const tag = (card.querySelector(".tag")?.textContent || "").toLowerCase();
        const desc = (card.querySelector(".descricao")?.textContent || "").toLowerCase();
        return titulo.includes(termo) || tag.includes(termo) || desc.includes(termo);
      });

      resultadosBusca.innerHTML = "";

      if (encontrados.length === 0) {
        resultadosBusca.innerHTML = `<div class="resultado-vazio">Nenhum jogo encontrado para "${escaparTexto(termo)}".</div>`;
        resultadosBusca.classList.remove("oculto");
        return;
      }

      encontrados.forEach((card) => {
        const titulo = card.querySelector("h3")?.textContent || "Jogo";
        const tag = card.querySelector(".tag")?.textContent || "";
        const rank = card.querySelector(".rank")?.textContent || "";

        const item = document.createElement("button");
        item.type = "button";
        item.className = "resultado-item";
        item.innerHTML = `
          <span class="resultado-titulo">${escaparTexto(titulo)}</span>
          <span class="resultado-meta">${escaparTexto(rank)} • ${escaparTexto(tag)} — Clique para ir</span>
        `;

        item.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (campoBusca) campoBusca.value = "";
          document.querySelectorAll(".card").forEach((c) => (c.style.display = ""));
          atualizarVisibilidadeSecoes("");
          irParaCard(card);
        });

        resultadosBusca.appendChild(item);
      });

      resultadosBusca.classList.remove("oculto");
    }

    function filtrar() {
      const termo = (campoBusca ? campoBusca.value : "").trim().toLowerCase();
      document.querySelectorAll(".card").forEach((card) => {
        const textoCard = (card.textContent || "").toLowerCase();
        const bateu = !termo || textoCard.includes(termo);
        card.style.display = bateu ? "" : "none";
      });
      atualizarVisibilidadeSecoes(termo);
      mostrarSugestoes(termo);
    }

    // Busca simples na CheapShark API (sem chave)
    async function buscarJogoNaAPI() {
      const inputTitulo = document.getElementById("novo-titulo");
      const inputImagem = document.getElementById("nova-imagem");
      const inputDescricao = document.getElementById("nova-descricao");

      const nomeJogo = inputTitulo?.value.trim();
      if (!nomeJogo) {
        if (statusApi) statusApi.textContent = "Digite o nome de um jogo primeiro.";
        inputTitulo?.focus();
        return;
      }

      if (statusApi) statusApi.textContent = "Buscando...";

      try {
        const res = await fetch(
          `https://www.cheapshark.com/api/1.0/games?title=${encodeURIComponent(nomeJogo)}&limit=1`
        );
        const lista = await res.json();
        const jogo = lista[0];

        if (!jogo) {
          if (statusApi) statusApi.textContent = "Jogo não encontrado.";
          return;
        }

        inputTitulo.value = jogo.external || nomeJogo;
        if (jogo.thumb && inputImagem) inputImagem.value = jogo.thumb;
        if (inputDescricao && !inputDescricao.value.trim()) {
          inputDescricao.value = `Menor preço visto: $${jogo.cheapest}`;
        }
        if (statusApi) statusApi.textContent = `Encontrado: ${jogo.external}. Agora clique em Salvar Jogo!`;
      } catch {
        if (statusApi) statusApi.textContent = "Erro ao buscar jogo.";
      }
    }

    btnBuscarApi?.addEventListener("click", buscarJogoNaAPI);

    if (campoBusca) {
      campoBusca.addEventListener("input", filtrar);
      campoBusca.addEventListener("keyup", filtrar);
      campoBusca.addEventListener("search", filtrar);
    }

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".busca-wrapper")) {
        esconderSugestoes();
      }
    });

    if (btnToggleForm && formNovoJogo) {
      btnToggleForm.addEventListener("click", () => {
        formNovoJogo.classList.toggle("oculto");
        if (!formNovoJogo.classList.contains("oculto")) {
          document.getElementById("novo-titulo")?.focus();
        }
      });
    }

    if (btnCancelarForm && formNovoJogo) {
      btnCancelarForm.addEventListener("click", () => {
        formNovoJogo.reset();
        if (statusApi) statusApi.textContent = "";
        formNovoJogo.classList.add("oculto");
      });
    }

    if (formNovoJogo) {
      formNovoJogo.addEventListener("submit", (e) => {
        e.preventDefault();
        const titulo = document.getElementById("novo-titulo")?.value.trim();
        const selectCat = document.getElementById("nova-categoria");
        const idSecao = selectCat?.value;
        const tag = selectCat?.options[selectCat.selectedIndex]?.dataset.tag || "Jogo";
        const rank = document.getElementById("novo-rank")?.value.trim() || "Novo";
        const notaInput = document.getElementById("nova-nota")?.value.trim() || "9.0 / 10";
        const nota = notaInput.toLowerCase().startsWith("nota") ? notaInput : `Nota: ${notaInput}`;
        const imagem = document.getElementById("nova-imagem")?.value.trim() || CAPA_PADRAO;
        const descricao = document.getElementById("nova-descricao")?.value.trim();

        if (!titulo || !descricao || !idSecao) return;

        const grade = document.querySelector(`#${idSecao} .grade-produtos`);
        if (!grade) return;

        const article = document.createElement("article");
        article.className = "card";
        article.innerHTML = `
          <div class="capa-wrapper">
            <span class="rank">${escaparTexto(rank)}</span>
            <img src="${escaparTexto(imagem)}" alt="Capa ${escaparTexto(titulo)}">
          </div>
          <span class="tag">${escaparTexto(tag)}</span>
          <h3>${escaparTexto(titulo)}</h3>
          <p class="descricao">${escaparTexto(descricao)}</p>
          <p class="nota">${escaparTexto(nota)}</p>
          <button type="button" class="btn-remover" title="Remover jogo">Remover</button>
        `;

        const img = article.querySelector("img");
        img?.addEventListener("error", () => {
          if (img.src !== CAPA_PADRAO) img.src = CAPA_PADRAO;
        });

        grade.appendChild(article);
        formNovoJogo.reset();
        if (statusApi) statusApi.textContent = "";
        formNovoJogo.classList.add("oculto");
        filtrar();
      });
    }

    if (mainContainer) {
      mainContainer.addEventListener("click", (e) => {
        const btn = e.target.closest(".btn-remover");
        if (!btn) return;
        const card = btn.closest(".card");
        if (card) card.remove();
        const termo = (campoBusca ? campoBusca.value : "").trim().toLowerCase();
        atualizarVisibilidadeSecoes(termo);
        mostrarSugestoes(termo);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarApp);
  } else {
    iniciarApp();
  }
})();
