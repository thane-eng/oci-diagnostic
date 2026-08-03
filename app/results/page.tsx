import { redirect } from 'next/navigation'

// Individual results are intentionally no longer shown to respondents.
// Anyone landing here is sent to the confirmation page instead.
// Group results across all responses live at /report (see app/report/page.tsx).
// The previous individual results view is preserved in git history.
export default function ResultsPage() {
  redirect('/thank-you')
}
