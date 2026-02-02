import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Send, Bot, User } from 'lucide-react'
import useRequest from '@/MyHooks/use-request'

export default function AskQuestions() {
  const [chatQuery, setChatQuery] = useState({
    prompt: "", 
    model: "", 
    stream: false
  })

  const [messages, setMessages] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data, loading, error, execute } = useRequest({
    baseURL: "http://localhost:8000"
  })

  const handleSubmit = async () => {
    if (!chatQuery["prompt"].trim()) return
    
    // Add user message
    const userMessage = { role: 'user', content: chatQuery["prompt"] }
    setMessages(prev => [...prev, userMessage])
    
    setIsSubmitting(true)
    
    try {
      const response = await execute(
        "agent/query", "POST", chatQuery
      )
      
      // Add bot response from the "response" property
      // if (response && response.response) {
      //   const botMessage = { role: 'bot', content: response.response }
      //   setMessages(prev => [...prev, botMessage])
      // }
      
      // Clear input
      setChatQuery({
        prompt: "", 
        model: "", 
        stream: false
      })
      
    } catch (error) {
      console.error('Error:', error)
      const errorMessage = { 
        role: 'bot', 
        content: 'Sorry, there was an error processing your request.' 
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  useEffect(()=> {
    if (!data) return

    console.log(data.response_items.response)
    console.log(typeof(data))
    setMessages(
      [...messages, {
        role : 'bot', 
        content : data.response_items.response
      }]
    )
  }, [data])

  useEffect(()=> {
    console.log(messages)
  }, [messages])


  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Ask Questions</h1>
        <p className="text-gray-600">Query your document repository for answers</p>
      </div>

      {/* Chat Messages */}
      <Card className="flex-1 flex flex-col">
        <CardHeader>
          <CardTitle>Chat</CardTitle>
          <CardDescription>
            Ask questions about your documents
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col space-y-4">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto space-y-4 min-h-[300px] max-h-[500px]">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <Bot className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No messages yet. Ask a question to get started!</p>
              </div>
            ) : (
              messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex items-start space-x-3 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.role === 'bot' && (
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Bot className="h-4 w-4 text-blue-600" />
                    </div>
                  )}
                  
                  <div
                    className={`max-w-[70%] rounded-lg p-3 ${
                      message.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                  
                  {message.role === 'user' && (
                    <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-gray-600" />
                    </div>
                  )}
                </div>
              ))
            )}
            
            {/* Loading indicator */}
            {isSubmitting && (
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Bot className="h-4 w-4 text-blue-600" />
                </div>
                <div className="bg-gray-100 rounded-lg p-3">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="border-t pt-4">
            <div className="space-y-2">
              <Label htmlFor="question">Your Question</Label>
              <Textarea
                id="question"
                placeholder="What are the company policies regarding remote work?"
                value={chatQuery["prompt"]}
                onChange={(e) => setChatQuery({
                  ...chatQuery,
                  "prompt": e.target.value
                })}
                onKeyPress={handleKeyPress}
                className="min-h-[80px] resize-none"
                disabled={isSubmitting}
              />
            </div>
            <div className="flex justify-end mt-2">
              <Button 
                onClick={handleSubmit}
                disabled={!chatQuery["prompt"].trim() || isSubmitting}
                className="flex items-center space-x-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
