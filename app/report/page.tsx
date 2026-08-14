'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { archetypes } from '@/lib/archetypes'
import type { ArchetypeKey } from '@/lib/questions'

const ELEMENTS: { key: string; label: string }[] = [
  { key: 'IW', label: 'Important Work' },
  { key: 'CUR', label: 'Curiosity' },
  { key: 'CHA', label: 'Challenge' },
  { key: 'TRU', label: 'Trust' },
  { key: 'COM', label: 'Community' },
]

const ARCHETYPE_ORDER: ArchetypeKey[] = [
  'performative',
  'exhausted',
  'frozen',
  'siloed',
  'drifting',
]

interface ReportData {
  engagementId: string
  company: string
  totalResponses: number
  archetypeCounts: Record<string, number>
  elementAverages: Record<string, number>
  ces: number
  elementCes: Record<string, number>
  departmentCounts: Record<string, number>
  roleCounts: Record<string, number>
}

function getScoreColor(avg: number) {
  const pct = avg / 16
  if (pct <= 0.40) return { bar: 'bg-red-400', text: 'text-red-400', label: 'Significant gap' }
  if (pct <= 0.60) return { bar: 'bg-amber-400', text: 'text-amber-400', label: 'Notable gap' }
  if (pct <= 0.75) return { bar: 'bg-yellow-300', text: 'text-yellow-300', label: 'Some gap' }
  return { bar: 'bg-emerald-400', text: 'text-emerald-400', label: 'Strong' }
}

function getCesBand(score: number) {
  if (score < 25) return { label: 'Lie Economy', barColor: '#EF4444', bg: 'bg-red-900/20', border: 'border-red-500/20', text: 'text-red-400' }
  if (score < 50) return { label: 'Transitional', barColor: '#F59E0B', bg: 'bg-amber-900/20', border: 'border-amber-500/20', text: 'text-amber-400' }
  if (score < 75) return { label: 'Emerging Courage Economy', barColor: '#60A5FA', bg: 'bg-blue-900/20', border: 'border-blue-500/20', text: 'text-blue-400' }
  return { label: 'Courage Economy', barColor: '#34D399', bg: 'bg-emerald-900/20', border: 'border-emerald-500/20', text: 'text-emerald-400' }
}

function ReportContent() {
  const searchParams = useSearchParams()
  const engagementId = searchParams.get('engagement_id') ?? ''

  const [data, setData] = useState<ReportData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!engagementId) {
      setError('No engagement_id provided.')
      setLoading(false)
      return
    }
    fetch(`/api/report?engagement_id=${encodeURIComponent(engagementId)}`)
      .then(r => r.json())
      .then(json => {
        if (json.error) setError(json.error)
        else setData(json)
      })
      .catch(() => setError('Failed to load report data.'))
      .finally(() => setLoading(false))
  }, [engagementId])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f1f30] flex items-center justify-center">
        <p className="text-white/40 text-sm tracking-widest uppercase">Loading report…</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#0f1f30] flex items-center justify-center px-6">
        <div className="text-center">
          <p className="text-white/60 text-sm mb-2">Could not load report</p>
          <p className="text-white/30 text-xs">{error}</p>
        </div>
      </div>
    )
  }

  const totalResponses = data.totalResponses
  const maxArchetypeCount = Math.max(...Object.values(data.archetypeCounts), 1)

  // Sort elements lowest avg first (most attention needed)
  const sortedElements = [...ELEMENTS].sort(
    (a, b) => (data.elementAverages[a.key] ?? 0) - (data.elementAverages[b.key] ?? 0)
  )

  // Dominant archetype
  const dominantArchetype = Object.entries(data.archetypeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] as ArchetypeKey | undefined

  // Second most common pattern, if more than one showed up
  const rankedArchetypes = Object.entries(data.archetypeCounts)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
  const secondaryArchetype = rankedArchetypes[1]?.[0] as ArchetypeKey | undefined

  // Group Courage Economy Score
  const ces = data.ces ?? 0
  const cesBand = getCesBand(ces)

  return (
    <div className="min-h-screen bg-[#0f1f30] text-white">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
        <span className="text-white/40 text-sm font-medium tracking-widest uppercase">
          Bellomo Leadership · OCI Group Report
        </span>
        <span className="text-white/30 text-xs">
          {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </span>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-12">

        {/* Engagement summary */}
        <div className="mb-10">
          <h1 className="text-3xl font-semibold text-white mb-1">
            {data.company || 'Group Report'}
          </h1>
          <p className="text-white/40 text-sm">
            Engagement ID: {data.engagementId} · {totalResponses} response{totalResponses !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Group Courage Economy Score */}
        <div className={`mb-10 rounded-2xl border p-8 ${cesBand.bg} ${cesBand.border}`}>
          <p className="text-white/40 text-xs font-semibold tracking-widest uppercase mb-4">
            Courage Economy Score · Group Average
          </p>
          <div className="flex items-end gap-3 mb-4">
            <span className={`text-5xl font-semibold ${cesBand.text}`}>{ces}</span>
            <span className="text-white/40 text-sm mb-2">/ 100</span>
            <span className={`text-sm font-medium mb-2 ml-2 ${cesBand.text}`}>{cesBand.label}</span>
          </div>
          <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden mb-8">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.max(0, Math.min(100, ces))}%`, backgroundColor: cesBand.barColor }}
            />
          </div>
          <div className="space-y-3">
            {ELEMENTS.map(el => {
              const elCes = data.elementCes?.[el.key] ?? 0
              return (
                <div key={el.key} className="flex items-center gap-3">
                  <span className="text-white/50 text-xs w-36 flex-shrink-0">{el.label}</span>
                  <div className="h-1.5 flex-1 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.max(0, Math.min(100, elCes))}%`, backgroundColor: getCesBand(elCes).barColor }}
                    />
                  </div>
                  <span className="text-white/40 text-xs w-8 text-right">{elCes}</span>
                </div>
              )
            })}
          </div>
          <p className="text-white/30 text-xs mt-6">
            Averaged across {totalResponses} response{totalResponses !== 1 ? 's' : ''}.
          </p>
        </div>

        {/* Dominant pattern callout */}
        {dominantArchetype && archetypes[dominantArchetype] && (
          <div className="mb-10 bg-white/5 border border-white/15 rounded-2xl p-8 print-break-before">
            <p className="text-white/40 text-xs font-semibold tracking-widest uppercase mb-3">
              Dominant Pattern
            </p>
            <h2 className="text-2xl font-semibold text-white mb-2">
              {archetypes[dominantArchetype].name}
            </h2>
            <span className="inline-block bg-white/10 text-white/60 text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full mb-4">
              Primary gap: {archetypes[dominantArchetype].primaryGap}
            </span>
            <p className="text-white/70 text-base leading-relaxed italic">
              {archetypes[dominantArchetype].tagline}
            </p>

            <div className="mt-6 space-y-4 text-white/65 text-sm leading-relaxed">
              {archetypes[dominantArchetype].body.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        )}

        {/* Secondary pattern */}
        {secondaryArchetype && archetypes[secondaryArchetype] && (
          <div className="mb-10">
            <p className="text-white/40 text-xs font-semibold tracking-widest uppercase mb-3">
              Secondary Pattern
            </p>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-2">
                {archetypes[secondaryArchetype].name}
              </h3>
              <span className="inline-block bg-white/10 text-white/50 text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full mb-4">
                Secondary gap: {archetypes[secondaryArchetype].primaryGap}
              </span>
              <p className="text-white/60 text-sm leading-relaxed italic">
                {archetypes[secondaryArchetype].tagline}
              </p>
              <p className="text-white/45 text-sm leading-relaxed mt-3">
                {archetypes[secondaryArchetype].body.split('\n\n')[0]}
              </p>
            </div>
          </div>
        )}

        {/* Archetype distribution */}
        <div className="mb-10 print-break-before">
          <p className="text-white/40 text-xs font-semibold tracking-widest uppercase mb-4">
            Archetype Distribution
          </p>
          <div className="bg-white/5 border border-white/15 rounded-2xl p-6 space-y-4">
            {ARCHETYPE_ORDER.map(key => {
              const count = data.archetypeCounts[key] ?? 0
              const pct = Math.round((count / totalResponses) * 100)
              const barPct = Math.round((count / maxArchetypeCount) * 100)
              const arch = archetypes[key]
              if (!arch) return null
              return (
                <div key={key}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-white/80">{arch.name.replace('The ', '')}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-white/40 text-xs">{pct}%</span>
                      <span className="text-white/30 text-xs tabular-nums w-6 text-right">{count}</span>
                    </div>
                  </div>
                  <div className="bg-white/10 rounded-full h-2">
                    <div
                      className="bg-white/60 rounded-full h-2 transition-all duration-700"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              )
            })}
            <p className="text-white/25 text-xs pt-1">
              Primary archetype per respondent. Percentages are of total responses.
            </p>
          </div>
        </div>

        {/* Element averages */}
        <div className="mb-10">
          <p className="text-white/40 text-xs font-semibold tracking-widest uppercase mb-4">
            Element Scores — Group Average
          </p>
          <div className="bg-white/5 border border-white/15 rounded-2xl p-6 space-y-5">
            {sortedElements.map(el => {
              const avg = data.elementAverages[el.key] ?? 0
              const pct = Math.round((avg / 16) * 100)
              const colors = getScoreColor(avg)
              return (
                <div key={el.key}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-white/80">{el.label}</span>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-medium ${colors.text}`}>{colors.label}</span>
                      <span className="text-white/40 text-sm tabular-nums">{avg}/16</span>
                    </div>
                  </div>
                  <div className="bg-white/10 rounded-full h-2">
                    <div
                      className={`${colors.bar} rounded-full h-2 transition-all duration-700`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
            <p className="text-white/25 text-xs pt-2">
              Scores averaged across all respondents. Shown lowest to highest — lower scores indicate where courage gaps are creating the most drag.
            </p>
          </div>
        </div>

        {/* Department breakdown */}
        {Object.keys(data.departmentCounts).length > 0 && (
          <div className="mb-10 print-break-before">
            <p className="text-white/40 text-xs font-semibold tracking-widest uppercase mb-4">
              Responses by Department
            </p>
            <div className="bg-white/5 border border-white/15 rounded-2xl p-6">
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(data.departmentCounts)
                  .sort((a, b) => b[1] - a[1])
                  .map(([dept, count]) => (
                    <div key={dept} className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3">
                      <span className="text-sm text-white/70">{dept}</span>
                      <span className="text-sm font-semibold text-white/50 tabular-nums">{count}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Role breakdown */}
        {Object.keys(data.roleCounts).length > 0 && (
          <div className="mb-10">
            <p className="text-white/40 text-xs font-semibold tracking-widest uppercase mb-4">
              Responses by Role Level
            </p>
            <div className="bg-white/5 border border-white/15 rounded-2xl p-6">
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(data.roleCounts)
                  .sort((a, b) => b[1] - a[1])
                  .map(([role, count]) => (
                    <div key={role} className="flex items-center justify-between bg-white/5 rounded-lg px-4 py-3">
                      <span className="text-sm text-white/70">{role}</span>
                      <span className="text-sm font-semibold text-white/50 tabular-nums">{count}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Courage Economy */}
        {dominantArchetype && archetypes[dominantArchetype] && (
          <div className="mb-10">
            <p className="text-white/40 text-xs font-semibold tracking-widest uppercase mb-3">
              The Path Forward
            </p>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-white/80 mb-3 uppercase tracking-wide">
                The Courage Economy
              </h3>
              <p className="text-white/60 text-sm leading-relaxed">
                {archetypes[dominantArchetype].courageEconomy}
              </p>
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="bg-white rounded-2xl p-8 text-center">
          <p className="text-[#0f1f30] text-lg leading-relaxed mb-2 font-semibold">
            Ready to debrief these results?
          </p>
          <p className="text-[#0f1f30]/60 text-sm mb-6">
            Schedule a working session to translate this data into a concrete action plan.
          </p>
          <a
            href="https://bellomoLeadership.com/contact"
            className="inline-flex items-center justify-center bg-[#0f1f30] text-white font-semibold px-8 py-4 rounded-lg text-base hover:bg-[#1e3a5f] transition-colors"
          >
            Schedule a conversation with Thane →
          </a>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-white/20 text-xs">
            Bellomo Leadership · Operational Courage Index · {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function ReportPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0f1f30] flex items-center justify-center">
        <p className="text-white/40 text-sm tracking-widest uppercase">Loading report…</p>
      </div>
    }>
      <ReportContent />
    </Suspense>
  )
}
