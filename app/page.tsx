'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Sprout, Users, ShoppingBasket, MessageCircle } from 'lucide-react'

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 12,
    },
  },
}

const logoVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 200,
      damping: 15,
    },
  },
}

const featureCardVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 12,
    },
  },
  hover: {
    scale: 1.03,
    boxShadow: '0 10px 30px -10px rgba(0,0,0,0.15)',
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 15,
    },
  },
}

const buttonVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 12,
    },
  },
  hover: {
    scale: 1.02,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 10,
    },
  },
  tap: {
    scale: 0.98,
  },
}

export default function WelcomePage() {
  const router = useRouter()

  useEffect(() => {
    // Check if user is already logged in
    fetch('/api/auth/session')
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          router.push('/dashboard')
        }
      })
      .catch(() => {})
  }, [router])

  const features = [
    {
      icon: Sprout,
      title: 'Smart Crop Planning',
      description: 'Get personalized guidance from planting to harvest',
    },
    {
      icon: Users,
      title: 'Livestock Management',
      description: 'Track health, vaccinations, and breeding records',
    },
    {
      icon: ShoppingBasket,
      title: 'Marketplace',
      description: 'Connect directly with buyers for your produce',
    },
    {
      icon: MessageCircle,
      title: 'Expert Support',
      description: 'Access agricultural experts for advice',
    },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-background overflow-hidden">
      {/* Animated background elements */}
      <div className="fixed inset-0 pointer-events-none">
        <motion.div
          className="absolute top-20 left-10 w-64 h-64 bg-primary/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute bottom-20 right-10 w-80 h-80 bg-accent/5 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.5, 0.3, 0.5],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      {/* Hero Section */}
      <motion.div
        className="flex-1 flex flex-col items-center justify-center px-4 py-8 relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="w-full max-w-md mx-auto text-center">
          {/* Logo */}
          <motion.div className="mb-6" variants={logoVariants}>
            <motion.div
              animate={{
                y: [0, -8, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <Image
                src="/logo.png"
                alt="AgroTech Logo"
                width={180}
                height={180}
                className="mx-auto drop-shadow-lg"
                priority
              />
            </motion.div>
          </motion.div>

          {/* Tagline */}
          <motion.h1
            className="text-2xl font-bold text-foreground mb-2"
            variants={itemVariants}
          >
            Welcome to AgroTech
          </motion.h1>
          <motion.p
            className="text-muted-foreground mb-8"
            variants={itemVariants}
          >
            Grow Smart, Farm Better, Live Better
          </motion.p>

          {/* Features Grid */}
          <motion.div
            className="grid grid-cols-2 gap-3 mb-8"
            variants={containerVariants}
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                className="bg-card rounded-xl p-4 border border-border text-left cursor-pointer"
                variants={featureCardVariants}
                whileHover="hover"
                custom={index}
              >
                <motion.div
                  animate={{
                    rotate: [0, 5, -5, 0],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: index * 0.5,
                  }}
                >
                  <feature.icon className="h-6 w-6 text-primary mb-2" />
                </motion.div>
                <h3 className="font-medium text-sm text-foreground">
                  {feature.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div className="space-y-3" variants={containerVariants}>
            <motion.div variants={buttonVariants} whileHover="hover" whileTap="tap">
              <Button asChild className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/25">
                <Link href="/auth/register">Get Started</Link>
              </Button>
            </motion.div>
            <motion.div variants={buttonVariants} whileHover="hover" whileTap="tap">
              <Button asChild variant="outline" className="w-full h-12 text-base">
                <Link href="/auth/login">I already have an account</Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Footer */}
          <motion.p
            className="text-xs text-muted-foreground mt-8"
            variants={itemVariants}
          >
            By continuing, you agree to our Terms of Service and Privacy Policy
          </motion.p>
        </div>
      </motion.div>

      {/* Bottom decoration */}
      <motion.div
        className="h-2 bg-gradient-to-r from-primary via-accent to-primary"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1, delay: 0.8, ease: 'easeOut' }}
      />
    </div>
  )
}
