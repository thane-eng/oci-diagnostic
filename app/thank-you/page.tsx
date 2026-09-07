import { LegalNotice } from '@/lib/copyright'

export default function ThankYouPage() {
  return (
    <div className="min-h-screen bg-[#0f1f30] text-white flex items-center justify-center px-6">
      <div className="max-w-xl text-center">
        <p className="text-white/40 text-xs font-semibold tracking-widest uppercase mb-6">
          Bellomo Leadership · Organizational Courage Index
        </p>
        <h1 className="text-3xl font-semibold mb-5">
          Thank you — your responses have been recorded.
        </h1>
        <p className="text-white/60 text-sm leading-relaxed mb-3">
          Your individual answers are confidential and are not scored back to you.
        </p>
        <p className="text-white/60 text-sm leading-relaxed">
          Responses from everyone in your organization are combined into a single group
          report, which is reviewed and shared with your organization by Bellomo Leadership.
        </p>
        <p className="text-white/30 text-xs mt-10">You can close this window.</p>
        <LegalNotice className="mt-10" />
      </div>
    </div>
  )
}