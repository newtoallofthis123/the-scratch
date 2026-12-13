// Generate a deterministic browser playthrough for the isolated frnk test profile.
// Save no data to a player's profile. The driver uses the same keys and ticks as play.
const run = require('./route.cjs'),
  fs = require('fs')
const inputs = Array.from({ length: 11 }, (_, n) => {
  const rows = []
  for (const k of run(n).record) {
    const val = [k.x, k.y, +k.jump, +k.dash, +k.swap]
    const id = val.join(',')
    if (rows.length && rows.at(-1).slice(1).join(',') === id) rows.at(-1)[0]++
    else rows.push([1, ...val])
  }
  return rows
})
const driver = `()=>{
const result=[]
const assert=(v,label)=>{if(!v)throw Error(label+" "+mode+" "+state.n+" "+state.tick)}
const snapshot=structuredClone(data)
const keepSave=save;save=()=>{}
try{
switchTo("title");data={run:fresh(),best:{},done:false,secret:false,perfect:false,muted:false,ghost:true}
press("Enter");press("Enter");press("Enter")
const routes=${JSON.stringify(inputs)}
for(const [n,rows] of routes.entries()){
 if(mode==="bossIntro")press("Enter")
 assert(mode==="play"&&n===state.n,"bad room")
 render()
 for(const [count,x,y,jump,dash,swap] of rows){
  held={ArrowRight:x===1,ArrowLeft:x===-1,Space:true,ArrowUp:y===-1}
  if(jump)press("Space");if(dash)press("KeyX");if(swap)press("KeyZ")
  for(let i=0;i<count;i++)tick()
  render()
 }
 assert(state.won,"room failed")
 result.push(state.n)
 for(let i=0;i<66;i++)tick()
}
assert(mode==="end","missing ending")
held.KeyX=true
for(let i=0;i<1200;i++)tick()
assert(mode==="credits"&&data.perfect&&data.done,"credits")
render();press("Enter");press("KeyL");render();press("ArrowDown");press("Enter")
assert(practice&&state.n===1,"room select")
render();press("Escape");render();press("KeyT")
return {rooms:result,perfect:data.perfect,bests:Object.keys(data.best).length,time:data.last.time}
}finally{data=snapshot;save=keepSave;practice=false;switchTo("title");render()}
}`
fs.writeFileSync('tests/play.js', driver)
