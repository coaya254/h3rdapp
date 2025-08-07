import { useState, useRef, useEffect } from 'react'
import api from '../services/api'

interface ImageUploadProps {
  onImageUploaded: (url: string) => void
  onError?: (error: string) => void
  onSuccess?: (message: string) => void
  storyId?: string
}

export default function ImageUpload({ onImageUploaded, onError, onSuccess, storyId }: ImageUploadProps) {
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        const error = 'Please select an image file'
        onError ? onError(error) : alert(error)
        return
      }
      
      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        const error = 'Image must be less than 10MB'
        onError ? onError(error) : alert(error)
        return
      }
      
      setSelectedImage(file)
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl) // Clean up previous URL
      }
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const uploadImage = async () => {
    if (!selectedImage) return
    
    setIsUploading(true)
    try {
      const response = storyId 
        ? await api.uploadStoryImage(storyId, selectedImage)
        : await api.uploadImage(selectedImage)
      
      onImageUploaded(response.url)
      const success = 'Image uploaded successfully!'
      onSuccess ? onSuccess(success) : alert(success)
      
      // Reset after successful upload
      removeImage()
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload image'
      console.error('Upload failed:', error)
      onError ? onError(errorMessage) : alert(errorMessage)
    } finally {
      setIsUploading(false)
    }
  }

  const removeImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setSelectedImage(null)
    setPreviewUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="bg-white rounded-xl p-4 border-2 border-accent-terracotta">
      <h3 className="text-sm font-medium text-text-primary mb-4">Add Image</h3>
      
      {!previewUrl ? (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-8 border-2 border-dashed border-primary-purple-light rounded-xl hover:bg-primary-purple-light/10 transition-colors"
            disabled={isUploading}
          >
            <div className="text-center">
              <div className="text-3xl mb-2">📷</div>
              <p className="text-sm text-text-secondary">Click to select image</p>
              <p className="text-xs text-text-secondary mt-1">Max 10MB</p>
            </div>
          </button>
        </div>
      ) : (
        <div>
          <div className="relative">
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-48 object-cover rounded-lg"
            />
            <button
              onClick={removeImage}
              className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600"
              disabled={isUploading}
            >
              ×
            </button>
          </div>
          
          <div className="flex gap-2 mt-3">
            <button
              onClick={uploadImage}
              disabled={isUploading}
              className="flex-1 bg-primary-purple text-white py-2 px-4 rounded-lg hover:bg-primary-purple-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? 'Uploading...' : 'Upload Image'}
            </button>
            <button
              onClick={removeImage}
              disabled={isUploading}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}