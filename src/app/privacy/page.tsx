import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BackLink } from '@/components/BackLink'

export const metadata: Metadata = {
  title: 'Privacy Policy | Deen Companion',
  description: 'How Deen Companion collects, stores, and protects your data.',
}

const CONTACT_EMAIL = 'abirh@alumni.upenn.edu'

const storedData = [
  { data: 'Preferences (location, theme, prayer settings)', where: 'Device (localStorage), and Supabase if signed in', kept: 'Until cleared or account deleted' },
  { data: 'Donation amounts and history; prayer completion; Quran and hadith favorites and bookmarks', where: 'Supabase (signed-in users only)', kept: 'Until account deleted' },
  { data: 'Feedback', where: 'Supabase', kept: 'Signed-in submissions deleted with account; anonymous submissions retained' },
  { data: 'Zikr progress', where: 'Device (localStorage)', kept: 'Until cleared' },
  { data: 'Account (email, OAuth identity)', where: 'Supabase Auth', kept: 'Until account deleted' },
]

export default function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-8">
        <BackLink href="/more" label="More" />
        <h1 className="type-page-title text-text-primary">Privacy Policy</h1>
        <p className="type-body-secondary mt-2 text-text-secondary">
          Last updated: September 15, 2026
        </p>
      </header>

      <div>
        <Card variant="flat">
          <CardHeader>
            <CardTitle className="type-section-title leading-tight">Principles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 type-body-secondary text-text-secondary">
            <p>Deen Companion is built with privacy in mind:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>No ads and no cross-app tracking. We count page visits and speed with Vercel Analytics</li>
              <li>Most features work without an account</li>
              <li>Zakat calculator inputs are processed locally only and never stored</li>
              <li>Row-Level Security on all Supabase tables</li>
            </ul>
          </CardContent>
        </Card>

        <Card variant="flat">
          <CardHeader>
            <CardTitle className="type-section-title leading-tight">What We Store</CardTitle>
          </CardHeader>
          <CardContent className="type-body-secondary text-text-secondary">
            <ul>
              {storedData.map((row) => (
                <li key={row.data} className="border-t border-border-subtle py-3 first:border-t-0 first:pt-0">
                  <p className="font-medium text-text-primary">{row.data}</p>
                  <dl className="mt-1 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                    <div>
                      <dt className="type-caption">Stored in</dt>
                      <dd>{row.where}</dd>
                    </div>
                    <div>
                      <dt className="type-caption">Kept until</dt>
                      <dd>{row.kept}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card variant="flat">
          <CardHeader>
            <CardTitle className="type-section-title leading-tight">Location and external services</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 type-body-secondary text-text-secondary">
            <p>
              Location access is optional. If you choose automatic location, your coordinates
              are used for prayer times, Qibla, nearby mosques and halal food. You can instead
              search for a city. Coordinates are saved on this device and may be saved to your
              Supabase profile when signed in.
            </p>
            <p>
              Coordinates or city searches are sent through our server to Nominatim/OpenStreetMap,
              Overpass, Geoapify or AlAdhan as needed for the feature you request. Map tiles load
              from OpenStreetMap. Quran text and audio, translations, tafsir and hadith are loaded
              from AlQuran Cloud, Quran.com, Islamic Network and HadithAPI.com. These providers
              may receive network information such as your IP address. We do not control their
              independent retention practices.
            </p>
          </CardContent>
        </Card>

        <Card variant="flat">
          <CardHeader>
            <CardTitle className="type-section-title leading-tight">Analytics</CardTitle>
          </CardHeader>
          <CardContent className="type-body-secondary text-text-secondary space-y-2">
            <p>
              We use Vercel Analytics for page visits and Speed Insights for performance
              measurements. Vercel processes these events to help us improve the app.
              We do not use them for advertising or cross-app tracking.
            </p>
          </CardContent>
        </Card>

        <Card variant="flat">
          <CardHeader>
            <CardTitle className="type-section-title leading-tight">Feedback</CardTitle>
          </CardHeader>
          <CardContent className="type-body-secondary text-text-secondary space-y-2">
            <p>
              Feedback submissions (problem reports and suggestions) are stored in Supabase.
              Submissions are anonymous by default. If you are signed in, your user ID may be
              attached for admin context only. Feedback includes page path, type, content,
              timestamp, and browser/device info. Feedback linked to your account is deleted
              with it. Anonymous submissions cannot be identified for account deletion.
              Users cannot view submitted feedback.
            </p>
          </CardContent>
        </Card>

        <Card variant="flat">
          <CardHeader>
            <CardTitle className="type-section-title leading-tight">Delete Your Data</CardTitle>
          </CardHeader>
          <CardContent className="type-body-secondary text-text-secondary space-y-4">
            <p>
              Signed-in users can delete their account and all associated cloud data at any time.
              Device-local data is cleared as part of that process.
            </p>
            <Button variant="outline" asChild>
              <Link href="/privacy/delete-account">Delete account and data</Link>
            </Button>
          </CardContent>
        </Card>

        <Card variant="flat">
          <CardHeader>
            <CardTitle className="type-section-title leading-tight">Contact</CardTitle>
          </CardHeader>
          <CardContent className="type-body-secondary text-text-secondary">
            <p>
              Questions about this policy:{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex min-h-11 items-center text-primary underline underline-offset-2 hover:no-underline"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
