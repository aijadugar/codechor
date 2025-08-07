import { NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

export async function GET() {
  try {
    const codeExperimentsPath = path.join(process.cwd(), 'code-experiments')
    
    // Check if the directory exists
    try {
      await fs.access(codeExperimentsPath)
    } catch {
      // Directory doesn't exist, return empty array
      return NextResponse.json({ files: [] })
    }

    const files = await fs.readdir(codeExperimentsPath)
    
    const fileDetails = await Promise.all(
      files
        .filter(file => !file.startsWith('.')) // Filter out hidden files
        .map(async (file) => {
          const filePath = path.join(codeExperimentsPath, file)
          const stats = await fs.stat(filePath)
          
          // Only include files, not directories
          if (stats.isFile()) {
            const extension = path.extname(file).slice(1).toLowerCase()
            
            return {
              name: file,
              size: stats.size,
              extension: extension || 'txt',
              lastModified: stats.mtime.toISOString(),
            }
          }
          return null
        })
    )

    // Filter out null values (directories)
    const validFiles = fileDetails.filter(file => file !== null)

    return NextResponse.json({ 
      files: validFiles.sort((a, b) => a!.name.localeCompare(b!.name))
    })
  } catch (error) {
    console.error('Error reading files:', error)
    return NextResponse.json(
      { error: 'Failed to read files' },
      { status: 500 }
    )
  }
}
