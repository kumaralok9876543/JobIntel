import React from 'react';
import { AIMatchingPreferences } from '@/components/resume/AIMatchingPreferences';

export default function PreferencesProfilePage() {
  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Matching Preferences</h1>
        <p className="text-gray-600">
          Customize how you want to be matched with job opportunities. Your preferences will help us find the most relevant positions for you.
        </p>
      </div>

      {/* How It Works Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="p-6 border border-gray-200 rounded-lg bg-white">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-xl">1️⃣</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Upload Resume</h3>
              <p className="text-sm text-gray-600 mt-1">Start by uploading your resume in the Resume & Skills section</p>
            </div>
          </div>
        </div>

        <div className="p-6 border border-gray-200 rounded-lg bg-white">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-xl">2️⃣</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Set Preferences</h3>
              <p className="text-sm text-gray-600 mt-1">Choose your preferred roles, experience level, and matching settings</p>
            </div>
          </div>
        </div>

        <div className="p-6 border border-gray-200 rounded-lg bg-white">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-xl">3️⃣</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">AI Analysis</h3>
              <p className="text-sm text-gray-600 mt-1">Our AI analyzes your resume against job requirements</p>
            </div>
          </div>
        </div>

        <div className="p-6 border border-gray-200 rounded-lg bg-white">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-xl">4️⃣</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Get Matched</h3>
              <p className="text-sm text-gray-600 mt-1">Receive notifications about top matching opportunities</p>
            </div>
          </div>
        </div>
      </div>

      {/* Preferences Form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <AIMatchingPreferences />
      </div>

      {/* FAQ Section */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">🎯 How Matching Works</h3>
          <p className="text-sm text-blue-800">
            Our AI uses semantic understanding to match your resume with job requirements. It looks beyond keywords to understand the actual skills, experience, and qualifications you have.
          </p>
        </div>

        <div className="p-6 bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg">
          <h3 className="font-semibold text-green-900 mb-2">📊 Match Scoring</h3>
          <p className="text-sm text-green-800">
            Jobs are scored from 0-100 based on relevance. We filter for jobs with 60+ scores by default, but you can adjust this in preferences.
          </p>
        </div>

        <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg">
          <h3 className="font-semibold text-purple-900 mb-2">🔔 Notifications</h3>
          <p className="text-sm text-purple-800">
            When matching is enabled, you'll receive notifications for new high-scoring job matches. You control the frequency and channels.
          </p>
        </div>

        <div className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg">
          <h3 className="font-semibold text-orange-900 mb-2">⚙️ Privacy</h3>
          <p className="text-sm text-orange-800">
            Your resume is never shared with employers. It's only used locally to calculate match scores against job descriptions.
          </p>
        </div>
      </div>
    </div>
  );
}
