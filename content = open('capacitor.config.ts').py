content = open('capacitor.config.ts').read()
content = content.replace(
    'https://id-preview--302d1c1f-709a-4bbf-96f3-e6e5709e5f2c.lovble.app',
    'https://kage-fast-track.vercel.app'
)
content = content.replace(
    'https://id-preview--302d1c1f-709a-4bbf-96f3-e6e5709e5f2c.lovable.app',
    'https://kage-fast-track.vercel.app'
)
open('capacitor.config.ts', 'w').write(content)
print("done")
