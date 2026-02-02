import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { FileText, ExternalLink, CheckCircle, AlertTriangle } from 'lucide-react'

const mockAnswer = `Based on the company policy documents, remote work is permitted for most employees with manager approval. Employees must work from the office at least 2 days per week for team collaboration. Remote work requests should be submitted through HR at least 2 weeks in advance and must include a detailed work plan showing how collaboration will be maintained.`

const mockCitations = [
  {
    id: 1,
    document: 'Employee Handbook 2024',
    page: 'Section 3.2',
    excerpt: 'Remote work arrangements require manager approval and minimum 2 office days per week.',
  },
  {
    id: 2,
    document: 'Remote Work Policy',
    page: 'Page 8',
    excerpt: 'All remote work requests must be submitted 2 weeks prior to intended start date.',
  },
  {
    id: 3,
    document: 'Team Collaboration Guidelines',
    page: 'Page 15',
    excerpt: 'Teams must maintain regular communication schedules regardless of work location.',
  },
]

export default function Results() {
  const confidence = 'high'

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Results</h1>
          <p className="text-gray-600">Answer to your question</p>
        </div>
        <div className="flex items-center space-x-2">
          {confidence === 'high' ? (
            <CheckCircle className="h-5 w-5 text-green-500" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
          )}
          <Badge variant={confidence === 'high' ? 'default' : 'secondary'}>
            {confidence === 'high' ? 'High Confidence' : 'Medium Confidence'}
          </Badge>
        </div>
      </div>

      {/* Answer Card */}
      <Card>
        <CardHeader>
          <CardTitle>Answer</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose prose-sm max-w-none">
            <p className="text-gray-800 leading-relaxed">{mockAnswer}</p>
          </div>
        </CardContent>
      </Card>

      {/* Citations */}
      <Card>
        <CardHeader>
          <CardTitle>Sources</CardTitle>
          <CardDescription>
            Supporting documents used to generate this answer
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="space-y-4">
            {mockCitations.map((citation) => (
              <AccordionItem key={citation.id} value={`citation-${citation.id}`} className="border rounded-lg px-4">
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center justify-between w-full pr-4">
                    <div className="flex items-center space-x-3 text-left">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="font-medium">{citation.document}</p>
                        <p className="text-sm text-gray-500">{citation.page}</p>
                      </div>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="pt-4 pb-2">
                    <p className="text-sm text-gray-700 italic">
                      "{citation.excerpt}"
                    </p>
                    <Button variant="outline" size="sm" className="mt-3">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Document
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline">
          Ask Another Question
        </Button>
        <Button>
          Export Answer
        </Button>
      </div>
    </div>
  )
}
