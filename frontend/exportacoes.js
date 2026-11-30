(function () {
  'use strict';

  function texto(elemento) {
    return elemento.textContent.trim().replace(/\s+/g, ' ');
  }

  function lerTabela(tabela) {
    return Array.from(tabela.rows, function (linha) {
      return Array.from(linha.cells, texto);
    });
  }

  function campoCSV(valor) {
    var campo = String(valor);
    // Impede que textos sejam interpretados como fórmulas ao abrir a planilha.
    if (/^\s*[=+@-]/.test(campo)) campo = "'" + campo;
    return '"' + campo.replace(/"/g, '""') + '"';
  }

  function baixarCSV(nome, linhas) {
    var csv = linhas.map(function (linha) {
      return linha.map(campoCSV).join(';');
    }).join('\r\n');
    var url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    var link = document.createElement('a');
    link.href = url;
    link.download = nome;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Dá ao navegador tempo para iniciar a leitura do arquivo.
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  document.getElementById('exportar-painel').addEventListener('click', function () {
    var painel = document.getElementById('view-dashboard');
    var linhas = [
      ['Seção', 'Item', 'Valor', 'Detalhes', 'Data'],
      ['Relatório', 'Painel geral', texto(painel.querySelector('.sub')), '', '']
    ];
    var status = texto(painel.querySelector('#painel-status'));
    if (status) linhas.push(['Relatório', 'Disponibilidade', '', status, '']);
    painel.querySelectorAll('.kpi').forEach(function (card) {
      linhas.push(['Indicadores', texto(card.querySelector('.label')),
        texto(card.querySelector('.value')), texto(card.querySelector('.delta')), '']);
    });
    painel.querySelectorAll('#painel-frequencia .bar-group').forEach(function (culto) {
      linhas.push(['Frequência de cultos', texto(culto.querySelector('.painel-culto-tipo')),
        texto(culto.querySelector('strong')), 'Presentes', texto(culto.querySelector('.painel-culto-data'))]);
    });
    lerTabela(painel.querySelector('#painel-cadastros')).slice(1).forEach(function (registro) {
      linhas.push(['Cadastros recentes', registro[1], '', registro[0], registro[2]]);
    });
    lerTabela(painel.querySelector('#painel-eventos')).slice(1).forEach(function (evento) {
      linhas.push(['Próximos eventos', evento[0], '', evento[1], evento[2]]);
    });
    baixarCSV('painel-geral.csv', linhas);
  });

  document.getElementById('exportar-raiox').addEventListener('click', function () {
    var tela = document.getElementById('view-raiox');
    var tabela = lerTabela(tela.querySelector('table'));
    var resumo = Array.from(tela.querySelector('.card .grid').children);
    var rotulos = resumo.map(function (campo) { return texto(campo.firstElementChild); });
    var valores = resumo.map(function (campo) { return texto(campo.lastElementChild); });
    var linhas = [['Dados'].concat(rotulos, tabela[0])];
    tabela.slice(1).forEach(function (linha) {
      linhas.push(['Demonstrativos'].concat(valores, linha));
    });
    baixarCSV('raio-x-mensal.csv', linhas);
  });
})();
