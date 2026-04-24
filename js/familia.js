// ==========================================
// FAMILIA.JS - Gestão de Membros e Cofre
// ==========================================

function novoMembro() {
  // Captura os dados do formulário
  const nome = document.getElementById("m-nome").value.trim();
  const avatar = document.getElementById("m-avatar").value;
  const papel = document.getElementById("m-papel").value;

  // Validação: impede cadastro sem nome
  if (!nome) {
    abrirModal("Aviso", "Digite o nome do membro!", "alert");
    return;
  }

  let db = getDB();

  // Cria e adiciona um novo membro ao banco
  db.membros.push({
    id: Date.now().toString(), // ID único baseado no tempo
    nome,
    avatar,
    papel,
    pontos: 0, // Sistema de gamificação
    saldo: 0, // Cofre (dinheiro)
    tarefasConcluidas: 0, // Controle de produtividade
  });

  saveDB(db); // Salva no localStorage
  somNotificacao.play(); // Feedback sonoro
  document.getElementById("m-nome").value = ""; // Limpa campo
}

function alterarSaldo(id, valor) {
  let db = getDB();

  // Encontra o membro pelo ID
  const idx = db.membros.findIndex((m) => m.id === id);

  if (idx !== -1) {
    // Soma ou subtrai do saldo atual
    db.membros[idx].saldo = (db.membros[idx].saldo || 0) + valor;
    saveDB(db); // Persiste alteração
  }
}

async function editarSaldoDireto(id) {
  let db = getDB();

  // Busca o membro
  const idx = db.membros.findIndex((m) => m.id === id);

  if (idx !== -1) {
    const valorAtual = db.membros[idx].saldo || 0;

    // Abre modal tipo "prompt" para entrada manual
    const novoValor = await abrirModal(
      "Editar Saldo",
      `Digite o novo saldo (em Reais) para ${db.membros[idx].nome}:`,
      "prompt",
      valorAtual.toFixed(2), // Valor inicial exibido
    );

    // Validação do input
    if (novoValor !== null && novoValor.trim() !== "") {
      const num = parseFloat(novoValor.replace(",", "."));

      // Atualiza apenas se for número válido
      if (!isNaN(num)) {
        db.membros[idx].saldo = num;
        saveDB(db);
      }
    }
  }
}

function renderizarMembros() {
  const db = getDB();

  // Elemento onde os membros serão exibidos
  const listaMembros = document.getElementById("lista-membros-simples");
  if (!listaMembros) return; // Evita erro se não existir

  // Gera HTML dinamicamente para cada membro
  listaMembros.innerHTML = db.membros
    .map(
      (m) => `
        <div class="item-list">
            <div style="font-size: 1.1rem;">
                ${m.avatar || "👤"} 
                <strong>${m.nome || "Desconhecido"}</strong>
            </div>

            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: flex-end;">
                
                <!-- Exibe saldo formatado -->
                <span class="badge" style="background: var(--bg-input); color: var(--text-main); font-size: 1rem;">
                    R$ ${(m.saldo || 0).toFixed(2)}
                </span>

                <!-- Ações rápidas -->
                <div>
                    <button class="btn-action success" onclick="alterarSaldo('${m.id}', 5)">+5</button>
                    <button class="btn-action danger" onclick="alterarSaldo('${m.id}', -5)">-5</button>
                    <button class="btn-action warning" onclick="editarSaldoDireto('${m.id}')">✏️ Editar</button>
                    <button class="btn-action danger" onclick="apagarItem('membros', '${m.id}')">X</button>
                </div>
            </div>
        </div>
    `,
    )
    .join("");

  // Atualiza o dropdown de membros (usado em outras partes do sistema)
  const selectMembro = document.getElementById("a-membro");

  if (selectMembro) {
    const options = db.membros
      .map(
        (m) =>
          `<option value="${m.nome}">${m.avatar || "👤"} ${m.nome}</option>`,
      )
      .join("");

    // Caso não haja membros cadastrados
    selectMembro.innerHTML =
      options || '<option value="">Cadastre membros...</option>';
  }
}
