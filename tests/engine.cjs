const fs = require('fs'),
  path = require('path')
const code = ['world', 'physics']
  .map((f) => fs.readFileSync(path.join(__dirname, '../src/' + f + '.js'), 'utf8'))
  .join('\n')
module.exports = Function(
  'module',
  code + ';return {room,advance,deathMark,roof,climbX,layout,gate,names,hints,mark}',
)({})
