const CHAVE_STORAGE = "job_tracker_vagas_v1";

const VAGAS_EXEMPLO = [
  {
    id: "ex-1",
    empresa: "Nubank",
    cargo: "Estágio Engenharia de Software (Front-end)",
    stack: "HTML, CSS, JavaScript",
    status: "entrevista",
  },
  {
    id: "ex-2",
    empresa: "Mercado Livre",
    cargo: "Estágio Desenvolvimento Web",
    stack: "JavaScript, React, Git",
    status: "teste",
  },
  {
    id: "ex-3",
    empresa: "Totvs",
    cargo: "Estágio Dev Front-end",
    stack: "HTML, CSS, JS",
    status: "aplicado",
  },
  {
    id: "ex-4",
    empresa: "Stone",
    cargo: "Estágio Tecnologia",
    stack: "JS, TypeScript",
    status: "finalizado",
  },
];

const formVaga = document.getElementById("form-vaga");
const inputEmpresa = document.getElementById("empresa");
const inputCargo = document.getElementById("cargo");
const inputStack = document.getElementById("stack");
const selectStatus = document.getElementById("status");

const inputBusca = document.getElementById("busca-vaga");
const selectFiltroStatus = document.getElementById("filtro-status");
const btnExemplo = document.getElementById("btn-exemplo");

const metricaTotal = document.getElementById("metrica-total");
const metricaAndamento = document.getElementById("metrica-andamento");
const metricaTaxa = document.getElementById("metrica-taxa");

const listas = {
  aplicado: document.getElementById("lista-aplicado"),
  entrevista: document.getElementById("lista-entrevista"),
  teste: document.getElementById("lista-teste"),
  finalizado: document.getElementById("lista-finalizado"),
};

const contadores = {
  aplicado: document.getElementById("count-aplicado"),
  entrevista: document.getElementById("count-entrevista"),
  teste: document.getElementById("count-teste"),
  finalizado: document.getElementById("count-finalizado"),
};

let vagas = carregarVagas();

function carregarVagas() {
  try {
    const dados = localStorage.getItem(CHAVE_STORAGE);
    return dados ? JSON.parse(dados) : [];
  } catch (erro) {
    console.error("Erro ao ler o localStorage:", erro);
    return [];
  }
}

function salvarVagas() {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(vagas));
}

function escaparTexto(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

function atualizarMetricas() {
  const total = vagas.length;
  const emAndamento = vagas.filter(
    (v) => v.status === "entrevista" || v.status === "teste" || v.status === "finalizado"
  ).length;
  const taxa = total > 0 ? Math.round((emAndamento / total) * 100) : 0;

  metricaTotal.textContent = total;
  metricaAndamento.textContent = vagas.filter(
    (v) => v.status === "entrevista" || v.status === "teste"
  ).length;
  metricaTaxa.textContent = `${taxa}%`;
}

function obterVagasFiltradas() {
  const termo = inputBusca.value.trim().toLowerCase();
  const statusSelecionado = selectFiltroStatus.value;

  return vagas.filter((vaga) => {
    const bateStatus =
      statusSelecionado === "todas" || vaga.status === statusSelecionado;

    const textoBusca = `${vaga.empresa} ${vaga.cargo} ${vaga.stack}`.toLowerCase();
    const bateTermo = !termo || textoBusca.includes(termo);

    return bateStatus && bateTermo;
  });
}

function criarCardVaga(vaga) {
  const card = document.createElement("article");
  card.className = "vaga-card";
  card.dataset.id = vaga.id;

  const stackHtml = vaga.stack
    ? `<span class="vaga-stack">${escaparTexto(vaga.stack)}</span>`
    : "";

  card.innerHTML = `
    <h4>${escaparTexto(vaga.empresa)}</h4>
    <p class="vaga-cargo">${escaparTexto(vaga.cargo)}</p>
    ${stackHtml}
    <div class="vaga-acoes">
      <select class="select-status" aria-label="Alterar etapa da vaga">
        <option value="aplicado" ${vaga.status === "aplicado" ? "selected" : ""}>Aplicado</option>
        <option value="entrevista" ${vaga.status === "entrevista" ? "selected" : ""}>Entrevista</option>
        <option value="teste" ${vaga.status === "teste" ? "selected" : ""}>Teste Técnico</option>
        <option value="finalizado" ${vaga.status === "finalizado" ? "selected" : ""}>Proposta / Encerrado</option>
      </select>
      <button type="button" class="btn-excluir">Excluir</button>
    </div>
  `;

  const selectCard = card.querySelector(".select-status");
  selectCard.addEventListener("change", (evento) => {
    alterarStatusVaga(vaga.id, evento.target.value);
  });

  const btnExcluir = card.querySelector(".btn-excluir");
  btnExcluir.addEventListener("click", () => {
    excluirVaga(vaga.id);
  });

  return card;
}

function renderizarQuadro() {
  atualizarMetricas();

  Object.values(listas).forEach((lista) => {
    lista.innerHTML = "";
  });

  const totais = {
    aplicado: 0,
    entrevista: 0,
    teste: 0,
    finalizado: 0,
  };

  const vagasVisiveis = obterVagasFiltradas();

  vagasVisiveis.forEach((vaga) => {
    const statusValido = listas[vaga.status] ? vaga.status : "aplicado";
    const listaDestino = listas[statusValido];

    totais[statusValido] += 1;
    listaDestino.appendChild(criarCardVaga(vaga));
  });

  Object.keys(contadores).forEach((status) => {
    contadores[status].textContent = totais[status];
  });
}

function alterarStatusVaga(id, novoStatus) {
  vagas = vagas.map((vaga) =>
    vaga.id === id ? { ...vaga, status: novoStatus } : vaga
  );
  salvarVagas();
  renderizarQuadro();
}

function excluirVaga(id) {
  vagas = vagas.filter((vaga) => vaga.id !== id);
  salvarVagas();
  renderizarQuadro();
}

formVaga.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const empresa = inputEmpresa.value.trim();
  const cargo = inputCargo.value.trim();
  const stack = inputStack.value.trim();
  const status = selectStatus.value;

  if (!empresa || !cargo) return;

  const novaVaga = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    empresa,
    cargo,
    stack,
    status,
  };

  vagas.unshift(novaVaga);
  salvarVagas();
  renderizarQuadro();

  formVaga.reset();
  selectStatus.value = "aplicado";
  inputEmpresa.focus();
});

inputBusca.addEventListener("input", renderizarQuadro);
selectFiltroStatus.addEventListener("change", renderizarQuadro);

btnExemplo.addEventListener("click", () => {
  const existentes = new Set(vagas.map((v) => v.id));
  const novosExemplos = VAGAS_EXEMPLO.filter((ex) => !existentes.has(ex.id)).map(
    (ex) => ({
      ...ex,
      id: `${ex.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    })
  );

  const paraAdicionar = novosExemplos.length > 0
    ? novosExemplos
    : VAGAS_EXEMPLO.map((ex, idx) => ({
        ...ex,
        id: `${ex.id}-${Date.now()}-${idx}`,
      }));

  vagas = [...paraAdicionar, ...vagas];
  salvarVagas();
  renderizarQuadro();
});

renderizarQuadro();