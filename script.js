const players = [
  {
    name: "Lucas Silva",
    position: "Atacante",
    location: "São Paulo, SP",
    age: 24,
    height: "1,82 m",
    goals: 18,
    photo: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=240&q=85"
  },
  {
    name: "Gabriel Santos",
    position: "Meio-campista",
    location: "Rio de Janeiro, RJ",
    age: 21,
    height: "1,76 m",
    goals: 12,
    photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=85"
  },
  {
    name: "Matheus Oliveira",
    position: "Zagueiro",
    location: "Belo Horizonte, MG",
    age: 27,
    height: "1,88 m",
    goals: 5,
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=85"
  },
  {
    name: "Rafael Costa",
    position: "Goleiro",
    location: "Curitiba, PR",
    age: 25,
    height: "1,91 m",
    goals: 0,
    photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=240&q=85"
  }
];

const savedPlayers = JSON.parse(localStorage.getItem("varzeafc.players") || "[]");
players.push(...savedPlayers);

const teams = [
  { name: "União do Bairro FC", location: "Zona Sul, São Paulo", members: 28, initials: "UB" },
  { name: "Bairro Novo FC", location: "Jabaquara, São Paulo", members: 19, initials: "BN" },
  { name: "Real da Vila", location: "Vila Mariana, São Paulo", members: 22, initials: "RV" },
  ...JSON.parse(localStorage.getItem("varzeafc.teams") || "[]")
];

const playerList = document.getElementById("playerList");
const filters = document.getElementById("filters");
const modalBackdrop = document.getElementById("modalBackdrop");
const searchInput = document.getElementById("searchInput");
const registerModal = document.getElementById("registerModal");
const appModal = document.getElementById("appModal");
const appModalContent = document.getElementById("appModalContent");
const toast = document.getElementById("toast");
let activeFilter = "Todos";
let currentRole = localStorage.getItem("varzeafc.role") || "Jogador";
let currentUser = JSON.parse(localStorage.getItem("varzeafc.user") || "null");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function setRegisterRole(role) {
  document.getElementById("accountRole").value = role;
  document.querySelectorAll("#roleOptions .role-card").forEach(card => {
    card.classList.toggle("active", card.dataset.role === role);
  });
  const isPlayer = role === "Jogador";
  const playerFields = document.getElementById("playerFields");
  const teamFields = document.getElementById("teamFields");
  playerFields.hidden = !isPlayer;
  teamFields.hidden = isPlayer;
  document.getElementById("playerPosition").required = isPlayer;
  document.getElementById("playerAge").required = isPlayer;
  document.getElementById("teamName").required = !isPlayer;
  document.getElementById("nameLabel").textContent = isPlayer ? "Nome completo" : "Nome do responsável";
}

function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("show"), 2800);
}

function openAppModal(html) {
  appModalContent.innerHTML = html;
  appModal.hidden = false;
}

function closeAppModal() {
  appModal.hidden = true;
}

function renderPlayers(list) {
  playerList.innerHTML = list.map(player => `
    <article class="player-card">
      <img class="player-photo" src="${escapeHtml(player.photo)}" alt="Foto de ${escapeHtml(player.name)}">
      <div class="player-info">
        <h3>${escapeHtml(player.name)}</h3>
        <p>${escapeHtml(player.position)} • ${escapeHtml(player.location)}</p>
        <span class="availability">Disponível</span>
      </div>
      <div class="metric"><strong>${escapeHtml(player.age)}</strong><span>idade</span></div>
      <div class="metric"><strong>${escapeHtml(player.height)}</strong><span>altura</span></div>
      <div class="metric"><strong>${escapeHtml(player.goals)}</strong><span>gols</span></div>
      <button class="profile-link" data-player="${escapeHtml(player.name)}">Ver perfil</button>
    </article>
  `).join("");

  if (!list.length) {
    playerList.innerHTML = `<div class="player-card" style="display:block;text-align:center;padding:35px">Nenhum jogador encontrado.</div>`;
  }
}

function applyFilters() {
  const term = searchInput.value.trim().toLowerCase();
  const state = document.getElementById("stateSelect").value;
  renderPlayers(players.filter(player => {
    const matchesFilter = activeFilter === "Todos" || player.position === activeFilter;
    const matchesTerm = !term || `${player.name} ${player.position}`.toLowerCase().includes(term);
    const matchesState = state === "Todos" || player.location.includes(state);
    return matchesFilter && matchesTerm && matchesState;
  }));
}

filters.addEventListener("click", event => {
  const button = event.target.closest(".filter");
  if (!button) return;
  filters.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  activeFilter = button.dataset.filter;
  searchInput.value = "";
  document.getElementById("stateSelect").value = "Todos";
  applyFilters();
});

document.getElementById("openSearch").addEventListener("click", () => {
  modalBackdrop.hidden = false;
  setTimeout(() => searchInput.focus(), 50);
});

document.getElementById("closeModal").addEventListener("click", () => {
  modalBackdrop.hidden = true;
});

document.getElementById("openRegister").addEventListener("click", () => {
  setRegisterRole(currentRole);
  registerModal.hidden = false;
  document.getElementById("fullName").focus();
});

document.getElementById("closeRegister").addEventListener("click", () => {
  registerModal.hidden = true;
});

registerModal.addEventListener("click", event => {
  if (event.target === registerModal) registerModal.hidden = true;
});

document.getElementById("roleOptions").addEventListener("click", event => {
  const roleCard = event.target.closest(".role-card");
  if (!roleCard) return;
  setRegisterRole(roleCard.dataset.role);
});

document.getElementById("registerForm").addEventListener("submit", event => {
  event.preventDefault();
  const role = document.getElementById("accountRole").value;
  const name = document.getElementById("fullName").value.trim();
  const location = document.getElementById("registerLocation").value.trim();
  const phone = document.getElementById("phone").value.trim();

  if (role === "Jogador") {
    const player = {
      name,
      position: document.getElementById("playerPosition").value,
      location,
      age: Number(document.getElementById("playerAge").value),
      height: "—",
      goals: 0,
      photo: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=240&q=85",
      phone,
      id: `player-${Date.now()}`
    };
    players.push(player);
    saveList("varzeafc.players", players.filter(item => item.id));
    currentUser = { name, location, phone, role, position: player.position, id: player.id };
  } else {
    const team = {
      name: document.getElementById("teamName").value.trim(),
      location,
      members: 1,
      initials: name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase(),
      owner: name,
      phone,
      id: `team-${Date.now()}`
    };
    teams.push(team);
    saveList("varzeafc.teams", teams.filter(item => item.id));
    currentUser = { name, location, phone, role, teamName: team.name, id: team.id };
  }

  currentRole = role;
  localStorage.setItem("varzeafc.role", currentRole);
  localStorage.setItem("varzeafc.user", JSON.stringify(currentUser));
  document.getElementById("openRole").textContent =
    currentRole === "Jogador" ? "Entrar como jogador" : "Entrar como dono";
  registerModal.hidden = true;
  document.getElementById("registerForm").reset();
  setRegisterRole(currentRole);
  renderPlayers(players);
  showToast(role === "Jogador"
    ? `Perfil de ${name} salvo e publicado para os times!`
    : `Time ${currentUser.teamName} cadastrado com sucesso!`);
});

modalBackdrop.addEventListener("click", event => {
  if (event.target === modalBackdrop) modalBackdrop.hidden = true;
});

document.getElementById("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  applyFilters();
  modalBackdrop.hidden = true;
  document.getElementById("jogadores").scrollIntoView({ behavior: "smooth" });
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    modalBackdrop.hidden = true;
    registerModal.hidden = true;
    closeAppModal();
  }
});

document.querySelector(".menu-button").addEventListener("click", () => {
  setRegisterRole(currentRole);
  registerModal.hidden = false;
  document.getElementById("fullName").focus();
});

playerList.addEventListener("click", event => {
  const button = event.target.closest(".profile-link");
  if (!button) return;
  const player = players.find(item => item.name === button.dataset.player);
  openAppModal(`
    <div class="detail-header">
      <img src="${player.photo}" alt="${player.name}">
      <div>
        <span class="section-kicker">${player.position}</span>
        <h2 id="appModalTitle">${player.name}</h2>
        <p>${player.location} • Disponível para jogar</p>
      </div>
    </div>
    <div class="detail-grid">
      <div><strong>${player.age} anos</strong><span>Idade</span></div>
      <div><strong>${player.height}</strong><span>Altura</span></div>
      <div><strong>${player.goals} gols</strong><span>Última temporada</span></div>
    </div>
    <div class="detail-actions">
      <button class="outline-button" id="messagePlayer">Enviar mensagem</button>
      <button class="primary-button" id="offerPlayer">Fazer proposta</button>
    </div>
  `);
});

document.getElementById("closeAppModal").addEventListener("click", closeAppModal);
appModal.addEventListener("click", event => {
  if (event.target === appModal) closeAppModal();
});

appModalContent.addEventListener("click", event => {
  const messageButton = event.target.closest("#messagePlayer");
  const offerButton = event.target.closest("#offerPlayer");
  if (messageButton) {
    closeAppModal();
    openMessages();
  }
  if (offerButton) {
    closeAppModal();
    showToast("Proposta enviada para o jogador!");
  }
});

function openMessages() {
  const messages = currentRole === "Jogador" ? [
    ["LS", "Lucas Silva", "Posso jogar na próxima rodada?"],
    ["UB", "União do Bairro FC", "Gostamos do seu perfil. Podemos conversar?"],
    ["MR", "Mateus Rocha", "Oi! Tem vaga no seu time?"]
  ] : [
    ["LS", "Lucas Silva", "Tenho interesse em jogar no seu time."],
    ["GS", "Gabriel Santos", "Quais são os próximos treinos?"],
    ["MR", "Matheus Oliveira", "Posso ir conhecer o time domingo."]
  ];
  openAppModal(`
    <span class="section-kicker">${currentRole === "Jogador" ? "Mensagens recebidas" : "Atletas interessados"}</span>
    <h2 id="appModalTitle">Mensagens</h2>
    <div class="message-list">
      ${messages.map(([initials, name, text]) => `
        <article class="message-item" data-message="${name}">
          <span class="message-avatar">${initials}</span>
          <div><p><strong>${name}</strong></p><span>${text}</span></div>
        </article>
      `).join("")}
    </div>
  `);
}

document.getElementById("messagesNav").addEventListener("click", event => {
  event.preventDefault();
  openMessages();
});

document.querySelector(".icon-button").addEventListener("click", () => {
  openAppModal(`
    <span class="section-kicker">Central de avisos</span>
    <h2 id="appModalTitle">Notificações</h2>
    <div class="notification-list">
      <article class="notification-item"><span class="message-avatar">LS</span><div><p><strong>Lucas Silva</strong> respondeu sua mensagem</p><span>Há 12 minutos</span></div></article>
      <article class="notification-item"><span class="message-avatar">UB</span><div><p><strong>União do Bairro</strong> publicou uma vaga</p><span>Há 38 minutos</span></div></article>
      <article class="notification-item"><span class="message-avatar">MR</span><div><p><strong>Mateus Rocha</strong> demonstrou interesse</p><span>Há 1 hora</span></div></article>
    </div>
  `);
  document.querySelector(".notification-dot").style.display = "none";
});

document.getElementById("openAccount").addEventListener("click", () => {
  const accountName = currentUser ? currentUser.name : "Visitante";
  const accountDescription = currentUser
    ? `${currentUser.role}${currentUser.position ? ` • ${currentUser.position}` : ""} • ${currentUser.location}`
    : "Cadastre-se para criar seu perfil";
  openAppModal(`
    <div class="account-summary">
      <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=96&q=80" alt="Seu perfil">
      <div><span class="section-kicker">Minha conta</span><h2 id="appModalTitle">${escapeHtml(accountName)}</h2><p>${escapeHtml(accountDescription)}</p></div>
    </div>
    <div class="menu-panel">
      <button type="button" data-account-action="perfil">Editar meu perfil</button>
      <button type="button" data-account-action="meutime">Meu time</button>
      <button type="button" data-account-action="cadastro">Alterar tipo de cadastro</button>
    </div>
  `);
});

appModalContent.addEventListener("click", event => {
  const messageItem = event.target.closest(".message-item");
  if (messageItem) {
    const name = messageItem.dataset.message;
    closeAppModal();
    showToast(`Conversa com ${name} aberta`);
  }
  const accountAction = event.target.closest("[data-account-action]");
  if (accountAction) {
    closeAppModal();
    if (accountAction.dataset.accountAction === "cadastro") openRoleSelection();
    else showToast(`${accountAction.textContent} aberto`);
  }
});

document.querySelector(".text-button").addEventListener("click", () => {
  activeFilter = "Todos";
  filters.querySelectorAll(".filter").forEach((button, index) => button.classList.toggle("active", index === 0));
  searchInput.value = "";
  document.getElementById("stateSelect").value = "Todos";
  applyFilters();
  document.getElementById("jogadores").scrollIntoView({ behavior: "smooth" });
});

document.querySelector(".full-link").addEventListener("click", () => {
  openAppModal(`
    <span class="section-kicker">Atualizações</span>
    <h2 id="appModalTitle">Atividade recente</h2>
    <div class="activity-modal-list">
      <article class="activity-modal-item"><span class="message-avatar">LS</span><p><strong>Lucas Silva</strong> recebeu uma proposta<br><span>Há 12 minutos</span></p></article>
      <article class="activity-modal-item"><span class="message-avatar">UB</span><p><strong>União do Bairro</strong> publicou uma vaga<br><span>Há 38 minutos</span></p></article>
      <article class="activity-modal-item"><span class="message-avatar">MR</span><p><strong>Mateus Rocha</strong> entrou em contato<br><span>Há 1 hora</span></p></article>
    </div>
  `);
});

document.querySelector(".outline-button").addEventListener("click", () => {
  openAppModal(`
    <span class="section-kicker">Perfil do time</span>
    <h2 id="appModalTitle">União do Bairro FC</h2>
    <p style="color:var(--muted)">Time amador da Zona Sul de São Paulo. Procuramos jogadores comprometidos para campeonatos locais aos domingos.</p>
    <div class="detail-grid">
      <div><strong>28</strong><span>Jogadores</span></div>
      <div><strong>12</strong><span>Interesses</span></div>
      <div><strong>3 anos</strong><span>Existência</span></div>
    </div>
    <div class="detail-actions">
      <button class="outline-button" id="teamMessage">Enviar mensagem</button>
      <button class="primary-button" id="teamVisit">Marcar interesse</button>
    </div>
  `);
});

appModalContent.addEventListener("click", event => {
  if (event.target.closest("#teamMessage")) {
    closeAppModal();
    openMessages();
  }
  if (event.target.closest("#teamVisit")) {
    closeAppModal();
    showToast("Interesse registrado no time!");
  }
});

document.querySelector(".card-heading button").addEventListener("click", () => {
  document.querySelector(".full-link").click();
});

document.querySelectorAll(".main-nav a").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".main-nav a").forEach(item => item.classList.remove("active"));
    link.classList.add("active");
  });
});

document.querySelector(".brand").addEventListener("click", event => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function openRoleSelection() {
  openAppModal(`
    <span class="section-kicker">Escolha seu acesso</span>
    <h2 id="appModalTitle">Entrar como</h2>
    <div class="role-options">
      <button class="role-card ${currentRole === "Jogador" ? "active" : ""}" type="button" data-enter-role="Jogador">
        <span class="role-icon">⚽</span>
        <strong>Jogador</strong>
        <small>Publicar perfil, receber propostas e conversar com times</small>
      </button>
      <button class="role-card ${currentRole === "Dono de time" ? "active" : ""}" type="button" data-enter-role="Dono de time">
        <span class="role-icon">🏆</span>
        <strong>Dono de time</strong>
        <small>Gerenciar seu time, encontrar atletas e contratar</small>
      </button>
    </div>
  `);
}

document.getElementById("openRole").addEventListener("click", openRoleSelection);

function openTeams() {
  openAppModal(`
    <span class="section-kicker">${currentRole === "Dono de time" ? "Seu painel" : "Rede de times"}</span>
    <h2 id="appModalTitle">Times cadastrados</h2>
    <div class="message-list">
      ${teams.map(team => `
        <article class="message-item" data-team="${escapeHtml(team.name)}">
          <span class="message-avatar">${escapeHtml(team.initials)}</span>
          <div><p><strong>${escapeHtml(team.name)}</strong></p><span>${escapeHtml(team.location)} • ${escapeHtml(team.members)} atletas</span></div>
        </article>
      `).join("")}
    </div>
    ${currentRole === "Dono de time" ? '<button class="primary-button full-button" id="addTeam" type="button" style="margin-top:14px">Cadastrar novo time</button>' : ""}
  `);
}

document.getElementById("teamsNav").addEventListener("click", event => {
  event.preventDefault();
  openTeams();
});

appModalContent.addEventListener("click", event => {
  const roleOption = event.target.closest("[data-enter-role]");
  if (roleOption) {
    currentRole = roleOption.dataset.enterRole;
    if (currentUser) {
      currentUser.role = currentRole;
      localStorage.setItem("varzeafc.user", JSON.stringify(currentUser));
    }
    localStorage.setItem("varzeafc.role", currentRole);
    document.getElementById("openRole").textContent =
      currentRole === "Jogador" ? "Entrar como jogador" : "Entrar como dono";
    closeAppModal();
    showToast(`Você entrou como ${currentRole.toLowerCase()}`);
  }

  const teamItem = event.target.closest("[data-team]");
  if (teamItem) {
    const teamName = teamItem.dataset.team;
    closeAppModal();
    openAppModal(`
      <span class="section-kicker">Perfil do time</span>
      <h2 id="appModalTitle">${teamName}</h2>
      <p style="color:var(--muted)">Time da várzea localizado em São Paulo. Veja vagas, resultados e próximos jogos.</p>
      <div class="detail-grid">
        <div><strong>28</strong><span>Jogadores</span></div>
        <div><strong>12</strong><span>Vitórias</span></div>
        <div><strong>Aberto</strong><span>Status</span></div>
      </div>
      <div class="detail-actions">
        <button class="outline-button" id="teamMessage">Enviar mensagem</button>
        <button class="primary-button" id="teamVisit">Demonstrar interesse</button>
      </div>
    `);
  }

  if (event.target.closest("#addTeam")) {
    closeAppModal();
    setRegisterRole("Dono de time");
    registerModal.hidden = false;
  }
});

document.getElementById("openRole").textContent =
  currentRole === "Jogador" ? "Entrar como jogador" : "Entrar como dono";

renderPlayers(players);
