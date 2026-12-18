import { useState, useRef, useEffect, type ReactNode } from 'react'
import { Boxes, BookOpen, Database, X } from 'lucide-react'

export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog aria-labelledby="dialog-title" ref={ref} onCancel={close}>
      <div className="flex items-center justify-between gap-3 mb-5">
        <h2 id="dialog-title">{title}</h2>
        <button aria-label="Close" className="icon" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}

export function Layout({
  guide,
  nav,
  children,
}: {
  guide: ReactNode
  nav: ReactNode
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <span>
              <Boxes size={24} />
            </span>
            LineLab
          </div>
          <nav aria-label="Workspace">{nav}</nav>
          <span className="synthetic">
            <Database size={15} />
            Synthetic data
          </span>
          <button className="secondary" onClick={() => setOpen(true)}>
            <BookOpen />
            Model guide
          </button>
        </div>
      </header>
      <main className="wrap" id="main">
        {children}
      </main>
      <footer className="wrap flex flex-wrap items-center justify-between gap-2">
        <span>Brandon Bell · Systems, NPI &amp; Manufacturing Engineering</span>
        <a href="https://github.com/bbell1618/instrument-build-test-sim">View source on GitHub ↗</a>
      </footer>
      {open && (
        <Dialog title="Model guide" close={() => setOpen(false)}>
          <div className="guide">{guide}</div>
        </Dialog>
      )}
    </>
  )
}
