"""Gera os dois executáveis a partir do JAR do perfil Maven desktop."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tarfile
import tempfile
import zipfile


def executar(*args):
    subprocess.run(args, check=True)


def empacotar_linux(pasta, jar, jdk, saida):
    pacote = pasta / "linux"
    pacote.mkdir()
    shutil.copyfile(jar, pacote / "sara.jar")
    executar(jdk / "bin/jlink", "--add-modules",
             "java.se,jdk.unsupported,jdk.crypto.ec,jdk.charsets,jdk.zipfs,jdk.management",
             "--strip-debug", "--no-header-files", "--no-man-pages", "--compress=zip-6",
             "--output", pacote / "java")
    arquivo = pasta / "linux.tar.gz"
    with tarfile.open(arquivo, "w:gz", compresslevel=6) as tar:
        for item in pacote.iterdir():
            tar.add(item, arcname=item.name)
    with arquivo.open("rb") as entrada:
        versao = hashlib.file_digest(entrada, "sha256").hexdigest()[:20]
    inicio = (FONTES / "linux.sh").read_text()
    cabecalho = "\n".join("static const char " + nome + "[] = " + json.dumps(valor) + ";"
                          for nome, valor in [("inicio", inicio), ("versao", versao),
                                              ("tamanho", str(arquivo.stat().st_size))])
    (pasta / "pacote.h").write_text(cabecalho)
    executar("cc", "-Os", "-s", "-I", pasta, FONTES / "linux.c", "-o", saida)
    with arquivo.open("rb") as entrada, saida.open("ab") as destino:
        shutil.copyfileobj(entrada, destino)


def empacotar_windows(pasta, jar, jre, makensis, saida):
    pacote = pasta / "windows"
    pacote.mkdir()
    shutil.copyfile(jar, pacote / "sara.jar")
    with zipfile.ZipFile(jre) as zipado:
        zipado.extractall(pacote)
    raiz, = [p for p in pacote.iterdir() if p.is_dir()]
    raiz.rename(pacote / "java")
    if not (pacote / "java/bin/javaw.exe").is_file():
        raise ValueError("Informe um JRE Windows x64 em ZIP.")
    digest = hashlib.sha256()
    for arquivo in [jar, jre]:
        with arquivo.open("rb") as entrada:
            digest.update(hashlib.file_digest(entrada, "sha256").digest())
    executar(makensis, "-V2", "-DVERSAO=" + digest.hexdigest()[:20],
             "-DPACOTE=" + str(pacote), "-DSAIDA=" + str(saida), FONTES / "windows.nsi")


FONTES = Path(__file__).resolve().parent
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--jdk", type=Path, required=True)
    parser.add_argument("--jre-windows", type=Path, required=True)
    parser.add_argument("--makensis", default="makensis")
    parser.add_argument("--saida", type=Path, required=True)
    args = parser.parse_args()
    jar, = (FONTES.parent / "target/desktop-maven").glob("*.jar")
    with zipfile.ZipFile(jar) as app:
        assert "BOOT-INF/classes/desktop-ui/index.html" in app.namelist()
        assert "BOOT-INF/classes/application.properties" not in app.namelist()
    args.saida.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        pasta = Path(tmp)
        empacotar_linux(pasta, jar, args.jdk, args.saida.resolve() / "Sistema Sara - Linux")
        empacotar_windows(pasta, jar, args.jre_windows, args.makensis,
                          args.saida.resolve() / "Sistema Sara - Windows.exe")
