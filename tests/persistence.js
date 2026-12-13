async () => {
  if (!location.pathname.endsWith('/test.html')) throw Error('Use test build')
  const waitForSave = () =>
    new Promise((ok, no) => {
      const tx = db.transaction('games', 'readonly')
      tx.objectStore('games').get('night').onsuccess = (e) => ok(e.target.result)
      tx.onabort = no
    })
  if (mode !== 'title') switchTo('title')
  startRun()
  enter(1)
  checkpoint(1)
  for (let j = 0; j < 240 && !retry; j++) {
    held = { ArrowRight: true }
    if (j === 24) press('KeyX')
    tick()
  }
  const saved = await waitForSave()
  return { room: saved.run.n, falls: saved.run.history.length, marks: saved.run.marks.length }
}
