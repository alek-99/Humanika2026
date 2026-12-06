
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";

import {
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

import {
  SiJavascript,
  SiTypescript,
  SiPython,
  SiPhp,
  SiLaravel,
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiHtml5,
  SiCss,
  SiTailwindcss,
  SiPostgresql,
  SiMongodb,
  SiGit,
  SiGithub,
  SiFigma,
} from "react-icons/si";

// ==========================================
// TECHNOLOGIES
// ==========================================

const technologies = [
  {
    name: "JavaScript",
    icon: SiJavascript,
    color: "#F7DF1E",
    position: "right-[-5px] top-0 md:right-[-35px] md:top-5",
    delay: 0,
  },
  {
    name: "TypeScript",
    icon: SiTypescript,
    color: "#3178C6",
    position: "left-[-5px] top-8 md:left-[-45px] md:top-16",
    delay: 0.5,
  },
  {
    name: "Python",
    icon: SiPython,
    color: "#3776AB",
    position: "right-[-12px] top-[115px] md:right-[-65px] md:top-36",
    delay: 1,
  },
  {
    name: "React",
    icon: SiReact,
    color: "#61DAFB",
    position: "left-[-12px] top-[145px] md:left-[-65px] md:top-44",
    delay: 1.5,
  },
  {
    name: "PHP",
    icon: SiPhp,
    color: "#777BB4",
    position: "right-[-5px] bottom-12 md:right-[-35px] md:bottom-[-5px]",
    delay: 0.8,
  },
  {
    name: "Next.js",
    icon: SiNextdotjs,
    color: "#334155",
    position: "left-12 bottom-[-5px] md:left-12 md:bottom-[-45px]",
    delay: 1.2,
  },
  {
    name: "Node.js",
    icon: SiNodedotjs,
    color: "#339933",
    position: "left-[-5px] bottom-14 md:left-[-45px] md:bottom-[-5px]",
    delay: 0.3,
  },
  {
    name: "Laravel",
    icon: SiLaravel,
    color: "#FF2D20",
    position: "right-12 top-[-5px] md:right-12 md:top-[-45px]",
    delay: 1.7,
  },
  {
    name: "HTML5",
    icon: SiHtml5,
    color: "#E34F26",
    position: "left-[-25px] top-1/2 md:left-[-85px]",
    delay: 0.6,
  },
  {
    name: "CSS3",
    icon: SiCss,
    color: "#1572B6",
    position: "right-[-25px] top-1/2 md:right-[-85px]",
    delay: 1.4,
  },
  {
    name: "Tailwind CSS",
    icon: SiTailwindcss,
    color: "#06B6D4",
    position: "left-4 top-[-5px] md:left-0 md:top-[-40px]",
    delay: 0.9,
  },
  {
    name: "PostgreSQL",
    icon: SiPostgresql,
    color: "#4169E1",
    position: "right-16 bottom-[-5px] md:right-20 md:bottom-[-45px]",
    delay: 1.8,
  },
  {
    name: "MongoDB",
    icon: SiMongodb,
    color: "#47A248",
    position: "left-16 bottom-[-5px] md:left-20 md:bottom-[-55px]",
    delay: 1.1,
  },
  {
    name: "Git",
    icon: SiGit,
    color: "#F05032",
    position: "right-0 top-[-5px] md:right-0 md:top-[-20px]",
    delay: 0.4,
  },
  {
    name: "GitHub",
    icon: SiGithub,
    color: "#334155",
    position: "left-0 bottom-20 md:left-[-20px] md:bottom-20",
    delay: 1.6,
  },
  {
    name: "Figma",
    icon: SiFigma,
    color: "#F24E1E",
    position: "right-0 bottom-20 md:right-[-20px] md:bottom-20",
    delay: 0.7,
  },
];

const springConfig = {
  stiffness: 100,
  damping: 20,
  mass: 0.5,
};

// ==========================================
// HERO SECTION
// ==========================================

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const illustrationRef = useRef<HTMLDivElement>(null);

  const shouldReduceMotion = useReducedMotion();

  // Mouse position
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  // 3D rotation
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [9, -9]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

  // Spotlight
  const spotlightX = useMotionValue(0);
  const spotlightY = useMotionValue(0);

  const smoothSpotX = useSpring(spotlightX, {
    stiffness: 60,
    damping: 25,
  });

  const smoothSpotY = useSpring(spotlightY, {
    stiffness: 60,
    damping: 25,
  });

  // ==========================================
  // MOUSE HANDLER
  // ==========================================

  const handleMouseMove = (
    event: React.PointerEvent<HTMLElement>
  ) => {
    if (shouldReduceMotion || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x / rect.width - 0.5);
    mouseY.set(y / rect.height - 0.5);

    spotlightX.set(x);
    spotlightY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  // ==========================================
  // ENTRANCE ANIMATION
  // ==========================================

  const entrance = {
    hidden: {
      opacity: 0,
      y: 35,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  return (
    <motion.section
      ref={sectionRef}
      onPointerMove={handleMouseMove}
      onPointerLeave={handleMouseLeave}
      initial="hidden"
      animate="visible"
      className="relative min-h-[720px] overflow-hidden bg-[#F8FAFF] text-slate-900"
    >
      {/* ================================== */}
      {/* BACKGROUND */}
      {/* ================================== */}

      <div className="pointer-events-none absolute inset-0">

        {/* Main radial glow */}

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(37,99,235,0.20),transparent_65%)]" />

        {/* Animated glow */}

        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0.8, 0.5],
                }
          }
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute left-1/2 top-1/2 h-[450px] w-[450px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/15 blur-[130px]"
        />

        {/* Grid */}

        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(15,23,42,.10) 1px, transparent 1px), linear-gradient(90deg,rgba(15,23,42,.10) 1px,transparent 1px)",
            backgroundSize: "55px 55px",
          }}
        />

        {/* Bottom glow */}

        <div className="absolute bottom-0 left-1/2 h-[200px] w-[700px] -translate-x-1/2 rounded-full bg-blue-500/10 blur-[100px]" />

        {/* Mouse spotlight */}

        {!shouldReduceMotion && (
          <motion.div
            className="absolute h-[420px] w-[420px] rounded-full bg-blue-500/[0.08] blur-[100px]"
            style={{
              left: smoothSpotX,
              top: smoothSpotY,
              x: "-50%",
              y: "-50%",
            }}
          />
        )}

        {/* Floating particles */}

        {!shouldReduceMotion &&
          Array.from({ length: 18 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute h-1 w-1 rounded-full bg-blue-300/50"
              style={{
                left: `${(i * 37) % 100}%`,
                top: `${(i * 53) % 100}%`,
              }}
              animate={{
                y: [-10, 15, -10],
                opacity: [0.2, 0.8, 0.2],
                scale: [0.7, 1.3, 0.7],
              }}
              transition={{
                duration: 3 + (i % 4),
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.2,
              }}
            />
          ))}
      </div>

      {/* ================================== */}
      {/* MAIN CONTAINER */}
      {/* ================================== */}

      <div className="relative mx-auto flex min-h-[720px] max-w-7xl items-center px-5 lg:px-12">

        {/* Background typography */}

        <motion.div
          initial={{
            opacity: 0,
            scale: 0.8,
          }}
          animate={{
            opacity: 1,
            scale: 1,
          }}
          transition={{
            duration: 1.5,
          }}
          className="pointer-events-none absolute left-1/2 top-[42%] z-0 w-full -translate-x-1/2 -translate-y-1/2 text-center"
        >
          <h1 className="select-none whitespace-nowrap text-[17vw] font-black leading-none tracking-[-0.09em] text-slate-900/[0.045] md:text-[15vw]">
            HUMANIKA
          </h1>
        </motion.div>

        {/* Main content */}

        <div className="relative z-20 w-full">

          {/* ================================== */}
          {/* CENTER ILLUSTRATION */}
          {/* ================================== */}

          <div
            ref={illustrationRef}
            className="relative mx-auto flex h-[390px] max-w-3xl items-center justify-center overflow-visible md:h-[440px]"
          >

            {/* Outer orbit */}

            <motion.div
              animate={
                shouldReduceMotion
                  ? {}
                  : {
                      rotate: 360,
                    }
              }
              transition={{
                duration: 60,
                repeat: Infinity,
                ease: "linear",
              }}
              className="pointer-events-none absolute h-[280px] w-[280px] rounded-full border border-blue-200/70 md:h-[400px] md:w-[400px]"
            >
              <div className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-blue-500 shadow-[0_0_15px_#3b82f6]" />
            </motion.div>

            {/* Dashed orbit */}

            <motion.div
              animate={
                shouldReduceMotion
                  ? {}
                  : {
                      rotate: -360,
                    }
              }
              transition={{
                duration: 45,
                repeat: Infinity,
                ease: "linear",
              }}
              className="pointer-events-none absolute h-[240px] w-[240px] rounded-full border border-dashed border-blue-300/50 md:h-[340px] md:w-[340px]"
            >
              <div className="absolute right-5 top-10 h-2 w-2 rounded-full bg-cyan-500 shadow-[0_0_15px_#22d3ee]" />
            </motion.div>

            {/* Inner orbit */}

            <motion.div
              animate={
                shouldReduceMotion
                  ? {}
                  : {
                      rotate: 360,
                    }
              }
              transition={{
                duration: 35,
                repeat: Infinity,
                ease: "linear",
              }}
              className="pointer-events-none absolute h-[190px] w-[190px] rounded-full border border-blue-200/60 md:h-[270px] md:w-[270px]"
            />

            {/* Orbit glow */}

            <motion.div
              animate={
                shouldReduceMotion
                  ? {}
                  : {
                      scale: [1, 1.2, 1],
                      opacity: [0.4, 0.8, 0.4],
                    }
              }
              transition={{
                duration: 4,
                repeat: Infinity,
              }}
              className="pointer-events-none absolute h-[230px] w-[230px] rounded-full bg-blue-500/10 blur-[60px] md:h-[300px] md:w-[300px]"
            />

            {/* ================================== */}
            {/* CENTRAL LOGO */}
            {/* ================================== */}

            <motion.div
              style={
                shouldReduceMotion
                  ? {}
                  : {
                      rotateX,
                      rotateY,
                      transformPerspective: 1000,
                    }
              }
              whileHover={
                shouldReduceMotion
                  ? {}
                  : {
                      scale: 1.06,
                      transition: {
                        duration: 0.3,
                      },
                    }
              }
              className="relative z-10 flex h-52 w-52 items-center justify-center"
            >
              {/* Glass background */}

              <motion.div
                animate={
                  shouldReduceMotion
                    ? {}
                    : {
                        rotate: [45, 48, 45],
                      }
                }
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute inset-3 rounded-[40px] border border-blue-200 bg-gradient-to-br from-white via-blue-50 to-slate-100 shadow-[0_30px_100px_rgba(37,99,235,0.12)] backdrop-blur-xl"
              />

              <div className="pointer-events-none absolute inset-10 rotate-45 rounded-3xl border border-blue-200/80 bg-gradient-to-br from-blue-100/80 to-transparent" />

              {/* Logo */}

              <motion.div
                animate={
                  shouldReduceMotion
                    ? {}
                    : {
                        y: [0, -8, 0],
                      }
                }
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative z-10 flex flex-col items-center"
              >
                <motion.div
                  whileHover={
                    shouldReduceMotion
                      ? {}
                      : {
                          boxShadow:
                            "0 0 70px rgba(59,130,246,0.6)",
                        }
                  }
                  className="flex h-28 w-28 items-center justify-center rounded-[30px] border border-blue-200 bg-gradient-to-br from-blue-100 to-white p-4 shadow-[0_15px_60px_rgba(37,99,235,0.35)] md:h-36 md:w-36"
                >
                  <Image
                    src="/images/logo.png"
                    alt="Logo HUMANIKA"
                    width={180}
                    height={180}
                    priority
                    draggable={false}
                    className="h-full w-full select-none object-contain drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                  />
                </motion.div>

                <span className="mt-3 text-[10px] font-bold tracking-[5px] text-blue-700">
                  HUMANIKA
                </span>
              </motion.div>
            </motion.div>

            {/* ================================== */}
            {/* DRAGGABLE TECHNOLOGY ICONS */}
            {/* ================================== */}

            {technologies.map((tech) => {
              const Icon = tech.icon;

              return (
                <motion.div
                  key={tech.name}
                  title={`${tech.name} - Drag to move`}
                  drag
                  dragConstraints={illustrationRef}
                  dragElastic={0.18}
                  dragMomentum={false}
                  dragTransition={{
                    bounceStiffness: 300,
                    bounceDamping: 20,
                  }}
                  initial={{
                    opacity: 0,
                    scale: 0,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: shouldReduceMotion
                      ? 0
                      : [0, -12, 0],
                  }}
                  transition={{
                    opacity: {
                      duration: 0.5,
                      delay: tech.delay * 0.3,
                    },
                    scale: {
                      type: "spring",
                      stiffness: 200,
                      delay: tech.delay * 0.3,
                    },
                    y: {
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: tech.delay,
                    },
                  }}
                  whileDrag={{
                    scale: 1.35,
                    rotate: 8,
                    zIndex: 100,
                    boxShadow:
                      "0 20px 50px rgba(37,99,235,0.25)",
                  }}
                  whileHover={
                    shouldReduceMotion
                      ? {}
                      : {
                          scale: 1.2,
                          rotate: [0, -8, 8, 0],
                          zIndex: 50,
                          transition: {
                            duration: 0.25,
                          },
                        }
                  }
                  className={`absolute z-20 cursor-grab touch-none select-none active:cursor-grabbing ${tech.position}`}
                  style={{
                    touchAction: "none",
                  }}
                >
                  <div className="group flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/95 shadow-[0_8px_30px_rgba(15,23,42,0.10)] backdrop-blur-xl transition-colors duration-300 hover:border-blue-400/60 hover:bg-blue-50 md:h-12 md:w-12">
                    <Icon
                      size={25}
                      style={{
                        color: tech.color,
                      }}
                      className="pointer-events-none transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* ================================== */}
          {/* ACCENT TYPOGRAPHY */}
          {/* ================================== */}

          <div className="pointer-events-none absolute left-0 right-0 top-[35%] z-20 flex -translate-y-1/2 items-center justify-between md:top-[38%]">
            <motion.span
              variants={entrance}
              className="font-serif text-[clamp(34px,7vw,88px)] italic leading-none tracking-tight text-blue-500"
            >
              Beyond
            </motion.span>

            <motion.span
              variants={entrance}
              transition={{
                delay: 0.2,
              }}
              className="font-serif text-[clamp(34px,7vw,88px)] italic leading-none tracking-tight text-blue-500"
            >
              The Code.
            </motion.span>
          </div>

          {/* ================================== */}
          {/* SUBTITLE */}
          {/* ================================== */}

          <motion.div
            variants={entrance}
            transition={{
              delay: 0.3,
            }}
            className="relative z-30 mx-auto -mt-2 max-w-xl text-center"
          >
            <motion.div
              initial={{
                opacity: 0,
                y: 15,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: 0.6,
                duration: 0.7,
              }}
              className="flex items-center justify-center gap-2"
            >
              <p className="text-sm font-bold tracking-[3px] text-slate-800 md:text-base">
                ONE VISION, ONE GENERATION.
              </p>
            </motion.div>

            <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-slate-500 md:text-sm">
              Wadah kolaborasi, kreativitas, dan inovasi mahasiswa
              Teknik Informatika untuk membangun masa depan teknologi.
            </p>

            {/* CTA BUTTONS */}

            <motion.div
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: 0.8,
              }}
              className="mt-7 flex flex-wrap justify-center gap-3"
            >
              <motion.div
                whileHover={
                  shouldReduceMotion
                    ? {}
                    : {
                        scale: 1.06,
                        y: -5,
                      }
                }
                whileTap={{
                  scale: 0.96,
                }}
              >
                <Link
                  href="#tentang"
                  className="group flex items-center gap-3 rounded-full bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(37,99,235,0.25)] transition-all duration-300 hover:bg-blue-500 hover:shadow-[0_8px_40px_rgba(37,99,235,0.5)]"
                >
                  Kenali HUMANIKA

                  <ArrowUpRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </Link>
              </motion.div>

              <motion.div
                whileHover={
                  shouldReduceMotion
                    ? {}
                    : {
                        scale: 1.06,
                        y: -5,
                      }
                }
                whileTap={{
                  scale: 0.96,
                }}
              >
                <Link
                  href="#kegiatan"
                  className="flex items-center gap-2 rounded-full border border-slate-300 bg-white/80 px-7 py-3.5 text-sm font-semibold transition-all duration-300 hover:border-blue-400/40 hover:bg-blue-50"
                >
                  Lihat Kegiatan
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* ================================== */}
        {/* LEFT INFORMATION */}
        {/* ================================== */}

        <motion.div
          initial={{
            opacity: 0,
            x: -30,
          }}
          animate={{
            opacity: 1,
            x: 0,
          }}
          transition={{
            delay: 1,
          }}
          className="absolute bottom-8 left-6 z-20 hidden max-w-[190px] lg:block"
        >
          <p className="text-[10px] font-bold tracking-[2px] text-blue-400">
            OUR ORGANIZATION
          </p>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Bersama membangun ekosistem teknologi yang inovatif,
            kreatif, dan kolaboratif.
          </p>
        </motion.div>

        {/* ================================== */}
        {/* RIGHT CARD */}
        {/* ================================== */}

        <motion.div
          initial={{
            opacity: 0,
            x: 30,
          }}
          animate={{
            opacity: 1,
            x: 0,
          }}
          transition={{
            delay: 1.1,
          }}
          whileHover={
            shouldReduceMotion
              ? {}
              : {
                  y: -8,
                  borderColor: "rgba(96,165,250,0.5)",
                }
          }
          className="absolute bottom-8 right-6 z-20 hidden w-48 rounded-2xl border border-blue-200/70 bg-white/85 p-5 backdrop-blur-xl lg:block"
        >
          <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl border border-blue-200 bg-blue-50">
            <CalendarDays
              size={18}
              className="text-blue-600"
            />
          </div>

          <p className="text-[10px] font-bold tracking-widest text-slate-500">
            WHAT&apos;S HAPPENING?
          </p>

          <h3 className="mt-2 text-base font-bold">
            Explore Our Events
          </h3>

          <p className="mt-2 text-[11px] leading-5 text-slate-500">
            Temukan informasi kegiatan, agenda, dan program terbaru HIMATIF.
          </p>

          <Link
            href="#kegiatan"
            className="mt-5 flex items-center gap-2 text-xs font-semibold text-blue-400 transition hover:text-blue-600"
          >
            Lihat selengkapnya

            <ArrowUpRight size={14} />
          </Link>
        </motion.div>

      

        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          transition={{
            delay: 1.5,
          }}
          className="absolute bottom-8 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 text-slate-400 md:flex"
        >
        

          <motion.div
            animate={
              shouldReduceMotion
                ? {}
                : {
                    y: [0, 8, 0],
                  }
            }
            transition={{
              duration: 1.5,
              repeat: Infinity,
            }}
          >
            <ArrowDown
              size={16}
              className="text-blue-400"
            />
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
}
