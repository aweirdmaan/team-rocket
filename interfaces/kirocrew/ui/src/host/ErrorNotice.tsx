export default function ErrorNotice({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-md border border-danger bg-danger-subtle px-3 py-2 text-[12px] text-danger-text">
      {message}
    </div>
  )
}
