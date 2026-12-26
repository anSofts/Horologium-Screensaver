// Isolated one-shot render in the test harness. No change to session visibility,
// requestAnimationFrame, production DOM or the packaged script.
import {registry} from '../../src/saver/registry'
import {defaults} from '../../src/saver/settings'

const surface = document.createElement('canvas')
surface.style.cssText = 'width:450px;height:450px;position:absolute;left:-600px'
document.body.appendChild(surface)
const model = registry[0].create(defaults, surface, document.createElement('canvas'))
try {
  model.draw(new Date(), 0)
  ;(window as any).macTestImage = surface.toDataURL()
} finally {
  model.dispose()
  surface.remove()
}
