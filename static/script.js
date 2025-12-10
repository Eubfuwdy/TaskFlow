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
        li.dataset.id = projeto.id;

        // HTML do item da lista + Botão de Excluir
        li.innerHTML = `
                    <span onclick="selecionarProjeto(${projeto.id}, '${
          projeto.nome
        }', '${projeto.dependencias || ""}')" style="flex-grow:1;">
                        ${projeto.nome}
                    </span>
                    <button class="btn-delete-proj" onclick="deletarProjeto(${
                      projeto.id
                    }, event)">
                        <i class="fas fa-times"></i>
                    </button>
                `;

        lista.appendChild(li);
      });
    });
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
    });
}

// NOVA FUNÇÃO: Deletar Projeto
function deletarProjeto(id, event) {
  // O event.stopPropagation() impede que, ao clicar no X, o projeto seja selecionado
  if (event) event.stopPropagation();

  if (
    !confirm(
      "Tem certeza que deseja excluir este projeto e todas as suas tarefas?"
    )
  )
    return;

  fetch(`/api/projetos/${id}`, {
    method: "DELETE",
  }).then(() => {
    // Se o projeto deletado era o que estava aberto, limpa a tela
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

  // Atualiza visual da sidebar
  document
    .querySelectorAll(".projeto-item")
    .forEach((el) => el.classList.remove("ativo"));
  const itemAtivo = document.querySelector(`.projeto-item[data-id='${id}']`);
  if (itemAtivo) itemAtivo.classList.add("ativo");

  // Atualiza cabeçalho
  document.getElementById("projeto-titulo-ativo").textContent = nome;
  document.getElementById("projeto-deps-ativo").textContent = deps || "Nenhuma";

  // Troca as telas
  document.getElementById("projeto-placeholder").style.display = "none";
  document.getElementById("projeto-header").style.display = "block";
  document.getElementById("area-tarefas").style.display = "block";

  carregarTarefas(id);
}

// --- TAREFAS (CORRIGIDO PARA LISTA SIMPLES) ---

function carregarTarefas(projetoId) {
  fetch(`/api/projetos/${projetoId}/tarefas`)
    .then((response) => response.json())
    .then((tarefas) => {
      const lista = document.getElementById("lista-tarefas");
      lista.innerHTML = ""; // Limpa a lista antes de adicionar

      const hoje = new Date().toISOString().split("T")[0];

      if (tarefas.length === 0) {
        lista.innerHTML =
          '<p style="text-align:center; color:#ccc; margin-top:20px;">Nenhuma tarefa encontrada.</p>';
        return;
      }

      tarefas.forEach((tarefa) => {
        const li = document.createElement("li");
        li.className = "task-row";

        // Lógica das Cores
        let corClasse = "dot-gray";
        let textoPrazo = tarefa.prazo ? formatarData(tarefa.prazo) : "";
        let classeTexto = "";

        if (tarefa.status === "done") {
          corClasse = "dot-green";
          classeTexto = "completed-text";
        } else if (tarefa.prazo && tarefa.prazo < hoje) {
          corClasse = "dot-red";
          textoPrazo += " (Atrasado!)";
        }

        li.innerHTML = `
                    <div class="status-dot ${corClasse}"></div>
                    
                    <div class="task-content">
                        <span class="task-title ${classeTexto}">${
          tarefa.titulo
        }</span>
                        <small class="task-date">${textoPrazo}</small>
                    </div>

                    <button class="check-btn" onclick="toggleConcluir(${
                      tarefa.id
                    }, '${tarefa.status}')">
                        ${tarefa.status === "done" ? "↩️" : "✅"}
                    </button>
                `;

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
      carregarTarefas(projetoAtualId); // Recarrega a lista imediatamente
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
  });
}

// Auxiliar para formatar data (opcional, deixa a data bonita: DD/MM/AAAA)
function formatarData(dataYMD) {
  if (!dataYMD) return "";
  const [ano, mes, dia] = dataYMD.split("-");
  return `${dia}/${mes}/${ano}`;
}
