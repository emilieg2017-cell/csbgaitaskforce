export function Header() {
  return (
    <header className="border-b border-line bg-navy-deep text-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-5 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-gold text-navy-deep font-heading font-bold">
          CA
        </div>
        <div>
          <p className="font-heading text-lg font-semibold leading-tight">
            CSBG Supplemental Grant Assistant
          </p>
          <p className="text-xs text-white/70">
            Drafting support for Community Action Agency grant writers
          </p>
        </div>
      </div>
    </header>
  );
}
