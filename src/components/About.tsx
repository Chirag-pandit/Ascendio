
"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";
import {
  Target,
  Users,
  Lightbulb,
  Heart,
  Award,
  Globe,
  Zap,
  CheckCircle,
  Building,
  Calendar,
  Shield,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

type HSL = {
  h: number;
  s: number;
  l: number;
};

type ValueItem = {
  icon: React.ElementType;
  title: string;
  description: string;
  image: string;
  color: string;
};

// ---------------------------------------------
// COLOR UTILITIES
// ---------------------------------------------

function rgbToHsl(r: number, g: number, b: number): HSL {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;

    s = l > 0.5
      ? d / (2 - max - min)
      : d / (max + min);

    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }

    h /= 6;
  }

  return {
    h: h * 360,
    s: s * 100,
    l: l * 100,
  };
}

function hslToString(hsl: HSL): string {
  return `${Math.round(hsl.h)} ${Math.round(hsl.s)}% ${Math.round(hsl.l)}%`;
}

// ---------------------------------------------
// LOGO COLOR EXTRACTION
// ---------------------------------------------

async function extractPaletteFromImage(
  src: string
): Promise<{ primary: HSL; secondary: HSL } | null> {
  try {
    const img = new Image();

    img.crossOrigin = "anonymous";
    img.decoding = "async";

    const imageLoaded = new Promise<HTMLImageElement>(
      (resolve, reject) => {
        img.onload = () => resolve(img);
        img.onerror = reject;
      }
    );

    img.src = src;

    const image = await imageLoaded;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!ctx) return null;

    const width = 64;
    const height = Math.max(
      1,
      Math.round((image.height / image.width) * width)
    );

    canvas.width = width;
    canvas.height = height;

    ctx.drawImage(image, 0, 0, width, height);

    const pixels = ctx.getImageData(
      0,
      0,
      width,
      height
    ).data;

    const bins = new Map<
      number,
      { count: number; r: number; g: number; b: number }
    >();

    for (let i = 0; i < pixels.length; i += 4) {
      const alpha = pixels[i + 3];

      if (alpha < 180) continue;

      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);

      if (max < 40 || min > 230) continue;

      const key =
        ((r >> 4) << 8) |
        ((g >> 4) << 4) |
        (b >> 4);

      const existing = bins.get(key);

      if (existing) {
        existing.count++;
        existing.r += r;
        existing.g += g;
        existing.b += b;
      } else {
        bins.set(key, {
          count: 1,
          r,
          g,
          b,
        });
      }
    }

    if (bins.size === 0) return null;

    const colors = [...bins.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 12)
      .map((item) => ({
        count: item.count,
        hsl: rgbToHsl(
          item.r / item.count,
          item.g / item.count,
          item.b / item.count
        ),
      }));

    let primary = colors[0].hsl;
    let bestScore = Number.NEGATIVE_INFINITY;

    for (const color of colors) {
      const score =
        color.hsl.s * 1.2 -
        Math.abs(color.hsl.l - 50) * 0.8 +
        color.count * 0.02;

      if (score > bestScore) {
        bestScore = score;
        primary = color.hsl;
      }
    }

    const hueDistance = (a: number, b: number) => {
      const distance = Math.abs(a - b);
      return Math.min(distance, 360 - distance);
    };

    let secondary = colors[0].hsl;
    bestScore = Number.NEGATIVE_INFINITY;

    for (const color of colors) {
      const distance = hueDistance(
        color.hsl.h,
        primary.h
      );

      const score =
        distance * 1.2 +
        color.hsl.s * 0.3;

      if (distance > 18 && score > bestScore) {
        bestScore = score;
        secondary = color.hsl;
      }
    }

    const normalize = (color: HSL): HSL => ({
      h: (color.h + 360) % 360,
      s: Math.max(35, Math.min(90, color.s)),
      l: Math.max(28, Math.min(72, color.l)),
    });

    return {
      primary: normalize(primary),
      secondary: normalize(secondary),
    };
  } catch {
    return null;
  }
}

// Update this path if your logo has a different filename.
const LOGO_SRC = "/AAAAAA.PNG";

// ---------------------------------------------
// MAIN ABOUT COMPONENT
// ---------------------------------------------

export default function About() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const tickerRef = useRef<((time: number) => void) | null>(null);

  const shouldReduceMotion = useReducedMotion();

  const [brandPrimary, setBrandPrimary] =
    useState("160 84% 39%");

  const [brandSecondary, setBrandSecondary] =
    useState("173 80% 40%");

  // -------------------------------------------
  // BRAND COLORS
  // -------------------------------------------

  useEffect(() => {
    let mounted = true;

    extractPaletteFromImage(LOGO_SRC).then((palette) => {
      if (!mounted || !palette) return;

      setBrandPrimary(hslToString(palette.primary));
      setBrandSecondary(hslToString(palette.secondary));
    });

    return () => {
      mounted = false;
    };
  }, []);

  const brandStyle = useMemo(
    () =>
      ({
        "--brand-primary": brandPrimary,
        "--brand-secondary": brandSecondary,
      }) as React.CSSProperties,
    [brandPrimary, brandSecondary]
  );

  // -------------------------------------------
  // SMOOTH SCROLL + GSAP ANIMATIONS
  // -------------------------------------------

  useEffect(() => {
    if (shouldReduceMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) =>
        Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const ticker = (time: number) => {
      lenis.raf(time * 1000);
    };

    tickerRef.current = ticker;

    gsap.ticker.add(ticker);

    const context = gsap.context(() => {
      // Value cards
      gsap.fromTo(
        ".about-card",
        {
          y: 45,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".values-grid",
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // Statistics
      gsap.fromTo(
        ".stat-card",
        {
          y: 45,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".stats-section",
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // Mission section
      gsap.fromTo(
        ".mission-content",
        {
          x: -45,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".mission-section",
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // Company card
      gsap.fromTo(
        ".company-info",
        {
          x: 45,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".mission-section",
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // Achievement list
      gsap.fromTo(
        ".achievement-item",
        {
          x: -25,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".achievements-list",
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // Number counter
      gsap.fromTo(
        ".stat-number",
        {
          textContent: 0,
        },
        {
          textContent: (index, target) =>
            target.getAttribute("data-value") || "0",
          duration: 2,
          ease: "power2.out",
          snap: {
            textContent: 1,
          },
          scrollTrigger: {
            trigger: ".stats-section",
            start: "top 75%",
            toggleActions: "play none none none",
          },
        }
      );
    }, sectionRef);

    return () => {
      context.revert();

      if (tickerRef.current) {
        gsap.ticker.remove(tickerRef.current);
      }

      lenis.destroy();
      lenisRef.current = null;
      tickerRef.current = null;
    };
  }, [shouldReduceMotion]);

  // -------------------------------------------
  // VALUES
  // -------------------------------------------

  const values: ValueItem[] = [
    {
      icon: Target,
      title: "Expertise",
      description:
        "A team of experienced professionals ensures delivery of high-quality, industry-specific solutions.",
      color:
        "from-[hsl(var(--brand-primary))] to-[hsl(var(--brand-secondary))]",
      image: "/public/Integrated Infrastructure Engineering Panorama.png",
    },
    {
      icon: Users,
      title: "Reliability",
      description:
        "Known for timely execution and precise solutions that meet and exceed client expectations.",
      color:
        "from-[hsl(var(--brand-primary))] to-[hsl(var(--brand-secondary))]",
      image: "/Solar Farm Construction in Action.png",
    },
    {
      icon: Lightbulb,
      title: "Innovation",
      description:
        "Constantly evolving with cutting-edge technology to provide future-ready solutions.",
      color:
        "from-[hsl(var(--brand-primary))] to-[hsl(var(--brand-secondary))]",
      image: "/Solar Sunrise Over a Photovoltaic Field.png",
    },
    {
      icon: Heart,
      title: "Customer-Centric",
      description:
        "Focused on understanding and adapting to each client's unique needs and requirements.",
      color:
        "from-[hsl(var(--brand-primary))] to-[hsl(var(--brand-secondary))]",
      image: "/Solar-Powered Street Lighting System.png",
    },
  ];

  // -------------------------------------------
  // STATISTICS
  // -------------------------------------------

  const stats = [
    {
      number: 2,
      label: "Projects Completed",
      suffix: "+",
      icon: Building,
    },
    {
      number: 20,
      label: "Expert Team Members",
      suffix: "+",
      icon: Users,
    },
    {
      number: 5,
      label: "Years of Excellence",
      suffix: "",
      icon: Calendar,
    },
    {
      number: 2,
      label: "Client Satisfaction",
      suffix: "%",
      icon: Award,
    },
  ];

  // -------------------------------------------
  // ACHIEVEMENTS
  // -------------------------------------------

  const achievements = [
    "Turnkey EPC Projects up to 400kV",
    "Full project lifecycle support",
    "Quality compliance & sustainable growth",
    "ISO certified processes",
    "24/7 technical support",
    "Pan-India service network",
  ];

  // -------------------------------------------
  // COMPONENT UI
  // -------------------------------------------

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden py-20"
      style={{
        ...brandStyle,
        background: `linear-gradient(135deg, hsl(${brandPrimary} / 0.06), hsl(${brandSecondary} / 0.12))`,
      }}
    >
      <div className="container relative z-10 mx-auto px-5 sm:px-6">

        {/* HEADER */}
        <div className="mb-16 text-center md:mb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="mb-6 inline-block"
          >
            <span className="rounded-full bg-[linear-gradient(90deg,hsl(var(--brand-primary)),hsl(var(--brand-secondary)))] px-6 py-3 text-sm font-semibold text-white shadow-lg">
              About Our Company
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="mb-6 text-4xl font-bold text-gray-800 sm:text-5xl md:text-7xl"
          >
            About Ascendio
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mx-auto max-w-4xl text-base leading-relaxed text-gray-700 sm:text-lg md:text-xl"
          >
            Ascendio Private Limited is a dynamic and future-focused
            company that delivers premium engineering, supply, and
            project solutions across multiple industrial domains.
          </motion.p>
        </div>

        {/* HERO IMAGE */}
        <div className="mb-16 md:mb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative h-64 overflow-hidden rounded-3xl shadow-2xl sm:h-80"
          >
            <img
              src="/Solar Farm Construction in Action.png"
              alt="Solar farm engineering and construction"
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110"
            />

            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(90deg, hsl(${brandPrimary} / 0.12), hsl(${brandSecondary} / 0.08))`,
              }}
            />

            <div className="absolute inset-0 flex items-center justify-center px-4 text-center">
              <div className="text-white">
                <h3 className="mb-4 text-3xl font-bold drop-shadow-lg sm:text-4xl md:text-5xl">
                  Engineering Excellence
                </h3>
                <p className="text-base drop-shadow-md sm:text-lg md:text-xl">
                  Delivering innovative solutions across industries
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* STATISTICS */}
        <div className="stats-section mb-16 md:mb-20">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <motion.div
                  key={stat.label}
                  className="stat-card h-full"
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.08,
                  }}
                >
                  <div className="group flex h-full flex-col items-center rounded-2xl border border-[hsl(var(--brand-secondary))]/40 bg-white p-5 text-center shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[linear-gradient(90deg,hsl(var(--brand-primary)),hsl(var(--brand-secondary)))]">
                      <Icon className="h-6 w-6 text-white" />
                    </div>

                    <div className="mb-2 text-3xl font-bold text-gray-800 sm:text-4xl">
                      <span
                        className="stat-number"
                        data-value={stat.number}
                      >
                        0
                      </span>
                      {stat.suffix}
                    </div>

                    <p className="text-sm font-medium text-gray-600">
                      {stat.label}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* VALUES GRID - ALL FOUR CARDS SAME SIZE */}
        <div className="values-grid mb-16 grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 xl:grid-cols-4 lg:gap-7 md:mb-20">
          {values.map((value) => {
            const Icon = value.icon;

            return (
              <motion.article
                key={value.title}
                className="about-card group flex h-full min-w-0"
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : { y: -6 }
                }
                transition={{
                  duration: 0.35,
                  ease: "easeOut",
                }}
              >
                <div className="relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[hsl(var(--brand-secondary))]/50 bg-white shadow-[0_8px_28px_rgba(15,23,42,0.08)] transition-all duration-500 group-hover:border-[hsl(var(--brand-primary))]/70 group-hover:shadow-[0_18px_42px_rgba(15,23,42,0.14)]">

                  {/* IMAGE - FIXED HEIGHT */}
                  <div className="relative h-52 w-full shrink-0 overflow-hidden bg-slate-100 sm:h-56">
                    <img
                      src={value.image}
                      alt={`${value.title} - Ascendio engineering`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center brightness-105 contrast-105 saturate-110 transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

                    {/* ICON */}
                    <div
                      className={`absolute left-5 top-5 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-r ${value.color} shadow-lg`}
                    >
                      <Icon className="h-7 w-7 text-white" />
                    </div>
                  </div>

                  {/* CONTENT - FLEXIBLE EQUAL HEIGHT */}
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="mb-3 min-h-[56px] text-xl font-bold leading-7 text-gray-800">
                      {value.title}
                    </h3>

                    <p className="flex-1 text-sm leading-7 text-gray-600">
                      {value.description}
                    </p>
                  </div>

                  {/* BOTTOM ACCENT */}
                  <div
                    className={`h-1 w-full shrink-0 bg-gradient-to-r ${value.color} opacity-70 transition-opacity duration-300 group-hover:opacity-100`}
                  />
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* MISSION AND VISION */}
        <div className="mission-section relative overflow-hidden rounded-3xl border border-[hsl(var(--brand-secondary))]/50 bg-white p-6 shadow-2xl sm:p-8 md:p-12">
          <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">

            {/* LEFT CONTENT */}
            <div className="mission-content">
              <div className="mb-7">
                <span className="inline-flex items-center rounded-full bg-[linear-gradient(90deg,hsl(var(--brand-primary)),hsl(var(--brand-secondary)))] px-4 py-2 text-sm font-semibold text-white">
                  <Award className="mr-2 h-4 w-4" />
                  Our Mission & Vision
                </span>
              </div>

              <h3 className="mb-6 text-3xl font-bold leading-tight text-gray-800 md:text-4xl">
                Driving Excellence Through Innovation & Quality
              </h3>

              <p className="mb-8 rounded-r-lg border-l-4 border-[hsl(var(--brand-primary))] bg-[hsl(var(--brand-primary))]/5 py-3 pl-4 text-base leading-relaxed text-gray-700 sm:text-lg">
                To be the premier engineering solutions provider,
                setting new benchmarks in quality and performance
                through cutting-edge innovation, unwavering
                reliability, and exceptional customer satisfaction
                across all industrial domains.
              </p>

              {/* CORE FOCUS */}
              <div className="mb-8">
                <h4 className="mb-4 flex items-center text-xl font-bold text-gray-800">
                  <Target className="mr-2 h-5 w-5 text-[hsl(var(--brand-primary))]" />
                  Core Focus Areas
                </h4>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    {
                      icon: Zap,
                      label: "Electrical & Power Systems",
                    },
                    {
                      icon: Building,
                      label: "Mechanical Engineering",
                    },
                    {
                      icon: Globe,
                      label: "Oil & Gas Infrastructure",
                    },
                    {
                      icon: Users,
                      label: "Industrial Projects",
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.label}
                        className="flex items-start gap-3 rounded-lg bg-[hsl(var(--brand-primary))]/5 p-3"
                      >
                        <Icon className="mt-1 h-4 w-4 shrink-0 text-[hsl(var(--brand-primary))]" />
                        <span className="text-sm text-gray-700">
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* WHY CHOOSE US */}
              <div className="mb-8">
                <h4 className="mb-4 flex items-center text-xl font-bold text-gray-800">
                  <Shield className="mr-2 h-5 w-5 text-[hsl(var(--brand-primary))]" />
                  Why Choose Ascendio?
                </h4>

                <div className="space-y-3">
                  {[
                    "ISO Certified Quality Processes",
                    "End-to-End Project Lifecycle Support",
                    "24/7 Technical Support & Maintenance",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 rounded-lg border border-[hsl(var(--brand-primary))]/10 bg-gradient-to-r from-white to-[hsl(var(--brand-primary))]/5 p-3"
                    >
                      <CheckCircle className="h-4 w-4 shrink-0 text-[hsl(var(--brand-primary))]" />
                      <span className="text-sm text-gray-700">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* ACHIEVEMENTS */}
              <div className="achievements-list">
                <h4 className="mb-4 text-xl font-bold text-gray-800">
                  Our Achievements
                </h4>

                <div className="space-y-3">
                  {achievements.map((achievement) => (
                    <div
                      key={achievement}
                      className="achievement-item flex items-center gap-3"
                    >
                      <CheckCircle className="h-4 w-4 shrink-0 text-[hsl(var(--brand-primary))]" />
                      <span className="text-sm text-gray-700">
                        {achievement}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT COMPANY CARD */}
            <div className="company-info">
              <div className="relative overflow-hidden rounded-3xl shadow-2xl">
                <div className="relative min-h-[440px] sm:min-h-[480px]">

                  <img
                    src="https://images.pexels.com/photos/1108101/pexels-photo-1108101.jpeg?auto=compress&cs=tinysrgb&w=1000&h=1000&fit=crop"
                    alt="Industrial engineering and infrastructure"
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover brightness-105 contrast-105 saturate-110"
                  />

                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(0deg, hsl(${brandPrimary} / 0.90) 0%, hsl(${brandPrimary} / 0.45) 48%, transparent 100%)`,
                    }}
                  />

                  <div className="absolute inset-0 flex flex-col justify-end p-5 text-white sm:p-8">

                    <div className="mb-6 flex justify-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 ring-2 ring-white/30 backdrop-blur-sm">
                        <Award className="h-8 w-8 text-white" />
                      </div>
                    </div>

                    <div className="text-center">
                      <h4 className="mb-4 text-2xl font-bold drop-shadow-lg sm:text-3xl">
                        Engineering Excellence Since 2020
                      </h4>

                      <p className="mb-6 text-base drop-shadow-md sm:text-lg">
                        Trusted Partner in Industrial Solutions
                      </p>

                      <div className="space-y-4 rounded-xl border border-white/20 bg-white/10 p-4 text-sm backdrop-blur-md">

                        <div className="flex items-center justify-center gap-2">
                          <Building className="h-4 w-4" />
                          <span className="font-semibold">
                            CIN: U52599UP2020PTC136596
                          </span>
                        </div>

                        <div className="border-t border-white/30 pt-3 text-center">
                          <p className="font-semibold">
                            Greater Noida West
                          </p>
                          <p>
                            Gautam Buddha Nagar, Uttar Pradesh – 201301
                          </p>
                        </div>

                        <div className="flex justify-center gap-5 pt-2">
                          <div className="flex items-center gap-1">
                            <Shield className="h-3 w-3 text-green-300" />
                            <span className="text-xs">
                              ISO Certified
                            </span>
                          </div>

                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3 text-blue-300" />
                            <span className="text-xs">
                              Expert Team
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ADDITIONAL HIGHLIGHTS */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-[hsl(var(--brand-primary))]/20 bg-white p-4 text-center shadow-lg">
                  <Target className="mx-auto mb-2 h-6 w-6 text-[hsl(var(--brand-primary))]" />
                  <div className="text-sm font-semibold text-gray-800">
                    Quality Focus
                  </div>
                  <div className="text-xs text-gray-600">
                    ISO Standards
                  </div>
                </div>

                <div className="rounded-xl border border-[hsl(var(--brand-primary))]/20 bg-white p-4 text-center shadow-lg">
                  <Lightbulb className="mx-auto mb-2 h-6 w-6 text-[hsl(var(--brand-primary))]" />
                  <div className="text-sm font-semibold text-gray-800">
                    Innovation
                  </div>
                  <div className="text-xs text-gray-600">
                    Cutting-edge Solutions
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
