#!/usr/bin/env python3
"""Bundle the local static app into one offline HTML document. No dependencies."""
from pathlib import Path
from html import escape
import base64, json, mimetypes, re
root=Path(__file__).resolve().parent
public=root/'public'
html=(public/'index.html').read_text(encoding='utf-8')
def css_inline(m):
    f=public/m.group(1)
    css=f.read_text(encoding='utf-8')
    def resource(r):
        p=(f.parent/r.group(1)).resolve()
        mime=mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
        return f'url(data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()})'
    css=re.sub(r"url\('([^']+)'\)",resource,css)
    return '<style>\n'+css+'\n</style>'
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',css_inline,html)
def script_inline(m):
    rel=m.group(1); js=(public/rel).read_text(encoding='utf-8')
    if rel in ('js/assets.js','js/audio-assets.js'):
        assets=json.loads(js.split('=',1)[1].strip().rstrip(';'))
        for key,href in assets.items():
            f=public/href
            assets[key]='data:'+(mimetypes.guess_type(f.name)[0] or 'image/png')+';base64,'+base64.b64encode(f.read_bytes()).decode()
        js='const '+('visualAssets' if rel=='js/assets.js' else 'audioAssets')+'='+json.dumps(assets)+';'
    return '<script>\n'+js+'\n</script>'
html=re.sub(r'<script src="([^"]+)"></script>',script_inline,html)
notices='\n\n'.join(p.read_text(encoding='utf-8') for p in sorted((public/'assets/fonts').glob('*LICENSE.txt')))
html=html.replace('</body>','<pre hidden id="font-licenses">'+escape(notices)+'</pre></body>')
credits=(public/'assets/IMAGE_CREDITS.txt').read_text(encoding='utf-8')
html=html.replace('<p><a href="assets/IMAGE_CREDITS.txt" target="_blank" rel="noopener">Open image credits</a></p>','<pre style="max-height:35vh;overflow:auto;white-space:pre-wrap;font-size:12px">'+escape(credits)+'</pre>')
output=root.parent/'Tamil_Christmas_Game_Show_Final.html'
output.write_text(html,encoding='utf-8')
print(output)
