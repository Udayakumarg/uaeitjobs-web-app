import { Link } from 'react-router-dom'
import { Button, EmptyState } from '../components/ui'
import { useDocumentMeta } from '../hooks/useDocumentMeta'

export default function AccessDenied() {
  useDocumentMeta({ title: 'Access denied', robots: 'noindex, nofollow' })
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <EmptyState title="You do not have access to this area." action={<Link to="/jobs"><Button>Browse jobs</Button></Link>} />
    </main>
  )
}
