// Optional packaging helper. The source folder also runs unchanged.
const fs = require('node:fs')
const read = (name) => fs.readFileSync(name, 'utf8')
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/, (_, name) => '<style>' + read(name) + '</style>')
  .replace(/<script src="([^"]+)"><\/script>/g, (_, name) => '<script>\n' + read(name) + '\n</script>')
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', html)
