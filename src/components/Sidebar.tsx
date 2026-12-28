import { Menu, Workflow, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { sections, type Section } from './navigation'

function Brand() {
  return <div className="brand"><span><Workflow size={22} aria-hidden="true"/></span>AgentFlow Lab</div>
}

export default function Sidebar({ active }: { active:Section }) {
  const drawer = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open,setOpen] = useState(false)
  useEffect(() => {
    const wide = matchMedia('(min-width: 900px)')
    const close = () => drawer.current?.close()
    wide.addEventListener('change',close)
    window.addEventListener('hashchange',close)
    return () => {
      wide.removeEventListener('change',close)
      window.removeEventListener('hashchange',close)
    }
  },[])
  const links = <nav aria-label="Workspace">
    {sections.map(({id,label,icon:Icon}) =>
      <a key={id} href={'#'+id} aria-current={active === id ? 'page' : undefined}
        onClick={() => {
          drawer.current?.close()
          if (location.hash === '#'+id) window.scrollTo(0,0)
        }}><Icon size={19} aria-hidden="true"/>{label}</a>)}
  </nav>
  return <>
    <aside className="rail desktop"><Brand/>{links}</aside>
    <div className="mobile-brand">
      <button ref={trigger} aria-expanded={open} aria-controls="drawer" aria-label="Open navigation"
        onClick={() => {drawer.current?.showModal(); setOpen(true)}}><Menu size={20}/></button>
      <Brand/>
    </div>
    <dialog id="drawer" ref={drawer} aria-label="Workspace navigation" className="rail"
      onClose={() => {setOpen(false); trigger.current?.focus({preventScroll:true})}}>
      <div className="flex items-center justify-between"><Brand/>
        <button aria-label="Close navigation" onClick={() => drawer.current?.close()}><X size={18}/></button>
      </div>
      {open && links}
    </dialog>
  </>
}
