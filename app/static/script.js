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

        // 1. Cria o SPAN com o nome do projeto (Seguro)
        const spanNome = document.createElement("span");
        spanNome.textContent = projeto.nome;
        spanNome.style.flexGrow = "1";
        spanNome.onclick = () =>
          selecionarProjeto(projeto.id, projeto.nome, projeto.dependencias);

        // 2. Cria o BOTÃO de excluir
        const btnDelete = document.createElement("button");
        btnDelete.className = "btn-delete-proj";
        btnDelete.innerHTML = '<i class="fas fa-times"></i>';
        btnDelete.onclick = (event) => deletarProjeto(projeto.id, event);

        li.appendChild(spanNome);
        li.appendChild(btnDelete);

        lista.appendChild(li);
      });
    });
}

// ESTA ERA A FUNÇÃO QUE FALTAVA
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

  if (
    !confirm(
      "Tem certeza que deseja excluir este projeto e todas as suas tarefas?"
    )
  )
    return;

  fetch(`/api/projetos/${id}`, {
    method: "DELETE",
  }).then(() => {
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

        // Lógica de Status e Cores
        let corClasse = "dot-gray";
        let classeTexto = "task-title";
        let textoPrazo = tarefa.prazo ? formatarData(tarefa.prazo) : "";

        if (tarefa.status === "done") {
          corClasse = "dot-green";
          classeTexto += " completed-text";
        } else if (tarefa.prazo && tarefa.prazo < hoje) {
          corClasse = "dot-red";
          textoPrazo += " (Atrasado!)";
        }

        // --- MONTAGEM SEGURA ---

        // 1. Bolinha
        const divDot = document.createElement("div");
        divDot.className = `status-dot ${corClasse}`;

        // 2. Conteúdo
        const divContent = document.createElement("div");
        divContent.className = "task-content";

        const spanTitulo = document.createElement("span");
        spanTitulo.className = classeTexto;
        spanTitulo.textContent = tarefa.titulo; // Proteção XSS

        const smallData = document.createElement("small");
        smallData.className = "task-date";
        smallData.textContent = textoPrazo;

        divContent.appendChild(spanTitulo);
        divContent.appendChild(smallData);

        // 3. Botão Check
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
    })
    .catch((err) => console.error("Erro ao criar tarefa", err));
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

function formatarData(dataYMD) {
  if (!dataYMD) return "";
  const [ano, mes, dia] = dataYMD.split("-");
  return `${dia}/${mes}/${ano}`;
}
