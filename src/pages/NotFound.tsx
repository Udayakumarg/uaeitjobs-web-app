import { Link } from 'react-router-dom'
import { Button, EmptyState } from '../components/ui'
import { useDocumentMeta } from '../hooks/useDocumentMeta'

export default function NotFound() {
  useDocumentMeta({ title: 'Page not found', robots: 'noindex, nofollow' })
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <EmptyState title="That page could not be found." action={<Link to="/"><Button>Go home</Button></Link>} />
    </main>
  )
}
