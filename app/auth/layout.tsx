'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { ShieldCheck, Sprout, TrendingUp } from 'lucide-react'

const highlights = [
  { icon: Sprout, label: 'Crop & livestock intelligence' },
  { icon: TrendingUp, label: 'Live marketplace & pricing' },
  { icon: ShieldCheck, label: 'Bank-grade data security' },
]

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen w-full lg:grid lg:grid-cols-2 bg-background">
      {/* Brand / hero panel */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden">
        <Image
          src="/auth-hero.png"
          alt="Aerial view of healthy Namibian farmland at golden hour"
          fill
          priority
          className="object-cover"
          sizes="50vw"
        />
        {/* Photographic overlay: lighter at top, dark at bottom for text contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.16_0.04_150)] from-25% via-[oklch(0.22_0.05_150)]/70 via-55% to-[oklch(0.3_0.05_150)]/25" />
        <div className="absolute inset-0 bg-primary/10" />

        <div className="relative z-10 flex items-center gap-3 p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-foreground/15 backdrop-blur-sm ring-1 ring-primary-foreground/20">
            <Image src="/logo.png" alt="AgroTech" width={32} height={32} className="rounded-md" />
          </div>
          <div className="leading-tight">
            <p className="text-lg font-bold tracking-tight text-primary-foreground">AgroTech</p>
            <p className="text-xs font-medium text-primary-foreground/70">Enterprise Agriculture Platform</p>
          </div>
        </div>

        <div className="relative z-10 px-10 pb-12">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="max-w-md text-balance text-4xl font-bold leading-tight tracking-tight text-primary-foreground"
          >
            Grow smarter. Sell better. Farm with confidence.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
            className="mt-4 max-w-md text-pretty text-base leading-relaxed text-primary-foreground/80"
          >
            The all-in-one digital platform connecting Namibian farmers, buyers, and
            agronomy experts — from field to market.
          </motion.p>

          <div className="mt-8 grid gap-3">
            {highlights.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.2 + i * 0.1 }}
                className="flex items-center gap-3 text-primary-foreground/90"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-foreground/15 ring-1 ring-primary-foreground/20">
                  <item.icon className="h-4.5 w-4.5" />
                </span>
                <span className="text-sm font-medium">{item.label}</span>
              </motion.div>
            ))}
          </div>

          <div className="mt-10 flex items-center gap-6 border-t border-primary-foreground/15 pt-6">
            <Stat value="13" label="Regions covered" />
            <div className="h-8 w-px bg-primary-foreground/15" />
            <Stat value="4" label="User roles" />
            <div className="h-8 w-px bg-primary-foreground/15" />
            <Stat value="100%" label="Locally built" />
          </div>
        </div>
      </aside>

      {/* Form panel */}
      <main className="relative flex min-h-screen flex-col">
        {/* Mobile brand header */}
        <header className="flex items-center gap-3 p-6 lg:hidden">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
            <Image src="/logo.png" alt="AgroTech" width={30} height={30} className="rounded-md" />
          </div>
          <div className="leading-tight">
            <p className="text-base font-bold tracking-tight text-foreground">AgroTech</p>
            <p className="text-[11px] font-medium text-muted-foreground">Enterprise Agriculture</p>
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center px-6 pb-10 lg:px-12">
          {children}
        </div>

        <footer className="px-6 pb-6 text-center lg:px-12">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} AgroTech. Empowering Namibian agriculture.
          </p>
        </footer>
      </main>
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-bold tracking-tight text-primary-foreground">{value}</p>
      <p className="text-xs text-primary-foreground/70">{label}</p>
    </div>
  )
}
