document.addEventListener('DOMContentLoaded', () => {
    // --- Elementos do DOM ---
    const tabuleiroJogadorDiv = document.getElementById('tabuleiroJogador');
    const tabuleiroComputadorDiv = document.getElementById('tabuleiroComputador');
    const botaoIniciarJogo = document.getElementById('botaoIniciarJogo');
    const mensagemStatus = document.getElementById('mensagemStatus');
    const pontuacaoAtualSpan = document.getElementById('pontuacaoAtual');
    const cronometroSpan = document.getElementById('cronometro');
    const botaoTema = document.getElementById('botaoTema');
    const logoSenac = document.getElementById('logoSenac');
    const botaoPause = document.getElementById('botaoPause');
    const areaStatus = document.getElementById('areaStatus');

    // Modais
    const modalInicio = document.getElementById('modalInicio');
    const botaoPosicionamentoAleatorio = document.getElementById('botaoPosicionamentoAleatorio');
    const modalPause = document.getElementById('modalPause');
    const botaoContinuar = document.getElementById('botaoContinuar');
    const modalFimDeJogo = document.getElementById('modalFimDeJogo');
    const tituloFimDeJogo = document.getElementById('tituloFimDeJogo');
    const mensagemFimDeJogo = document.getElementById('mensagemFimDeJogo');
    const pontuacaoFinalSpan = document.getElementById('pontuacaoFinal');
    const inputNomeJogador = document.getElementById('inputNomeJogador');
    const botaoSalvarRanking = document.getElementById('botaoSalvarRanking');

    // BOTÃO DO MODAL DE PAUSA
    const botaoReiniciarPausado = document.getElementById('botaoReiniciarPausado');
    // A referência ao botão 'Menu Principal' foi removida


    // --- Efeitos Sonoros ---
    const somAcerto = new Audio('src/audios/tiro-no-navio.mp3');
    const somAgua = new Audio('src/audios/tiro-na-agua.mp3');


    // --- Variáveis do Jogo ---
    const tamanhoTabuleiro = 10;
    let jogoIniciado = false;
    let jogoPausado = false;
    let fimDeJogo = false;
    let turnoDoJogador = true;
    let pontuacao = 0;
    let cronometroInterval;
    let tempoRestante = 600;

    const naviosConfig = [
        { nome: 'Porta-Aviões', tamanho: 5, icone: 'fa-solid fa-ship' },
        { nome: 'Encouraçado', tamanho: 4, icone: 'fa-solid fa-ship' },
        { nome: 'Cruzador', tamanho: 3, icone: 'fa-solid fa-ship' },
        { nome: 'Submarino', tamanho: 3, icone: 'fa-solid fa-ship' },
        { nome: 'Destroier', tamanho: 2, icone: 'fa-solid fa-ship' }
    ];

    let naviosJogador = [];
    let naviosComputador = [];
    let celulasAtacadasComputador = new Set();

    // --- Funções Principais do Jogo ---

    function criarTabuleiros() {
        for (let i = 0; i < tamanhoTabuleiro * tamanhoTabuleiro; i++) {
            const celulaJogador = document.createElement('div');
            celulaJogador.classList.add('celula');
            celulaJogador.dataset.id = i;
            tabuleiroJogadorDiv.appendChild(celulaJogador);

            const celulaComputador = document.createElement('div');
            celulaComputador.classList.add('celula');
            celulaComputador.dataset.id = i;
            celulaComputador.addEventListener('click', () => cliqueNaCelula(celulaComputador));
            tabuleiroComputadorDiv.appendChild(celulaComputador);
        }
    }

    function posicionarNaviosAleatoriamente(config) {
        let naviosPosicionados = [];
        let posicoesOcupadas = new Set();

        config.forEach(navio => {
            let posicionado = false;
            while (!posicionado) {
                let orientacao = Math.random() < 0.5 ? 'horizontal' : 'vertical';
                let linhaInicio = Math.floor(Math.random() * tamanhoTabuleiro);
                let colunaInicio = Math.floor(Math.random() * tamanhoTabuleiro);

                let posicoesCandidatas = [];
                let valido = true;

                for (let i = 0; i < navio.tamanho; i++) {
                    let linha = orientacao === 'vertical' ? linhaInicio + i : linhaInicio;
                    let coluna = orientacao === 'horizontal' ? colunaInicio + i : colunaInicio;

                    if (linha >= tamanhoTabuleiro || coluna >= tamanhoTabuleiro) {
                        valido = false;
                        break;
                    }

                    let id = linha * tamanhoTabuleiro + coluna;
                    if (posicoesOcupadas.has(id)) {
                        valido = false;
                        break;
                    }
                    posicoesCandidatas.push(id);
                }

                if (valido) {
                    posicoesCandidatas.forEach(id => posicoesOcupadas.add(id));
                    naviosPosicionados.push({ ...navio, posicoes: posicoesCandidatas, acertos: [] });
                    posicionado = true;
                }
            }
        });
        return naviosPosicionados;
    }

    function desenharNaviosJogador() {
        const celulas = tabuleiroJogadorDiv.querySelectorAll('.celula');
        naviosJogador.forEach(navio => {
            navio.posicoes.forEach(posicao => {
                celulas[posicao].classList.add('navio');
            });
        });
    }

    function cliqueNaCelula(celula) {
        if (!jogoIniciado || fimDeJogo || !turnoDoJogador || jogoPausado) return;
        if (celula.classList.contains('acerto') || celula.classList.contains('erro')) return;

        const id = parseInt(celula.dataset.id);
        const { acertou, navioAtingido } = verificarAcerto(naviosComputador, id);

        if (acertou) {
            somAcerto.play();
            celula.innerHTML = '<i class="fa-solid fa-fire-flame-curved"></i>';
            celula.classList.add('acerto');
            adicionarAnimacaoFogo(celula);
            atualizarPontuacao(10);

            navioAtingido.acertos.push(id);
            if (navioAtingido.acertos.length === navioAtingido.tamanho) {
                mensagemStatus.textContent = `Você afundou o ${navioAtingido.nome} inimigo! Continue.`;
                atualizarPontuacao(50);
                naviosComputador = naviosComputador.filter(n => n !== navioAtingido);
            } else {
                mensagemStatus.textContent = 'Você acertou um navio inimigo! Jogue de novo.';
            }

            verificarFimDeJogo();
        } else {
            somAgua.play();
            celula.innerHTML = '<i class="fa-solid fa-water"></i>';
            celula.classList.add('erro');
            mensagemStatus.textContent = 'Tiro na água! Vez do inimigo.';

            turnoDoJogador = false;
            areaStatus.classList.remove('status-jogador');
            areaStatus.classList.add('status-computador');

            setTimeout(turnoComputador, 1500);
        }
    }

    function turnoComputador() {
        if (fimDeJogo || jogoPausado) return;
        mensagemStatus.textContent = 'Vez do computador...';

        setTimeout(() => {
            if (fimDeJogo) return;

            let idAtaque;
            do {
                idAtaque = Math.floor(Math.random() * (tamanhoTabuleiro * tamanhoTabuleiro));
            } while (celulasAtacadasComputador.has(idAtaque));

            celulasAtacadasComputador.add(idAtaque);

            const celulaAtacada = tabuleiroJogadorDiv.children[idAtaque];
            const { acertou, navioAtingido } = verificarAcerto(naviosJogador, idAtaque);

            if (acertou) {
                somAcerto.play();
                celulaAtacada.innerHTML = '<i class="fa-solid fa-fire-flame-curved"></i>';
                celulaAtacada.classList.add('acerto');
                navioAtingido.acertos.push(idAtaque);
                if (navioAtingido.acertos.length === navioAtingido.tamanho) {
                    mensagemStatus.textContent = `O computador afundou seu ${navioAtingido.nome}! Ele joga de novo.`;
                    naviosJogador = naviosJogador.filter(n => n !== navioAtingido);
                } else {
                    mensagemStatus.textContent = 'Seu navio foi atingido! O computador joga de novo.';
                }
                verificarFimDeJogo();
                if (!fimDeJogo) {
                    turnoComputador();
                }
            } else {
                somAgua.play();
                celulaAtacada.innerHTML = '<i class="fa-solid fa-water"></i>';
                celulaAtacada.classList.add('erro');
                mensagemStatus.textContent = 'O computador errou o tiro.';

                verificarFimDeJogo();
                if (!fimDeJogo) {
                    turnoDoJogador = true;
                    areaStatus.classList.remove('status-computador');
                    areaStatus.classList.add('status-jogador');
                    mensagemStatus.textContent = 'Sua vez de atacar!';
                }
            }
        }, 1500);
    }

    function verificarAcerto(navios, id) {
        for (const navio of navios) {
            if (navio.posicoes.includes(id)) {
                return { acertou: true, navioAtingido: navio };
            }
        }
        return { acertou: false, navioAtingido: null };
    }

    function adicionarAnimacaoFogo(celula) {
        for (let i = 0; i < 15; i++) {
            const fogo = document.createElement('div');
            fogo.classList.add('fogo');
            celula.appendChild(fogo);

            anime({
                targets: fogo,
                translateX: () => anime.random(-15, 15),
                translateY: () => anime.random(-15, 15),
                scale: () => anime.random(0.5, 1.5),
                opacity: [1, 0],
                duration: () => anime.random(800, 1200),
                easing: 'easeOutExpo',
                complete: () => fogo.remove()
            });
        }
    }

    function verificarFimDeJogo(tempoEsgotado = false) {
        if (fimDeJogo) return;

        let vitoria = false;
        let derrota = false;

        if (naviosComputador.length === 0) {
            vitoria = true;
            tituloFimDeJogo.textContent = "Vitória!";
            mensagemFimDeJogo.textContent = "Você afundou toda a frota inimiga. Parabéns, comandante!";
        } else if (naviosJogador.length === 0) {
            derrota = true;
            tituloFimDeJogo.textContent = "Derrota!";
            mensagemFimDeJogo.textContent = "Sua frota foi destruída. Mais sorte na próxima vez.";
        } else if (tempoEsgotado) {
            derrota = true;
            tituloFimDeJogo.textContent = "Tempo Esgotado!";
            mensagemFimDeJogo.textContent = "O tempo acabou. A batalha terminou.";
        }

        if (vitoria || derrota) {
            fimDeJogo = true;
            jogoIniciado = false;
            pararCronometro();
            pontuacaoFinalSpan.textContent = pontuacao;
            modalFimDeJogo.classList.add('visivel');
            areaStatus.classList.remove('status-jogador', 'status-computador');
            areaStatus.classList.add('status-padrao');
        }
    }

    // --- Funções de UI e Controle ---

    function iniciarJogo() {
        naviosJogador = posicionarNaviosAleatoriamente(naviosConfig);
        naviosComputador = posicionarNaviosAleatoriamente(naviosConfig);
        desenharNaviosJogador();
        jogoIniciado = true;
        fimDeJogo = false;
        turnoDoJogador = true;
        pontuacao = 0;
        atualizarPontuacao(0);
        tempoRestante = 600;
        iniciarCronometro();

        mensagemStatus.textContent = 'Sua vez de atacar!';
        areaStatus.classList.remove('status-padrao', 'status-computador');
        areaStatus.classList.add('status-jogador');

        modalInicio.classList.remove('visivel');
    }

    function resetarJogo() {
        modalPause.classList.remove('visivel');
        jogoPausado = false;

        tabuleiroJogadorDiv.innerHTML = '';
        tabuleiroComputadorDiv.innerHTML = '';

        criarTabuleiros();

        jogoIniciado = false;
        fimDeJogo = false;
        turnoDoJogador = true;
        pontuacao = 0;
        atualizarPontuacao(0);
        celulasAtacadasComputador = new Set();
        pararCronometro();
        cronometroSpan.textContent = "10:00";

        modalInicio.classList.add('visivel');
        mensagemStatus.textContent = 'Bem-vindo! Clique em Iniciar Jogo.';
        areaStatus.classList.remove('status-jogador', 'status-computador');
        areaStatus.classList.add('status-padrao');
    }

    function atualizarPontuacao(pontos) {
        pontuacao += pontos;
        pontuacaoAtualSpan.textContent = pontuacao;
    }

    function iniciarCronometro() {
        pararCronometro();
        cronometroInterval = setInterval(() => {
            if (!jogoPausado && jogoIniciado) {
                tempoRestante--;
                const minutos = Math.floor(tempoRestante / 60);
                const segundos = tempoRestante % 60;
                cronometroSpan.textContent = `${minutos.toString().padStart(2, '0')}:${segundos.toString().padStart(2, '0')}`;

                if (tempoRestante <= 0) {
                    pararCronometro();
                    verificarFimDeJogo(true);
                }
            }
        }, 1000);
    }

    function pararCronometro() {
        clearInterval(cronometroInterval);
    }

    function alternarTema() {
        document.body.classList.toggle('dark-mode');
        const temaAtual = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
        localStorage.setItem('temaBatalhaNaval', temaAtual);
        atualizarIconesETema();
    }

    function atualizarIconesETema() {
        const isDark = document.body.classList.contains('dark-mode');
        botaoTema.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
        logoSenac.src = isDark
            ? 'src/img/logo-senac-dark.png'
            : 'src/img/logo-senac.png';
    }

    function carregarTemaSalvo() {
        const temaSalvo = localStorage.getItem('temaBatalhaNaval');
        if (temaSalvo === 'dark') {
            document.body.classList.add('dark-mode');
        }
        atualizarIconesETema();
    }

    function salvarRanking() {
        const nomeJogador = inputNomeJogador.value.trim();
        if (!nomeJogador) {
            alert("Por favor, digite seu nome!");
            return;
        }

        const ranking = JSON.parse(localStorage.getItem('rankingBatalhaNaval')) || [];

        ranking.push({ nome: nomeJogador, pontuacao: pontuacao });
        ranking.sort((a, b) => b.pontuacao - a.pontuacao);
        const top10 = ranking.slice(0, 10);
        localStorage.setItem('rankingBatalhaNaval', JSON.stringify(top10));

        window.location.href = 'ranking.html';
    }

    // --- Event Listeners ---
    botaoPosicionamentoAleatorio.addEventListener('click', iniciarJogo);
    botaoIniciarJogo.addEventListener('click', iniciarJogo);
    botaoTema.addEventListener('click', alternarTema);
    botaoSalvarRanking.addEventListener('click', salvarRanking);

    botaoPause.addEventListener('click', () => {
        if (!fimDeJogo && jogoIniciado) {
            jogoPausado = true;
            modalPause.classList.add('visivel');
        }
    });

    botaoContinuar.addEventListener('click', () => {
        jogoPausado = false;
        modalPause.classList.remove('visivel');
    });

    // LISTENER PARA O BOTÃO DE REINICIAR NO MODAL DE PAUSA
    botaoReiniciarPausado.addEventListener('click', resetarJogo);
    // O listener para 'Menu Principal' foi removido


    // --- Inicialização ---
    criarTabuleiros();
    carregarTemaSalvo();
    areaStatus.classList.add('status-padrao');
});

