'use client'

import { Check, Moon, RotateCcw, Smartphone, Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ZikrCounter } from '@/components/zikr/ZikrCounter'
import { ZikrPhraseSelector } from '@/components/zikr/ZikrPhraseSelector'
import { DuaList } from '@/components/zikr/DuaList'
import { AsmaAlHusnaList } from '@/components/zikr/AsmaAlHusnaList'
import { useZikr } from '@/hooks/useZikr'
import { FeedbackButton } from '@/components/FeedbackButton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export default function ZikrPage() {
  const {
    state,
    currentPhrase,
    phrases,
    feedbackPrefs,
    progress,
    isGoalReached,
    increment,
    reset,
    selectPhrase,
    setTarget,
    toggleAudioFeedback,
    toggleHapticFeedback,
    resetsAtFajr,
  } = useZikr()

  return (
    <div className="container mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6">
        <h1 className="type-page-title text-text-primary">Zikr</h1>
      </header>

          <Tabs defaultValue="counter" className="gap-6">
            <TabsList className="w-full" aria-label="Zikr sections">
              <TabsTrigger value="counter">Counter</TabsTrigger>
              <TabsTrigger value="duas">Duas</TabsTrigger>
              <TabsTrigger value="names">Names</TabsTrigger>
            </TabsList>
            <TabsContent value="counter">
          <section className="mx-auto max-w-2xl" aria-label="Zikr counter">
            <ZikrCounter
              count={state.count}
              target={state.target}
              progress={progress}
              isGoalReached={isGoalReached}
              currentPhrase={currentPhrase}
              onIncrement={increment}
            />

            <div className="mt-4">
              <ZikrPhraseSelector
                phrases={phrases}
                currentPhraseId={state.phraseId}
                currentTarget={state.target}
                onSelectPhrase={selectPhrase}
                onSetTarget={setTarget}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-1" aria-label="Counter preferences">
              <Button
                variant="outline"
                onClick={reset}
                disabled={state.count === 0}
                className="min-h-11 text-text-secondary"
                aria-label={`Reset ${currentPhrase.transliteration} count from ${state.count} to zero`}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset
              </Button>
              <Button
                variant="outline"
                onClick={toggleAudioFeedback}
                aria-pressed={feedbackPrefs.audioEnabled}
                className={`min-h-11 ${feedbackPrefs.audioEnabled ? 'border-teal bg-teal-muted text-teal hover:bg-teal-muted' : 'text-text-secondary'}`}
              >
                {feedbackPrefs.audioEnabled ? (
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                )}
                Sound
                {feedbackPrefs.audioEnabled && <Check className="h-4 w-4" aria-hidden="true" />}
              </Button>
              <Button
                variant="outline"
                onClick={toggleHapticFeedback}
                aria-pressed={feedbackPrefs.hapticEnabled}
                className={`min-h-11 ${feedbackPrefs.hapticEnabled ? 'border-teal bg-teal-muted text-teal hover:bg-teal-muted' : 'text-text-secondary'}`}
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                Haptics
                {feedbackPrefs.hapticEnabled && <Check className="h-4 w-4" aria-hidden="true" />}
              </Button>
            </div>

            <div className="mt-4 flex items-start justify-center gap-2 px-3 text-text-tertiary">
              <Moon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="type-caption max-w-md text-center">
                {resetsAtFajr
                  ? 'Your count resets at Fajr, marking the start of a new Islamic day.'
                  : 'Your count resets at midnight until prayer times load.'}
              </p>
            </div>
          </section>

            </TabsContent>
            <TabsContent value="duas">
          <section className="space-y-6" aria-labelledby="duas-title">
            <div>
              <h2 id="duas-title" className="type-section-title text-text-primary">Essential Duas</h2>
              <p className="type-body-secondary mt-2 text-text-secondary">Daily supplications for various occasions</p>
            </div>
            <DuaList />
          </section>

            </TabsContent>
            <TabsContent value="names">
          <section className="space-y-6" aria-labelledby="names-title">
            <div>
              <h2 id="names-title" className="type-section-title text-text-primary">99 Names of Allah</h2>
              <p className="type-body-secondary mt-2 text-text-secondary">Asma ul-Husna — The Most Beautiful Names</p>
              <p className="type-caption mt-1 text-text-tertiary">Names and meanings: AlAdhan API (api.aladhan.com).</p>
            </div>
            <AsmaAlHusnaList />
          </section>
            </TabsContent>
          </Tabs>

      <FeedbackButton pagePath="/zikr" />
    </div>
  )
}
