let projetoAtualId = null;

document.addEventListener("DOMContentLoaded", () => {
  carregarProjetos();
});

// --- PROJETOS ---

function carregarProjetos() {
  fetch("/api/projetos")
    .then((response) => response.json())
    .then((projetos) => {
      const lista = document.getElementById("lista-projetos");
      lista.innerHTML = "";

      projetos.forEach((projeto) => {
        const li = document.createElement("li");
        li.className = "projeto-item";

        if (projetoAtualId && projeto.id == projetoAtualId) {
          li.classList.add("ativo");
        }
        li.dataset.id = projeto.id;

        // Clique no LI seleciona o projeto
        li.onclick = (e) => {
          // Se clicou no botão de excluir, não seleciona
          if (e.target.closest(".btn-delete-proj")) return;
          selecionarProjeto(projeto.id, projeto.nome, projeto.dependencias);
        };

        // --- CONTEÚDO DO PROJETO (Nome + Barra) ---
        const divInfo = document.createElement("div");
        divInfo.className = "projeto-info-container";

        // 1. Nome
        const divNome = document.createElement("div");
        divNome.textContent = projeto.nome;
        divNome.style.fontWeight = "bold";

        // 2. Barra de Progresso
        const divBarraBg = document.createElement("div");
        divBarraBg.className = "progress-bar-bg";

        const divBarraFill = document.createElement("div");
        divBarraFill.className = "progress-bar-fill";
        // Usa a porcentagem vinda do Python
        divBarraFill.style.width = `${projeto.progresso}%`;

        // Muda a cor se estiver 100% completo
        if (projeto.progresso === 100) {
          divBarraFill.style.backgroundColor = "#4CAF50"; // Verde
        } else {
          divBarraFill.style.backgroundColor = "#2196F3"; // Azul
        }

        divBarraBg.appendChild(divBarraFill);
        divInfo.appendChild(divNome);
        divInfo.appendChild(divBarraBg);

        // --- BOTÃO EXCLUIR ---
        const btnDelete = document.createElement("button");
        btnDelete.className = "btn-delete-proj";
        btnDelete.innerHTML = '<i class="fas fa-times"></i>';
        btnDelete.onclick = (event) => deletarProjeto(projeto.id, event);

        li.appendChild(divInfo);
        li.appendChild(btnDelete);

        lista.appendChild(li);
      });
    });
}

function crearProjeto() {
  // Função corrigida (nome antigo estava criarProjeto, mantendo padrão)
  criarProjeto();
}

function criarProjeto() {
  const nomeInput = document.getElementById("novo-projeto-nome");
  const depsInput = document.getElementById("novo-projeto-deps");
  const nome = nomeInput.value;
  const deps = depsInput.value;

  if (!nome) return alert("O nome do projeto é obrigatório!");

  fetch("/api/projetos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome: nome, dependencias: deps }),
  })
    .then((response) => response.json())
    .then(() => {
      nomeInput.value = "";
      depsInput.value = "";
      carregarProjetos();
    })
    .catch((error) => console.error("Erro ao criar projeto:", error));
}

function deletarProjeto(id, event) {
  if (event) event.stopPropagation();
  if (!confirm("Tem certeza que deseja excluir este projeto?")) return;

  fetch(`/api/projetos/${id}`, { method: "DELETE" }).then(() => {
    if (projetoAtualId === id) {
      document.getElementById("projeto-header").style.display = "none";
      document.getElementById("area-tarefas").style.display = "none";
      document.getElementById("projeto-placeholder").style.display = "block";
      projetoAtualId = null;
    }
    carregarProjetos();
  });
}

function selecionarProjeto(id, nome, deps) {
  projetoAtualId = id;

  document
    .querySelectorAll(".projeto-item")
    .forEach((el) => el.classList.remove("ativo"));
  const itemAtivo = document.querySelector(`.projeto-item[data-id='${id}']`);
  if (itemAtivo) itemAtivo.classList.add("ativo");

  document.getElementById("projeto-titulo-ativo").textContent = nome;
  document.getElementById("projeto-deps-ativo").textContent = deps || "Nenhuma";

  document.getElementById("projeto-placeholder").style.display = "none";
  document.getElementById("projeto-header").style.display = "block";
  document.getElementById("area-tarefas").style.display = "block";

  carregarTarefas(id);
}

// --- TAREFAS ---

function carregarTarefas(projetoId) {
  fetch(`/api/projetos/${projetoId}/tarefas`)
    .then((response) => response.json())
    .then((tarefas) => {
      const lista = document.getElementById("lista-tarefas");
      lista.innerHTML = "";
      const hoje = new Date().toISOString().split("T")[0];

      if (tarefas.length === 0) {
        lista.innerHTML =
          '<p style="text-align:center; color:#ccc; margin-top:20px;">Nenhuma tarefa encontrada.</p>';
        return;
      }

      tarefas.forEach((tarefa) => {
        const li = document.createElement("li");
        li.className = "task-row";

        let corClasse = "dot-gray";
        let textoPrazo = tarefa.prazo ? formatarData(tarefa.prazo) : "";
        let classeTexto = "task-title";

        if (tarefa.status === "done") {
          corClasse = "dot-green";
          classeTexto += " completed-text";
        } else if (tarefa.prazo && tarefa.prazo < hoje) {
          corClasse = "dot-red";
          textoPrazo += " (Atrasado!)";
        }

        // Layout da Tarefa
        const divDot = document.createElement("div");
        divDot.className = `status-dot ${corClasse}`;

        const divContent = document.createElement("div");
        divContent.className = "task-content";

        const spanTitulo = document.createElement("span");
        spanTitulo.className = classeTexto;
        spanTitulo.textContent = tarefa.titulo;

        const smallData = document.createElement("small");
        smallData.className = "task-date";
        smallData.textContent = textoPrazo;

        divContent.appendChild(spanTitulo);
        divContent.appendChild(smallData);

        const btnCheck = document.createElement("button");
        btnCheck.className = "check-btn";
        btnCheck.textContent = tarefa.status === "done" ? "↩️" : "✅";
        btnCheck.onclick = () => toggleConcluir(tarefa.id, tarefa.status);

        li.appendChild(divDot);
        li.appendChild(divContent);
        li.appendChild(btnCheck);

        lista.appendChild(li);
      });
    });
}

function criarTarefa() {
  if (!projetoAtualId) return alert("Selecione um projeto primeiro!");
  const tituloInput = document.getElementById("nova-tarefa-titulo");
  const prazoInput = document.getElementById("nova-tarefa-prazo");

  if (!tituloInput.value) return alert("Digite o nome da tarefa!");

  const dados = {
    projeto_id: projetoAtualId,
    titulo: tituloInput.value,
    prazo: prazoInput.value,
  };

  fetch("/api/tarefas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  })
    .then((res) => res.json())
    .then(() => {
      tituloInput.value = "";
      prazoInput.value = "";
      carregarTarefas(projetoAtualId);
      carregarProjetos(); // Atualiza a barra de progresso na sidebar!
    });
}

function toggleConcluir(id, statusAtual) {
  const novoStatus = statusAtual === "done" ? "todo" : "done";
  fetch(`/api/tarefas/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: novoStatus }),
  }).then(() => {
    carregarTarefas(projetoAtualId);
    carregarProjetos(); // Atualiza a barra de progresso na sidebar!
  });
}

function formatarData(dataYMD) {
  if (!dataYMD) return "";
  const [ano, mes, dia] = dataYMD.split("-");
  return `${dia}/${mes}/${ano}`;
}
