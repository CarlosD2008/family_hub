// ==========================================
// ATIVIDADES.JS - Gestão de Tarefas e Pontos
// ==========================================

function calcularPreviaPontos() {
  // Tabela de valores para dificuldade e importância
  const vals = {
    facil: 0,
    media: 5,
    dificil: 10,
    normal: 0,
    alta: 5,
    urgente: 10,
  };

  // Captura seleções do formulário
  const dif = document.getElementById("a-dificuldade").value;
  const imp = document.getElementById("a-importancia").value;

  // Cálculo base de pontos (10 + bônus)
  const t = 10 + (vals[dif] || 0) + (vals[imp] || 0);

  // Atualiza botão com prévia de pontos
  const btn = document.getElementById("btn-add-atv");
  if (btn) btn.innerText = `Adicionar (${t} pts)`;

  return t;
}

function novaAtividade() {
  // Captura dados da atividade
  const desc = document.getElementById("a-desc").value.trim();
  const data = document.getElementById("a-data").value;
  const membro = document.getElementById("a-membro").value;

  // Validação obrigatória
  if (!desc || !membro || !data) {
    abrirModal("Aviso", "Preencha descrição, data e responsável!", "alert");
    return;
  }

  let db = getDB();

  // Cria nova atividade
  db.atividades.push({
    id: Date.now().toString(), // ID único
    descricao: desc,
    data: data,
    membro: membro,
    dificuldade: document.getElementById("a-dificuldade").value,
    pontos: calcularPreviaPontos(), // Define pontuação automaticamente
  });

  saveDB(db); // Salva no banco local
  somNotificacao.play(); // Feedback sonoro

  // Limpa campos
  document.getElementById("a-desc").value = "";
  document.getElementById("a-data").value = "";
}

function concluirAtividade(id) {
  let db = getDB();

  // Busca a atividade pelo ID
  const atv = db.atividades.find((a) => a.id === id);

  if (atv) {
    // Encontra o membro responsável
    const idx = db.membros.findIndex((m) => m.nome === atv.membro);

    if (idx !== -1) {
      // Soma pontos ao membro
      db.membros[idx].pontos =
        (db.membros[idx].pontos || 0) + (atv.pontos || 0);

      // Incrementa tarefas concluídas
      db.membros[idx].tarefasConcluidas =
        (db.membros[idx].tarefasConcluidas || 0) + 1;

      // Feedback visual
      abrirModal(
        "🎉 Mandou bem!",
        `${atv.membro} ganhou +${atv.pontos || 0} pontos!`,
        "alert",
      );
    }

    // Remove atividade da lista (já foi concluída)
    db.atividades = db.atividades.filter((a) => a.id !== id);

    saveDB(db); // Persiste alterações
  }
}

function renderizarAtividades() {
  const db = getDB();

  // Elemento onde as atividades serão exibidas
  const lista = document.getElementById("lista-atividades");
  if (!lista) return;

  // Gera HTML dinamicamente
  lista.innerHTML = db.atividades
    .map((a) => {
      // Busca dados do membro (para avatar)
      const mObj = db.membros.find((mb) => mb.nome === a.membro);
      const avatar = mObj ? mObj.avatar || "👤" : "👤";

      return `
            <div class="item-list">
                <div>
                    <strong>${a.descricao}</strong> 
                    <span class="tag-dif ${a.dificuldade}">${a.dificuldade}</span><br>

                    <!-- Informações da tarefa -->
                    <small style="color:var(--text-muted)">
                        ${avatar} ${a.membro} | 
                        📅 ${formatarDataBR(a.data)} | 
                        <span class="tag-pts">💰 ${a.pontos} pts</span>
                    </small>
                </div>

                <!-- Ações -->
                <div>
                    <button class="btn-action success" onclick="concluirAtividade('${a.id}')">✔ Concluir</button>
                    <button class="btn-action danger" onclick="apagarItem('atividades', '${a.id}')">X</button>
                </div>
            </div>`;
    })
    .join("");

  // Atualiza contador de atividades
  const infoAtv = document.getElementById("info-atividades");
  if (infoAtv) infoAtv.innerText = `${db.atividades.length} Atv`;
}
