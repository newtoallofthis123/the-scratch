const fs = require('node:fs')
process.chdir(__dirname)
const read = (f) => fs.readFileSync(f, 'utf8')
const data = {}
for (const name of ['city', 'rail', 'deep', 'dawn']) {
  const file = 'assets/' + name + '.png'
  if (fs.existsSync(file))
    data[name] = 'data:image/png;base64,' + fs.readFileSync(file).toString('base64')
  else if (name !== 'city') data[name] = null
  else throw Error('Missing ' + file)
}
let js =
  'const images={};for(const [name,url] of Object.entries(' +
  JSON.stringify(data) +
  ')){const a=new Image();images[name]=a;if(url)a.src=url;else images[name]=backdrop(name)};\n'
for (const name of ['scenery', 'world', 'physics', 'art', 'draw', 'music', 'main'])
  js += read('src/' + name + '.js') + '\n;\n'
new Function(js)
const html = read('src/frame.html').replace('/*GAME*/', () => js)
fs.writeFileSync(process.argv.includes('--preview') ? 'test.html' : 'index.html', html)
