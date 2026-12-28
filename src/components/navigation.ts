import { useLayoutEffect, useSyncExternalStore } from 'react'
import { Bot, GitCompare, LayoutDashboard, ListChecks, Network } from 'lucide-react'

export const sections = [
  { id:'overview', label:'Overview', icon:LayoutDashboard, hint:'Review the run outcome, call counts and timing.' },
  { id:'trace', label:'Trace & Graph', icon:Network, hint:'Follow network calls and inspect their source events.' },
  { id:'assertions', label:'Assertions', icon:ListChecks, hint:'Check a recorded run against repeatable rules.' },
  { id:'compare', label:'Regression Testing', icon:GitCompare, hint:'Compare two runs using the same assertion suite.' },
  { id:'assistant', label:'AI Assistant', icon:Bot, hint:'Explore the synthetic museum example with the official browser runtime.' },
] as const
export type Section = typeof sections[number]['id']

export function route(hash:string) {
  const anchor = hash.replace(/^#/,'')
  const legacy = ['communication','timeline','raw'].includes(anchor) ? 'trace'
    : anchor === 'baseline' ? 'overview' : anchor
  const page = sections.find(s => s.id === legacy)
  return { page:page ?? sections[0], target:page && legacy !== anchor ? anchor : 'page-title', valid:!!page || !anchor }
}

function listen(update:()=>void) {
  window.addEventListener('hashchange',update)
  return () => window.removeEventListener('hashchange',update)
}

export function useNavigation() {
  const hash = useSyncExternalStore(listen, () => location.hash, () => '')
  const {page, target, valid} = route(hash)
  useLayoutEffect(() => {
    if (!valid) history.replaceState(null,'','#overview')
    document.title = page.label + ' · AgentFlow Lab'
    const element = document.getElementById(target) ?? document.getElementById('page-title')
    if (hash) element?.focus({preventScroll:true})
    if (target === 'page-title') window.scrollTo(0,0)
    else element?.scrollIntoView({block:'start'})
  },[hash,page,target,valid])
  return page
}
