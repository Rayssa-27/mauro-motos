
const STORAGE_KEY = "mauroMotosAgendamentos";

const loginSection = document.getElementById("loginSection");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const appointmentsList = document.getElementById("appointmentsList");

// Acesso demonstrativo
const USUARIO = "admin";
const SENHA = "1234";

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const usuario = document.getElementById("usuario").value;
  const senha = document.getElementById("senha").value;

  if (usuario === USUARIO && senha === SENHA) {
    loginSection.classList.add("hidden");
    dashboard.classList.remove("hidden");
    loginMessage.textContent = "";
    mostrarAgendamentos();
  } else {
    loginMessage.textContent = "Usuário ou senha incorretos.";
  }
});

// Botão para sair
document.getElementById("logoutButton").addEventListener("click", () => {
  dashboard.classList.add("hidden");
  loginSection.classList.remove("hidden");
  loginForm.reset();
});

// Recupera os dados salvos
function obterAgendamentos() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

// Protege os textos exibidos na página
function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (caractere) => {
    const entidades = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entidades[caractere];
  });
}

// Atualiza os números e a lista
function mostrarAgendamentos() {
  const agendamentos = obterAgendamentos();

  document.getElementById("totalCount").textContent =
    agendamentos.length;

  document.getElementById("pendingCount").textContent =
    agendamentos.filter((item) => item.status === "Pendente").length;

  document.getElementById("confirmedCount").textContent =
    agendamentos.filter((item) => item.status === "Confirmado").length;

  if (agendamentos.length === 0) {
    appointmentsList.innerHTML =
      '<p class="empty-message">Nenhum agendamento recebido ainda.</p>';
    return;
  }

  appointmentsList.innerHTML = agendamentos.map((item) => `
    <article class="appointment-card">
      <h4>${escaparHTML(item.nome)}</h4>

      <p><strong>Telefone:</strong> ${escaparHTML(item.telefone)}</p>
      <p><strong>Motocicleta:</strong> ${escaparHTML(item.moto)}</p>
      <p><strong>Serviço:</strong> ${escaparHTML(item.servico)}</p>
      <p><strong>Data:</strong> ${escaparHTML(item.data)}</p>
      <p><strong>Horário:</strong> ${escaparHTML(item.horario)}</p>
      <p><strong>Observações:</strong> ${escaparHTML(item.observacoes || "Nenhuma")}</p>
      <p><strong>Status atual:</strong> ${escaparHTML(item.status)}</p>

      <div class="appointment-actions">
        <select class="status-select" data-id="${escaparHTML(item.id)}">
          <option value="Pendente" ${item.status === "Pendente" ? "selected" : ""}>Pendente</option>
          <option value="Confirmado" ${item.status === "Confirmado" ? "selected" : ""}>Confirmado</option>
          <option value="Cancelado" ${item.status === "Cancelado" ? "selected" : ""}>Cancelado</option>
        </select>

        <button class="delete-button" data-id="${escaparHTML(item.id)}">
          Excluir
        </button>
      </div>
    </article>
  `).join("");
}

// Alterar status ou excluir agendamento
appointmentsList.addEventListener("change", (event) => {
  if (!event.target.classList.contains("status-select")) return;

  const id = Number(event.target.dataset.id);
  const agendamentos = obterAgendamentos();

  const atualizado = agendamentos.map((item) => {
    if (item.id === id) {
      return { ...item, status: event.target.value };
    }

    return item;
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(atualizado));
  mostrarAgendamentos();
});

appointmentsList.addEventListener("click", (event) => {
  if (!event.target.classList.contains("delete-button")) return;

  const id = Number(event.target.dataset.id);

  if (!confirm("Deseja realmente excluir este agendamento?")) return;

  const agendamentos = obterAgendamentos().filter(
    (item) => item.id !== id
  );

  localStorage.setItem(STORAGE_KEY, JSON.stringify(agendamentos));
  mostrarAgendamentos();
});
