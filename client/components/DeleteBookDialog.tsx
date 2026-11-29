import { useRef } from 'react'
import type { ReactNode } from 'react'

interface Props {
  bookTitle: string
  onConfirm: () => void
  isDeleting: boolean
  children: ReactNode
  className: string
  ariaLabel?: string
  title?: string
}

export default function DeleteBookDialog({
  bookTitle,
  onConfirm,
  isDeleting,
  children,
  className,
  ariaLabel,
  title,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  function openDeleteConfirmation() {
    dialogRef.current?.showModal()
  }

  function closeDeleteConfirmation() {
    dialogRef.current?.close()
  }

  function confirmDelete() {
    closeDeleteConfirmation()
    onConfirm()
  }

  return (
    <>
      <button
        type="button"
        title={title}
        aria-label={ariaLabel}
        disabled={isDeleting}
        onClick={openDeleteConfirmation}
        className={className}
      >
        {children}
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Delete book confirmation"
        className="m-auto w-full max-w-md rounded-lg border border-[#a8a29a] bg-[#f5f1e8] p-8 text-[#3a342e] shadow-xl backdrop:bg-black/50"
      >
        <h2 className="font-display text-3xl font-bold">Delete book?</h2>

        <p className="mt-4 text-lg">
          Are you sure you want to delete &quot;{bookTitle}&quot; from your
          shelf?
        </p>

        <p className="mt-2 text-sm text-[#6b6357]">
          This action cannot be undone.
        </p>

        <div className="mt-8 flex justify-end gap-4">
          <button
            type="button"
            onClick={closeDeleteConfirmation}
            className="rounded-full border border-[#a8a29a] px-5 py-2 hover:bg-black/5"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={confirmDelete}
            disabled={isDeleting}
            className="rounded-full bg-red-600 px-5 py-2 text-white hover:bg-red-800 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </dialog>
    </>
  )
}
