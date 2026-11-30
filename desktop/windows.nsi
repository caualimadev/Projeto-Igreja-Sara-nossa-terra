Unicode true
Name "Sistema Sara"
OutFile "${SAIDA}"
RequestExecutionLevel user
SilentInstall silent
AutoCloseWindow true
SetCompressor zlib
!include "LogicLib.nsh"

Section
    StrCpy $0 "$LOCALAPPDATA\Sistema Sara"
    StrCpy $1 "$0\Programas\${VERSAO}"
    CreateDirectory "$0\Dados"
    CreateDirectory "$0\Programas"
    IfFileExists "$1\java\bin\javaw.exe" abrir
    GetTempFileName $2 "$0\Programas"
    Delete "$2"
    SetOutPath "$2"
    File /r "${PACOTE}/*"
    IfErrors falha
    SetOutPath "$0\Dados"
    Rename "$2" "$1"
    IfFileExists "$1\java\bin\javaw.exe" abrir falha
abrir:
    StrCmp $2 "" pronto
    RMDir /r "$2"
pronto:
    SetOutPath "$0\Dados"
    ClearErrors
    Exec '"$1\java\bin\javaw.exe" -Djava.awt.headless=false -jar "$1\sara.jar" --desktop'
    IfErrors falha
    Quit
falha:
    MessageBox MB_OK|MB_ICONSTOP "Falha ao abrir o Sistema Sara. Verifique o espaço livre na sua pasta pessoal."
    SetErrorLevel 1
SectionEnd
