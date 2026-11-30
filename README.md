# Sistema Sara

O Sistema Sara reúne as atividades da secretaria da Igreja Sara Nossa Terra. A equipe pode cadastrar membros e células, registrar presenças em cultos e encontros, organizar eventos e acompanhar os registros pelo Painel geral.

## Usar o aplicativo

1. Abra o arquivo do seu sistema na pasta **Aplicativo Sara**. [Windows x64](<Aplicativo Sara/Sistema Sara - Windows.exe>) · [Linux x86-64](<Aplicativo Sara/Sistema Sara - Linux>)
2. Aguarde a abertura do **Painel geral** no navegador padrão. Na primeira execução, o aplicativo prepara os componentes e cria o banco de dados local.
3. Use o menu lateral para escolher o módulo. Os cadastros feitos nesse computador aparecem nas próximas aberturas com o mesmo usuário.

Os executáveis incluem o Java, o servidor e o banco H2. A versão para Linux foi validada com cadastro e reabertura. O conteúdo do executável para Windows foi conferido e o teste de abertura em Windows está pendente.

## Funcionalidades

| Área | O que você pode fazer |
| --- | --- |
| Painel geral | Consultar indicadores dos cadastros, frequência recente de cultos e próximos eventos. Exportar os dados do painel em CSV. |
| Membros e células | Cadastrar, editar e excluir registros. Indicar líder, co-líder e anfitrião de cada célula. |
| Célula de 12 | Registrar a data, o total de presentes e observações sobre um encontro. Consultar o histórico. |
| Frequência de cultos | Lançar a presença por data e dia da semana e consultar os últimos registros. |
| Ficha de conversão | Registrar novos convertidos, reconciliações e visitantes. Consultar e editar as fichas. |
| Eventos | Cadastrar eventos com nome, datas, local, descrição e valor de inscrição. |
| Raio X mensal | Consultar um exemplo de relatório por célula e exportá-lo em PDF ou CSV. |

As telas **Parceiros de Deus**, **Acompanhamento** e **Instituto de Vencedores** ainda usam informações de exemplo. O Raio X mensal também usa dados demonstrativos.

## Onde ficam os cadastros

A edição de um clique guarda o banco `cadastros.mv.db` no perfil do usuário do computador. Cada perfil tem seu próprio banco local.

| Sistema | Pasta de dados |
| --- | --- |
| Windows | `%LOCALAPPDATA%\Sistema Sara\Dados` |
| Linux | `~/.local/share/sistema-sara/dados` ou `$XDG_DATA_HOME/sistema-sara/dados` |

O arquivo `sara.log` fica na mesma pasta e pode ajudar a identificar falhas na abertura. A instalação começa com um banco vazio. Cadastros do ambiente de desenvolvimento ficam no MySQL usado por esse ambiente.

## Desenvolvimento local

O backend usa **Java 17**, **Spring Boot**, **Spring Data JPA** e **Maven**. A interface usa **HTML, CSS e JavaScript**. As exportações em PDF usam **jsPDF**.

1. Inicie o MySQL e configure a conexão em [application.properties](src/main/resources/application.properties). A configuração padrão aponta para o banco `sara_db` na porta `3306`. Use as credenciais do seu ambiente.
2. Na pasta que contém o `pom.xml`, inicie o backend.

   ```sh
   ./mvnw spring-boot:run
   ```

   No Windows, use `mvnw.cmd spring-boot:run`. A API fica disponível em `http://localhost:8080/api`.

3. Abra [frontend/index.html](frontend/index.html) no navegador e clique em **Entrar**. A tela de entrada do ambiente de desenvolvimento é demonstrativa.

### Estrutura do código

| Caminho | Conteúdo |
| --- | --- |
| [frontend/](frontend/) | Interface, integração com a API e exportações. |
| [src/main/java/](src/main/java/) | API, regras de cadastro e acesso ao banco. |
| [src/main/resources/](src/main/resources/) | Configuração do MySQL e do perfil de execução local com H2. |
| [desktop/](desktop/) | Inicializadores para Windows e Linux e script de empacotamento. |

### Gerar novos executáveis

Em um Linux x86-64, use **JDK 21**, **Python 3.11 ou superior**, um compilador C e **NSIS**. Tenha também um **JRE 21 para Windows x64** em formato ZIP. Na pasta que contém o `pom.xml`, execute:

```sh
./mvnw -Pdesktop -Dmaven.test.skip=true package
python3 desktop/empacotar.py \
  --jdk "$JAVA_HOME" \
  --jre-windows /caminho/jre-windows-x64.zip \
  --saida "Aplicativo Sara"
```

A pasta de saída recebe um arquivo para cada sistema. Use o executável correspondente para distribuir o aplicativo.
