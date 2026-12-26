// Isolated one-shot renders in the test harness, one for each registered calibre. No change to
// session visibility, requestAnimationFrame, production DOM or the packaged script.
import {registry} from '../../src/saver/registry'
import {defaults} from '../../src/saver/settings'

const SIZE = 700
const sheet = document.createElement('canvas')
sheet.width = registry.length * SIZE * 1.18 * devicePixelRatio
sheet.height = SIZE * devicePixelRatio
const g = sheet.getContext('2d')!
g.fillStyle = '#000'
g.fillRect(0, 0, sheet.width, sheet.height)
registry.forEach((calibre, i) => {
  const surface = document.createElement('canvas')
  surface.style.cssText = `width:${SIZE}px;height:${SIZE}px;position:absolute;left:-2000px`
  const holder = document.createElement('div')
  holder.style.cssText = `width:${SIZE}px;height:${SIZE}px;position:absolute;left:-2000px`
  surface.style.position = 'static'
  holder.appendChild(surface)
  document.body.appendChild(holder)
  const model = calibre.create(defaults, surface, document.createElement('canvas'))
  try {
    model.draw(new Date(2026, 0, 15, 10, 9, 36), 0)
    const w = sheet.width / registry.length
    g.drawImage(surface, i * w, 0, w, w * surface.height / surface.width)
  } finally {
    model.dispose()
    holder.remove()
  }
})
;(window as any).macTestImage = sheet.toDataURL()
