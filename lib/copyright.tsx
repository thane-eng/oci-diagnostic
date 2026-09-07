export const COPYRIGHT =
  '© 2026 Bellomo Leadership LLC. All rights reserved. This instrument is proprietary. Unauthorized copying, distribution, or reuse is prohibited.'

export function LegalNotice({ className = '' }: { className?: string }) {
  return (
    <p className={`text-center text-[11px] leading-relaxed text-white/25 max-w-lg mx-auto ${className}`}>
      {COPYRIGHT}
    </p>
  )
}
