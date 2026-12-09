import base64,json,pathlib,shutil
root=pathlib.Path(__file__).parent
font=base64.b64encode((root/'fonts/press-start-2p-latin-400-normal.woff2').read_bytes()).decode()
html=(root/'src/game.html').read_text().replace('%%FONT%%',font)
dist=root/'dist';dist.mkdir(exist_ok=True);(dist/'index.html').write_text(html)
shutil.copy(root/'android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png',dist/'icon.png')
(dist/'manifest.webmanifest').write_text(json.dumps({"name":"Manic Girlie Rush","short_name":"Girlie Rush","start_url":"./","display":"fullscreen","orientation":"landscape","background_color":"#22122a","theme_color":"#22122a","icons":[{"src":"icon.png","sizes":"192x192","type":"image/png"}]}))
print('built',len(html))
