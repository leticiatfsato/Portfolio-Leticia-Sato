const CORES = ["#ff4f9a", "#ff7ab6", "#f7689f"];
const VOLTA = Math.PI * 2; 

function aleatorio(min, max) {
  return Math.random() * (max - min) + min;
}
function xy(angulo, distancia) {
  return [Math.cos(angulo) * distancia, Math.sin(angulo) * distancia];
}

function txt(ponto) {
  return ponto[0].toFixed(1) + " " + ponto[1].toFixed(1);
}

function polar(angulo, distancia) {
  return txt(xy(angulo, distancia));
}

function suave(pontos) {
  const n = pontos.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = pontos[i];
    const b = pontos[(i + 1) % n];
    if (i === 0) {
      const ultimo = pontos[n - 1];
      d += "M" + txt([(ultimo[0] + a[0]) / 2, (ultimo[1] + a[1]) / 2]);
    }
    d += "Q" + txt(a) + " " + txt([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
  }
  return d + "Z";
}

function bolinha(centro, raio) {
  const pontos = [];
  for (let i = 0; i < 8; i++) {
    const p = xy((i / 8) * VOLTA, raio * aleatorio(0.75, 1.25));
    pontos.push([p[0] + centro[0], p[1] + centro[1]]);
  }
  return suave(pontos);
}

function corpo(a, b, giro) {
  const f1 = aleatorio(0, VOLTA);
  const f2 = aleatorio(0, VOLTA);
  const f3 = aleatorio(0, VOLTA);
  const raio = function (angulo) {
    const rel = angulo - giro;
    const elipse = (a * b) / Math.sqrt(Math.pow(b * Math.cos(rel), 2) + Math.pow(a * Math.sin(rel), 2));
    return elipse * (1 + 0.12 * Math.sin(2 * angulo + f1) + 0.09 * Math.sin(3 * angulo + f2) + 0.06 * Math.sin(5 * angulo + f3));
  };
  const pontos = [];
  for (let i = 0; i < 24; i++) {
    const angulo = (i / 24) * VOLTA;
    pontos.push(xy(angulo, raio(angulo) * aleatorio(0.95, 1.05)));
  }
  return { d: suave(pontos), raio: raio };
}

function ponta(c, angulo, abertura, comprimento) {
  const borda = c.raio(angulo);
  const alcance = Math.min(comprimento, 98 - borda);
  if (alcance < 3) return "";
  return "M" + polar(angulo - abertura, borda - 5) +
         "L" + polar(angulo, borda + alcance) +
         "L" + polar(angulo + abertura, borda - 5) + "Z";
}
function voo(x, y) {
  return ' style="--x:' + x.toFixed(1) + "px;--y:" + y.toFixed(1) + "px;animation-delay:" +
         aleatorio(0.03, 0.25).toFixed(2) + 's"';
}

function gota(cx, cy, raio) {
  return '<circle class="gota" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + raio.toFixed(1) + '"' + voo(cx, cy) + "/>";
}

function cometa(angulo, distancia, raio, cauda) {
  const c = xy(angulo, distancia);
  const lado = xy(angulo + Math.PI / 2, raio * 0.9);
  const fim = xy(angulo, distancia - cauda);
  const estilo = voo(c[0], c[1]);
  return '<circle class="gota" cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="' + raio.toFixed(1) + '"' + estilo + "/>" +
         '<path class="gota" d="M' + txt([c[0] + lado[0], c[1] + lado[1]]) + "L" + txt(fim) +
         "L" + txt([c[0] - lado[0], c[1] - lado[1]]) + 'Z"' + estilo + "/>";
}

function traco(angulo, inicio, comprimento) {
  const meio = xy(angulo, inicio + comprimento / 2);
  return '<path class="gota traco" d="M' + polar(angulo, inicio) + "L" + polar(angulo, inicio + comprimento) + '"' + voo(meio[0], meio[1]) + "/>";
}

function pontinhos(quantidade, direcao, abertura, minimo, maximo) {
  let g = "";
  for (let i = 0; i < quantidade; i++) {
    const p = xy(direcao + aleatorio(-abertura, abertura), aleatorio(minimo, maximo));
    g += gota(p[0], p[1], Math.random() < 0.15 ? aleatorio(2.5, 4) : aleatorio(0.6, 1.8));
  }
  return g;
}

function escorrer(x, y, largura, comprimento) {
  const alcance = Math.min(comprimento, 94 - y - largura);
  if (alcance < 8) return "";
  const formato = [
    [x - largura / 2, y], [x - largura * 0.3, y + alcance * 0.6], [x - largura * 0.6, y + alcance],
    [x, y + alcance + largura * 0.6], [x + largura * 0.6, y + alcance],
    [x + largura * 0.3, y + alcance * 0.6], [x + largura / 2, y]
  ];
  return '<path class="escorre" d="' + suave(formato) + '" style="animation-delay:' + aleatorio(0.4, 1).toFixed(2) + 's"/>';
}

function escorrerDoCorpo(c, quantidade) {
  let escorridos = "";
  for (let i = 0; i < quantidade; i++) {
    const angulo = aleatorio(0.2 * Math.PI, 0.8 * Math.PI);
    const origem = xy(angulo, c.raio(angulo) - 6);
    escorridos += escorrer(origem[0], origem[1], aleatorio(3.5, 8), aleatorio(16, 55));
  }
  return escorridos;
}

function tipoExplosao() {
  const tamanho = aleatorio(28, 46);
  const c = corpo(tamanho, tamanho * aleatorio(0.8, 1), aleatorio(0, VOLTA));
  let d = c.d;
  let g = "";
  const finas = Math.round(aleatorio(10, 26));
  for (let i = 0; i < finas; i++) d += ponta(c, aleatorio(0, VOLTA), aleatorio(0.018, 0.05), 4 + Math.pow(Math.random(), 2.2) * 34);
  const grossas = Math.round(aleatorio(0, 3));
  for (let i = 0; i < grossas; i++) d += ponta(c, aleatorio(0, VOLTA), aleatorio(0.07, 0.14), aleatorio(30, 52));
  const longas = Math.round(aleatorio(1, 3));
  for (let i = 0; i < longas; i++) d += ponta(c, aleatorio(0, VOLTA), aleatorio(0.02, 0.035), aleatorio(60, 78));
  const tracos = Math.round(aleatorio(3, 7));
  for (let i = 0; i < tracos; i++) g += traco(aleatorio(0, VOLTA), aleatorio(62, 84), aleatorio(5, 12));
  g += pontinhos(Math.round(aleatorio(6, 12)), 0, Math.PI, 66, 98);
  return { d: d, g: g, escorridos: escorrerDoCorpo(c, Math.round(aleatorio(2, 4))) };
}

function tipoArremesso() {
  const direcao = aleatorio(0, VOLTA);
  const c = corpo(aleatorio(32, 42), aleatorio(14, 22), direcao);
  let d = c.d;
  let g = "";
  const riscos = Math.round(aleatorio(6, 9));
  for (let i = 0; i < riscos; i++) d += ponta(c, direcao + aleatorio(-0.5, 0.5), aleatorio(0.02, 0.07), aleatorio(25, 70));
  const curtas = Math.round(aleatorio(5, 9));
  for (let i = 0; i < curtas; i++) d += ponta(c, aleatorio(0, VOLTA), aleatorio(0.02, 0.05), aleatorio(4, 14));
  const cometas = Math.round(aleatorio(4, 7));
  for (let i = 0; i < cometas; i++) g += cometa(direcao + aleatorio(-0.45, 0.45), aleatorio(60, 96), aleatorio(1.5, 4), aleatorio(5, 12));
  g += pontinhos(Math.round(aleatorio(8, 14)), direcao, 0.6, 55, 98);
  return { d: d, g: g, escorridos: escorrerDoCorpo(c, Math.round(aleatorio(2, 4))) };
}

function tipoPoca() {
  const c = corpo(aleatorio(40, 52), aleatorio(18, 28), aleatorio(-0.25, 0.25));
  let d = c.d;
  let g = "";
  const curtas = Math.round(aleatorio(8, 14));
  for (let i = 0; i < curtas; i++) d += ponta(c, aleatorio(0, VOLTA), aleatorio(0.02, 0.05), aleatorio(3, 16));
  const escorridos = escorrerDoCorpo(c, Math.round(aleatorio(4, 6)));
  g += pontinhos(Math.round(aleatorio(4, 8)), Math.PI / 2, 1.3, 58, 96);
  return { d: d, g: g, escorridos: escorridos };
}

function tipoChuva() {
  const direcao = aleatorio(0, VOLTA);
  let d = "";
  let g = "";
  let escorridos = "";
  const grandes = Math.round(aleatorio(4, 7));
  for (let i = 0; i < grandes; i++) {
    const distancia = aleatorio(6, 70);
    const centro = xy(direcao + aleatorio(-0.9, 0.9), distancia);
    const raio = aleatorio(6, 17) * (1.15 - distancia / 100);
    d += bolinha(centro, raio);
    
    if (Math.random() < 0.7) escorridos += escorrer(centro[0], centro[1] + raio * 0.7, Math.max(3, raio * 0.4), aleatorio(10, 40));
  }
  const cometas = Math.round(aleatorio(3, 5));
  for (let i = 0; i < cometas; i++) g += cometa(direcao + aleatorio(-0.8, 0.8), aleatorio(45, 92), aleatorio(2, 5), aleatorio(8, 16));
  g += pontinhos(Math.round(aleatorio(18, 28)), direcao, 1.1, 25, 98);
  return { d: d, g: g, escorridos: escorridos };
}

function tipoManchas() {
  let d = "";
  let g = "";
  let escorridos = "";
  const quantidade = Math.round(aleatorio(3, 5));
  for (let i = 0; i < quantidade; i++) {
    const centro = xy(aleatorio(0, VOLTA), aleatorio(0, 30));
    const raio = aleatorio(13, 26);
    d += bolinha(centro, raio);
    if (Math.random() < 0.6) escorridos += escorrer(centro[0] + aleatorio(-raio * 0.4, raio * 0.4), centro[1] + raio * 0.7, Math.max(3.5, raio * 0.3), aleatorio(14, 50));
  }
  const cometas = Math.round(aleatorio(3, 5));
  for (let i = 0; i < cometas; i++) g += cometa(aleatorio(0, VOLTA), aleatorio(55, 92), aleatorio(1.5, 4), aleatorio(6, 14));
  g += pontinhos(Math.round(aleatorio(8, 14)), 0, Math.PI, 60, 98);
  return { d: d, g: g, escorridos: escorridos };
}

const TIPOS = [tipoExplosao, tipoArremesso, tipoPoca, tipoChuva, tipoManchas];

function criarRespingo(x, y, tamanho, some, tipo) {
  const escolhido = tipo === undefined ? Math.floor(Math.random() * TIPOS.length) : tipo % TIPOS.length;
  const forma = TIPOS[escolhido]();

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "-105 -105 210 210");
  svg.setAttribute("class", "respingo");
  svg.setAttribute("aria-hidden", "true");
  svg.style.color = CORES[Math.floor(Math.random() * CORES.length)];
  svg.style.width = tamanho + "px";
  svg.style.left = x - tamanho / 2 + "px";
  svg.style.top = y - tamanho / 2 + "px";
  svg.innerHTML = '<g class="mancha"><path d="' + forma.d + '"/></g>' + (forma.escorridos || "") + forma.g;
  camada.appendChild(svg);

  if (some) {
    setTimeout(function () {
      svg.classList.add("some");
      setTimeout(function () { svg.remove(); }, 1600);
    }, 5000);
  }
}
document.body.insertAdjacentHTML("beforeend",
  '<svg width="0" height="0" aria-hidden="true" style="position:absolute">' +
  '<filter id="aquarela" x="-10%" y="-10%" width="120%" height="120%">' +
  '<feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="3" result="ruido"/>' +
  '<feDisplacementMap in="SourceGraphic" in2="ruido" scale="6" xChannelSelector="R" yChannelSelector="G"/>' +
  '</filter></svg>');

const camada = document.createElement("div");
camada.className = "respingos";
document.body.appendChild(camada);

const escala = Math.min(1, window.innerWidth / 900);

const naPaginaInicial = document.querySelector(".inicio") !== null;
const iniciais = naPaginaInicial
  ? [[0.15, 0.36, 270], [0.86, 0.6, 310], [0.74, 0.13, 160], [0.1, 0.86, 180]]
  : [[0.93, 0.1, 180], [0.05, 0.9, 210]];

const primeiroTipo = Math.floor(Math.random() * TIPOS.length);

iniciais.forEach(function (info, i) {
  setTimeout(function () {
    criarRespingo(window.innerWidth * info[0], window.innerHeight * info[1], info[2] * escala, false, primeiroTipo + i);
  }, 300 + i * 350);
});

document.addEventListener("click", function (evento) {
  if (evento.target.closest("a, button, summary")) return;
  criarRespingo(evento.clientX, evento.clientY, aleatorio(130, 230) * escala, true);
});


const botao = document.getElementById("botao-todos");

if (botao) {
  const projetos = document.querySelectorAll("details");

  botao.addEventListener("click", function () 
    const abrir = botao.textContent === "Abrir todos";

    projetos.forEach(function (projeto) {
      projeto.open = abrir;
    });

    botao.textContent = abrir ? "Fechar todos" : "Abrir todos";
  });
}
