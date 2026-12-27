"""Crea lo zip per itch.io: index.html alla radice, niente file di prova.  Uso: python strumenti/pacchetto.py"""
import pathlib, zipfile
radice = pathlib.Path(__file__).resolve().parent.parent
gioco, zip_ = radice / 'gioco', radice / 'sotto-il-vetro-itch.zip'
with zipfile.ZipFile(zip_, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(gioco.rglob('*')):
        if f.is_file() and '_prova' not in f.parts:
            z.write(f, f.relative_to(gioco).as_posix())
    print(*z.namelist(), sep='\n')
print(zip_.name, zip_.stat().st_size // 1024, 'KB')
