(function () {
  'use strict';

  var formulario = document.getElementById('form-encontro');
  var data = document.getElementById('encontro-data');
  var presentes = document.getElementById('encontro-presentes');
  var observacoes = document.getElementById('encontro-obs');
  var salvar = formulario.querySelector('button[type="submit"]');
  var cancelar = document.getElementById('cancelar-encontro');
  var abrir = document.getElementById('novo-encontro');
  var lista = document.getElementById('encontros-lista');
  var status = document.getElementById('encontros-status');
  var retorno = document.getElementById('encontro-retorno');
  var consultaAtual = 0;

  async function carregarEncontros() {
    var consulta = ++consultaAtual;
    status.hidden = false;
    status.textContent = 'Carregando encontros…';
    try {
      var encontros = await SaraAPI.encontros.listar();
      if (consulta !== consultaAtual) return;
      lista.replaceChildren();
      encontros.forEach(function (encontro) {
        var linha = lista.insertRow();
        [SaraUtil.dataParaBR(encontro.data), encontro.totalPresentes, encontro.observacoes || '—']
          .forEach(function (valor) {
            linha.insertCell().textContent = valor;
          });
      });
      status.hidden = encontros.length > 0;
      status.textContent = 'Nenhum encontro registrado.';
    } catch (erro) {
      if (consulta === consultaAtual) status.textContent = 'Falha ao carregar os encontros. ' + erro.message;
    }
  }

  function fecharFormulario() {
    formulario.reset();
    formulario.hidden = true;
    abrir.focus();
  }

  abrir.addEventListener('click', function () {
    retorno.hidden = true;
    formulario.hidden = false;
    data.focus();
  });
  cancelar.addEventListener('click', function () {
    retorno.hidden = true;
    fecharFormulario();
  });
  document.querySelector('[data-target="celula12"]').addEventListener('click', carregarEncontros);

  formulario.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    if (salvar.disabled || !formulario.reportValidity()) return;
    salvar.disabled = true;
    cancelar.disabled = true;
    retorno.hidden = true;

    try {
      await SaraAPI.encontros.criar({
        data: data.value,
        totalPresentes: presentes.valueAsNumber,
        observacoes: observacoes.value.trim()
      });
      fecharFormulario();
      retorno.textContent = 'Encontro registrado com sucesso.';
      await carregarEncontros();
    } catch (erro) {
      retorno.textContent = 'Falha ao registrar o encontro. ' + erro.message;
    } finally {
      retorno.hidden = false;
      salvar.disabled = false;
      cancelar.disabled = false;
    }
  });
})();
