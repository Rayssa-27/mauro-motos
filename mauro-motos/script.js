
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");
const bookingForm = document.getElementById("bookingForm");
const formMessage = document.getElementById("formMessage");
const dateInput = document.getElementById("data");

const STORAGE_KEY = "mauroMotosAgendamentos";

// Atualiza o ano do rodapé
const currentYear = document.getElementById("currentYear");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

// Abre e fecha o menu para celular
if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded", isOpen);
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Fechar menu" : "Abrir menu"
    );

    menuToggle.textContent = isOpen ? "✕" : "☰";
  });

  // Fecha o menu depois de clicar em um link
  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menu");
      menuToggle.textContent = "☰";
    });
  });
}

// Impede a escolha de datas anteriores ao dia atual
function atualizarDataMinima() {
  if (!dateInput) return;

  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  dateInput.min = `${ano}-${mes}-${dia}`;
}

atualizarDataMinima();

// Validação e salvamento da solicitação
if (bookingForm) {
  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    formMessage.textContent = "";
    formMessage.className = "form-message";

    if (!bookingForm.checkValidity()) {
      bookingForm.reportValidity();

      formMessage.textContent =
        "Confira os campos obrigatórios antes de continuar.";

      formMessage.classList.add("error");
      return;
    }

    const dados = new FormData(bookingForm);

    const nome = dados.get("nome").trim();
    const telefone = dados.get("telefone").trim();
    const moto = dados.get("moto").trim();
    const servico = dados.get("servico");
    const data = dados.get("data");
    const horario = dados.get("horario");

    if (!nome || !telefone || !moto) {
      formMessage.textContent =
        "Preencha corretamente todos os campos obrigatórios.";

      formMessage.classList.add("error");
      return;
    }

    const dataEscolhida = new Date(`${data}T00:00:00`);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    if (dataEscolhida < hoje) {
      formMessage.textContent =
        "Escolha uma data igual ou posterior ao dia de hoje.";

      formMessage.classList.add("error");
      return;
    }

    // Cria o registro do agendamento
    const agendamento = {
      id: Date.now(),
      nome,
      telefone,
      moto,
      servico,
      data,
      horario,
      observacoes: dados.get("observacoes") || "",
      status: "Pendente"
    };

    // Recupera os agendamentos já salvos
    const agendamentosSalvos = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    // Adiciona o novo agendamento
    agendamentosSalvos.push(agendamento);

    // Salva no navegador
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(agendamentosSalvos)
    );

    formMessage.textContent =
      `Solicitação salva com sucesso, ${nome}! ` +
      "Ela já pode ser consultada na Área do Administrador deste navegador. " +
      "A confirmação do atendimento ainda depende do contato com a oficina.";

    formMessage.classList.add("success");

    bookingForm.reset();
    atualizarDataMinima();

    formMessage.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
}
