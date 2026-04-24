// ==========================================
// AUTH.JS - Cadastro e Login
// ==========================================

function initAuth() {
  // Verifica se já existe uma família cadastrada no navegador
  const authData = localStorage.getItem("familyAuthDB");

  if (authData) {
    const auth = JSON.parse(authData);

    // Atualiza o título com o nome da família
    const titleEl = document.getElementById("login-family-title");
    if (titleEl)
      titleEl.innerText = `Família: ${auth.familyName || "Cadastrada"}`;

    alternarAuth("login"); // Vai direto para login
  } else {
    alternarAuth("cadastro"); // Se não houver dados, mostra cadastro
  }
}

function alternarAuth(tela) {
  // Alterna entre tela de login e cadastro
  const boxLogin = document.getElementById("box-login");
  const boxCadastro = document.getElementById("box-cadastro");

  if (boxLogin) boxLogin.style.display = tela === "login" ? "block" : "none";
  if (boxCadastro)
    boxCadastro.style.display = tela === "cadastro" ? "block" : "none";
}

async function registrarFamilia() {
  // Captura dados do formulário
  const family = document.getElementById("reg-family").value.trim();
  const admin = document.getElementById("reg-user").value.trim();
  const pass = document.getElementById("reg-pass").value.trim();

  // Validação básica
  if (!family || !admin || !pass) {
    abrirModal("Atenção", "Preencha todos os campos!", "alert");
    return;
  }

  // Salva dados de autenticação (⚠️ senha sem criptografia)
  localStorage.setItem(
    "familyAuthDB",
    JSON.stringify({
      familyName: family,
      password: pass,
    }),
  );

  let db = getDB();

  // Cria automaticamente o administrador como membro
  db.membros.push({
    id: Date.now().toString(),
    nome: admin,
    avatar: "👑",
    papel: "Administrador",
    pontos: 0,
    saldo: 0,
    tarefasConcluidas: 0,
  });

  saveDB(db);

  // Feedback ao usuário
  await abrirModal(
    "Sucesso",
    "Família criada! Faça login para começar.",
    "alert",
  );

  initAuth(); // Reinicia fluxo para login
}

async function fazerLogin() {
  // Captura dados do login
  const user = document.getElementById("login-user").value.trim();
  const pass = document.getElementById("login-pass").value.trim();

  const authData = localStorage.getItem("familyAuthDB");

  // Verifica se existe cadastro
  if (!authData) {
    abrirModal("Aviso", "Nenhuma família cadastrada!", "alert");
    return;
  }

  const auth = JSON.parse(authData);
  const db = getDB();

  // Validação de senha
  if (pass !== auth.password) {
    abrirModal("Erro", "Senha incorreta!", "alert");
    return;
  }

  // Verifica se o usuário existe na lista de membros
  const usuarioExiste = db.membros.find(
    (m) => (m.nome || "").toLowerCase() === user.toLowerCase(),
  );

  if (!usuarioExiste) {
    abrirModal("Erro", "Usuário não cadastrado!", "alert");
    return;
  }

  // Define usuário atual (sessão simples)
  currentUser = usuarioExiste.nome;

  // Alterna telas (login → app)
  document.getElementById("auth-screen").style.display = "none";
  document.getElementById("app-screen").style.display = "flex";

  // Atualiza saudação
  document.getElementById("saudacao-user").innerHTML =
    `🌤️ Olá, ${currentUser}!`;

  // Atualiza interface geral se existir função
  if (typeof atualizarListas === "function") atualizarListas();
}

function logout() {
  // Limpa usuário atual (encerra sessão)
  currentUser = "";

  // Volta para tela de login
  document.getElementById("app-screen").style.display = "none";
  document.getElementById("auth-screen").style.display = "flex";

  // Limpa campos de login
  document.getElementById("login-user").value = "";
  document.getElementById("login-pass").value = "";
}
