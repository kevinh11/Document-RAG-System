import { Routes, Route } from 'react-router-dom'
import AppShell from '@/components/AppShell'
import DocumentUpload from '@/pages/DocumentUpload'
import DocumentLibrary from '@/pages/DocumentLibrary'
import AskQuestions from '@/pages/AskQuestions'
import Results from '@/pages/Results'

function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DocumentUpload />} />
        <Route path="/upload" element={<DocumentUpload />} />
        <Route path="/documents" element={<DocumentLibrary />} />
        <Route path="/ask" element={<AskQuestions />} />
      </Routes>
    </AppShell>
  )
}

export default App
