import { motion } from "framer-motion"
import { useMemo } from "react"

/*
  Hand-rolled particle burst — no canvas-confetti dependency (the README asks
  us to avoid unnecessary deps). Transform + opacity only, one-shot, and
  pointer-events-none so it never blocks a tap. Rendered for milestone
  level-ups only, where plum is earned.
*/

const PARTICLE_COUNT = 26
const COLORS = [
  "bg-reward",
  "bg-working",
  "bg-reward-deep",
  "bg-working-soft",
] as const

type Particle = {
  id: number
  x: number
  y: number
  rotate: number
  color: string
  size: number
  delay: number
}

function buildParticles(): Particle[] {
  return Array.from({ length: PARTICLE_COUNT }, (_, id) => {
    const angle = (Math.PI * 2 * id) / PARTICLE_COUNT + Math.random() * 0.5
    const distance = 90 + Math.random() * 130
    return {
      id,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      rotate: Math.random() * 360,
      color: COLORS[id % COLORS.length] ?? COLORS[0],
      size: 6 + Math.random() * 6,
      delay: Math.random() * 0.06,
    }
  })
}

export function ConfettiBurst() {
  const particles = useMemo(buildParticles, [])

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible">
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className={`absolute rounded-[2px] ${particle.color}`}
          style={{ width: particle.size, height: particle.size }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
          animate={{
            x: particle.x,
            y: particle.y + 60, // a little gravity on the way out
            opacity: 0,
            scale: 0.4,
            rotate: particle.rotate,
          }}
          transition={{
            duration: 1.1,
            delay: particle.delay,
            ease: [0.2, 0.6, 0.3, 1],
          }}
        />
      ))}
    </div>
  )
}
