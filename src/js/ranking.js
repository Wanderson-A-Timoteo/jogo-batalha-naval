document.addEventListener('DOMContentLoaded', () => {
    // --- Elementos do DOM ---
    const logoSenac = document.getElementById('logoSenacRanking');
    const corpoTabela = document.getElementById('corpoTabelaRanking');
    const mensagemSemRanking = document.getElementById('mensagemSemRanking');
    const tabela = document.getElementById('tabelaRanking');
    const botaoTema = document.getElementById('botaoTemaRanking');

    /**
     * Atualiza o ícone do botão de tema e a imagem do logo com base no tema atual.
     */
    function atualizarIconesETema() {
        const isDark = document.body.classList.contains('dark-mode');
        botaoTema.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
        logoSenac.src = isDark 
            ? 'src/img/logo-senac-dark.png' 
            : 'src/img/logo-senac.png';
    }

    /**
     * Alterna entre o tema claro e escuro.
     */
    function alternarTema() {
        document.body.classList.toggle('dark-mode');
        const temaAtual = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
        localStorage.setItem('temaBatalhaNaval', temaAtual);
        atualizarIconesETema();
    }

    /**
     * Carrega e aplica o tema salvo no localStorage.
     */
    function carregarTema() {
        const temaSalvo = localStorage.getItem('temaBatalhaNaval');
        if (temaSalvo === 'dark') {
            document.body.classList.add('dark-mode');
        }
        atualizarIconesETema(); // Garante que logo e ícone estejam corretos ao carregar
    }

    /**
     * Carrega os dados do ranking do localStorage e os exibe na tabela.
     */
    function exibirRanking() {
        const ranking = JSON.parse(localStorage.getItem('rankingBatalhaNaval')) || [];

        corpoTabela.innerHTML = ''; // Limpa a tabela antes de preencher

        if (ranking.length === 0) {
            tabela.style.display = 'none';
            mensagemSemRanking.style.display = 'block';
        } else {
            tabela.style.display = 'table';
            mensagemSemRanking.style.display = 'none';

            ranking.forEach((jogador, index) => {
                const linha = document.createElement('tr');

                const celulaPosicao = document.createElement('td');
                celulaPosicao.textContent = `${index + 1}º`;
                
                const celulaNome = document.createElement('td');
                celulaNome.textContent = jogador.nome;
                
                const celulaPontuacao = document.createElement('td');
                celulaPontuacao.textContent = jogador.pontuacao;

                linha.appendChild(celulaPosicao);
                linha.appendChild(celulaNome);
                linha.appendChild(celulaPontuacao);

                corpoTabela.appendChild(linha);
            });
        }
    }

    // --- Event Listeners ---
    botaoTema.addEventListener('click', alternarTema);

    // --- Inicialização ---
    carregarTema();
    exibirRanking();
});

