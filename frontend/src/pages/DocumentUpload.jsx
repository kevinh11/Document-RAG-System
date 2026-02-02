import { useState, useCallback, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Upload, FileText, AlertCircle, CheckCircle, Loader2 } from 'lucide-react'
import useRequest from '@/MyHooks/use-request'

const statusConfig = {
  uploaded: { label: 'Uploaded', variant: 'default', icon: CheckCircle },
  ocr_progress: { label: 'OCR in Progress', variant: 'secondary', icon: Loader2 },
  indexing: { label: 'Indexing Complete', variant: 'default', icon: CheckCircle },
  error: { label: 'Error', variant: 'destructive', icon: AlertCircle },
}


export default function DocumentUpload() {
  const [files, setFiles] = useState([])
  const [uploadStatus, setUploadStatus] = useState('idle')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)

  const {execute, data, loading} = useRequest(
    {baseURL: "http://localhost:8000"}
  )

  useEffect(()=>{
    if (!data) return

    console.log(data)
  }, [data])


  const handleDrop = useCallback((e) => {
    e.preventDefault()
    const droppedFiles = Array.from(e.dataTransfer.files)
    setFiles(prev => [...prev, ...droppedFiles])
  }, [])

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
  }, [])

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files)
    setFiles(prev => [...prev, ...selectedFiles])
  }

  const handleUpload = async () => {
    if (files.length === 0) return
    
    try {
      setUploadStatus('uploaded')
      setProgress(25)
      
      // Upload each file
      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('filename', file.name)
        formData.append('filetype', file.type.split('/')[1] || 'unknown')
        
        await execute('database/upload', 'POST', formData)
      }
      
      // Simulate OCR progress
      setTimeout(() => {
        setUploadStatus('ocr_progress')
        setProgress(50)
      }, 1000)
      
      // Simulate indexing
      setTimeout(() => {
        setUploadStatus('indexing')
        setProgress(100)
      }, 3000)
      
    } catch (err) {
      setError(err.message || 'Upload failed')
      setUploadStatus('error')
    }
  }

  const StatusBadge = ({ status }) => {
    const config = statusConfig[status]
    if (!config) return null
    
    const Icon = config.icon
    
    return (
      <Badge variant={config.variant} className="flex items-center space-x-1">
        <Icon className="h-3 w-3" />
        <span>{config.label}</span>
      </Badge>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Upload Documents</CardTitle>
          <CardDescription>
            Upload PDF or DOCX files for OCR processing and indexing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Drag and Drop Area */}
          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">
              Drop files here or click to browse
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Supports PDF, DOCX files up to 10MB
            </p>
            <input
              type="file"
              multiple
              accept=".pdf,.docx"
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <Button variant="outline" asChild>
              <label htmlFor="file-upload" className="cursor-pointer">
                Select Files
              </label>
            </Button>
          </div>

          {/* File List */}
          {files.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium">Selected Files:</h4>
              {files.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-2 border rounded">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{file.name}</span>
                    <span className="text-xs text-gray-500">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Status and Progress */}
          {uploadStatus !== 'idle' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <StatusBadge status={uploadStatus} />
                <span className="text-sm text-gray-500">{progress}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Upload Button */}
          <div className="flex justify-end">
            <Button 
              onClick={handleUpload} 
              disabled={files.length === 0 || uploadStatus === 'ocr_progress'}
            >
              {uploadStatus === 'ocr_progress' ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                'Upload Files'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
