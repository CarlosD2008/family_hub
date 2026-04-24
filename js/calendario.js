// ==========================================
// CALENDARIO.JS - Lógica do Calendário e Feriados
// ==========================================

// Define mês e ano atual com base na data global
let calMesAtual = hojeObj.getMonth();
let calAnoAtual = hojeObj.getFullYear();

// Nomes usados na interface
const nomesMeses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function mudarMes(direcao) {
    // Avança ou volta mês
    calMesAtual += direcao;

    // Ajuste automático de ano ao ultrapassar limites
    if (calMesAtual < 0) { 
        calMesAtual = 11; 
        calAnoAtual--; 
    }
    else if (calMesAtual > 11) { 
        calMesAtual = 0; 
        calAnoAtual++; 
    }

    renderizarCalendario(); // Atualiza visual
}

function novoEvento() {
    // Captura dados do formulário
    const data = document.getElementById("cal-data").value;
    const desc = document.getElementById("cal-desc").value.trim();

    // Validação
    if (!data || !desc) {
        abrirModal("Aviso", "Preencha a data e a descrição do evento!", "alert");
        return;
    }

    let db = getDB();

    // Adiciona evento ao banco
    db.calendario.push({ 
        id: Date.now().toString(), 
        data, 
        descricao: desc 
    });

    saveDB(db);
    somNotificacao.play();

    // Limpa formulário
    document.getElementById("cal-data").value = "";
    document.getElementById("cal-desc").value = "";

    renderizarCalendario(); // Atualiza calendário
}

async function apagarEventoCalendario(id) {
    // Confirmação antes de remover
    const confirmacao = await abrirModal(
        "Remover Evento", 
        "Deseja remover este evento do calendário?", 
        "confirm"
    );

    if (confirmacao) {
        let db = getDB();

        // Remove evento pelo ID
        db.calendario = db.calendario.filter(item => item.id !== id);

        saveDB(db);
        renderizarCalendario();
    }
}

function renderizarCalendario() {
    const db = getDB();

    // Elementos principais da interface
    const grid = document.getElementById("calendar-grid");
    const title = document.getElementById("calendar-title");
    if (!grid || !title) return;

    // Define título (ex: Abril 2026)
    title.innerText = `${nomesMeses[calMesAtual]} ${calAnoAtual}`;
    grid.innerHTML = "";

    // Renderiza cabeçalho dos dias da semana
    diasSemana.forEach(dia => { 
        grid.innerHTML += `<div class="calendar-day-header">${dia}</div>`; 
    });

    // Cálculos do mês
    const primeiroDia = new Date(calAnoAtual, calMesAtual, 1).getDay(); // dia da semana do dia 1
    const ultimoDia = new Date(calAnoAtual, calMesAtual + 1, 0).getDate(); // total de dias
    const feriados = getFeriados(calAnoAtual); // lista de feriados

    // Espaços vazios antes do dia 1
    for (let i = 0; i < primeiroDia; i++) {
        grid.innerHTML += `<div class="calendar-day empty"></div>`;
    }

    // Loop principal dos dias do mês
    for (let dia = 1; dia <= ultimoDia; dia++) {

        // Formata data no padrão ISO (YYYY-MM-DD)
        const dataStr = `${calAnoAtual}-${String(calMesAtual + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;

        // Marca o dia atual
        let isToday = dataStr === hojeISO ? "today" : "";

        let badgesHTML = "";

        // Adiciona feriados
        if (feriados[dataStr]) {
            badgesHTML += `<div class="cal-badge holiday" title="${feriados[dataStr]}">${feriados[dataStr]}</div>`;
        }

        // Adiciona eventos personalizados
        db.calendario.forEach(ev => {
            if (ev.data === dataStr) {
                badgesHTML += `<div class="cal-badge event" title="${ev.descricao}" onclick="apagarEventoCalendario('${ev.id}')">🗓️ ${ev.descricao}</div>`;
            }
        });

        // Adiciona atividades (tarefas)
        db.atividades.forEach(atv => {
            if (atv.data === dataStr) {
                const m = db.membros.find(mb => mb.nome === atv.membro);

                badgesHTML += `
                    <div class="cal-badge activity" title="${atv.descricao}">
                        📋 ${m ? m.avatar : "👤"} ${atv.descricao}
                    </div>`;
            }
        });

        // Renderiza o dia com tudo dentro
        grid.innerHTML += `
            <div class="calendar-day ${isToday}">
                <span class="day-number">${dia}</span>
                ${badgesHTML}
            </div>`;
    }
}

// --- Lógica de Feriados ---
function getFeriados(ano) {
    const f = {};

    // Feriados fixos no Brasil
    f[`${ano}-01-01`] = "🎆 Ano Novo";
    f[`${ano}-04-21`] = "🏛️ Tiradentes";
    f[`${ano}-05-01`] = "👷 Dia do Trabalho";
    f[`${ano}-09-07`] = "🇧🇷 Independência";
    f[`${ano}-10-12`] = "🧸 Dia das Crianças";
    f[`${ano}-11-02`] = "🕯️ Finados";
    f[`${ano}-11-15`] = "📜 Proclamação";
    f[`${ano}-12-25`] = "🎄 Natal";
    
    // Feriados móveis baseados na Páscoa
    const pascoa = calcularPascoa(ano);

    f[formatarDataISO(pascoa)] = "🐇 Páscoa";
    f[formatarDataISO(new Date(pascoa.getTime() - 47 * 86400000))] = "🎉 Carnaval";
    f[formatarDataISO(new Date(pascoa.getTime() + 60 * 86400000))] = "🍷 Corpus Christi";

    return f;
}

// Algoritmo para calcular data da Páscoa
function calcularPascoa(ano) {
    const f = Math.floor, G = ano % 19, C = f(ano / 100);

    const H = (C - f(C / 4) - f((8 * C + 13) / 25) + 19 * G + 15) % 30;
    const I = H - f(H / 28) * (1 - f(29 / (H + 1)) * f((21 - G) / 11));
    const J = (ano + f(ano / 4) + I + 2 - C + f(C / 4)) % 7;

    const L = I - J;
    const m = 3 + f((L + 40) / 44);
    const d = L + 28 - 31 * f(m / 4);

    return new Date(ano, m - 1, d);
}

// Converte objeto Date para formato ISO (YYYY-MM-DD)
function formatarDataISO(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}