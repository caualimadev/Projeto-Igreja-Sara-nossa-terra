(function () {
  'use strict';

  var tela = document.getElementById('view-raiox');
  var botao = document.getElementById('baixar-raiox');

  function baixarPDF() {
    var pdf = new window.jspdf.jsPDF({ orientation: 'landscape' });
    var titulo = tela.querySelector('h1').textContent.trim();
    var resumo = Array.from(tela.querySelector('.card .grid').children);
    var tabela = tela.querySelector('table');
    var larguras = [13, 64, 43, 48, 55, 46];
    var margem = 14;
    var limite = pdf.internal.pageSize.getHeight() - margem;
    var y = margem;

    pdf.setProperties({ title: titulo });
    pdf.setFontSize(18);
    pdf.text(titulo, margem, y + 5);
    y += 14;
    pdf.setFontSize(11);
    pdf.text('Dados demonstrativos', margem, y);
    y += 6;
    resumo.forEach(function (campo) {
      var rotulo = campo.firstElementChild.textContent.trim();
      var valor = campo.lastElementChild.textContent.trim();
      pdf.text(rotulo + ': ' + valor, margem, y);
      y += 6;
    });
    y += 3;

    function prepararLinha(linha, cabecalho) {
      pdf.setFont('helvetica', cabecalho ? 'bold' : 'normal');
      return Array.from(linha.cells, function (celula, coluna) {
        return pdf.splitTextToSize(celula.textContent.trim(), larguras[coluna] - 4);
      });
    }

    function alturaLinha(colunas) {
      return Math.max.apply(null, colunas.map(function (linhas) {
        return linhas.length;
      })) * 5 + 3;
    }

    function desenharLinha(colunas, cabecalho) {
      var altura = alturaLinha(colunas);
      var x = margem;
      pdf.setFont('helvetica', cabecalho ? 'bold' : 'normal');
      pdf.setFillColor(240, 240, 240);
      pdf.setDrawColor(190);
      colunas.forEach(function (linhas, coluna) {
        pdf.rect(x, y, larguras[coluna], altura, cabecalho ? 'FD' : 'S');
        pdf.text(linhas, x + 2, y + 5);
        x += larguras[coluna];
      });
      y += altura;
    }

    var cabecalho = prepararLinha(tabela.rows[0], true);
    desenharLinha(cabecalho, true);
    Array.from(tabela.rows).slice(1).forEach(function (linha) {
      var colunas = prepararLinha(linha, false);
      if (y + alturaLinha(colunas) > limite) {
        pdf.addPage();
        y = margem;
        desenharLinha(cabecalho, true);
      }
      desenharLinha(colunas, false);
    });

    pdf.save('raio-x-mensal.pdf');
  }

  botao.addEventListener('click', function () {
    try {
      baixarPDF();
    } catch (erro) {
      console.error('Falha ao exportar o Raio X:', erro);
      alert('Não foi possível gerar o PDF do Raio X. Recarregue a página e tente novamente.');
    }
  });
})();
