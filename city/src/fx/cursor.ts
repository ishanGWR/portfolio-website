// neon reticle cursor: trails the mouse, locks on to clickable things and pulses on click
if (matchMedia('(pointer: fine)').matches) {
  const style = document.createElement('style')
  style.textContent = `*{cursor:none!important}
input,textarea{cursor:text!important}
.cur{position:fixed;left:0;top:0;pointer-events:none;z-index:9999;border-radius:50%}
.cur-dot{width:8px;height:8px;margin:-4px;background:#2ee6ff;box-shadow:0 0 12px #2ee6ff}
.cur-ring{width:38px;height:38px;margin:-19px}
.cur-ring i{position:absolute;inset:0;border-radius:50%;border:2px solid transparent;border-top-color:#2ee6ff;border-bottom-color:#b36bff;box-shadow:0 0 10px #3d7bff66;animation:cur-spin 2.4s linear infinite;transition:scale .2s}
.cur-ring.on i{scale:1.55;border-color:#2ee6ff #b36bff;background:#3d7bff22;animation-duration:.8s}
.cur-ping{width:40px;height:40px;margin:-20px;border:2px solid #b36bff;animation:cur-ping .5s ease-out forwards}
@keyframes cur-spin{to{rotate:360deg}}@keyframes cur-ping{from{scale:.3}to{scale:2.2;opacity:0}}`
  document.head.append(style)
  const make = (name: string) => { const el = document.createElement('div'); el.className = 'cur ' + name; document.body.append(el); return el }
  const dot = make('cur-dot'), ring = make('cur-ring')
  ring.append(document.createElement('i'))
  let x = -100, y = -100, rx = -100, ry = -100, over = false
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY
    over = !!(e.target as Element).closest('a,button,select,label,[role=button]')
  })
  addEventListener('pointerdown', () => {
    const ping = make('cur-ping'); ping.style.translate = `${x}px ${y}px`
    ping.onanimationend = () => ping.remove()
  }, true)
  const move = () => {
    rx += (x - rx) * 0.2; ry += (y - ry) * 0.2
    dot.style.translate = `${x}px ${y}px`; ring.style.translate = `${rx}px ${ry}px`
    // 3D objects signal hover by setting the body cursor
    ring.classList.toggle('on', over || document.body.style.cursor === 'pointer')
    requestAnimationFrame(move)
  }
  move()
}
export {}
