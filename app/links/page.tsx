'use client'

import { useEffect, useMemo, useState } from 'react'
import { LegalNotice } from '@/lib/copyright'

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')
}

export default function LinksPage() {
  const [company, setCompany] = useState('')
  const [engagementId, setEngagementId] = useState('')
  const [origin, setOrigin] = useState('')
  const [copied, setCopied] = useState('')

  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  const id = slugify(engagementId || company)

  const surveyLink = useMemo(() => {
    if (!id) return ''
    const params = new URLSearchParams()
    if (company.trim()) params.set('company', company.trim())
    params.set('engagement_id', id)
    return origin + '/survey?' + params.toString()
  }, [company, id, origin])

  const reportLink = id ? origin + '/report?engagement_id=' + encodeURIComponent(id) : ''

  function copy(label: string, value: string) {
    navigator.clipboard
      .writeText(value)
      .then(() => {
        setCopied(label)
        setTimeout(() => setCopied(''), 2000)
      })
      .catch(() => setCopied(''))
  }

  return (
    <div className="min-h-screen bg-[#0f1f30] text-white">
      <div className="px-6 py-4 border-b border-white/10">
        <span className="text-white/40 text-sm font-medium tracking-widest uppercase">
          Bellomo Leadership · OCI Engagement Links
        </span>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-semibold mb-2">Engagement links</h1>
        <p className="text-white/50 text-sm leading-relaxed mb-10">
          Enter the client name and an engagement ID. Send the survey link to respondents and keep
          the report link for yourself. Use a new engagement ID for each client or each wave.
        </p>

        <label className="block mb-6">
          <span className="block text-white/40 text-xs font-semibold tracking-widest uppercase mb-2">
            Company
          </span>
          <input
            value={company}
            onChange={e => setCompany(e.target.value)}
            placeholder="Acme Corp"
            className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-white/40"
          />
        </label>

        <label className="block mb-10">
          <span className="block text-white/40 text-xs font-semibold tracking-widest uppercase mb-2">
            Engagement ID
          </span>
          <input
            value={engagementId}
            onChange={e => setEngagementId(e.target.value)}
            placeholder="acme-2026-q3"
            className="w-full bg-white/5 border border-white/15 rounded-lg px-4 py-3 text-white placeholder-white/25 focus:outline-none focus:border-white/40"
          />
          <span className="block text-white/30 text-xs mt-2">
            Leave blank to build one from the company name. Spaces and capitals are converted for you.
          </span>
        </label>

        {id ? (
          <div className="space-y-6">
            <LinkBox
              label="Survey link — send to respondents"
              value={surveyLink}
              copied={copied}
              onCopy={copy}
            />
            <LinkBox
              label="Report link — keep for yourself"
              value={reportLink}
              copied={copied}
              onCopy={copy}
            />
            <p className="text-white/30 text-xs">Engagement ID in use: {id}</p>
          </div>
        ) : (
          <p className="text-white/30 text-sm">Enter a company name to generate links.</p>
        )}
        <LegalNotice className="mt-16" />
      </div>
    </div>
  )
}

function LinkBox({
  label,
  value,
  copied,
  onCopy,
}: {
  label: string
  value: string
  copied: string
  onCopy: (label: string, value: string) => void
}) {
  return (
    <div className="bg-white/5 border border-white/15 rounded-xl p-5">
      <p className="text-white/40 text-xs font-semibold tracking-widest uppercase mb-3">{label}</p>
      <p className="text-white/80 text-sm break-all mb-4">{value}</p>
      <div className="flex items-center gap-4">
        <button
          onClick={() => onCopy(label, value)}
          className="bg-white text-[#0f1f30] text-sm font-semibold px-4 py-2 rounded-lg hover:bg-white/90 transition-colors"
        >
          {copied === label ? 'Copied' : 'Copy link'}
        </button>
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="text-white/50 text-sm hover:text-white/80 transition-colors"
        >
          Open →
        </a>
      </div>
    </div>
  )
}
