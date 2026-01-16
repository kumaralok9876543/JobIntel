import React, { useState } from 'react';
import { FileText, Settings, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { ResumeUpload } from '@/components/resume/ResumeUpload';
import { AIMatchingPreferences } from '@/components/resume/AIMatchingPreferences';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

type TabType = 'resume' | 'preferences' | 'account';

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<TabType>('resume');
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const tabs = [
    {
      id: 'resume' as const,
      label: 'Resume & Skills',
      icon: FileText,
      description: 'Upload and manage your resume for AI job matching'
    },
    {
      id: 'preferences' as const,
      label: 'AI Preferences',
      icon: Settings,
      description: 'Customize your job matching preferences'
    },
    {
      id: 'account' as const,
      label: 'Account',
      icon: Settings,
      description: 'Manage your account settings'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Your Profile</h1>
            <p className="text-gray-600 mt-2">Manage your resume and AI matching preferences</p>
          </div>

          {/* User Info */}
          {user && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Logged in as</p>
                <p className="font-semibold text-gray-900">{user.email}</p>
              </div>
              <Button
                variant="destructive"
                onClick={handleLogout}
                className="flex items-center space-x-2"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Resume Tab */}
        {activeTab === 'resume' && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Your Resume</h2>
              <p className="text-gray-600">
                Your resume will be analyzed using AI to match you with relevant job opportunities.
              </p>
            </div>
            <ResumeUpload />
          </div>
        )}

        {/* Preferences Tab */}
        {activeTab === 'preferences' && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Matching Preferences</h2>
              <p className="text-gray-600">
                Customize how you want to be matched with job opportunities.
              </p>
            </div>
            <AIMatchingPreferences />
          </div>
        )}

        {/* Account Tab */}
        {activeTab === 'account' && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Account Settings</h2>
              <p className="text-gray-600">
                Manage your account information and preferences.
              </p>
            </div>

            <div className="space-y-6">
              {/* Email Section */}
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">Email Address</h3>
                <p className="text-gray-600 text-sm mb-4">{user?.email}</p>
                <p className="text-xs text-gray-500">
                  Email verified on {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </p>
              </div>

              {/* Account Type */}
              <div className="bg-white rounded-lg p-6 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-2">Account Type</h3>
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    user?.subscription === 'premium'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {user?.subscription === 'premium' ? '✨ Premium' : 'Free'}
                  </span>
                  {user?.subscription !== 'premium' && (
                    <Button variant="outline" size="sm">
                      Upgrade to Premium
                    </Button>
                  )}
                </div>
              </div>

              {/* Danger Zone */}
              <div className="bg-red-50 rounded-lg p-6 border border-red-200">
                <h3 className="font-semibold text-red-900 mb-2">Danger Zone</h3>
                <p className="text-sm text-red-700 mb-4">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                <Button variant="destructive">
                  Delete Account
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
