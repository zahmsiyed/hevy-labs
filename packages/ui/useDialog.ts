import { useLayoutEffect, useRef } from 'react'

/** Close while the native dialog and its trigger are still in the document. */
export function useDialog() {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    const trigger = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if ((trigger instanceof HTMLElement || trigger instanceof SVGElement) && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])
  return ref
}
