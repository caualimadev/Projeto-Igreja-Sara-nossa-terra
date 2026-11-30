package com.igrejasara.sarabackend;

import java.awt.Desktop;
import java.awt.GraphicsEnvironment;
import java.io.IOException;
import java.net.HttpURLConnection;
import java.net.URI;
import java.nio.channels.FileChannel;
import java.nio.channels.FileLock;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.time.Duration;
import java.util.concurrent.CountDownLatch;
import javax.swing.JOptionPane;
import javax.swing.JDialog;
import javax.swing.SwingUtilities;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.event.ContextClosedEvent;

final class AplicativoLocal {
    private static final Path PORTA = Path.of("porta.local");

    static void abrir() {
        JDialog[] aviso = new JDialog[1];
        // Os inicializadores usam a pasta privada de dados como diretório de trabalho.
        try (FileChannel canal = FileChannel.open(Path.of("sara.lock"),
                StandardOpenOption.CREATE, StandardOpenOption.WRITE);
             FileLock trava = canal.tryLock()) {
            if (!GraphicsEnvironment.isHeadless() && (System.getenv("DISPLAY") != null
                    || System.getProperty("os.name").startsWith("Windows"))) {
                SwingUtilities.invokeAndWait(() -> {
                    var mensagem = new JOptionPane("Abrindo o Sistema Sara…", JOptionPane.INFORMATION_MESSAGE,
                            JOptionPane.DEFAULT_OPTION, null, new Object[0]);
                    aviso[0] = mensagem.createDialog("Sistema Sara");
                    aviso[0].setModal(false);
                    aviso[0].setVisible(true);
                });
            }
            if (trava == null) {
                abrirNavegador(aguardarInstancia());
                return;
            }
            Files.deleteIfExists(PORTA);
            try (var contexto = SpringApplication.run(SarabackendApplication.class,
                    "--spring.profiles.active=desktop", "--spring.config.location=classpath:/")) {
                int porta = ((WebServerApplicationContext) contexto).getWebServer().getPort();
                var encerrado = new CountDownLatch(1);
                contexto.addApplicationListener(evento -> {
                    if (evento instanceof ContextClosedEvent) encerrado.countDown();
                });
                Files.writeString(PORTA, Integer.toString(porta));
                abrirNavegador(endereco(porta));
                fecharAviso(aviso[0]);
                encerrado.await();
            } finally {
                Files.deleteIfExists(PORTA);
            }
        } catch (Exception erro) {
            erro.printStackTrace();
            fecharAviso(aviso[0]);
            JOptionPane.showMessageDialog(null, "Não foi possível abrir o Sistema Sara.\n" +
                    "Consulte o arquivo de diagnóstico em " + Path.of("sara.log").toAbsolutePath(),
                    "Sistema Sara", JOptionPane.ERROR_MESSAGE);
        } finally {
            fecharAviso(aviso[0]);
        }
    }

    private static void fecharAviso(JDialog aviso) {
        if (aviso != null) SwingUtilities.invokeLater(aviso::dispose);
    }

    private static URI endereco(int porta) {
        return URI.create("http://127.0.0.1:" + porta + "/aplicativo/");
    }

    private static URI aguardarInstancia() throws Exception {
        long inicio = System.nanoTime();
        while (System.nanoTime() - inicio < Duration.ofMinutes(2).toNanos()) {
            try {
                URI url = endereco(Integer.parseInt(Files.readString(PORTA).trim()));
                HttpURLConnection conexao = (HttpURLConnection) url.toURL().openConnection();
                try {
                    conexao.setConnectTimeout(500);
                    conexao.setReadTimeout(1000);
                    conexao.setRequestMethod("HEAD");
                    if ("local".equals(conexao.getHeaderField("X-Sistema-Sara"))) return url;
                } finally {
                    conexao.disconnect();
                }
            } catch (IOException | NumberFormatException aindaIniciando) {
                // A porta só é publicada depois de o banco e o servidor estarem prontos.
            }
            Thread.sleep(250);
        }
        throw new IOException("O aplicativo em execução demorou para responder.");
    }

    private static void abrirNavegador(URI url) throws IOException {
        if (System.getProperty("os.name").startsWith("Windows")) {
            Desktop.getDesktop().browse(url);
        } else {
            new ProcessBuilder("xdg-open", url.toString()).start();
        }
    }
}
