import { useState, useRef } from 'react'
import api from '../services/api'

interface VoiceRecorderProps {
  onRecordingComplete: (url: string) => void
  storyId?: string
}

export default function VoiceRecorder({ onRecordingComplete, storyId }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(audioBlob)
        setAudioUrl(url)
        
        // Upload to server
        if (storyId) {
          await uploadAudio(audioBlob)
        }
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      console.error('Error starting recording:', error)
      alert('Could not access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop())
      setIsRecording(false)
    }
  }

  const uploadAudio = async (blob: Blob) => {
    setIsUploading(true)
    try {
      const response = await api.uploadAudio(blob)
      onRecordingComplete(response.url)
    } catch (error) {
      console.error('Upload failed:', error)
      alert('Failed to upload audio')
    } finally {
      setIsUploading(false)
    }
  }

  const deleteRecording = () => {
    setAudioUrl(null)
    chunksRef.current = []
  }

  return (
    <div className="bg-white rounded-xl p-4 border-2 border-accent-terracotta">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-text-primary">Voice Recording</h3>
        {isRecording && (
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse mr-2"></div>
            <span className="text-sm text-red-500">Recording...</span>
          </div>
        )}
      </div>

      {!audioUrl ? (
        <div className="flex gap-2">
          {!isRecording ? (
            <button
              onClick={startRecording}
              className="flex-1 py-2 bg-primary-purple text-white rounded-full hover:bg-primary-purple-light transition-colors"
            >
              🎤 Start Recording
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="flex-1 py-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
            >
              ⏹ Stop Recording
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <audio controls className="w-full">
            <source src={audioUrl} type="audio/webm" />
          </audio>
          <div className="flex gap-2">
            <button
              onClick={deleteRecording}
              className="flex-1 py-2 border-2 border-red-500 text-red-500 rounded-full hover:bg-red-50 transition-colors"
            >
              Delete
            </button>
            {isUploading ? (
              <div className="flex-1 py-2 bg-gray-200 text-gray-500 rounded-full text-center">
                Uploading...
              </div>
            ) : (
              <button
                onClick={() => uploadAudio(new Blob(chunksRef.current))}
                className="flex-1 py-2 bg-secondary-coral text-white rounded-full hover:bg-secondary-coral/80 transition-colors"
              >
                Keep Recording
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}