'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Download, FileCode, Loader2 } from 'lucide-react'

interface CodeFile {
  name: string
  size: number
  extension: string
  lastModified: string
}

export default function CodeChor() {
  const [files, setFiles] = useState<CodeFile[]>([])
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState<string | null>(null)

  useEffect(() => {
    fetchFiles()
  }, [])

  const fetchFiles = async () => {
    try {
      const response = await fetch('/api/files')
      const data = await response.json()
      setFiles(data.files || [])
    } catch (error) {
      console.error('Error fetching files:', error)
    } finally {
      setLoading(false)
    }
  }

  const downloadFile = async (filename: string) => {
    setDownloading(filename)
    try {
      const response = await fetch(`/api/files/download?filename=${encodeURIComponent(filename)}`)
      
      if (!response.ok) {
        throw new Error('Download failed')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error downloading file:', error)
    } finally {
      setDownloading(null)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFileIcon = (extension: string) => {
    return <FileCode className="h-5 w-5 text-blue-500" />
  }

  const getExtensionColor = (extension: string) => {
    const colors: { [key: string]: string } = {
      'js': 'bg-yellow-100 text-yellow-800',
      'ts': 'bg-blue-100 text-blue-800',
      'py': 'bg-green-100 text-green-800',
      'java': 'bg-red-100 text-red-800',
      'cpp': 'bg-purple-100 text-purple-800',
      'c': 'bg-gray-100 text-gray-800',
      'go': 'bg-cyan-100 text-cyan-800',
      'rs': 'bg-orange-100 text-orange-800',
    }
    return colors[extension] || 'bg-gray-100 text-gray-800'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading code experiments...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">CodeChor</h1>
          <p className="text-lg text-gray-600">
            Your collection of code experiments and snippets
          </p>
        </div>

        {files.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <FileCode className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No code files found
              </h3>
              <p className="text-gray-500">
                Add some code files to the code-experiments folder to get started.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {files.map((file) => (
              <Card key={file.name} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getFileIcon(file.extension)}
                      <div>
                        <CardTitle className="text-base font-medium truncate">
                          {file.name}
                        </CardTitle>
                        <CardDescription className="text-sm">
                          {formatFileSize(file.size)}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge 
                      variant="secondary" 
                      className={getExtensionColor(file.extension)}
                    >
                      {file.extension.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      Modified: {new Date(file.lastModified).toLocaleDateString()}
                    </span>
                    <Button
                      size="sm"
                      onClick={() => downloadFile(file.name)}
                      disabled={downloading === file.name}
                      className="ml-2"
                    >
                      {downloading === file.name ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      <span className="ml-1">
                        {downloading === file.name ? 'Downloading...' : 'Download'}
                      </span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
