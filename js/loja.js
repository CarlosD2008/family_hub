// ==========================================
// LOJA.JS - Sistema de Prêmios e Resgates
// ==========================================

function novaRecompensa() {
    // Captura dados do formulário
    const nome = document.getElementById("r-nome").value.trim();
    const custo = parseInt(document.getElementById("r-custo").value);

    // Validação básica (nome e custo obrigatórios)
    if (!nome || !custo) return;

    let db = getDB();

    // Adiciona nova recompensa ao banco
    db.recompensas.push({ 
        id: Date.now().toString(), // ID único
        nome, 
        custo 
    });

    saveDB(db);

    // Limpa campos do formulário
    document.getElementById("r-nome").value = "";
    document.getElementById("r-custo").value = "";
}

async function comprarRecompensa(id, custo, nome) {
    let db = getDB();

    // Pergunta quem está comprando (input via modal)
    const compradorStr = await abrirModal(
        "Resgatar Prêmio", 
        `Quem está resgatando '${nome}' por ${custo} pontos?`, 
        "prompt"
    );

    if (!compradorStr) return;

    // Procura o membro pelo nome (case insensitive)
    const idx = db.membros.findIndex(
        m => (m.nome || "").toLowerCase() === compradorStr.toLowerCase()
    );

    if (idx === -1) {
        abrirModal("Atenção", "Membro não encontrado!", "alert");
        return;
    }

    // Verifica se tem pontos suficientes
    if ((db.membros[idx].pontos || 0) < custo) {
        abrirModal(
            "Saldo Insuficiente", 
            `${db.membros[idx].nome} tem apenas ${db.membros[idx].pontos || 0} pontos.`, 
            "alert"
        );
        return;
    }

    // Desconta os pontos (efetiva compra)
    db.membros[idx].pontos -= custo;

    saveDB(db);

    // Feedback de sucesso
    abrirModal(
        "🎉 Sucesso!", 
        `${db.membros[idx].nome} resgatou '${nome}'. Foram debitados ${custo} pontos.`, 
        "alert"
    );
}

function renderizarLoja() {
    const db = getDB();

    // Elemento onde a loja será exibida
    const lista = document.getElementById("lista-loja");
    if (!lista) return;

    // Renderiza todas as recompensas
    lista.innerHTML = db.recompensas.map(r => `
        <div class="item-list">
            <div>
                <strong>🎁 ${r.nome}</strong>
            </div>

            <div>
                <!-- Exibe custo -->
                <span class="badge" style="background: var(--warning); color: white;">
                    💰 ${r.custo} pts
                </span>

                <!-- Ações -->
                <button class="btn-action success" onclick="comprarRecompensa('${r.id}', ${r.custo}, '${r.nome}')">
                    Comprar
                </button>

                <button class="btn-action danger" onclick="apagarItem('recompensas', '${r.id}')">
                    X
                </button>
            </div>
        </div>
    `).join("");
}