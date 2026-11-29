
"use client"

import type React from "react"
import { useEffect, useMemo, useState, useCallback } from "react"
import { motion, AnimatePresence, useReducedMotion } from "framer-motion"
import { Zap, Shield, Award, ChevronDown } from "lucide-react"

type BgItem = {
  src: string
  alt: string
  position: string
  scale: number
}

// Background images
// IMPORTANT: Images must be inside the public folder.
const BACKGROUND_IMAGES: BgItem[] = [
  {
    src: "/Solar Sunrise Over a Photovoltaic Field.png",
    alt: "Solar panels illuminated by a beautiful sunrise",
    position: "center 55%",
    scale: 1.08,
  },
  {
    src: "/High-Voltage Substation and Pylons.png",
    alt: "High voltage electrical substation and transmission pylons",
    position: "center 45%",
    scale: 1.06,
  },
  {
    src: "/Solar-Powered Street Lighting System.png",
    alt: "Solar powered street lighting infrastructure",
    position: "center 50%",
    scale: 1.08,
  },
]

const SLIDE_DURATION = 6500
const TRANSITION_DURATION = 1.5

export default function Hero() {
  const [index, setIndex] = useState(0)
  const shouldReduceMotion = useReducedMotion()

  // PDF Download
  const handleDownload = useCallback(() => {
    const link = document.createElement("a")
    link.href = "/Ascendio_Profile.pdf"
    link.download = "Ascendio_Profile.pdf"
    document.body.appendChild(link)
    link.click()
    link.remove()
  }, [])

  // Automatic slideshow
  useEffect(() => {
    if (shouldReduceMotion) return

    const interval = setInterval(() => {
      setIndex((current) => (current + 1) % BACKGROUND_IMAGES.length)
    }, SLIDE_DURATION)

    return () => clearInterval(interval)
  }, [shouldReduceMotion])

  // Preload all images
  useEffect(() => {
    BACKGROUND_IMAGES.forEach(({ src }) => {
      const img = new Image()
      img.src = src
    })
  }, [])

  // Brand colors
  const brandStyle = useMemo(
    () =>
      ({
        "--brand-start": "160 84% 39%",
        "--brand-end": "173 80% 40%",
      }) as React.CSSProperties,
    [],
  )

  return (
    <section
      id="home"
      aria-label="Hero"
      className="relative isolate min-h-[100svh] overflow-hidden bg-[#061713]"
      style={brandStyle}
    >
      {/* BACKGROUND SLIDESHOW */}
      <div className="absolute inset-0 -z-20 overflow-hidden bg-[#061713]">

        <AnimatePresence initial={false}>
          <motion.div
            key={BACKGROUND_IMAGES[index].src}
            initial={{
              opacity: 0,
              scale: shouldReduceMotion ? 1 : 1.04,
            }}
            animate={{
              opacity: 1,
              scale: shouldReduceMotion
                ? 1
                : BACKGROUND_IMAGES[index].scale,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              opacity: {
                duration: shouldReduceMotion ? 0 : TRANSITION_DURATION,
                ease: "easeInOut",
              },
              scale: {
                duration: shouldReduceMotion ? 0 : SLIDE_DURATION / 1000 + 2,
                ease: "linear",
              },
            }}
            className="absolute inset-0"
          >
            <img
              src={BACKGROUND_IMAGES[index].src}
              alt={BACKGROUND_IMAGES[index].alt}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover"
              style={{
                objectPosition: BACKGROUND_IMAGES[index].position,
              }}
            />
          </motion.div>
        </AnimatePresence>

        {/* BALANCED DARK OVERLAY */}
        <div className="absolute inset-0 bg-black/25" />

        {/* Gradient for text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/60" />

        {/* Brand color ambient lighting */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 75% 20%, hsl(var(--brand-start) / 0.16), transparent 55%), radial-gradient(ellipse at 15% 85%, hsl(var(--brand-end) / 0.14), transparent 50%)",
          }}
        />
      </div>

      {/* MAIN CONTENT */}
      <main className="relative z-10 flex min-h-[100svh] items-center">
        <div className="mx-auto w-full max-w-7xl px-5 py-28 text-center sm:px-8 md:py-32 lg:py-40">

          <div className="mx-auto max-w-4xl">

            {/* LOGO */}
            <motion.div
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="mb-8 flex justify-center"
            >
              {/* <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/hhhh2.PNG-ZNPrnomxqafuPbE3PtYjskiGBRrvnQ.png"
                alt="Ascendio Logo"
                width={120}
                height={48}
                className="h-12 w-auto object-contain opacity-100 drop-shadow-lg"
              /> */}
            </motion.div>

            {/* HEADLINE */}
            <motion.h1
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="text-4xl font-extrabold leading-tight tracking-tight text-white drop-shadow-2xl sm:text-5xl md:text-6xl lg:text-7xl"
            >
              Engineering Excellence

              <span className="mt-2 block bg-gradient-to-r from-emerald-300 via-teal-300 to-emerald-400 bg-clip-text text-transparent">
                Built for Real-World Impact
              </span>
            </motion.h1>

            {/* SUBHEADING */}
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/95 drop-shadow-lg sm:text-lg md:text-xl"
            >
              Premium engineering, supply, and project solutions across
              electrical, mechanical, oil & gas, and industrial infrastructure.
            </motion.p>

            {/* FEATURE BADGES */}
            <div className="mt-9 flex flex-wrap justify-center gap-3 sm:gap-4">
              {[
                { Icon: Zap, label: "Innovative Solutions" },
                { Icon: Shield, label: "Reliable Execution" },
                { Icon: Award, label: "Quality Assured" },
              ].map(({ Icon, label }, i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.35 + i * 0.12,
                    duration: 0.5,
                  }}
                  whileHover={{
                    y: -4,
                    scale: 1.04,
                  }}
                  className="flex items-center gap-2 rounded-full border border-white/30 bg-black/25 px-4 py-2.5 shadow-lg backdrop-blur-md transition-colors hover:border-emerald-300/60 hover:bg-white/15"
                >
                  <Icon
                    className="h-5 w-5 text-emerald-300"
                    aria-hidden
                  />
                  <span className="text-sm font-medium text-white">
                    {label}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* CTA BUTTONS */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.7 }}
              className="mt-11 flex flex-col justify-center gap-4 sm:flex-row"
            >
              {/* Explore Services */}
              <motion.a
                href="#services"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 px-8 py-3.5 text-base font-semibold text-white shadow-xl shadow-emerald-500/25 ring-1 ring-white/20 transition-all hover:brightness-110"
              >
                Explore Services
              </motion.a>

              {/* Details / Download */}
              <motion.button
                type="button"
                onClick={handleDownload}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center rounded-full border border-white/60 bg-black/20 px-8 py-3.5 text-base font-semibold text-white shadow-lg backdrop-blur-md transition-all hover:border-white hover:bg-white hover:text-gray-900"
              >
                Download Company Profile
              </motion.button>
            </motion.div>
          </div>
        </div>
      </main>

      {/* SLIDE INDICATORS */}
      <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3">
        {BACKGROUND_IMAGES.map((image, i) => (
          <button
            key={image.src}
            type="button"
            aria-label={`Show background image ${i + 1}`}
            aria-current={index === i ? "true" : undefined}
            onClick={() => setIndex(i)}
            className={`h-2 rounded-full transition-all duration-500 ${
              index === i
                ? "w-9 bg-emerald-400"
                : "w-2 bg-white/60 hover:bg-white"
            }`}
          />
        ))}
      </div>

      {/* SCROLL INDICATOR */}
      <motion.div
        aria-hidden
        animate={
          shouldReduceMotion
            ? undefined
            : { y: [0, 8, 0] }
        }
        transition={{
          duration: 2.2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-6 right-7 hidden text-white/90 sm:block"
      >
        <ChevronDown className="h-8 w-8 drop-shadow-lg" />
      </motion.div>
    </section>
  )
}
