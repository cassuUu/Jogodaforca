// Banco de palavras: para incluir outra palavra, adicione-a à lista da categoria desejada.
const bancoPalavras = {
  "Tecnologia": ["chip", "robô", "tablet", "sensor", "internet", "software", "hardware", "computador", "algoritmo", "criptografia", "nuvem", "monitor", "teclado", "celular", "servidor", "processador", "memória", "aplicativo", "roteador", "digitalização", "inovação", "automação", "interface", "conexão", "tecnologia"],
  "Programação": ["php", "java", "código", "classe", "objeto", "função", "variável", "método", "programa", "javascript", "compilador", "biblioteca", "framework", "parâmetro", "algoritmo", "condição", "repetição", "estrutura", "herança", "polimorfismo", "depuração", "consulta", "servidor", "linguagem", "desenvolvedor"],
  "Informática": ["mouse", "arquivo", "pastas", "sistema", "janela", "teclado", "planilha", "navegador", "impressora", "periférico", "formatação", "documento", "atalho", "monitor", "memória", "processador", "armazenamento", "apresentação", "configuração", "digitalização", "conexão", "hardware", "software", "internet", "informática"],
  "Jogos": ["xadrez", "poker", "tetris", "sonic", "minecraft", "fortnite", "roblox", "tabuleiro", "aventura", "estratégia", "corrida", "plataforma", "personagem", "multijogador", "videogame", "controle", "missão", "fase", "desafio", "arcade", "fantasia", "simulador", "campeonato", "exploração", "jogabilidade"],
  "Conhecimentos gerais": ["sol", "lua", "terra", "oceano", "montanha", "planeta", "universo", "história", "geografia", "matemática", "ciência", " cultura", "energia", "gravidade", "continente", "atmosfera", "democracia", "população", "biblioteca", "astronomia", "fotossíntese", "eletricidade", "patrimônio", "civilização", "conhecimento"],
  "Animais": ["cão", "gato", "pato", "rato", "leão", "tigre", "cavalo", "girafa", "macaco", "coelho", "golfinho", "elefante", "borboleta", "tartaruga", "crocodilo", "rinoceronte", "hipopótamo", "ornitorrinco", "tamanduá", "morcego", "avestruz", "capivara", "formiga", "pinguim", "lagartixa"],
  "Frutas": ["uva", "figo", "pera", "maçã", "limão", "banana", "mamão", "melão", "laranja", "abacaxi", "morango", "melancia", "ameixa", "goiaba", "acerola", "tangerina", "jabuticaba", "maracujá", "carambola", "framboesa", "pitanga", "graviola", "pêssego", "cereja", "mexerica"],
  "Países": ["Peru", "Cuba", "Chile", "Brasil", "Japão", "França", "Canadá", "México", "Portugal", "Argentina", "Alemanha", "Colômbia", "Venezuela", "Austrália", "Indonésia", "Moçambique", "Dinamarca", "Paquistão", "Singapura", "Madagascar", "Afeganistão", "Bangladesh", "Luxemburgo", "Cazaquistão", "Liechtenstein"],
  "Profissões": ["ator", "juiz", "guia", "médico", "padeiro", "dentista", "professor", "bombeiro", "jornalista", "engenheiro", "enfermeiro", "programador", "arquiteto", "veterinário", "bibliotecário", "farmacêutico", "desenvolvedor", "administrador", "pesquisador", "carpinteiro", "eletricista", "psicólogo", "cozinheiro", "fotógrafo", "advogado"]
};

const niveis = {
  facil: { nome: "FÁCIL", tentativas: 10, multiplicador: 1, max: 6 },
  medio: { nome: "MÉDIO", tentativas: 8, multiplicador: 2, min: 7, max: 8 },
  dificil: { nome: "DIFÍCIL", tentativas: 6, multiplicador: 3, min: 9 }
};

const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const chaveLocal = "forcaUnamaDados";
const dadosPadrao = { pontos: 0, vitorias: 0, derrotas: 0, recorde: 0, som: true };
let dados = carregarDados();
let palavraAtual = "";
let categoriaAtual = "";
let nivelAtual = "facil";
let tentativasRestantes = 10;
let letrasEscolhidas = [];
let letrasErradas = [];
let pontosPartida = 0;
let partidaFinalizada = false;
let sorteadasNaSessao = {};
let contextoAudio = null;
let avisoTempo = null;

const $ = (id) => document.getElementById(id);

function carregarDados() {
  try {
    const salvo = JSON.parse(localStorage.getItem(chaveLocal));
    return salvo ? { ...dadosPadrao, ...salvo } : { ...dadosPadrao };
  } catch (erro) {
    return { ...dadosPadrao };
  }
}

function salvarDados() {
  localStorage.setItem(chaveLocal, JSON.stringify(dados));
}

function atualizarPlacar() {
  $("menu-pontos").textContent = dados.pontos;
  $("menu-vitorias").textContent = dados.vitorias;
  $("menu-derrotas").textContent = dados.derrotas;
  $("menu-recorde").textContent = dados.recorde;
  document.querySelectorAll(".botao-som").forEach((botao) => {
    botao.textContent = dados.som ? (botao.id === "som-menu" ? "🔊 Som ligado" : "🔊") : (botao.id === "som-menu" ? "🔇 Som desligado" : "🔇");
    botao.setAttribute("aria-pressed", String(dados.som));
  });
}

function normalizar(letra) {
  return letra.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
}

function letrasDaPalavra(palavra) {
  return Array.from(palavra).map(normalizar);
}

function nivelDaPalavra(palavra) {
  const tamanho = Array.from(palavra).length;
  if (tamanho <= 6) return "facil";
  if (tamanho <= 8) return "medio";
  return "dificil";
}

function sortearPalavra() {
  const categoriaEscolhida = $("categoria").value;
  const nivelEscolhido = $("dificuldade").value;
  const categorias = categoriaEscolhida === "Todas" ? Object.keys(bancoPalavras) : [categoriaEscolhida];
  let opcoes = [];

  for (let i = 0; i < categorias.length; i++) {
    const categoria = categorias[i];
    const palavras = bancoPalavras[categoria];
    for (let j = 0; j < palavras.length; j++) {
      const palavra = palavras[j].trim();
      if (palavra && !palavra.includes(" ") && !palavra.includes("-") && nivelDaPalavra(palavra) === nivelEscolhido) {
        opcoes.push({ palavra, categoria });
      }
    }
  }

  if (opcoes.length === 0) {
    mostrarAviso("Não há palavras cadastradas para essa combinação.");
    return null;
  }

  const chave = "sessao_" + nivelEscolhido;
  if (!sorteadasNaSessao[chave]) sorteadasNaSessao[chave] = [];
  let disponiveis = opcoes.filter((item) => !sorteadasNaSessao[chave].includes(item.palavra));

  if (disponiveis.length === 0) {
    sorteadasNaSessao[chave] = [];
    disponiveis = opcoes;
  }

  const escolhida = disponiveis[Math.floor(Math.random() * disponiveis.length)];
  sorteadasNaSessao[chave].push(escolhida.palavra);
  return escolhida;
}

function iniciarPartida() {
  const sorteio = sortearPalavra();
  if (!sorteio) return;

  palavraAtual = sorteio.palavra;
  categoriaAtual = sorteio.categoria;
  nivelAtual = $("dificuldade").value;
  tentativasRestantes = niveis[nivelAtual].tentativas;
  letrasEscolhidas = [];
  letrasErradas = [];
  pontosPartida = 0;
  partidaFinalizada = false;

  $("menu").classList.add("escondido");
  $("jogo").classList.remove("escondido");
  $("tema").textContent = "TEMA: " + categoriaAtual.toLocaleUpperCase("pt-BR");
  $("nivel-atual").textContent = niveis[nivelAtual].nome;
  $("dica-nivel").textContent = "Multiplicador x" + niveis[nivelAtual].multiplicador;
  $("pontos-partida").textContent = "⭐ 0 pontos";
  $("mensagem").textContent = "Boa sorte! Escolha sua primeira letra.";
  $("mensagem").className = "mensagem";
  desenharPalavra();
  montarTeclado();
  atualizarJogo();
  atualizarForca();
}

function desenharPalavra() {
  const area = $("palavra");
  area.innerHTML = "";
  const letrasPalavra = Array.from(palavraAtual);
  for (let i = 0; i < letrasPalavra.length; i++) {
    const span = document.createElement("span");
    const base = normalizar(letrasPalavra[i]);
    span.className = "letra-palavra";
    if (letrasEscolhidas.includes(base) || partidaFinalizada) {
      span.textContent = letrasPalavra[i].toLocaleUpperCase("pt-BR");
      span.classList.add("revelada");
    } else {
      span.textContent = "";
      span.setAttribute("aria-label", "letra oculta");
    }
    area.appendChild(span);
  }
}

function montarTeclado() {
  const teclado = $("teclado");
  teclado.innerHTML = "";
  for (let i = 0; i < letras.length; i++) {
    const letra = letras[i];
    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = letra;
    botao.className = "tecla";
    botao.dataset.letra = letra;
    botao.addEventListener("click", () => escolherLetra(letra));
    teclado.appendChild(botao);
  }
}

function escolherLetra(letra) {
  if (partidaFinalizada || !letras.includes(letra) || letrasEscolhidas.includes(letra)) return;
  letrasEscolhidas.push(letra);

  const letrasCorretas = letrasDaPalavra(palavraAtual);
  if (letrasCorretas.includes(letra)) {
    tocarSom("acerto");
    $("mensagem").textContent = "Muito bem! Essa letra faz parte da palavra. ✨";
    $("mensagem").className = "mensagem sucesso";
    desenharPalavra();
    if (letrasCorretas.every((item) => letrasEscolhidas.includes(item))) {
      finalizarPartida(true);
    }
  } else {
    letrasErradas.push(letra);
    tentativasRestantes--;
    tocarSom("erro");
    $("mensagem").textContent = tentativasRestantes <= 2 ? "Cuidado! Poucas tentativas restantes! ⚠️" : "Não foi dessa vez. Continue tentando!";
    $("mensagem").className = tentativasRestantes <= 2 ? "mensagem perigo" : "mensagem erro";
    atualizarForca();
    if (tentativasRestantes <= 0) finalizarPartida(false);
  }
  atualizarJogo();
}

function atualizarJogo() {
  $("restantes").textContent = tentativasRestantes;
  $("erros-lista").textContent = letrasErradas.length ? letrasErradas.join(", ") : "Nenhuma";
  $("pontos-partida").textContent = "⭐ " + pontosPartida + " pontos";
  const total = niveis[nivelAtual].tentativas;
  const porcentagem = (tentativasRestantes / total) * 100;
  $("barra-vida-preenchida").style.width = porcentagem + "%";
  $("barra-vida-preenchida").style.background = porcentagem <= 30 ? "var(--vermelho)" : porcentagem <= 60 ? "#ffd36b" : "linear-gradient(90deg, var(--verde), #e8d66b)";

  document.querySelectorAll(".tecla").forEach((botao) => {
    const letra = botao.dataset.letra;
    botao.disabled = letrasEscolhidas.includes(letra) || partidaFinalizada;
    if (letrasEscolhidas.includes(letra)) {
      const existe = letrasDaPalavra(palavraAtual).includes(letra);
      botao.classList.add(existe ? "certa" : "errada");
    }
  });
}

function atualizarForca() {
  const totalErros = niveis[nivelAtual].tentativas - tentativasRestantes;
  const partes = document.querySelectorAll(".parte");
  partes.forEach((parte) => {
    const numero = Number(parte.dataset.parte);
    // A quantidade de partes acompanha os erros; no nível fácil o desenho chega a dez partes.
    const limite = Math.ceil((totalErros / niveis[nivelAtual].tentativas) * 10);
    parte.classList.toggle("visivel", numero <= limite);
  });
}

function finalizarPartida(venceu) {
  if (partidaFinalizada) return;
  partidaFinalizada = true;

  if (venceu) {
    pontosPartida = (10 + tentativasRestantes * 2) * niveis[nivelAtual].multiplicador;
    dados.pontos += pontosPartida;
    dados.vitorias++;
    if (dados.pontos > dados.recorde) dados.recorde = dados.pontos;
    $("icone-fim").textContent = "🏆";
    $("titulo-fim").textContent = "Você venceu!";
    $("texto-fim").textContent = "Parabéns! Você descobriu a palavra " + palavraAtual.toLocaleUpperCase("pt-BR") + ".";
    $("ganho-fim").textContent = "+" + pontosPartida + " pontos";
    $("mensagem").textContent = "Palavra descoberta! Excelente trabalho! 🎉";
    $("mensagem").className = "mensagem sucesso";
    tocarSom("vitoria");
  } else {
    dados.derrotas++;
    $("icone-fim").textContent = "💡";
    $("titulo-fim").textContent = "Fim das tentativas!";
    $("texto-fim").textContent = "A palavra era " + palavraAtual.toLocaleUpperCase("pt-BR") + ". Na próxima você consegue!";
    $("ganho-fim").textContent = "Continue praticando!";
    $("mensagem").textContent = "As tentativas acabaram. A palavra foi revelada.";
    $("mensagem").className = "mensagem erro";
    tocarSom("derrota");
  }

  desenharPalavra();
  atualizarJogo();
  salvarDados();
  atualizarPlacar();
  setTimeout(() => $("modal-fim").classList.remove("escondido"), 450);
}

function abrirRegras() {
  $("modal-regras").classList.remove("escondido");
}

function fecharRegras() {
  $("modal-regras").classList.add("escondido");
}

function alternarSom() {
  dados.som = !dados.som;
  salvarDados();
  atualizarPlacar();
  mostrarAviso(dados.som ? "Efeitos sonoros ligados." : "Efeitos sonoros desligados.");
}

function tocarSom(tipo) {
  if (!dados.som) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!contextoAudio) contextoAudio = new AudioContextClass();
    if (contextoAudio.state === "suspended") contextoAudio.resume();

    const sequencias = {
      acerto: [660, 880],
      erro: [220],
      vitoria: [523, 659, 784],
      derrota: [330, 247]
    };
    const notas = sequencias[tipo] || [440];
    notas.forEach((frequencia, indice) => {
      const oscilador = contextoAudio.createOscillator();
      const ganho = contextoAudio.createGain();
      oscilador.type = "sine";
      oscilador.frequency.value = frequencia;
      ganho.gain.setValueAtTime(0.0001, contextoAudio.currentTime + indice * 0.13);
      ganho.gain.exponentialRampToValueAtTime(0.12, contextoAudio.currentTime + indice * 0.13 + 0.02);
      ganho.gain.exponentialRampToValueAtTime(0.0001, contextoAudio.currentTime + indice * 0.13 + 0.18);
      oscilador.connect(ganho);
      ganho.connect(contextoAudio.destination);
      oscilador.start(contextoAudio.currentTime + indice * 0.13);
      oscilador.stop(contextoAudio.currentTime + indice * 0.13 + 0.2);
    });
  } catch (erro) {
    // O jogo continua normalmente se o navegador não liberar áudio.
  }
}

function mostrarAviso(texto) {
  const aviso = $("aviso");
  aviso.textContent = texto;
  aviso.classList.add("mostrar");
  clearTimeout(avisoTempo);
  avisoTempo = setTimeout(() => aviso.classList.remove("mostrar"), 2500);
}

function voltarMenu() {
  $("modal-fim").classList.add("escondido");
  $("jogo").classList.add("escondido");
  $("menu").classList.remove("escondido");
  atualizarPlacar();
}

function zerarPlacar() {
  const confirmou = confirm("Tem certeza de que deseja zerar pontos, vitórias, derrotas e recorde?");
  if (!confirmou) return;
  const somAtual = dados.som;
  dados = { ...dadosPadrao, som: somAtual };
  salvarDados();
  atualizarPlacar();
  mostrarAviso("Placar zerado com sucesso.");
}

function tratarTeclado(evento) {
  if (!$("modal-regras").classList.contains("escondido")) return;
  if (!$("modal-fim").classList.contains("escondido")) return;
  if ($("jogo").classList.contains("escondido")) return;

  const tecla = evento.key;
  if (tecla.length === 1 && /^[a-zA-ZÀ-ÿ]$/.test(tecla)) {
    evento.preventDefault();
    escolherLetra(normalizar(tecla));
  }
}

$("iniciar").addEventListener("click", iniciarPartida);
$("abrir-regras-menu").addEventListener("click", abrirRegras);
$("abrir-regras-jogo").addEventListener("click", abrirRegras);
$("entendi").addEventListener("click", fecharRegras);
document.querySelector("[data-fechar-regras]").addEventListener("click", fecharRegras);
$("modal-regras").addEventListener("click", (evento) => {
  if (evento.target === $("modal-regras")) fecharRegras();
});
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    fecharRegras();
    return;
  }
  tratarTeclado(evento);
});
$("som-menu").addEventListener("click", alternarSom);
$("som-jogo").addEventListener("click", alternarSom);
$("zerar").addEventListener("click", zerarPlacar);
$("voltar-menu").addEventListener("click", voltarMenu);
$("fim-menu").addEventListener("click", voltarMenu);
$("jogar-novamente").addEventListener("click", () => {
  $("modal-fim").classList.add("escondido");
  iniciarPartida();
});

atualizarPlacar();
