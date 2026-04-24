// ==========================================
// MURAL.JS - Recados da Família
// ==========================================

function novaMensagem() {
    // Captura o texto digitado
    const texto = document.getElementById("m-texto").value.trim();

    // Impede envio de mensagem vazia
    if (!texto) return;

    let db = getDB();

    // Adiciona nova mensagem ao mural
    db.mural.push({
        id: Date.now().toString(), // ID único
        autor: currentUser,        // Usuário logado
        texto,
        // Hora formatada no padrão brasileiro
        hora: new Date().toLocaleTimeString("pt-BR", { 
            hour: "2-digit", 
            minute: "2-digit" 
        })
    });

    saveDB(db); // Salva no localStorage

    // Limpa campo de texto após envio
    document.getElementById("m-texto").value = "";
}

function renderizarMural() {
    const db = getDB();

    // Elemento onde as mensagens serão exibidas
    const lista = document.getElementById("lista-mural");
    if (!lista) return;

    // Verifica se há mensagens
    if (db.mural.length > 0) {

        // slice() -> evita alterar o array original
        // reverse() -> mostra mensagens mais recentes primeiro
        lista.innerHTML = db.mural.slice().reverse().map(m => `

            <div class="msg-bubble">
                <div class="msg-header">
                    <!-- Autor e horário -->
                    <span>
                        De: <strong style="color: var(--primary)">
                            ${m.autor}
                        </strong>
                    </span> 
                    <span>${m.hora}</span>
                </div>

                <!-- Conteúdo da mensagem -->
                <div style="margin-top: 5px;">
                    ${m.texto}
                </div>
            </div>

        `).join("");

    } else {
        // Mensagem padrão quando não há recados
        lista.innerHTML = "Nenhuma mensagem no mural.";
    }
}