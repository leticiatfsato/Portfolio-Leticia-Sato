const botao = document.getElementById("botao-todos");
const projetos = document.querySelectorAll("details");

botao.addEventListener("click", function () {

  const abrir = botao.textContent === "Abrir todos";

  projetos.forEach(function (projeto) {
    projeto.open = abrir;
  });

  botao.textContent = abrir ? "Fechar todos" : "Abrir todos";
});
