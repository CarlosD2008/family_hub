// ==========================================
// RANKING.JS - Ranking e Metas Coletivas
// ==========================================

function salvarMeta() {
    // Captura objetivo e pontos da meta familiar
    const obj = document.getElementById("meta-obj").value.trim();
    const pts = parseInt(document.getElementById("meta-pontos").value);

    // Validação básica
    if (!obj || !pts) {
        abrirModal("Aviso", "Preencha o objetivo e os pontos necessários!", "alert");
        return;
    }

    let db = getDB();

    // Salva meta coletiva
    db.metaFamiliar = { objetivo: obj, pontos: pts };

    saveDB(db);
}

function calcularMedalhas(m) {
    // Define medalhas com base em desempenho
    let medals = "";

    // Por tarefas concluídas
    if ((m.tarefasConcluidas || 0) >= 5) medals += "⭐ ";

    // Por pontos acumulados (progressão)
    if ((m.pontos || 0) >= 50 && (m.pontos || 0) < 150) medals += "🥉 ";
    if ((m.pontos || 0) >= 150 && (m.pontos || 0) < 300) medals += "🥈 ";
    if ((m.pontos || 0) >= 300) medals += "👑 ";

    return medals;
}

function renderizarRanking() {
    const db = getDB();

    // Elemento onde o ranking será exibido
    const lista = document.getElementById("lista-ranking");
    if (!lista) return;

    let pontosTotais = 0;

    // Ordena membros por pontos (maior → menor)
    const membrosOrdenados = [...db.membros].sort(
        (a, b) => (b.pontos || 0) - (a.pontos || 0)
    );
    
    // Gera ranking
    lista.innerHTML = membrosOrdenados.map((m, i) => {
        pontosTotais += m.pontos || 0;

        // Define posição (1º, 2º, 3º...)
        const pos = i === 0 ? "1º" : i === 1 ? "2º" : i === 2 ? "3º" : `${i + 1}º`;

        return `
            <div class="item-list">
                <div>
                    <strong style="font-size: 1.2rem;">
                        ${pos} ${m.avatar || "👤"} ${m.nome}
                    </strong> 
                    
                    <!-- Medalhas -->
                    <span style="margin-left: 10px;">
                        ${calcularMedalhas(m)}
                    </span>
                </div>

                <!-- Pontuação -->
                <div>
                    <span class="badge pontos" style="font-size: 1rem;">
                        ${m.pontos || 0} pts
                    </span>
                </div>
            </div>`;
    }).join("");

    // ==============================
    // Meta Coletiva da Família
    // ==============================

    const metaTexto = document.getElementById("meta-texto-display");
    const metaProgress = document.getElementById("meta-progress");
    const metaStatus = document.getElementById("meta-status");

    // Exibe objetivo
    if (metaTexto) {
        metaTexto.innerText = `Objetivo: ${db.metaFamiliar.objetivo}`;
    }

    // Atualiza barra de progresso
    if (metaProgress) {
        metaProgress.max = db.metaFamiliar.pontos; // meta total
        metaProgress.value = pontosTotais;         // progresso atual
    }

    // Exibe status numérico
    if (metaStatus) {
        metaStatus.innerText = `${pontosTotais} / ${db.metaFamiliar.pontos} pts`;
    }
}

// ==========================================
// Função central que atualiza TODO o sistema
// ==========================================
function atualizarListas() {

    // Atualiza todos os módulos (se existirem)
    if (typeof renderizarMembros === 'function') renderizarMembros();
    if (typeof renderizarAtividades === 'function') renderizarAtividades();
    if (typeof renderizarCalendario === 'function') renderizarCalendario();
    if (typeof renderizarCompras === 'function') renderizarCompras();
    if (typeof renderizarLoja === 'function') renderizarLoja();
    if (typeof renderizarMural === 'function') renderizarMural();
    if (typeof renderizarRanking === 'function') renderizarRanking();
    
    // ==============================
    // Sistema de Notificações
    // ==============================

    const db = getDB();
    let notificacoes = [];

    // Verifica atividades atrasadas ou do dia
    db.atividades.forEach(a => {

        if (a.data < hojeISO) {
            notificacoes.push(`
                <div class="notify-item atrasada">
                    <strong>🔴 Atrasada:</strong> ${a.descricao} (${a.membro})
                </div>
            `);
        } 
        else if (a.data === hojeISO) {
            notificacoes.push(`
                <div class="notify-item hoje">
                    <strong>🟡 Hoje:</strong> ${a.descricao} (${a.membro})
                </div>
            `);
        }
    });
    
    const cNotif = document.getElementById("notif-count");
    const listaNotif = document.getElementById("lista-notificacoes");

    if (cNotif && listaNotif) {

        if (notificacoes.length > 0) {
            // Mostra quantidade de notificações
            cNotif.innerText = notificacoes.length;
            cNotif.style.display = "block";

            // Renderiza lista
            listaNotif.innerHTML = notificacoes.join("");

        } else {
            // Nenhuma notificação
            cNotif.style.display = "none";
            listaNotif.innerHTML = '<div class="notify-item">Tudo tranquilo! ✨</div>';
        }
    }
}