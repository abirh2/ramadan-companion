'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Linkedin, Mail, ExternalLink, Copy, Check, Smartphone, Monitor, Apple } from 'lucide-react'
import { FeedbackButton } from '@/components/FeedbackButton'
import { BackLink } from '@/components/BackLink'

function AboutContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab')
  const activeTab = tab && ['creator', 'app', 'install', 'acknowledgements'].includes(tab)
    ? tab
    : 'app'
  const [copied, setCopied] = useState(false)

  const handleTabChange = (value: string) => {
    const url = value === 'app' ? '/about' : `/about?tab=${value}`
    router.replace(url, { scroll: false })
  }

  const copyEmail = async () => {
    await navigator.clipboard.writeText('abirh@alumni.upenn.edu')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-8">
        <BackLink href="/more" label="More" />
        <h1 className="type-page-title text-text-primary">About</h1>
        <p className="type-body-secondary mt-2 text-text-secondary">The project, its sources, and the people behind it</p>
      </header>

      {/* Content */}
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="mb-6 grid w-full grid-cols-4">
            <TabsTrigger value="app" className="px-1">About</TabsTrigger>
            <TabsTrigger value="acknowledgements" className="px-1">Sources</TabsTrigger>
            <TabsTrigger value="install" className="px-1">Install</TabsTrigger>
            <TabsTrigger value="creator" className="px-1">Creator</TabsTrigger>
          </TabsList>

          {/* Creator Tab */}
          <TabsContent value="creator" className="space-y-6">
            <Card variant="flat">
              <CardHeader>
                <div className="flex flex-col sm:flex-row gap-6 items-start">
                  <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-muted flex-shrink-0">
                    <Image
                      src="/creator-profile.jpg"
                      alt="Abir Hossain"
                      fill
                      sizes="128px"
                      className="object-cover"
                      priority
                    />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-2xl mb-2">Abir Hossain</CardTitle>
                    <CardDescription className="text-base mb-4">
                      Software Developer • University of Pennsylvania
                    </CardDescription>
                    <div className="flex flex-wrap gap-3">
                      <Link 
                        href="https://www.linkedin.com/in/abir-hossain-0b6a4ab3/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="outline" size="sm" className="gap-2">
                          <Linkedin className="h-4 w-4" />
                          LinkedIn
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={copyEmail}
                      >
                        <Mail className="h-4 w-4" />
                        {copied ? (
                          <>
                            <Check className="h-3 w-3" />
                            Copied!
                          </>
                        ) : (
                          <>
                            abirh@alumni.upenn.edu
                            <Copy className="h-3 w-3" />
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h2 className="font-semibold mb-2">About</h2>
                  <p className="type-body-secondary text-text-secondary leading-relaxed">
                    I&apos;m a software developer passionate about building meaningful technology that serves the Muslim community.
                    As a practicing Muslim, I understand the challenges of maintaining daily worship routines in our modern, 
                    fast-paced world. Deen Companion is my contribution to making Islamic practice more accessible and organized.
                  </p>
                </div>

                <div>
                  <h2 className="font-semibold mb-2">Education</h2>
                  <div className="space-y-2 type-body-secondary text-text-secondary">
                    <p>
                      <span className="font-medium text-foreground">MSE in Computer and Information Science</span>
                      <br />
                      University of Pennsylvania • May 2025
                    </p>
                    <p>
                      <span className="font-medium text-foreground">BSE in Computer Engineering</span>
                      <br />
                      University of Pennsylvania • May 2025
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="font-semibold mb-2">Professional Experience</h2>
                  <div className="type-body-secondary text-text-secondary">
                    <p>
                      <span className="font-medium text-foreground">Developer I</span>
                      <br />
                      FTI Consulting - Data & Analytics Software Solutions • New York City, NY
                      <br />
                      <span className="type-caption">July 2025 - Present</span>
                    </p>
                    <p className="mt-2 type-caption leading-relaxed">
                      Building full-stack web applications using React, Laravel, and modern testing frameworks 
                      to support client litigation and compliance projects.
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="font-semibold mb-2">Notable Projects</h2>
                  <div className="space-y-3 type-body-secondary text-text-secondary">
                    <div>
                      <p className="font-medium text-foreground">Langmates</p>
                      <p className="type-caption leading-relaxed">
                        Led development of an AI-powered platform for K-12 language learning, integrating OpenAI APIs 
                        for multilingual conversations. Winner of the Norman Gross Senior Design Award.
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">BlissAlarm IoT Prayer Device</p>
                      <p className="type-caption leading-relaxed">
                        Developed a full-stack hardware and software IoT device to notify users of Islamic prayer times. 
                        Created custom PCBA with WiFi MCU and wrote custom drivers for device peripherals.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* About App Tab */}
          <TabsContent value="app" className="space-y-6">
            <Card variant="flat">
              <CardHeader>
                <CardTitle>About Deen Companion</CardTitle>
                <CardDescription>
                  A modern, minimal web app to assist with daily worship and reflection
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h2 className="font-semibold mb-2">Mission</h2>
                  <p className="type-body-secondary text-text-secondary leading-relaxed">
                    Deen Companion (formerly Ramadan Companion) is designed to help Muslims maintain their daily worship routines 
                    throughout the year. Our goal is to provide accurate, accessible tools for prayer times, 
                    Quranic reflection, charitable giving, and spiritual growth—all while respecting your privacy and data.
                  </p>
                </div>

                <div>
                  <h2 className="font-semibold mb-2">Key Features</h2>
                  <ul className="space-y-2 type-body-secondary text-text-secondary">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span><strong className="text-foreground">Prayer Times & Qibla:</strong> Accurate prayer times with multiple calculation methods, Qibla compass, and prayer tracking with analytics</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span><strong className="text-foreground">Prayer Notifications:</strong> Native local reminders and optional browser notifications for prayer times</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span><strong className="text-foreground">Full Quran Browser:</strong> Browse all 114 surahs with bookmarks, multiple translations, transliteration, tafsir commentary, and audio recitation</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span><strong className="text-foreground">Hadith Browser:</strong> Browse 6 major hadith collections with chapter navigation, authentication grading, and favorites</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span><strong className="text-foreground">Daily Quran & Hadith:</strong> Inspirational verses and authentic hadith with Arabic text and translations</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span><strong className="text-foreground">Islamic Calendar:</strong> Dual Gregorian/Hijri calendar with Islamic events, important dates, and Hijri offset adjustment</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span><strong className="text-foreground">Charity Tracker:</strong> Full donation management with charts, multi-currency support, and built-in Zakat calculator</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span><strong className="text-foreground">Zikr & 99 Names:</strong> Digital tasbih counter, categorized duas, and the 99 Names of Allah with Arabic and transliteration</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span><strong className="text-foreground">Places Finder:</strong> Locate nearby mosques and halal restaurants with interactive maps and detailed info</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span><strong className="text-foreground">Native App:</strong> Full iOS and Android native apps with home screen widgets displaying live prayer times</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      <span><strong className="text-foreground">PWA Support:</strong> Install as a progressive web app on any device for offline access and fast loading</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <details>
                  <summary className="min-h-11 cursor-pointer font-semibold">Technical details</summary>
                  <div className="grid grid-cols-2 gap-2 type-caption text-muted-foreground">
                    <div><span className="font-medium text-foreground">Frontend:</span> Next.js 16, React 19, TypeScript</div>
                    <div><span className="font-medium text-foreground">UI:</span> TailwindCSS, shadcn/ui, Lucide Icons</div>
                    <div><span className="font-medium text-foreground">Backend:</span> Next.js API Routes, Supabase</div>
                    <div><span className="font-medium text-foreground">Database:</span> PostgreSQL (Supabase)</div>
                    <div><span className="font-medium text-foreground">Auth:</span> Supabase Auth (Email + OAuth)</div>
                    <div><span className="font-medium text-foreground">Maps:</span> Leaflet, OpenStreetMap</div>
                    <div><span className="font-medium text-foreground">Native Apps:</span> Capacitor (iOS & Android)</div>
                    <div><span className="font-medium text-foreground">Push:</span> Web Push API, Firebase Cloud Messaging</div>
                  </div>
                  </details>
                </div>

                <div>
                  <h2 className="font-semibold mb-2">Privacy-First Principles</h2>
                  <ul className="space-y-1 type-body-secondary text-text-secondary">
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Your data is stored securely with Supabase and protected by Row-Level Security</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Most features work without authentication—create an account only when needed</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>Location data is stored locally on your device unless you choose to save it</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>No ads or cross-app tracking; Vercel Analytics and Speed Insights help us improve the app</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h2 className="font-semibold mb-2">Roadmap</h2>
                  <p className="type-body-secondary text-text-secondary">
                    Planned improvements include adhaan audio for prayer notifications,
                    expanded notification sound options,
                    community features for sharing reflections, and continued performance optimizations.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Install Guide Tab */}
          <TabsContent value="install" className="space-y-6">
            <Card variant="flat">
              <CardHeader>
                <CardTitle>Install the Website</CardTitle>
                <CardDescription>
                  These browser instructions are for website visitors. The iOS app is already installed.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Benefits */}
                <div>
                  <h2 className="font-semibold mb-3">Why Install?</h2>
                  <ul className="space-y-2 type-body-secondary text-text-secondary">
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong className="text-foreground">Offline access:</strong> Cached content may remain available in browser installations. The iOS app provides an offline zikr counter when its server is unreachable.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong className="text-foreground">Home Screen Shortcut:</strong> Quick access from your device&apos;s home screen</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong className="text-foreground">Faster Loading:</strong> Instant startup with cached content</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong className="text-foreground">Prayer Notifications:</strong> Get prayer time reminders directly on your device, even when the app is closed</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary mt-1">✓</span>
                      <span><strong className="text-foreground">Full Screen:</strong> Distraction-free experience without browser UI</span>
                    </li>
                  </ul>
                </div>

                {/* iOS Instructions */}
                <div className="rounded-grouped bg-surface-grouped/45 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Apple className="h-5 w-5" />
                    <h2 className="font-semibold">iOS (iPhone/iPad)</h2>
                  </div>
                  <ol className="space-y-2 type-body-secondary text-text-secondary list-decimal list-inside">
                    <li>Open this website in <strong className="text-foreground">Safari</strong></li>
                    <li>Tap the <strong className="text-foreground">Share button</strong> (square with up arrow) at the bottom of the screen</li>
                    <li>Scroll down and tap <strong className="text-foreground">&quot;Add to Home Screen&quot;</strong></li>
                    <li>Tap <strong className="text-foreground">&quot;Add&quot;</strong> in the top right corner</li>
                    <li>The app icon will appear on your home screen</li>
                  </ol>
                  <p className="mt-3 type-caption text-warning">
                    Note: Installation must be done through Safari browser. Other browsers on iOS don&apos;t support app installation.
                  </p>
                </div>

                {/* Android Instructions */}
                <div className="rounded-grouped bg-surface-grouped/45 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Smartphone className="h-5 w-5" />
                    <h2 className="font-semibold">Android</h2>
                  </div>
                  <ol className="space-y-2 type-body-secondary text-text-secondary list-decimal list-inside">
                    <li>Open this website in <strong className="text-foreground">Chrome</strong> or <strong className="text-foreground">Edge</strong></li>
                    <li>Tap the <strong className="text-foreground">menu button</strong> (three dots) in the top right</li>
                    <li>Tap <strong className="text-foreground">&quot;Install app&quot;</strong> or <strong className="text-foreground">&quot;Add to Home Screen&quot;</strong></li>
                    <li>Tap <strong className="text-foreground">&quot;Install&quot;</strong> to confirm</li>
                    <li>The app icon will appear in your app drawer and home screen</li>
                  </ol>
                  <p className="type-caption text-muted-foreground mt-3">
                    Tip: You may also see an automatic install banner at the bottom of the page after using the app a few times.
                  </p>
                </div>

                {/* Desktop Instructions */}
                <div className="rounded-grouped bg-surface-grouped/45 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Monitor className="h-5 w-5" />
                    <h2 className="font-semibold">Desktop (Chrome, Edge, Brave)</h2>
                  </div>
                  <ol className="space-y-2 type-body-secondary text-text-secondary list-decimal list-inside">
                    <li>Look for the <strong className="text-foreground">install icon</strong> in the address bar (⊕ or 🔽)</li>
                    <li>Click the icon and select <strong className="text-foreground">&quot;Install&quot;</strong></li>
                    <li>The app will open in its own window</li>
                    <li>Access it from your taskbar, dock, or applications folder</li>
                  </ol>
                  <p className="type-caption text-muted-foreground mt-3">
                    Alternative: Click the three-dot menu → &quot;Install Deen Companion&quot; or &quot;Create shortcut&quot;
                  </p>
                </div>

                {/* Troubleshooting */}
                <div className="bg-muted/30 rounded-lg p-4">
                  <h2 className="font-semibold mb-2 text-sm">Troubleshooting</h2>
                  <div className="space-y-2 type-caption text-muted-foreground">
                    <p>
                      <strong className="text-foreground">Don&apos;t see install option?</strong> Make sure you&apos;re using a supported browser (Safari on iOS, Chrome/Edge on Android/Desktop).
                    </p>
                    <p>
                      <strong className="text-foreground">Installation failed?</strong> Try refreshing the page and attempting again. Ensure you have stable internet connection.
                    </p>
                    <p>
                      <strong className="text-foreground">Already installed but can&apos;t find it?</strong> Check your home screen, app drawer (Android), or applications folder (Desktop).
                    </p>
                  </div>
                </div>

                {/* Native App Section */}
                <div className="rounded-grouped bg-surface-grouped/45 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Smartphone className="h-5 w-5" />
                    <h2 className="font-semibold">Native iOS & Android Apps</h2>
                  </div>
                  <p className="type-body-secondary text-text-secondary mb-2">
                    Deen Companion also has native iOS and Android apps with additional capabilities including home screen widgets, native prayer notifications, and deeper system integration.
                  </p>
                  <p className="type-caption text-muted-foreground">
                    Contact the developer for access to the iOS TestFlight or Android beta while public store listings are pending.
                  </p>
                </div>

                {/* After Installation */}
                <div>
                  <h2 className="font-semibold mb-2">After Installation</h2>
                  <p className="type-body-secondary text-text-secondary">
                    Once installed, you can launch Deen Companion directly from your home screen or app drawer. 
                    The app will remember your preferences. Some features require an internet connection.
                    Enable notifications from the Prayer Times page to receive reminders at each prayer time.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Acknowledgements Tab */}
          <TabsContent value="acknowledgements" className="space-y-6">
            <Card variant="flat">
              <CardHeader>
                <CardTitle>Acknowledgements</CardTitle>
                <CardDescription>
                  This app is built on the shoulders of open-source contributors and public APIs
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h2 className="font-semibold mb-3">APIs & Data Sources</h2>
                  <div className="space-y-3 text-sm">
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">AlAdhan API</p>
                      <p className="type-caption text-muted-foreground mb-1">
                        Prayer times, Hijri calendar, and Qibla direction calculations
                      </p>
                      <p className="type-caption text-warning">
                        ⚠ Community-driven. Accuracy varies by region. Always verify with local mosque.
                      </p>
                    </div>
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">AlQuran Cloud API</p>
                      <p className="type-caption text-muted-foreground mb-1">
                        Quran text and translations in multiple languages
                      </p>
                      <p className="type-caption text-warning">
                        ⚠ Translations are interpretations. Consult qualified scholars for detailed understanding.
                      </p>
                    </div>
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">HadithAPI.com</p>
                      <p className="type-caption text-muted-foreground mb-1">
                        Authentic hadith collections (Sahih Bukhari & Sahih Muslim) with English translations
                      </p>
                      <p className="type-caption text-warning">
                        ⚠ Check authentication grades and chains. Verify with Islamic scholars when needed.
                      </p>
                    </div>
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">OpenStreetMap Overpass API</p>
                      <p className="type-caption text-muted-foreground mb-1">
                        Mosque locations and facility information
                      </p>
                      <p className="type-caption text-warning">
                        ⚠ Community-contributed data. May be incomplete or outdated. Verify hours and locations.
                      </p>
                    </div>
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">Nominatim (OpenStreetMap)</p>
                      <p className="type-caption text-muted-foreground mb-1">
                        Geocoding and address search services
                      </p>
                      <p className="type-caption text-warning">
                        ⚠ Volunteer-run infrastructure with rate limits. Service availability may vary.
                      </p>
                    </div>
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">Geoapify</p>
                      <p className="type-caption text-muted-foreground mb-1">
                        Halal food and restaurant location data
                      </p>
                      <p className="type-caption text-warning">
                        ⚠ Community-contributed data. Always verify with the establishment before visiting.
                      </p>
                    </div>
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">Quran.com API</p>
                      <p className="type-caption text-muted-foreground mb-1">
                        Tafsir commentary resources in multiple languages
                      </p>
                      <p className="type-caption text-warning">
                        ⚠ Tafsir interpretations vary by scholar and school of thought. Consult qualified scholars.
                      </p>
                    </div>
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">fawazahmed0 Currency API</p>
                      <p className="type-caption text-muted-foreground mb-1">
                        Live currency exchange rates for the Zakat/charity tracker
                      </p>
                    </div>
                  </div>
                </div>

                {/* Content Credits & Attributions — required licensing attributions for
                    third-party religious and map content. Statements here are factual and
                    do not assert any permission we do not hold. See THIRD_PARTY_CONTENT.md
                    in the repository for the full release evidence record. */}
                <div className="border-t pt-4">
                  <h2 className="font-semibold mb-2">Content Credits &amp; Attributions</h2>
                  <p className="type-caption text-muted-foreground mb-3">
                    We gratefully credit the sources of the religious texts, recitations, and map
                    data used in this app. Content is retrieved and displayed live from these
                    providers; each work remains the property of its respective author, translator,
                    reciter, or curator.
                  </p>

                  <div className="space-y-4 text-sm">
                    {/* Quran Arabic text */}
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">Qur&apos;an — Arabic Text (Uthmani)</p>
                      <p className="type-caption text-muted-foreground">
                        Uthmani script (edition <span className="font-mono">quran-uthmani</span>) served via the
                        AlQuran Cloud API, curated by Tanzil.net and Quran Academy. Delivered under
                        AlQuran Cloud&apos;s terms with attribution to the text curators.
                      </p>
                    </div>

                    {/* Translations */}
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">Qur&apos;an — English Translations</p>
                      <p className="type-caption text-muted-foreground">
                        Retrieved and displayed live from the AlQuran Cloud API; attributed to each translator by name.
                      </p>
                      <ul className="mt-1 space-y-1 type-caption text-muted-foreground">
                        <li>
                          <span className="text-foreground">Marmaduke Pickthall</span>, <em>The Meaning of the Glorious Qur&apos;an</em>
                          {' '}— public domain (translator d. 1936).
                        </li>
                        <li>
                          <span className="text-foreground">Abdullah Yusuf Ali</span>, <em>The Holy Qur&apos;an: Text, Translation and Commentary</em>
                          {' '}— public domain in most jurisdictions (translator d. 1953; first published 1934–1937).
                        </li>
                        <li>
                          <span className="text-foreground">Muhammad Asad</span>, <em>The Message of the Qur&apos;an</em>
                          {' '}— © The Book Foundation. Provided via the AlQuran Cloud API.
                        </li>
                        <li>
                          <span className="text-foreground">Saheeh International</span>, <em>The Qur&apos;an: English Meanings</em>
                          {' '}— © the publisher (Dar Abul-Qasim / Saheeh International). Provided via the AlQuran Cloud API.
                        </li>
                        <li>
                          English transliteration (edition <span className="font-mono">en.transliteration</span>) provided via the AlQuran Cloud API.
                        </li>
                      </ul>
                    </div>

                    {/* Recitations */}
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">Qur&apos;an — Audio Recitations</p>
                      <p className="type-caption text-muted-foreground">
                        Recitations by Mishary Rashid Alafasy, Mahmoud Khalil Al-Husary (Murattal &amp; Mujawwad),
                        Abu Bakr Ash-Shaatree, Maher Al-Muaiqly, and Muhammad Siddiq Al-Minshawi are streamed directly
                        from the Islamic Network (islamic.network) CDN for personal and educational listening.
                        Copyright in each recording remains with the reciter or their estate.
                      </p>
                    </div>

                    {/* Tafsir */}
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">Tafsir (Commentary)</p>
                      <p className="type-caption text-muted-foreground">
                        Tafsir commentary is retrieved and displayed live from the
                        <span className="text-foreground"> Quran.com (Quran Foundation)</span> API under its
                        Developer Terms. Each tafsir (including Tafsir Ibn Kathir) remains the copyright of its
                        respective author and publisher.
                      </p>
                    </div>

                    {/* Hadith */}
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">Hadith Collections</p>
                      <p className="type-caption text-muted-foreground">
                        Hadith text and translations served via HadithAPI.com. The underlying collections and
                        their translations remain the property of their respective authors and publishers.
                      </p>
                    </div>

                    {/* Maps & location */}
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">Maps &amp; Location Data</p>
                      <p className="type-caption text-muted-foreground">
                        Map data © OpenStreetMap contributors, available under the Open Database License (ODbL).
                        Mosque data via the OpenStreetMap Overpass API; geocoding via Nominatim; halal-food places
                        via Geoapify (data © OpenStreetMap contributors). Base map tiles © OpenStreetMap contributors.
                      </p>
                    </div>

                    {/* Fonts */}
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">Fonts</p>
                      <p className="type-caption text-muted-foreground">
                        Manrope and Noto Naskh Arabic, licensed under the SIL Open Font License 1.1.
                      </p>
                    </div>

                    {/* Bundled content */}
                    <div className="border-l-2 border-primary/20 pl-3">
                      <p className="font-medium text-foreground">Duas, Adhkar &amp; 99 Names</p>
                      <p className="type-caption text-muted-foreground">
                        Arabic supplications and the Names of Allah are drawn from the Qur&apos;an and hadith;
                        each dua cites its source. Transliterations and English renderings were compiled for this app.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="font-semibold mb-3">Open Source Libraries</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 type-caption">
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">Next.js (Vercel)</p>
                      <p className="text-muted-foreground">MIT License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">React (Meta)</p>
                      <p className="text-muted-foreground">MIT License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">Supabase</p>
                      <p className="text-muted-foreground">Apache 2.0 License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">TailwindCSS</p>
                      <p className="text-muted-foreground">MIT License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">shadcn/ui (Radix UI)</p>
                      <p className="text-muted-foreground">MIT License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">Leaflet</p>
                      <p className="text-muted-foreground">BSD 2-Clause License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">Recharts</p>
                      <p className="text-muted-foreground">MIT License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">Lucide Icons</p>
                      <p className="text-muted-foreground">ISC License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">Capacitor (Ionic)</p>
                      <p className="text-muted-foreground">MIT License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">Firebase Admin SDK</p>
                      <p className="text-muted-foreground">Apache 2.0 License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">web-push</p>
                      <p className="text-muted-foreground">MIT License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">praytime</p>
                      <p className="text-muted-foreground">MIT License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">date-fns</p>
                      <p className="text-muted-foreground">MIT License</p>
                    </div>
                    <div className="p-2 rounded bg-muted/30">
                      <p className="font-medium text-foreground">geo-tz</p>
                      <p className="text-muted-foreground">MIT License</p>
                    </div>
                  </div>
                  <p className="type-caption text-muted-foreground mt-3">
                    We are deeply grateful to all open-source contributors whose work makes this app possible.
                  </p>
                </div>

                <div className="border-t pt-4">
                  <h2 className="font-semibold mb-3">Important Disclaimers</h2>
                  <div className="space-y-2 type-body-secondary text-text-secondary">
                    <p className="flex items-start gap-2">
                      <span className="mt-1 text-warning">⚠</span>
                      <span>
                        <strong className="text-foreground">Prayer Times:</strong> Calculated mathematically using established methods. 
                        Always verify with your local mosque or Islamic center for the most accurate times.
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="mt-1 text-warning">⚠</span>
                      <span>
                        <strong className="text-foreground">Religious Content:</strong> Quran translations and hadith interpretations 
                        are provided for convenience. For detailed understanding and religious rulings, always consult qualified scholars.
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="mt-1 text-warning">⚠</span>
                      <span>
                        <strong className="text-foreground">Location Data:</strong> Mosque and restaurant information is community-contributed. 
                        Always verify operating hours, prayer times, and locations before visiting.
                      </span>
                    </p>
                    <p className="flex items-start gap-2">
                      <span className="mt-1 text-warning">⚠</span>
                      <span>
                        <strong className="text-foreground">Use at Your Own Discretion:</strong> This app is provided as-is for 
                        informational and organizational purposes. The developer is not responsible for any decisions made based on 
                        the information provided.
                      </span>
                    </p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <p className="type-body-secondary text-text-secondary italic text-center">
                    May Allah accept this humble effort and make it beneficial for the Ummah. Ameen.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

      {/* Feedback Button */}
      <FeedbackButton pagePath="/about" />
    </div>
  )
}

export default function AboutPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" role="status">
          <span className="sr-only">Loading</span>
        </div>
      </div>
    }>
      <AboutContent />
    </Suspense>
  )
}
