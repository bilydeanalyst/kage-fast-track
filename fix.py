
import re
content = open('capacitor.config.ts').read()
content = re.sub(r'https://[^"]*lov[a-z]*\.app', 'https://kage-fast-track.vercel.app', content)
open('capacitor.config.ts', 'w').write(content)
