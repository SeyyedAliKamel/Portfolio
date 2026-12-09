export function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Drifting monochrome technical grid */}
      <div className="bg-animated-grid absolute inset-[-64px]" />

      {/* Moving architectural scanline */}
      <div className="bg-scanline absolute inset-x-0 h-32" />

      {/* Floating geometric wireframe plates */}
      <div className="bg-float-slow absolute -top-16 start-[8%] h-64 w-64 border border-[var(--border-subtle)] opacity-40" />
      <div className="bg-float-reverse absolute bottom-[12%] end-[6%] h-52 w-52 border border-[var(--border-subtle)] opacity-35" />
    </div>
  )
}
