import React from 'react';
import { ResumeUpload } from '@/components/resume/ResumeUpload';

export default function ResumeProfilePage() {
  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Resume & Skills</h1>
        <p className="text-gray-600">
          Upload your resume to enable AI-powered job matching. Your resume will be analyzed to extract skills and experience.
        </p>
      </div>

      {/* Features Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="p-4 border border-gray-200 rounded-lg bg-white">
          <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
            <span className="text-xl">📄</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Easy Upload</h3>
          <p className="text-sm text-gray-600">Drag and drop or click to upload PDF or DOCX files</p>
        </div>

        <div className="p-4 border border-gray-200 rounded-lg bg-white">
          <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
            <span className="text-xl">🤖</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">AI Analysis</h3>
          <p className="text-sm text-gray-600">Advanced AI extracts skills, experience, and education</p>
        </div>

        <div className="p-4 border border-gray-200 rounded-lg bg-white">
          <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
            <span className="text-xl">⚡</span>
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">Smart Matching</h3>
          <p className="text-sm text-gray-600">Get matched with jobs that fit your profile perfectly</p>
        </div>
      </div>

      {/* Resume Upload Component */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <ResumeUpload />
      </div>

      {/* Tips Section */}
      <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-3">💡 Tips for Best Results</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li>✓ Use a well-formatted resume with clear sections</li>
          <li>✓ Include relevant skills and certifications</li>
          <li>✓ Keep it to 1-2 pages for optimal parsing</li>
          <li>✓ Update your resume when you gain new skills</li>
          <li>✓ Set your AI preferences after uploading</li>
        </ul>
      </div>
    </div>
  );
}
