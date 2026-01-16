import React, { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Copy, Check, LogOut } from 'lucide-react';
import { toast } from 'sonner';

export default function AccountProfilePage() {
  const { user, logout } = useAuthStore();
  const [copied, setCopied] = useState(false);

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
      window.location.href = '/';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Account Settings</h1>
        <p className="text-gray-600">
          Manage your account information, preferences, and security settings.
        </p>
      </div>

      {/* Account Information */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Account Information</h2>
        
        <div className="space-y-4">
          {/* Email */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div>
              <p className="text-sm font-medium text-gray-600">Email Address</p>
              <p className="text-lg font-semibold text-gray-900 font-mono">{user?.email}</p>
            </div>
            <button
              onClick={() => copyToClipboard(user?.email || '')}
              className="p-2 hover:bg-gray-200 rounded transition-colors"
              title="Copy email"
            >
              {copied ? (
                <Check className="h-5 w-5 text-green-600" />
              ) : (
                <Copy className="h-5 w-5 text-gray-600" />
              )}
            </button>
          </div>

          {/* Name */}
          {user?.name && (
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-sm font-medium text-gray-600">Display Name</p>
              <p className="text-lg font-semibold text-gray-900">{user.name}</p>
            </div>
          )}

          {/* Account Type */}
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Account Type</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                user?.subscription === 'premium' || user?.tier === 'premium'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-gray-200 text-gray-800'
              }`}>
                {user?.subscription === 'premium' || user?.tier === 'premium' ? '✨ Premium' : '📦 Free'}
              </span>
              {user?.subscription !== 'premium' && user?.tier !== 'premium' && (
                <Button variant="outline" size="sm" className="ml-2">
                  Upgrade to Premium
                </Button>
              )}
            </div>
          </div>

          {/* Account Created */}
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm font-medium text-gray-600">Account Created</p>
            <p className="text-gray-900 mt-1">{formatDate(user?.createdAt)}</p>
          </div>

          {/* Last Login */}
          {user?.lastLogin && (
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-sm font-medium text-gray-600">Last Login</p>
              <p className="text-gray-900 mt-1">{formatDate(user.lastLogin)}</p>
            </div>
          )}
        </div>
      </div>

      {/* Preferences */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Email Preferences</h2>
        
        <div className="space-y-3">
          <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
            <span className="ml-3 text-sm">
              <span className="font-medium text-gray-900">Job Matches</span>
              <p className="text-gray-600">Get notified about new AI job matches</p>
            </span>
          </label>

          <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
            <span className="ml-3 text-sm">
              <span className="font-medium text-gray-900">Important Updates</span>
              <p className="text-gray-600">Get notified about important account updates</p>
            </span>
          </label>

          <label className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
            <input type="checkbox" defaultChecked={false} className="w-4 h-4 rounded" />
            <span className="ml-3 text-sm">
              <span className="font-medium text-gray-900">Marketing Emails</span>
              <p className="text-gray-600">Receive newsletters and product updates</p>
            </span>
          </label>
        </div>

        <Button className="mt-4" variant="outline">
          Save Preferences
        </Button>
      </div>

      {/* Security */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Security</h2>
        
        <div className="space-y-3">
          <Button variant="outline" className="w-full justify-start">
            🔐 Change Password
          </Button>
          <Button variant="outline" className="w-full justify-start">
            🔑 Two-Factor Authentication
          </Button>
          <Button variant="outline" className="w-full justify-start">
            📱 Active Sessions
          </Button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 rounded-lg border border-red-200 p-6">
        <h2 className="text-xl font-semibold text-red-900 mb-2">Danger Zone</h2>
        <p className="text-sm text-red-700 mb-4">
          These actions are irreversible. Please proceed with caution.
        </p>

        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full justify-start border-red-300 hover:bg-red-50 text-red-700"
          >
            🗑️ Clear Search History
          </Button>

          <Button
            onClick={handleLogout}
            className="w-full justify-start bg-red-600 hover:bg-red-700 text-white"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout from All Devices
          </Button>

          <Button
            variant="destructive"
            className="w-full justify-start"
          >
            ❌ Delete Account
          </Button>
        </div>
      </div>

      {/* Help Section */}
      <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">💬 Need Help?</h3>
        <p className="text-sm text-blue-800 mb-3">
          If you have any questions about your account or need assistance, our support team is here to help.
        </p>
        <Button variant="outline">
          Contact Support
        </Button>
      </div>
    </div>
  );
}
