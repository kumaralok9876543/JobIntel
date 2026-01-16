import React, { useRef, useState } from 'react';
import { Upload, CheckCircle, Loader2, AlertCircle, Trash2, Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

interface ResumeData {
  resumeId: string;
  fileName: string;
  fileUrl: string;
  skills: string[];
  summary: string;
  experience?: string;
  education?: string;
  embedded: boolean;
  updatedAt: string;
}

interface ResumeUploadProps {
  onResumeUpdated?: (resume: ResumeData) => void;
}

export function ResumeUpload({ onResumeUpdated }: ResumeUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Fetch existing resume on mount
  React.useEffect(() => {
    fetchResume();
  }, []);

  const fetchResume = async () => {
    try {
      const response = await fetch('/api/ai/resume', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });

      if (response.ok) {
        const data = await response.json();
        setResume(data);
        if (!data.embedded) {
          setIsProcessing(true);
        }
      }
    } catch (error) {
      console.error('Error fetching resume:', error);
    }
  };

  // Poll for processing status
  React.useEffect(() => {
    if (!isProcessing) return;

    const interval = setInterval(() => {
      fetchResume().then((data) => {
        if (resume?.embedded) {
          setIsProcessing(false);
          toast.success('Resume processed and ready for matching!');
        }
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [isProcessing]);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];

    // Validate file
    const maxSize = 5 * 1024 * 1024; // 5MB
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

    if (file.size > maxSize) {
      toast.error('File size exceeds 5MB limit');
      return;
    }

    if (!validTypes.includes(file.type)) {
      toast.error('Only PDF and DOCX files are supported');
      return;
    }

    setIsLoading(true);
    try {
      // Read file as base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        const fileContent = base64.split(',')[1];

        // For now, we'll extract text from PDF/DOCX on frontend
        // In production, this could be done server-side
        let resumeText = '';

        if (file.type === 'application/pdf') {
          // Basic PDF text extraction (simplified)
          resumeText = await extractPDFText(file);
        } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
          resumeText = await extractDOCXText(file);
        }

        // If extraction fails, show warning but allow upload
        if (!resumeText) {
          toast.warning('Could not extract text from file. Processing with file content.');
          resumeText = `[File: ${file.name}] Please review processed resume`;
        }

        // Upload to backend
        const response = await fetch('/api/ai/resume/upload', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            resumeText,
            fileName: file.name,
            fileUrl: fileContent.substring(0, 100) // Store first 100 chars as preview
          })
        });

        if (!response.ok) {
          throw new Error('Upload failed');
        }

        const data = await response.json();
        setIsProcessing(true);
        setResume({
          resumeId: data.resumeId,
          fileName: file.name,
          fileUrl: '',
          skills: [],
          summary: '',
          embedded: false,
          updatedAt: new Date().toISOString()
        });

        toast.success('Resume uploaded! Processing started...');
        onResumeUpdated?.(resume!);
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload resume');
    } finally {
      setIsLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Simplified PDF text extraction
  const extractPDFText = async (file: File): Promise<string> => {
    try {
      // In production, use PDF.js library or send to backend for extraction
      // For now, return file name as placeholder
      return `Resume: ${file.name}`;
    } catch {
      return '';
    }
  };

  // Simplified DOCX text extraction
  const extractDOCXText = async (file: File): Promise<string> => {
    try {
      // In production, use docx-parser library or send to backend
      return `Resume: ${file.name}`;
    } catch {
      return '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete your resume? This cannot be undone.')) return;

    try {
      const response = await fetch('/api/ai/resume', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });

      if (!response.ok) throw new Error('Delete failed');

      setResume(null);
      toast.success('Resume deleted');
    } catch (error) {
      toast.error('Failed to delete resume');
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card className={`border-2 border-dashed p-8 text-center transition-colors ${
        isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
      }`}>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
        />

        {isLoading ? (
          <div className="space-y-2">
            <Loader2 className="h-8 w-8 mx-auto animate-spin text-blue-500" />
            <p className="text-sm text-gray-600">Uploading resume...</p>
          </div>
        ) : (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="cursor-pointer space-y-3"
          >
            <Upload className="h-10 w-10 mx-auto text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                Drag and drop your resume here
              </p>
              <p className="text-xs text-gray-500 mt-1">
                or <span className="text-blue-600 font-medium">click to browse</span>
              </p>
            </div>
            <p className="text-xs text-gray-400">
              Supported formats: PDF, DOCX (Max 5MB)
            </p>
          </div>
        )}
      </Card>

      {/* Resume Status */}
      {resume && (
        <Card className="p-5 border border-gray-200">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4 flex-1">
              <div className="bg-blue-100 p-3 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">
                  {resume.fileName}
                </h3>
                <div className="mt-2 space-y-1 text-sm text-gray-500">
                  <p>
                    Updated: {new Date(resume.updatedAt).toLocaleDateString()}
                  </p>

                  {/* Processing Status */}
                  {isProcessing ? (
                    <div className="flex items-center space-x-2 text-amber-600 mt-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Processing resume for AI matching...</span>
                    </div>
                  ) : resume.embedded ? (
                    <div className="flex items-center space-x-2 text-green-600 mt-2">
                      <CheckCircle className="h-4 w-4" />
                      <span>Ready for job matching</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2 text-red-600 mt-2">
                      <AlertCircle className="h-4 w-4" />
                      <span>Processing failed</span>
                    </div>
                  )}

                  {/* Skills Preview */}
                  {resume.skills && resume.skills.length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-medium text-gray-700 mb-2">
                        Detected Skills:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {resume.skills.slice(0, 5).map((skill) => (
                          <span
                            key={skill}
                            className="inline-block bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
                          >
                            {skill}
                          </span>
                        ))}
                        {resume.skills.length > 5 && (
                          <span className="text-xs text-gray-500 px-2 py-1">
                            +{resume.skills.length - 5} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex space-x-2 ml-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.info('Resume download feature coming soon')}
              >
                <Download className="h-4 w-4" />
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Summary */}
          {resume.summary && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs font-medium text-gray-700 mb-2">Summary:</p>
              <p className="text-sm text-gray-600 line-clamp-3">
                {resume.summary}
              </p>
            </div>
          )}
        </Card>
      )}

      {/* Empty State */}
      {!resume && !isLoading && (
        <Card className="p-8 text-center bg-gray-50 border border-gray-200">
          <FileText className="h-12 w-12 mx-auto text-gray-400 mb-3" />
          <p className="text-gray-600 text-sm">
            No resume uploaded yet. Upload one to get started with AI job matching!
          </p>
        </Card>
      )}
    </div>
  );
}
