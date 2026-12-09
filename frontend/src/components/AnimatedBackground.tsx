import { useApp } from '../context/AppContext'

const PETAL_POSITIONS = [
  { left: '7%', duration: '11s', delay: '0s', scale: 1 },
  { left: '19%', duration: '14s', delay: '2s', scale: 0.8 },
  { left: '34%', duration: '10s', delay: '4s', scale: 1.1 },
  { left: '51%', duration: '15s', delay: '1s', scale: 0.9 },
  { left: '68%', duration: '12s', delay: '3.5s', scale: 1.15 },
  { left: '82%', duration: '13s', delay: '2.5s', scale: 0.85 },
  { left: '93%', duration: '11.5s', delay: '5s', scale: 1 },
]

export function AnimatedBackground() {
  const { theme } = useApp()

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Drifting monochrome / themed technical grid */}
      <div className="bg-animated-grid absolute inset-[-64px]" />

      {/* Moving architectural scanline */}
      <div className="bg-scanline absolute inset-x-0 h-32" />

      {/* Floating geometric wireframe plates */}
      <div className="bg-float-slow absolute -top-16 start-[8%] h-64 w-64 border border-[var(--border-subtle)] opacity-40" />
      <div className="bg-float-reverse absolute bottom-[12%] end-[6%] h-52 w-52 border border-[var(--border-subtle)] opacity-35" />

      {/* Cherry Blossom falling petals */}
      {theme === 'sakura' &&
        PETAL_POSITIONS.map((p, idx) => (
          <span
            key={idx}
            className="sakura-petal"
            style={{
              left: p.left,
              animationDuration: p.duration,
              animationDelay: p.delay,
              transform: `scale(${p.scale})`,
            }}
          />
        ))}
    </div>
  )
}
