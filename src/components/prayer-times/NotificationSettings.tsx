'use client'

import { useState } from 'react'
import { Bell, BellOff, Check, AlertCircle, Smartphone, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LoginModal } from '@/components/auth/LoginModal'
import { Switch } from '@/components/ui/switch'
import { useNotifications } from '@/hooks/useNotifications'
import { useAuth } from '@/hooks/useAuth'
import { Capacitor } from '@capacitor/core'
import { isIOS, getIOSBrowser } from '@/lib/platform'
import { sendTestNotification } from '@/lib/localNotifications'
import type { PrayerName, MinutesBefore } from '@/types/notification.types'

const PRAYER_INFO: Record<
  PrayerName,
  { label: string; description: string }
> = {
  Fajr: { label: 'Fajr', description: 'Dawn prayer' },
  Dhuhr: { label: 'Dhuhr', description: 'Midday prayer' },
  Asr: { label: 'Asr', description: 'Afternoon prayer' },
  Maghrib: { label: 'Maghrib', description: 'Sunset prayer' },
  Isha: { label: 'Isha', description: 'Night prayer' },
}

/**
 * NotificationSettings Component
 * 
 * Allows users to enable/disable prayer time notifications and select
 * which prayers they want to be notified for.
 * 
 * Features:
 * - Browser support detection
 * - Permission request flow
 * - Master toggle for all notifications
 * - Individual prayer toggles
 * - Status indicators
 * - Error handling
 */
export function NotificationSettings() {
  const { user } = useAuth()
  const [testStatus, setTestStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const [loginOpen, setLoginOpen] = useState(false)
  const {
    isSupported,
    permission,
    preferences,
    loading,
    error,
    requestPermission,
    togglePrayer,
    enableAll,
    disableAll,
    setPrayerMinutesBefore,
  } = useNotifications()

  // Browser not supported
  if (!isSupported) {
    const deviceIsIOS = isIOS()
    const iosBrowser = getIOSBrowser()
    
    return (
      <div className="px-4 py-3">
        <div className="flex items-start gap-3">
          <Smartphone className="h-5 w-5 text-muted-foreground mt-0.5" />
          <div className="flex-1">
            <h3 className="type-body text-text-primary">Prayer Notifications</h3>
            
            {deviceIsIOS && iosBrowser !== 'safari' ? (
              // iOS non-Safari browser
              <div className="type-caption mt-1 space-y-2 text-text-secondary">
                <p>
                  You&apos;re using {iosBrowser === 'chrome' ? 'Chrome' : iosBrowser === 'firefox' ? 'Firefox' : iosBrowser === 'edge' ? 'Edge' : 'a browser'} on iOS.
                  Due to Apple&apos;s restrictions, notifications only work in <strong>Safari</strong> on iOS devices.
                </p>
                <p>
                  <strong>To enable notifications:</strong>
                </p>
                <ol className="list-decimal ml-4 space-y-1">
                  <li>Open this site in Safari</li>
                  <li>Install the app to your home screen</li>
                  <li>Open the installed app and enable notifications</li>
                </ol>
              </div>
            ) : (
              // Non-iOS or other unsupported browser
              <p className="type-caption mt-1 text-text-secondary">
                Notifications are not supported in your browser. Try using Chrome,
                Edge, or Safari for the best experience.
              </p>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Not logged in - require authentication for Web Push (not needed for native local notifications)
  if (!user && !Capacitor.isNativePlatform()) {
    return (
      <>
        <div className="px-4 py-3">
          <div className="flex items-start gap-3">
            <LogIn className="h-5 w-5 text-primary mt-0.5" />
            <div className="flex-1">
              <h3 className="type-body text-text-primary">Prayer Notifications</h3>
              <p className="type-caption mt-1 text-text-secondary">
                Sign in to enable prayer time notifications. You&apos;ll receive notifications at exact prayer times, even when the app is closed.
              </p>
              <Button className="mt-4" size="sm" onClick={() => setLoginOpen(true)}>
                <LogIn className="size-4" aria-hidden="true" />
                Sign In to Enable
              </Button>
            </div>
          </div>
        </div>
        <LoginModal open={loginOpen} onOpenChange={setLoginOpen} />
      </>
    )
  }

  // Permission denied
  if (permission === 'denied') {
    return (
      <div className="px-4 py-3">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 size-4 text-warning" aria-hidden="true" />
          <div className="flex-1" role="status">
            <h3 className="type-body text-text-primary">Notifications Blocked</h3>
            <p className="type-caption mt-1 text-text-secondary">
              You have blocked notifications for this {Capacitor.isNativePlatform() || isIOS() ? 'app' : 'site'}. To enable them:
            </p>
            <ol className="type-caption mt-2 ml-4 list-decimal space-y-1 text-text-secondary">
              {Capacitor.isNativePlatform() || isIOS() ? (
                <li>Open Settings &gt; Notifications &gt; Deen Companion and turn on Allow Notifications</li>
              ) : (
                <>
                  <li>Click the lock icon in your browser&apos;s address bar</li>
                  <li>Find &quot;Notifications&quot; and change to &quot;Allow&quot;</li>
                  <li>Refresh this page</li>
                </>
              )}
            </ol>
          </div>
        </div>
      </div>
    )
  }

  // Permission not yet granted - show CTA
  if (permission !== 'granted') {
    return (
      <div className="px-4 py-3">
        <div className="flex items-start gap-3">
          <Bell className="h-5 w-5 text-primary mt-0.5" />
          <div className="flex-1">
            <h3 className="type-body text-text-primary">Prayer Notifications</h3>
            <p className="type-caption mt-1 text-text-secondary">
              Get notified at exact prayer times with motivational reminders from
              authentic hadith.
            </p>
            <Button
              onClick={requestPermission}
              disabled={loading}
              className="mt-4"
              size="sm"
            >
              <Bell className="h-4 w-4 mr-2" />
              {loading ? 'Requesting...' : 'Enable Notifications'}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  // Permission granted - show full settings
  const enabledCount = Object.values(preferences.prayers).filter((p) => p.enabled).length
  const isNative = Capacitor.isNativePlatform()

  return (
    <div className="px-4 py-3">
      <div className="space-y-4">
        {/* Header with master toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {preferences.enabled ? (
              <Bell className="size-4 text-primary" aria-hidden="true" />
            ) : (
              <BellOff className="size-4 text-text-secondary" aria-hidden="true" />
            )}
            <div>
              <h3 className="type-body text-text-primary">Prayer Notifications</h3>
              <p className="type-caption text-text-secondary">
                {preferences.enabled
                  ? `${enabledCount} prayer${enabledCount !== 1 ? 's' : ''} enabled`
                  : 'Disabled'}
              </p>
            </div>
          </div>
          <Switch
            checked={preferences.enabled}
            onCheckedChange={(checked) => {
              if (checked) {
                enableAll()
              } else {
                disableAll()
              }
            }}
            disabled={loading}
            aria-label="Prayer notifications"
          />
        </div>
        {/* Info text */}
        {preferences.enabled && (
          <p className="type-caption text-text-secondary">
            Get notified at exact prayer times with reminders from authentic
            hadith
          </p>
        )}

        {/* Individual prayer toggles with per-prayer reminder selector */}
        {preferences.enabled && (
          <div className="space-y-3 pt-2 border-t">
            {(Object.keys(PRAYER_INFO) as PrayerName[]).map((prayerName) => {
              const info = PRAYER_INFO[prayerName]
              const setting = preferences.prayers[prayerName]
              const isEnabled = setting.enabled

              return (
                <div key={prayerName} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {isEnabled ? (
                        <Check className="h-4 w-4 text-primary flex-shrink-0" />
                      ) : (
                        <div className="h-4 w-4 flex-shrink-0" />
                      )}
                      <div>
                        <p className="text-sm font-medium">{info.label}</p>
                        <p className="type-caption text-text-secondary">
                          {info.description}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={isEnabled}
                      onCheckedChange={() => togglePrayer(prayerName)}
                      disabled={loading}
                      aria-label={`${info.label} notification`}
                    />
                  </div>

                  {isEnabled && isNative && (
                    <div className="flex gap-1.5 ml-6" role="group" aria-label={`Remind before ${info.label}`}>
                      {([0, 5, 10] as const).map((mins: MinutesBefore) => (
                        <button
                          key={mins}
                          onClick={() => setPrayerMinutesBefore(prayerName, mins)}
                          aria-pressed={setting.minutesBefore === mins}
                          disabled={loading}
                          className={`min-h-touch rounded-control-sm border px-2 py-2 type-caption font-medium transition-colors ${
                            setting.minutesBefore === mins
                              ? 'border-primary bg-primary/10 text-primary'
                              : 'border-border bg-background text-muted-foreground hover:border-primary/50'
                          }`}
                        >
                          {mins === 0 ? 'At time' : `${mins}m before`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Test Notification Button - native only */}
        {Capacitor.isNativePlatform() && preferences.enabled && (
          <div className="pt-2 border-t" role="status">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              disabled={testStatus === 'sending'}
              onClick={async () => {
                setTestStatus('sending')
                const ok = await sendTestNotification()
                setTestStatus(ok ? 'sent' : 'failed')
                if (ok) {
                  setTimeout(() => setTestStatus('idle'), 5000)
                }
              }}
            >
              {testStatus === 'sending' ? 'Sending...' :
               testStatus === 'sent' ? 'Test sent -- check in 3 seconds' :
               testStatus === 'failed' ? 'Failed -- check permissions' :
               'Send Test Notification'}
            </Button>
          </div>
        )}

        {/* iOS PWA reminder - only for browser, not native app */}
        {isIOS() && !Capacitor.isNativePlatform() && preferences.enabled && (
          <div className="flex items-start gap-2 rounded-control border border-border-subtle bg-teal-muted p-3 type-caption text-teal">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-medium">iOS Tip</p>
              <p className="text-teal">
                For best results on iOS, <strong>install this app to your home screen</strong> using Safari&apos;s &quot;Add to Home Screen&quot; feature. Notifications will work even when the app is closed.
              </p>
            </div>
          </div>
        )}

        {/* Error display */}
        {error && (
          <div role="alert" className="flex items-center gap-2 rounded-control bg-destructive-muted p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}
      </div>
    </div>
  )
}
