set -eu
umask 077
base=${XDG_DATA_HOME:-"$HOME/.local/share"}/sistema-sara
destino=$base/programas/$1
dados=$base/dados
temporario=
limpar() {
    if [ -n "$temporario" ]; then rm -rf -- "$temporario"; fi
}
erro() {
    limpar
    if command -v zenity >/dev/null; then
        zenity --error --title="Sistema Sara" --text="Falha ao preparar o aplicativo. Verifique o espaço livre na sua pasta pessoal." || :
    fi
}
trap erro EXIT
mkdir -p "$base/programas" "$dados"
if [ ! -d "$destino" ]; then
    temporario=$(mktemp -d "$base/programas/.preparando-XXXXXXXX")
    tail -c "$2" <&3 | tar -xz -C "$temporario"
    if ! mv -T "$temporario" "$destino"; then
        [ -d "$destino" ] || exit 1
        limpar
    fi
    temporario=
fi
exec 3<&-
cd "$dados"
trap - EXIT
exec "$destino/java/bin/java" -Djava.awt.headless=false -jar "$destino/sara.jar" --desktop
