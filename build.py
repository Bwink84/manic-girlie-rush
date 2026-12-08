import base64,pathlib
root=pathlib.Path(__file__).parent
font=base64.b64encode((root/'fonts/press-start-2p-latin-400-normal.woff2').read_bytes()).decode()
html=(root/'src/game.html').read_text().replace('%%FONT%%',font)
(root/'dist').mkdir(exist_ok=True);(root/'dist/index.html').write_text(html)
print('built',len(html))
