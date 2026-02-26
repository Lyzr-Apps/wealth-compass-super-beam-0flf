'use client'

import React, { useState, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { FiCopy, FiCheck, FiSend, FiMessageSquare, FiFileText, FiTarget, FiLayers, FiList, FiUsers, FiMail, FiHelpCircle, FiServer, FiZap, FiEdit3, FiExternalLink, FiDownload, FiChevronDown, FiChevronUp } from 'react-icons/fi'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

// ---- TypeScript Interfaces ----

interface HeroSection {
  headline: string
  subheadline: string
}

interface ProblemStatement {
  title: string
  content: string
  pain_points: string[]
}

interface Feature {
  name: string
  description: string
}

interface SolutionFeatures {
  title: string
  intro: string
  features: Feature[]
}

interface Step {
  step_number: string
  title: string
  description: string
}

interface HowItWorks {
  title: string
  steps: Step[]
}

interface SocialProofPlaceholder {
  type: string
  template: string
  guidance: string
}

interface SocialProof {
  title: string
  placeholders: SocialProofPlaceholder[]
}

interface EmailSignupCTA {
  headline: string
  supporting_copy: string
  button_text: string
  privacy_note: string
}

interface FAQ {
  question: string
  answer: string
}

interface FAQSection {
  title: string
  faqs: FAQ[]
}

interface Platform {
  name: string
  steps: string[]
  tip: string
}

interface HostingGuide {
  title: string
  intro: string
  platforms: Platform[]
  email_capture_tip: string
}

interface GeneratedLandingPage {
  hero_section?: HeroSection
  problem_statement?: ProblemStatement
  solution_features?: SolutionFeatures
  how_it_works?: HowItWorks
  social_proof?: SocialProof
  email_signup_cta?: EmailSignupCTA
  faq_section?: FAQSection
  hosting_guide?: HostingGuide
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

// ---- Constants ----

const AGENT_ID = '69a019e68b888baee3576ccb'

const SAMPLE_DATA: GeneratedLandingPage = {
  hero_section: {
    headline: 'Take Control of Your Financial Future Today',
    subheadline: 'WealthBridge brings all your finances together in one intuitive platform -- so you can plan smarter, invest wiser, and live the life you deserve.'
  },
  problem_statement: {
    title: 'The Problem',
    content: 'Most Indians juggle multiple bank accounts, fixed deposits, mutual funds, and insurance policies across different platforms. There is no single place to see the full picture, making financial planning feel overwhelming and fragmented.',
    pain_points: [
      'Scattered finances across 5+ apps and portals',
      'No clear roadmap for major life milestones',
      'Generic investment advice that does not match your goals',
      'Fear of making costly financial mistakes'
    ]
  },
  solution_features: {
    title: 'How WealthBridge Solves This',
    intro: 'WealthBridge is your personal financial command center, built for the ambitions of India\'s rising middle class.',
    features: [
      { name: 'Multi-Account Integration', description: 'Connect all your bank accounts, investments, and insurance in one dashboard for a complete financial overview.' },
      { name: 'Milestone-Based Goal Planning', description: 'Plan for your first home, children\'s education, or dream retirement with personalized timelines and strategies.' },
      { name: 'AI-Powered Investment Guidance', description: 'Get tailored investment recommendations based on your unique risk profile, income, and life goals.' }
    ]
  },
  how_it_works: {
    title: 'How It Works',
    steps: [
      { step_number: '1', title: 'Connect Your Accounts', description: 'Link your bank accounts, demat accounts, and insurance policies in minutes.' },
      { step_number: '2', title: 'Set Your Goals', description: 'Tell us about your life milestones and financial aspirations.' },
      { step_number: '3', title: 'Get Your Plan', description: 'Receive a personalized financial roadmap with actionable investment recommendations.' }
    ]
  },
  social_proof: {
    title: 'Trusted by Thousands',
    placeholders: [
      { type: 'Testimonial', template: '"WealthBridge helped me see all my finances clearly for the first time." -- [Customer Name], [City]', guidance: 'Replace with real customer testimonials once available.' },
      { type: 'Statistic', template: '[X]+ users trust WealthBridge with their financial planning', guidance: 'Update with actual user count after launch.' },
      { type: 'Media Mention', template: 'Featured in [Publication Name]', guidance: 'Add media logos and mentions as they come in.' }
    ]
  },
  email_signup_cta: {
    headline: 'Be the First to Experience WealthBridge',
    supporting_copy: 'Join our early access list and get exclusive insights into smarter financial planning.',
    button_text: 'Get Early Access',
    privacy_note: 'We respect your privacy. No spam, ever. Unsubscribe anytime.'
  },
  faq_section: {
    title: 'Frequently Asked Questions',
    faqs: [
      { question: 'Is WealthBridge free to use?', answer: 'Yes, the core financial dashboard and goal planning features are completely free. Premium AI-powered investment guidance will be available as an optional upgrade.' },
      { question: 'Is my financial data secure?', answer: 'Absolutely. We use bank-grade encryption and never store your account credentials. Your data is yours and yours alone.' },
      { question: 'When will WealthBridge launch?', answer: 'We are currently in private beta. Sign up for early access to be among the first to try it.' }
    ]
  },
  hosting_guide: {
    title: 'Deploy Your Landing Page for Free',
    intro: 'Get your validation landing page live in minutes using these free hosting platforms.',
    platforms: [
      { name: 'Vercel', steps: ['Push your code to GitHub', 'Connect your repo to Vercel', 'Click Deploy'], tip: 'Vercel offers automatic HTTPS and global CDN for free.' },
      { name: 'Netlify', steps: ['Drag and drop your site folder', 'Configure your custom domain', 'Go live instantly'], tip: 'Use Netlify Forms for email capture without a backend.' }
    ],
    email_capture_tip: 'Use a simple form connected to Google Sheets or Mailchimp to capture emails without any server setup.'
  }
}

// ---- Markdown Renderer ----

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ---- Error Boundary ----

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-none text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- Section formatters for copy ----

function formatHeroForCopy(hero?: HeroSection): string {
  if (!hero) return ''
  return `HERO SECTION\n============\nHeadline: ${hero.headline ?? ''}\nSubheadline: ${hero.subheadline ?? ''}\n`
}

function formatProblemForCopy(ps?: ProblemStatement): string {
  if (!ps) return ''
  const points = Array.isArray(ps.pain_points) ? ps.pain_points.map(p => `  - ${p}`).join('\n') : ''
  return `PROBLEM STATEMENT\n=================\n${ps.title ?? ''}\n${ps.content ?? ''}\n\nPain Points:\n${points}\n`
}

function formatFeaturesForCopy(sf?: SolutionFeatures): string {
  if (!sf) return ''
  const feats = Array.isArray(sf.features) ? sf.features.map(f => `  - ${f.name ?? ''}: ${f.description ?? ''}`).join('\n') : ''
  return `SOLUTION & FEATURES\n===================\n${sf.title ?? ''}\n${sf.intro ?? ''}\n\n${feats}\n`
}

function formatHowItWorksForCopy(hiw?: HowItWorks): string {
  if (!hiw) return ''
  const steps = Array.isArray(hiw.steps) ? hiw.steps.map(s => `  ${s.step_number ?? ''}. ${s.title ?? ''}: ${s.description ?? ''}`).join('\n') : ''
  return `HOW IT WORKS\n============\n${hiw.title ?? ''}\n\n${steps}\n`
}

function formatSocialProofForCopy(sp?: SocialProof): string {
  if (!sp) return ''
  const phs = Array.isArray(sp.placeholders) ? sp.placeholders.map(p => `  [${p.type ?? ''}] ${p.template ?? ''}\n  Guidance: ${p.guidance ?? ''}`).join('\n\n') : ''
  return `SOCIAL PROOF\n============\n${sp.title ?? ''}\n\n${phs}\n`
}

function formatCTAForCopy(cta?: EmailSignupCTA): string {
  if (!cta) return ''
  return `EMAIL SIGNUP CTA\n================\nHeadline: ${cta.headline ?? ''}\n${cta.supporting_copy ?? ''}\nButton: ${cta.button_text ?? ''}\n${cta.privacy_note ?? ''}\n`
}

function formatFAQForCopy(faq?: FAQSection): string {
  if (!faq) return ''
  const qs = Array.isArray(faq.faqs) ? faq.faqs.map(f => `Q: ${f.question ?? ''}\nA: ${f.answer ?? ''}`).join('\n\n') : ''
  return `FAQ\n===\n${faq.title ?? ''}\n\n${qs}\n`
}

function formatHostingForCopy(hg?: HostingGuide): string {
  if (!hg) return ''
  const platforms = Array.isArray(hg.platforms)
    ? hg.platforms.map(p => {
        const steps = Array.isArray(p.steps) ? p.steps.map((s, i) => `    ${i + 1}. ${s}`).join('\n') : ''
        return `  ${p.name ?? ''}\n${steps}\n  Tip: ${p.tip ?? ''}`
      }).join('\n\n')
    : ''
  return `HOSTING GUIDE\n=============\n${hg.title ?? ''}\n${hg.intro ?? ''}\n\n${platforms}\n\nEmail Capture Tip: ${hg.email_capture_tip ?? ''}\n`
}

function formatAllForCopy(data: GeneratedLandingPage): string {
  return [
    formatHeroForCopy(data.hero_section),
    formatProblemForCopy(data.problem_statement),
    formatFeaturesForCopy(data.solution_features),
    formatHowItWorksForCopy(data.how_it_works),
    formatSocialProofForCopy(data.social_proof),
    formatCTAForCopy(data.email_signup_cta),
    formatFAQForCopy(data.faq_section),
    formatHostingForCopy(data.hosting_guide),
  ].filter(Boolean).join('\n\n')
}

// ---- Bolt AI Export Formatters ----

interface BoltSegment {
  id: string
  label: string
  icon: string
  content: string
}

function buildBoltSegments(data: GeneratedLandingPage, productName: string): BoltSegment[] {
  const segments: BoltSegment[] = []

  // Full prompt segment
  segments.push({
    id: 'full-prompt',
    label: 'Full Bolt AI Prompt',
    icon: 'prompt',
    content: buildFullBoltPrompt(data, productName),
  })

  // Hero
  if (data.hero_section) {
    segments.push({
      id: 'hero',
      label: 'Hero Section',
      icon: 'hero',
      content: `## Hero Section

**Headline:**
${data.hero_section.headline ?? ''}

**Subheadline:**
${data.hero_section.subheadline ?? ''}

---
Build a full-width hero section with:
- The headline as a large, bold H1
- The subheadline as a softer paragraph beneath it
- A centered email signup form (input + CTA button)
- Dark gradient or solid background with high contrast text`,
    })
  }

  // Problem
  if (data.problem_statement) {
    const points = Array.isArray(data.problem_statement.pain_points) ? data.problem_statement.pain_points : []
    segments.push({
      id: 'problem',
      label: 'Problem Statement',
      icon: 'problem',
      content: `## Problem Statement Section

**Section Title:** ${data.problem_statement.title ?? ''}

**Body Copy:**
${data.problem_statement.content ?? ''}

**Pain Points (render as bullet list or icon cards):**
${points.map((p, i) => `${i + 1}. ${p}`).join('\n')}

---
Build a section that highlights the user's pain points. Use either:
- A bulleted list with subtle icons, or
- Individual cards in a grid layout
Keep the tone empathetic and relatable.`,
    })
  }

  // Features
  if (data.solution_features) {
    const features = Array.isArray(data.solution_features.features) ? data.solution_features.features : []
    segments.push({
      id: 'features',
      label: 'Solution & Features',
      icon: 'features',
      content: `## Solution & Features Section

**Section Title:** ${data.solution_features.title ?? ''}

**Intro:** ${data.solution_features.intro ?? ''}

**Features (render as feature cards in a grid):**
${features.map((f, i) => `${i + 1}. **${f.name ?? ''}** - ${f.description ?? ''}`).join('\n')}

---
Build a features section with:
- Section title and intro paragraph at the top
- Feature cards in a 2-column or 3-column responsive grid
- Each card has a bold feature name and description
- Use subtle icons or colored accents per card`,
    })
  }

  // How it works
  if (data.how_it_works) {
    const steps = Array.isArray(data.how_it_works.steps) ? data.how_it_works.steps : []
    segments.push({
      id: 'howitworks',
      label: 'How It Works',
      icon: 'steps',
      content: `## How It Works Section

**Section Title:** ${data.how_it_works.title ?? ''}

**Steps:**
${steps.map(s => `Step ${s.step_number ?? ''}: **${s.title ?? ''}** - ${s.description ?? ''}`).join('\n')}

---
Build a numbered steps section with:
- Horizontal stepper layout on desktop, vertical on mobile
- Each step has a circled number, bold title, and description
- Use connecting lines or arrows between steps
- Clean, minimal design`,
    })
  }

  // Social proof
  if (data.social_proof) {
    const phs = Array.isArray(data.social_proof.placeholders) ? data.social_proof.placeholders : []
    segments.push({
      id: 'socialproof',
      label: 'Social Proof',
      icon: 'social',
      content: `## Social Proof Section

**Section Title:** ${data.social_proof.title ?? ''}

**Placeholder Testimonials/Stats:**
${phs.map(p => `- [${p.type ?? ''}] ${p.template ?? ''}\n  Note: ${p.guidance ?? ''}`).join('\n')}

---
Build a social proof section with:
- Testimonial cards with quote marks and placeholder avatar
- A stats bar or badge for numeric social proof
- Styled as a trust-building section with subtle background difference`,
    })
  }

  // CTA
  if (data.email_signup_cta) {
    segments.push({
      id: 'cta',
      label: 'Email Signup CTA',
      icon: 'cta',
      content: `## Email Signup CTA Section

**Headline:** ${data.email_signup_cta.headline ?? ''}
**Supporting Copy:** ${data.email_signup_cta.supporting_copy ?? ''}
**Button Text:** ${data.email_signup_cta.button_text ?? ''}
**Privacy Note:** ${data.email_signup_cta.privacy_note ?? ''}

---
Build a conversion-focused CTA section with:
- Bold headline centered
- Supporting copy beneath
- Email input field + CTA button (use the button text above)
- Small privacy disclaimer text below the form
- Contrasting background color to make it stand out`,
    })
  }

  // FAQ
  if (data.faq_section) {
    const faqs = Array.isArray(data.faq_section.faqs) ? data.faq_section.faqs : []
    segments.push({
      id: 'faq',
      label: 'FAQ',
      icon: 'faq',
      content: `## FAQ Section

**Section Title:** ${data.faq_section.title ?? ''}

**Questions & Answers:**
${faqs.map((f, i) => `${i + 1}. **Q: ${f.question ?? ''}**\n   A: ${f.answer ?? ''}`).join('\n\n')}

---
Build an FAQ section with:
- Accordion/collapsible style (click to expand answers)
- Clean typography, readable line height
- Section title at the top`,
    })
  }

  // Hosting guide
  if (data.hosting_guide) {
    const platforms = Array.isArray(data.hosting_guide.platforms) ? data.hosting_guide.platforms : []
    segments.push({
      id: 'hosting',
      label: 'Hosting Guide',
      icon: 'hosting',
      content: `## Free Hosting Guide Section

**Section Title:** ${data.hosting_guide.title ?? ''}
**Intro:** ${data.hosting_guide.intro ?? ''}

**Platforms:**
${platforms.map(p => {
  const steps = Array.isArray(p.steps) ? p.steps : []
  return `### ${p.name ?? ''}\n${steps.map((s, i) => `  ${i + 1}. ${s}`).join('\n')}\n  Tip: ${p.tip ?? ''}`
}).join('\n\n')}

**Email Capture Tip:** ${data.hosting_guide.email_capture_tip ?? ''}

---
Build a guide section with:
- Tab-based or card-based layout per hosting platform
- Numbered steps per platform
- Highlighted tips
- This section is informational and helps the founder deploy`,
    })
  }

  return segments
}

function buildFullBoltPrompt(data: GeneratedLandingPage, productName: string): string {
  const hero = data.hero_section
  const problem = data.problem_statement
  const features = data.solution_features
  const hiw = data.how_it_works
  const social = data.social_proof
  const cta = data.email_signup_cta
  const faq = data.faq_section
  const hosting = data.hosting_guide

  const featuresList = Array.isArray(features?.features)
    ? features.features.map((f, i) => `${i + 1}. **${f.name ?? ''}**: ${f.description ?? ''}`).join('\n')
    : ''

  const stepsList = Array.isArray(hiw?.steps)
    ? hiw.steps.map(s => `- Step ${s.step_number ?? ''}: **${s.title ?? ''}** -- ${s.description ?? ''}`).join('\n')
    : ''

  const socialList = Array.isArray(social?.placeholders)
    ? social.placeholders.map(p => `- [${p.type ?? ''}] ${p.template ?? ''}`).join('\n')
    : ''

  const faqList = Array.isArray(faq?.faqs)
    ? faq.faqs.map((f, i) => `${i + 1}. **Q:** ${f.question ?? ''}\n   **A:** ${f.answer ?? ''}`).join('\n\n')
    : ''

  const painList = Array.isArray(problem?.pain_points)
    ? problem.pain_points.map(p => `- ${p}`).join('\n')
    : ''

  const platformsList = Array.isArray(hosting?.platforms)
    ? hosting.platforms.map(p => {
        const steps = Array.isArray(p.steps) ? p.steps.map((s, i) => `  ${i + 1}. ${s}`).join('\n') : ''
        return `**${p.name ?? ''}:**\n${steps}\n  Tip: ${p.tip ?? ''}`
      }).join('\n\n')
    : ''

  return `Build me a modern, conversion-optimized landing page for "${productName}" using React/Next.js with Tailwind CSS. The page should be a single-page design optimized for email signup capture. Use a dark, professional theme.

Here is the complete copy and content for each section. Build the page with these exact words:

---

## 1. HERO SECTION (Full-width, above the fold)

**Headline:** ${hero?.headline ?? ''}
**Subheadline:** ${hero?.subheadline ?? ''}

Include a centered email signup form with an input field and a CTA button that says "${cta?.button_text ?? 'Get Early Access'}".

---

## 2. PROBLEM STATEMENT SECTION

**Title:** ${problem?.title ?? ''}
**Body:** ${problem?.content ?? ''}

**Pain Points (show as a visual list with icons or bullet cards):**
${painList}

---

## 3. SOLUTION & FEATURES SECTION

**Title:** ${features?.title ?? ''}
**Intro:** ${features?.intro ?? ''}

**Features (render as cards in a responsive grid):**
${featuresList}

---

## 4. HOW IT WORKS SECTION

**Title:** ${hiw?.title ?? ''}

**Steps (render as a numbered horizontal flow on desktop):**
${stepsList}

---

## 5. SOCIAL PROOF SECTION

**Title:** ${social?.title ?? ''}

**Content (use as placeholder testimonials/stats):**
${socialList}

---

## 6. EMAIL SIGNUP CTA SECTION (conversion-focused, contrasting background)

**Headline:** ${cta?.headline ?? ''}
**Copy:** ${cta?.supporting_copy ?? ''}
**Button Text:** ${cta?.button_text ?? ''}
**Privacy Note:** ${cta?.privacy_note ?? ''}

---

## 7. FAQ SECTION (use an accordion/collapsible pattern)

**Title:** ${faq?.title ?? ''}

${faqList}

---

## 8. FOOTER WITH HOSTING GUIDE

**Title:** ${hosting?.title ?? ''}
**Intro:** ${hosting?.intro ?? ''}

${platformsList}

**Email Capture Tip:** ${hosting?.email_capture_tip ?? ''}

---

## DESIGN REQUIREMENTS:
- Single page, responsive (mobile-first)
- Dark professional theme (deep slate/navy background, white text, blue accents)
- Sharp edges (0 border radius)
- Email signup form in hero AND dedicated CTA section
- Smooth scroll navigation
- Sections clearly separated with visual hierarchy
- Use modern, clean typography
- Optimize for conversion -- the primary goal is email capture
- Include a sticky navigation bar with section links
- No login/signup functionality needed -- this is a validation landing page`
}

// ---- Inline Section Components ----

function SectionSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4, 5].map(i => (
        <Card key={i} className="rounded-none border border-border bg-card">
          <CardHeader className="pb-2">
            <Skeleton className="h-5 w-1/3 rounded-none" />
          </CardHeader>
          <CardContent className="space-y-2">
            <Skeleton className="h-4 w-full rounded-none" />
            <Skeleton className="h-4 w-5/6 rounded-none" />
            <Skeleton className="h-4 w-2/3 rounded-none" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function CopyButton({ sectionKey, content, copiedSection, onCopy }: {
  sectionKey: string
  content: string
  copiedSection: string | null
  onCopy: (key: string, content: string) => void
}) {
  const isCopied = copiedSection === sectionKey
  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
      onClick={() => onCopy(sectionKey, content)}
    >
      {isCopied ? <FiCheck className="h-3.5 w-3.5 text-green-400" /> : <FiCopy className="h-3.5 w-3.5" />}
    </Button>
  )
}

function HeroCard({ data, copiedSection, onCopy }: {
  data: HeroSection
  copiedSection: string | null
  onCopy: (key: string, content: string) => void
}) {
  return (
    <Card className="rounded-none border border-border bg-card shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiFileText className="h-4 w-4 text-[hsl(212,96%,57%)]" />
            <CardTitle className="text-sm font-medium text-foreground">Hero Section</CardTitle>
          </div>
          <CopyButton sectionKey="hero" content={formatHeroForCopy(data)} copiedSection={copiedSection} onCopy={onCopy} />
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <h2 className="text-xl font-bold text-foreground leading-tight">{data?.headline ?? ''}</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">{data?.subheadline ?? ''}</p>
      </CardContent>
    </Card>
  )
}

function ProblemCard({ data, copiedSection, onCopy }: {
  data: ProblemStatement
  copiedSection: string | null
  onCopy: (key: string, content: string) => void
}) {
  const painPoints = Array.isArray(data?.pain_points) ? data.pain_points : []
  return (
    <Card className="rounded-none border border-border bg-card shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiTarget className="h-4 w-4 text-[hsl(212,96%,57%)]" />
            <CardTitle className="text-sm font-medium text-foreground">{data?.title ?? 'Problem Statement'}</CardTitle>
          </div>
          <CopyButton sectionKey="problem" content={formatProblemForCopy(data)} copiedSection={copiedSection} onCopy={onCopy} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground leading-relaxed">{data?.content ?? ''}</p>
        {painPoints.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-foreground uppercase tracking-wide">Pain Points</p>
            <ul className="space-y-1">
              {painPoints.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[hsl(212,96%,57%)] flex-shrink-0" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function FeaturesCard({ data, copiedSection, onCopy }: {
  data: SolutionFeatures
  copiedSection: string | null
  onCopy: (key: string, content: string) => void
}) {
  const features = Array.isArray(data?.features) ? data.features : []
  return (
    <Card className="rounded-none border border-border bg-card shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiLayers className="h-4 w-4 text-[hsl(212,96%,57%)]" />
            <CardTitle className="text-sm font-medium text-foreground">{data?.title ?? 'Solution & Features'}</CardTitle>
          </div>
          <CopyButton sectionKey="features" content={formatFeaturesForCopy(data)} copiedSection={copiedSection} onCopy={onCopy} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground leading-relaxed">{data?.intro ?? ''}</p>
        <div className="grid grid-cols-1 gap-2">
          {features.map((feat, idx) => (
            <div key={idx} className="p-3 bg-secondary/50 border border-border rounded-none">
              <p className="text-sm font-medium text-foreground mb-1">{feat?.name ?? ''}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{feat?.description ?? ''}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function HowItWorksCard({ data, copiedSection, onCopy }: {
  data: HowItWorks
  copiedSection: string | null
  onCopy: (key: string, content: string) => void
}) {
  const steps = Array.isArray(data?.steps) ? data.steps : []
  return (
    <Card className="rounded-none border border-border bg-card shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiList className="h-4 w-4 text-[hsl(212,96%,57%)]" />
            <CardTitle className="text-sm font-medium text-foreground">{data?.title ?? 'How It Works'}</CardTitle>
          </div>
          <CopyButton sectionKey="howitworks" content={formatHowItWorksForCopy(data)} copiedSection={copiedSection} onCopy={onCopy} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {steps.map((step, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <div className="flex-shrink-0 w-7 h-7 flex items-center justify-center bg-[hsl(212,96%,57%)] text-white text-xs font-bold rounded-none">
                {step?.step_number ?? (idx + 1)}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{step?.title ?? ''}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{step?.description ?? ''}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function SocialProofCard({ data, copiedSection, onCopy }: {
  data: SocialProof
  copiedSection: string | null
  onCopy: (key: string, content: string) => void
}) {
  const placeholders = Array.isArray(data?.placeholders) ? data.placeholders : []
  return (
    <Card className="rounded-none border border-border bg-card shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiUsers className="h-4 w-4 text-[hsl(212,96%,57%)]" />
            <CardTitle className="text-sm font-medium text-foreground">{data?.title ?? 'Social Proof'}</CardTitle>
          </div>
          <CopyButton sectionKey="socialproof" content={formatSocialProofForCopy(data)} copiedSection={copiedSection} onCopy={onCopy} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {placeholders.map((ph, idx) => (
            <div key={idx} className="p-3 bg-secondary/50 border border-border rounded-none space-y-1.5">
              <Badge variant="secondary" className="rounded-none text-xs">{ph?.type ?? ''}</Badge>
              <p className="text-sm text-foreground italic">{ph?.template ?? ''}</p>
              <p className="text-xs text-muted-foreground">{ph?.guidance ?? ''}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function CTACard({ data, copiedSection, onCopy }: {
  data: EmailSignupCTA
  copiedSection: string | null
  onCopy: (key: string, content: string) => void
}) {
  return (
    <Card className="rounded-none border border-border bg-card shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiMail className="h-4 w-4 text-[hsl(212,96%,57%)]" />
            <CardTitle className="text-sm font-medium text-foreground">Email Signup CTA</CardTitle>
          </div>
          <CopyButton sectionKey="cta" content={formatCTAForCopy(data)} copiedSection={copiedSection} onCopy={onCopy} />
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <h3 className="text-base font-bold text-foreground">{data?.headline ?? ''}</h3>
        <p className="text-sm text-muted-foreground">{data?.supporting_copy ?? ''}</p>
        <div className="flex items-center gap-3 mt-2">
          <div className="px-4 py-2 bg-[hsl(212,96%,57%)] text-white text-sm font-medium rounded-none inline-block">{data?.button_text ?? 'Sign Up'}</div>
        </div>
        <p className="text-xs text-muted-foreground italic mt-1">{data?.privacy_note ?? ''}</p>
      </CardContent>
    </Card>
  )
}

function FAQCard({ data, copiedSection, onCopy }: {
  data: FAQSection
  copiedSection: string | null
  onCopy: (key: string, content: string) => void
}) {
  const faqs = Array.isArray(data?.faqs) ? data.faqs : []
  return (
    <Card className="rounded-none border border-border bg-card shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiHelpCircle className="h-4 w-4 text-[hsl(212,96%,57%)]" />
            <CardTitle className="text-sm font-medium text-foreground">{data?.title ?? 'FAQ'}</CardTitle>
          </div>
          <CopyButton sectionKey="faq" content={formatFAQForCopy(data)} copiedSection={copiedSection} onCopy={onCopy} />
        </div>
      </CardHeader>
      <CardContent>
        {faqs.length > 0 && (
          <Accordion type="multiple" className="w-full">
            {faqs.map((faq, idx) => (
              <AccordionItem key={idx} value={`faq-${idx}`} className="border-border">
                <AccordionTrigger className="text-sm text-foreground hover:no-underline py-2">
                  {faq?.question ?? ''}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground pb-3">
                  {renderMarkdown(faq?.answer ?? '')}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </CardContent>
    </Card>
  )
}

function HostingGuideCard({ data, copiedSection, onCopy }: {
  data: HostingGuide
  copiedSection: string | null
  onCopy: (key: string, content: string) => void
}) {
  const platforms = Array.isArray(data?.platforms) ? data.platforms : []
  return (
    <Card className="rounded-none border border-border bg-card shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiServer className="h-4 w-4 text-[hsl(212,96%,57%)]" />
            <CardTitle className="text-sm font-medium text-foreground">{data?.title ?? 'Hosting Guide'}</CardTitle>
          </div>
          <CopyButton sectionKey="hosting" content={formatHostingForCopy(data)} copiedSection={copiedSection} onCopy={onCopy} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{data?.intro ?? ''}</p>
        <div className="space-y-3">
          {platforms.map((platform, idx) => {
            const steps = Array.isArray(platform?.steps) ? platform.steps : []
            return (
              <div key={idx} className="p-3 bg-secondary/50 border border-border rounded-none space-y-2">
                <p className="text-sm font-medium text-foreground">{platform?.name ?? ''}</p>
                <ol className="space-y-1">
                  {steps.map((step, sIdx) => (
                    <li key={sIdx} className="text-xs text-muted-foreground flex items-start gap-2">
                      <span className="text-[hsl(212,96%,57%)] font-medium flex-shrink-0">{sIdx + 1}.</span>
                      {step}
                    </li>
                  ))}
                </ol>
                {platform?.tip && (
                  <p className="text-xs text-[hsl(212,96%,57%)]">Tip: {platform.tip}</p>
                )}
              </div>
            )
          })}
        </div>
        {data?.email_capture_tip && (
          <div className="p-2 bg-secondary/30 border border-border rounded-none">
            <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">Email Capture Tip:</span> {data.email_capture_tip}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ---- Bolt AI Export Dialog ----

function BoltExportDialog({ data, productName, copiedSection, onCopy }: {
  data: GeneratedLandingPage
  productName: string
  copiedSection: string | null
  onCopy: (key: string, content: string) => void
}) {
  const [expandedSegment, setExpandedSegment] = useState<string | null>(null)
  const segments = buildBoltSegments(data, productName)

  const toggleSegment = (id: string) => {
    setExpandedSegment(prev => prev === id ? null : id)
  }

  const segmentIconMap: Record<string, React.ReactNode> = {
    prompt: <FiExternalLink className="h-3.5 w-3.5" />,
    hero: <FiFileText className="h-3.5 w-3.5" />,
    problem: <FiTarget className="h-3.5 w-3.5" />,
    features: <FiLayers className="h-3.5 w-3.5" />,
    steps: <FiList className="h-3.5 w-3.5" />,
    social: <FiUsers className="h-3.5 w-3.5" />,
    cta: <FiMail className="h-3.5 w-3.5" />,
    faq: <FiHelpCircle className="h-3.5 w-3.5" />,
    hosting: <FiServer className="h-3.5 w-3.5" />,
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="rounded-none text-xs h-8 border-border gap-1.5"
        >
          <FiExternalLink className="h-3.5 w-3.5" />
          Export for Bolt AI
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-none max-w-2xl max-h-[85vh] overflow-hidden flex flex-col bg-card border-border p-0">
        <DialogHeader className="p-4 pb-3 border-b border-border">
          <DialogTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <FiExternalLink className="h-4 w-4 text-[hsl(212,96%,57%)]" />
            Export for Bolt AI
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Copy the full prompt or individual sections to paste into Bolt AI. The full prompt includes build instructions and all content.
          </p>
        </DialogHeader>

        <Tabs defaultValue="full" className="flex-1 overflow-hidden flex flex-col">
          <div className="px-4 pt-2">
            <TabsList className="rounded-none w-full bg-secondary h-9">
              <TabsTrigger value="full" className="rounded-none text-xs flex-1 data-[state=active]:bg-card">
                Full Prompt
              </TabsTrigger>
              <TabsTrigger value="segments" className="rounded-none text-xs flex-1 data-[state=active]:bg-card">
                By Section
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="full" className="flex-1 overflow-hidden flex flex-col mt-0 px-4 pb-4">
            <div className="flex items-center justify-between py-3">
              <p className="text-xs text-muted-foreground">
                Complete prompt with all sections and build instructions
              </p>
              <Button
                variant="outline"
                size="sm"
                className="rounded-none text-xs h-7 border-border"
                onClick={() => onCopy('bolt-full', segments[0]?.content ?? '')}
              >
                {copiedSection === 'bolt-full' ? (
                  <span className="flex items-center gap-1.5"><FiCheck className="h-3 w-3 text-green-400" /> Copied</span>
                ) : (
                  <span className="flex items-center gap-1.5"><FiCopy className="h-3 w-3" /> Copy Full Prompt</span>
                )}
              </Button>
            </div>
            <ScrollArea className="flex-1 border border-border rounded-none">
              <pre className="p-4 text-xs text-muted-foreground font-mono whitespace-pre-wrap leading-relaxed">
                {segments[0]?.content ?? ''}
              </pre>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="segments" className="flex-1 overflow-hidden flex flex-col mt-0 px-4 pb-4">
            <div className="flex items-center justify-between py-3">
              <p className="text-xs text-muted-foreground">
                Copy individual sections with their build instructions
              </p>
            </div>
            <ScrollArea className="flex-1">
              <div className="space-y-2 pr-2">
                {segments.slice(1).map(seg => (
                  <div key={seg.id} className="border border-border rounded-none overflow-hidden">
                    <div
                      className="flex items-center justify-between px-3 py-2.5 bg-secondary/50 cursor-pointer hover:bg-secondary/80 transition-colors"
                      onClick={() => toggleSegment(seg.id)}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[hsl(212,96%,57%)]">
                          {segmentIconMap[seg.icon] ?? <FiFileText className="h-3.5 w-3.5" />}
                        </span>
                        <span className="text-xs font-medium text-foreground">{seg.label}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
                          onClick={(e) => { e.stopPropagation(); onCopy(`bolt-${seg.id}`, seg.content) }}
                        >
                          {copiedSection === `bolt-${seg.id}` ? (
                            <FiCheck className="h-3 w-3 text-green-400" />
                          ) : (
                            <FiCopy className="h-3 w-3" />
                          )}
                        </Button>
                        {expandedSegment === seg.id ? (
                          <FiChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                        ) : (
                          <FiChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                        )}
                      </div>
                    </div>
                    {expandedSegment === seg.id && (
                      <div className="border-t border-border">
                        <pre className="p-3 text-xs text-muted-foreground font-mono whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
                          {seg.content}
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

// ---- Agent Status Bar ----

function AgentStatusBar({ isActive }: { isActive: boolean }) {
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className={`h-2 w-2 rounded-full ${isActive ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground/40'}`} />
      <span>Landing Page Copy Agent</span>
      {isActive && <span className="text-[hsl(212,96%,57%)]">Processing...</span>}
    </div>
  )
}

// ---- Main Page ----

export default function Page() {
  // Form state
  const [productName, setProductName] = useState('WealthBridge')
  const [oneLiner, setOneLiner] = useState("India's smartest personal financial planning platform for the rising middle class")
  const [targetAudience, setTargetAudience] = useState("India's rising middle class -- salaried professionals, young families, first-time investors aged 25-45")
  const [emotionalHook, setEmotionalHook] = useState('Empowerment')
  const [visitorActions, setVisitorActions] = useState<string[]>(['Email Signup'])
  const [keyFeatures, setKeyFeatures] = useState('Multi-account integration to see all your finances in one place\nPersonalized goal planning for life milestones -- home, education, retirement\nAI-powered investment guidance tailored to your risk profile and goals')

  // Output state
  const [generatedData, setGeneratedData] = useState<GeneratedLandingPage | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiedSection, setCopiedSection] = useState<string | null>(null)

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = useState('')
  const [isChatLoading, setIsChatLoading] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // Session
  const sessionIdRef = useRef<string>('')
  if (!sessionIdRef.current) {
    sessionIdRef.current = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `session-${Math.random().toString(36).slice(2)}`
  }

  const chatEndRef = useRef<HTMLDivElement>(null)

  const activeData = showSample && !generatedData ? SAMPLE_DATA : generatedData

  // Toggle visitor actions
  const toggleAction = useCallback((action: string) => {
    setVisitorActions(prev =>
      prev.includes(action) ? prev.filter(a => a !== action) : [...prev, action]
    )
  }, [])

  // Copy handler
  const handleCopy = useCallback(async (sectionKey: string, content: string) => {
    const success = await copyToClipboard(content)
    if (success) {
      setCopiedSection(sectionKey)
      setTimeout(() => setCopiedSection(null), 2000)
    }
  }, [])

  // Generate handler
  const handleGenerate = useCallback(async () => {
    setIsGenerating(true)
    setError(null)
    setGeneratedData(null)

    const message = `Generate a complete landing page copy for:
Product Name: ${productName}
One-Line Statement: ${oneLiner}
Target Audience: ${targetAudience}
Emotional Hook: ${emotionalHook}
Visitor Action: ${visitorActions.join(', ')}
Key Features:
${keyFeatures}

Generate all sections: Hero, Problem Statement, Solution/Features, How It Works, Social Proof Placeholders, Email Signup CTA, FAQ, and Free Hosting Guide.`

    try {
      const result = await callAIAgent(message, AGENT_ID, { session_id: sessionIdRef.current })
      if (result.success) {
        const data = result?.response?.result
        if (data) {
          setGeneratedData(data as GeneratedLandingPage)
          if (showSample) setShowSample(false)
        } else {
          setError('No data returned from agent.')
        }
      } else {
        setError(result?.error ?? 'Failed to generate landing page copy.')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unexpected error occurred.')
    } finally {
      setIsGenerating(false)
    }
  }, [productName, oneLiner, targetAudience, emotionalHook, visitorActions, keyFeatures, showSample])

  // Chat send handler
  const handleChatSend = useCallback(async () => {
    if (!chatInput.trim() || isChatLoading) return

    const userMsg = chatInput.trim()
    setChatInput('')
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setIsChatLoading(true)

    const contextMessage = `Based on the landing page copy already generated for "${productName}", the user wants the following refinement:
${userMsg}

Please provide the updated sections. Keep all sections that don't need changes.`

    try {
      const result = await callAIAgent(contextMessage, AGENT_ID, { session_id: sessionIdRef.current })
      if (result.success) {
        const data = result?.response?.result
        if (data && typeof data === 'object') {
          // Check if response looks like a structured landing page update
          const hasStructuredFields = data?.hero_section || data?.problem_statement || data?.solution_features || data?.how_it_works || data?.social_proof || data?.email_signup_cta || data?.faq_section || data?.hosting_guide
          if (hasStructuredFields) {
            setGeneratedData(prev => {
              const merged = { ...prev }
              if (data.hero_section) merged.hero_section = data.hero_section as HeroSection
              if (data.problem_statement) merged.problem_statement = data.problem_statement as ProblemStatement
              if (data.solution_features) merged.solution_features = data.solution_features as SolutionFeatures
              if (data.how_it_works) merged.how_it_works = data.how_it_works as HowItWorks
              if (data.social_proof) merged.social_proof = data.social_proof as SocialProof
              if (data.email_signup_cta) merged.email_signup_cta = data.email_signup_cta as EmailSignupCTA
              if (data.faq_section) merged.faq_section = data.faq_section as FAQSection
              if (data.hosting_guide) merged.hosting_guide = data.hosting_guide as HostingGuide
              return merged
            })
            setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sections updated successfully. Check the preview panel for the changes.' }])
          } else {
            // Non-structured text response
            const text = data?.text ?? data?.message ?? data?.response ?? JSON.stringify(data, null, 2)
            setChatMessages(prev => [...prev, { role: 'assistant', content: typeof text === 'string' ? text : JSON.stringify(text) }])
          }
        } else {
          const msg = result?.response?.message ?? 'Response received.'
          setChatMessages(prev => [...prev, { role: 'assistant', content: msg }])
        }
      } else {
        setChatMessages(prev => [...prev, { role: 'assistant', content: `Error: ${result?.error ?? 'Failed to get response.'}` }])
      }
    } catch (e) {
      setChatMessages(prev => [...prev, { role: 'assistant', content: `Error: ${e instanceof Error ? e.message : 'Unknown error'}` }])
    } finally {
      setIsChatLoading(false)
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    }
  }, [chatInput, isChatLoading, productName])

  // Copy all handler
  const handleCopyAll = useCallback(async () => {
    if (!activeData) return
    const allText = formatAllForCopy(activeData)
    const success = await copyToClipboard(allText)
    if (success) {
      setCopiedSection('all')
      setTimeout(() => setCopiedSection(null), 2000)
    }
  }, [activeData])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        {/* Header */}
        <header className="border-b border-border bg-card px-4 py-3">
          <div className="max-w-[1400px] mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 bg-[hsl(212,96%,57%)] flex items-center justify-center rounded-none">
                <FiZap className="h-4 w-4 text-white" />
              </div>
              <div>
                <h1 className="text-base font-bold text-foreground tracking-tight font-sans">FinValidity</h1>
                <p className="text-xs text-muted-foreground">Financial Idea Validation Landing Page Generator</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <AgentStatusBar isActive={isGenerating || isChatLoading} />
              <Separator orientation="vertical" className="h-5" />
              <div className="flex items-center gap-2">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
                <Switch
                  id="sample-toggle"
                  checked={showSample}
                  onCheckedChange={setShowSample}
                  className="data-[state=checked]:bg-[hsl(212,96%,57%)]"
                />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          <div className="max-w-[1400px] mx-auto h-full grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-0">

            {/* Left Column - Input Form */}
            <div className="border-r border-border bg-card overflow-y-auto">
              <ScrollArea className="h-[calc(100vh-57px)]">
                <div className="p-4 space-y-4">
                  <div>
                    <h2 className="text-sm font-semibold text-foreground mb-1">Idea Brief</h2>
                    <p className="text-xs text-muted-foreground">Fill in your product details to generate landing page copy.</p>
                  </div>

                  <Separator />

                  {/* Product Name */}
                  <div className="space-y-1.5">
                    <Label htmlFor="product-name" className="text-xs font-medium">Product Name</Label>
                    <Input
                      id="product-name"
                      value={productName}
                      onChange={e => setProductName(e.target.value)}
                      placeholder="e.g. WealthBridge"
                      className="rounded-none bg-input border-border text-sm h-9"
                    />
                  </div>

                  {/* One-Liner */}
                  <div className="space-y-1.5">
                    <Label htmlFor="one-liner" className="text-xs font-medium">One-Line Statement</Label>
                    <Input
                      id="one-liner"
                      value={oneLiner}
                      onChange={e => setOneLiner(e.target.value)}
                      placeholder="What does your product do in one sentence?"
                      className="rounded-none bg-input border-border text-sm h-9"
                    />
                  </div>

                  {/* Target Audience */}
                  <div className="space-y-1.5">
                    <Label htmlFor="target-audience" className="text-xs font-medium">Target Audience</Label>
                    <Input
                      id="target-audience"
                      value={targetAudience}
                      onChange={e => setTargetAudience(e.target.value)}
                      placeholder="Who is this for?"
                      className="rounded-none bg-input border-border text-sm h-9"
                    />
                  </div>

                  {/* Emotional Hook */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium">Emotional Hook</Label>
                    <Select value={emotionalHook} onValueChange={setEmotionalHook}>
                      <SelectTrigger className="rounded-none bg-input border-border text-sm h-9">
                        <SelectValue placeholder="Select emotional hook" />
                      </SelectTrigger>
                      <SelectContent className="rounded-none">
                        <SelectItem value="Empowerment">Empowerment</SelectItem>
                        <SelectItem value="Security">Security</SelectItem>
                        <SelectItem value="Aspiration">Aspiration</SelectItem>
                        <SelectItem value="Fear of Missing Out">Fear of Missing Out</SelectItem>
                        <SelectItem value="Trust">Trust</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Visitor Actions */}
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">Visitor Action</Label>
                    <div className="space-y-2">
                      {['Email Signup', 'Waitlist', 'Early Access'].map(action => (
                        <div key={action} className="flex items-center gap-2">
                          <Checkbox
                            id={`action-${action}`}
                            checked={visitorActions.includes(action)}
                            onCheckedChange={() => toggleAction(action)}
                            className="rounded-none"
                          />
                          <Label htmlFor={`action-${action}`} className="text-xs text-foreground cursor-pointer">{action}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Key Features */}
                  <div className="space-y-1.5">
                    <Label htmlFor="key-features" className="text-xs font-medium">Key Features</Label>
                    <Textarea
                      id="key-features"
                      value={keyFeatures}
                      onChange={e => setKeyFeatures(e.target.value)}
                      placeholder="One feature per line..."
                      rows={5}
                      className="rounded-none bg-input border-border text-sm resize-none"
                    />
                    <p className="text-xs text-muted-foreground">One feature per line</p>
                  </div>

                  {/* Generate Button */}
                  <Button
                    onClick={handleGenerate}
                    disabled={isGenerating || !productName.trim()}
                    className="w-full rounded-none bg-[hsl(212,96%,57%)] hover:bg-[hsl(212,96%,47%)] text-white font-medium h-10 text-sm"
                  >
                    {isGenerating ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Generating...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <FiZap className="h-4 w-4" />
                        Generate Landing Page Copy
                      </span>
                    )}
                  </Button>

                  {/* Error message */}
                  {error && (
                    <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-none">
                      <p className="text-xs text-destructive-foreground">{error}</p>
                    </div>
                  )}

                  <Separator />

                  {/* Agent Info */}
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Powered By</p>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-[hsl(212,96%,57%)]" />
                      <span className="text-xs text-muted-foreground">Landing Page Copy Agent</span>
                    </div>
                    <p className="text-xs text-muted-foreground/60">Generates conversion-optimized landing page copy with empowerment-driven messaging.</p>
                  </div>
                </div>
              </ScrollArea>
            </div>

            {/* Right Column - Output Preview */}
            <div className="overflow-y-auto">
              <ScrollArea className="h-[calc(100vh-57px)]">
                <div className="p-4 space-y-3">
                  {/* Output Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold text-foreground">Preview</h2>
                      <p className="text-xs text-muted-foreground">
                        {activeData ? 'Generated landing page copy sections' : 'Output will appear here'}
                      </p>
                    </div>
                    {activeData && (
                      <div className="flex items-center gap-2">
                        <BoltExportDialog
                          data={activeData}
                          productName={productName}
                          copiedSection={copiedSection}
                          onCopy={handleCopy}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-none text-xs h-8 border-border"
                          onClick={handleCopyAll}
                        >
                          {copiedSection === 'all' ? (
                            <span className="flex items-center gap-1.5"><FiCheck className="h-3.5 w-3.5 text-green-400" /> Copied</span>
                          ) : (
                            <span className="flex items-center gap-1.5"><FiCopy className="h-3.5 w-3.5" /> Copy All</span>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>

                  <Separator />

                  {/* Loading State */}
                  {isGenerating && <SectionSkeleton />}

                  {/* Empty State */}
                  {!isGenerating && !activeData && (
                    <Card className="rounded-none border border-border bg-card shadow-sm">
                      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="h-12 w-12 bg-secondary flex items-center justify-center rounded-none mb-4">
                          <FiFileText className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <h3 className="text-sm font-medium text-foreground mb-1">No copy generated yet</h3>
                        <p className="text-xs text-muted-foreground max-w-sm">Fill in your idea details on the left and click Generate to create your landing page copy. Toggle Sample Data to see an example output.</p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Generated Sections */}
                  {!isGenerating && activeData && (
                    <div className="space-y-3">
                      {activeData.hero_section && (
                        <HeroCard data={activeData.hero_section} copiedSection={copiedSection} onCopy={handleCopy} />
                      )}
                      {activeData.problem_statement && (
                        <ProblemCard data={activeData.problem_statement} copiedSection={copiedSection} onCopy={handleCopy} />
                      )}
                      {activeData.solution_features && (
                        <FeaturesCard data={activeData.solution_features} copiedSection={copiedSection} onCopy={handleCopy} />
                      )}
                      {activeData.how_it_works && (
                        <HowItWorksCard data={activeData.how_it_works} copiedSection={copiedSection} onCopy={handleCopy} />
                      )}
                      {activeData.social_proof && (
                        <SocialProofCard data={activeData.social_proof} copiedSection={copiedSection} onCopy={handleCopy} />
                      )}
                      {activeData.email_signup_cta && (
                        <CTACard data={activeData.email_signup_cta} copiedSection={copiedSection} onCopy={handleCopy} />
                      )}
                      {activeData.faq_section && (
                        <FAQCard data={activeData.faq_section} copiedSection={copiedSection} onCopy={handleCopy} />
                      )}
                      {activeData.hosting_guide && (
                        <HostingGuideCard data={activeData.hosting_guide} copiedSection={copiedSection} onCopy={handleCopy} />
                      )}

                      {/* Refine Button */}
                      {generatedData && (
                        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                          <SheetTrigger asChild>
                            <Button
                              variant="outline"
                              className="w-full rounded-none border-border h-10 text-sm"
                            >
                              <FiEdit3 className="h-4 w-4 mr-2" />
                              Refine Copy
                            </Button>
                          </SheetTrigger>
                          <SheetContent className="w-full sm:max-w-md rounded-none p-0 flex flex-col bg-card border-border">
                            <SheetHeader className="p-4 border-b border-border">
                              <SheetTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
                                <FiMessageSquare className="h-4 w-4 text-[hsl(212,96%,57%)]" />
                                Refine Your Copy
                              </SheetTitle>
                            </SheetHeader>
                            <ScrollArea className="flex-1 p-4">
                              <div className="space-y-3">
                                {chatMessages.length === 0 && (
                                  <div className="text-center py-8">
                                    <FiMessageSquare className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                                    <p className="text-xs text-muted-foreground">Ask for changes to your generated copy. For example: "Make the headline more urgent" or "Add more pain points about budgeting".</p>
                                  </div>
                                )}
                                {chatMessages.map((msg, idx) => (
                                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-3 rounded-none text-sm ${msg.role === 'user' ? 'bg-[hsl(212,96%,57%)] text-white' : 'bg-secondary text-foreground'}`}>
                                      {msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content}
                                    </div>
                                  </div>
                                ))}
                                {isChatLoading && (
                                  <div className="flex justify-start">
                                    <div className="bg-secondary p-3 rounded-none">
                                      <div className="flex items-center gap-1.5">
                                        <span className="h-2 w-2 bg-muted-foreground/40 rounded-full animate-pulse" />
                                        <span className="h-2 w-2 bg-muted-foreground/40 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                                        <span className="h-2 w-2 bg-muted-foreground/40 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                                      </div>
                                    </div>
                                  </div>
                                )}
                                <div ref={chatEndRef} />
                              </div>
                            </ScrollArea>
                            <div className="p-3 border-t border-border">
                              <div className="flex items-center gap-2">
                                <Input
                                  value={chatInput}
                                  onChange={e => setChatInput(e.target.value)}
                                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleChatSend() } }}
                                  placeholder="Request a change..."
                                  className="rounded-none bg-input border-border text-sm h-9 flex-1"
                                  disabled={isChatLoading}
                                />
                                <Button
                                  size="sm"
                                  onClick={handleChatSend}
                                  disabled={isChatLoading || !chatInput.trim()}
                                  className="rounded-none h-9 w-9 p-0 bg-[hsl(212,96%,57%)] hover:bg-[hsl(212,96%,47%)]"
                                >
                                  <FiSend className="h-4 w-4 text-white" />
                                </Button>
                              </div>
                            </div>
                          </SheetContent>
                        </Sheet>
                      )}
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
