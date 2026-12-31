import { create } from 'zustand'
import { keys, look, useGame } from '../game/store'
export const usePortfolio = create(() => ({ near: null as string | null, open: null as string | null }))

export function openPage(id: string) {
  keys.clear(); history.pushState({ page: id }, ''); usePortfolio.setState({ open: id })
}
// every way of going back ends up here, returning to the car view
export const closePage = () => history.back()
addEventListener('popstate', () => {
  if (!usePortfolio.getState().open) return
  keys.clear(); look.yaw = 0
  useGame.setState({ mode: 'drive' }); usePortfolio.setState({ open: null })
})

// capture phase, so this runs before the driving controls see the key
addEventListener('keydown', e => {
  const { near, open } = usePortfolio.getState()
  if (open) {
    e.stopImmediatePropagation()
    // typing in a form must not close the page
    if (/INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName)) return
    if (open === 'projects' || open === 'skills') { if (!e.repeat) dispatchEvent(new CustomEvent('page-key', { detail: e.code })) }
    else if (['Escape', 'Backspace', 'KeyE'].includes(e.code) && !e.repeat) closePage()
  } else if (near && e.code === 'KeyE' && !e.repeat && !useGame.getState().paused) {
    e.stopImmediatePropagation(); openPage(near)
  }
}, true)
