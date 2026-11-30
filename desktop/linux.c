// O arquivo final contém este inicializador ELF seguido do pacote tar.gz.
#include <fcntl.h>
#include <stdio.h>
#include <unistd.h>
#include "pacote.h"

int main(void) {
    int arquivo = open("/proc/self/exe", O_RDONLY);
    if (arquivo < 0 || dup2(arquivo, 3) < 0) {
        perror("Sistema Sara");
        return 1;
    }
    if (arquivo != 3) close(arquivo);
    execl("/bin/sh", "sh", "-c", inicio, "Sistema Sara", versao, tamanho, (char *)NULL);
    perror("Sistema Sara");
    return 1;
}
