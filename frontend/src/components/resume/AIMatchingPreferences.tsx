import React, { useState, useEffect } from 'react';
import { Save, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

interface PreferencesData {
  preferredRoles: string[];
  experienceYears: number;
  aiMatchingEnabled: boolean;
}

const COMMON_ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Scientist',
  'Product Manager',
  'UI/UX Designer',
  'DevOps Engineer',
  'QA Engineer',
  'Mobile Developer',
  'ML Engineer',
  'Cloud Engineer',
  'Solutions Architect',
];

export function AIMatchingPreferences() {
  const [preferences, setPreferences] = useState<PreferencesData>({
    preferredRoles: [],
    experienceYears: 1,
    aiMatchingEnabled: true,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/ai/resume/preferences', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });

      if (response.ok) {
        const data = await response.json();
        setPreferences({
          preferredRoles: data.preferredRoles || [],
          experienceYears: data.experienceYears || 1,
          aiMatchingEnabled: data.aiMatchingEnabled ?? true,
        });
      }
    } catch (error) {
      console.error('Error fetching preferences:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/ai/resume/preferences', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          preferredRoles: preferences.preferredRoles,
          experienceYears: preferences.experienceYears,
          aiMatchingEnabled: preferences.aiMatchingEnabled,
        })
      });

      if (!response.ok) throw new Error('Failed to save preferences');

      toast.success('Preferences saved successfully!');
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Failed to save preferences');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleRole = (role: string) => {
    setPreferences((prev) => ({
      ...prev,
      preferredRoles: prev.preferredRoles.includes(role)
        ? prev.preferredRoles.filter((r) => r !== role)
        : [...prev.preferredRoles, role],
    }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* AI Matching Toggle */}
      <Card className="p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">
              AI Job Matching
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Enable AI to automatically match you with relevant job opportunities
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={preferences.aiMatchingEnabled}
              onChange={(e) =>
                setPreferences((prev) => ({
                  ...prev,
                  aiMatchingEnabled: e.target.checked,
                }))
              }
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </Card>

      {/* Experience Level */}
      <Card className="p-6 border border-gray-200">
        <label className="block">
          <span className="text-sm font-semibold text-gray-900 block mb-3">
            Years of Experience
          </span>
          <select
            value={preferences.experienceYears}
            onChange={(e) =>
              setPreferences((prev) => ({
                ...prev,
                experienceYears: parseInt(e.target.value),
              }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="0">Fresher (0 years)</option>
            <option value="1">1-2 years</option>
            <option value="3">3-5 years</option>
            <option value="6">6-10 years</option>
            <option value="11">10+ years</option>
          </select>
          <p className="text-xs text-gray-500 mt-2">
            This helps us match you with jobs at your experience level
          </p>
        </label>
      </Card>

      {/* Preferred Roles */}
      <Card className="p-6 border border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-4">
          Preferred Job Roles
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Select roles you're interested in. We'll prioritize matching you with these positions.
        </p>

        <div className="grid grid-cols-2 gap-3">
          {COMMON_ROLES.map((role) => (
            <button
              key={role}
              onClick={() => toggleRole(role)}
              className={`p-3 rounded-lg border-2 transition-all text-sm font-medium text-left ${
                preferences.preferredRoles.includes(role)
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <div
                  className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                    preferences.preferredRoles.includes(role)
                      ? 'bg-blue-500 border-blue-500'
                      : 'border-gray-300'
                  }`}
                >
                  {preferences.preferredRoles.includes(role) && (
                    <span className="text-white text-xs">✓</span>
                  )}
                </div>
                <span>{role}</span>
              </div>
            </button>
          ))}
        </div>

        {preferences.preferredRoles.length === 0 && (
          <div className="mt-4 flex items-center space-x-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0" />
            <p className="text-sm text-amber-700">
              Select at least one role for better matching
            </p>
          </div>
        )}

        {preferences.preferredRoles.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700">
              <span className="font-semibold">{preferences.preferredRoles.length}</span> role(s) selected
            </p>
          </div>
        )}
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              Save Preferences
            </>
          )}
        </Button>
      </div>

      {/* Info Section */}
      <Card className="p-4 bg-blue-50 border border-blue-200">
        <h4 className="font-semibold text-blue-900 text-sm mb-2">
          💡 How AI Matching Works
        </h4>
        <ul className="text-sm text-blue-800 space-y-1 ml-4 list-disc">
          <li>We analyze your resume using advanced AI</li>
          <li>Compare your skills with available job postings</li>
          <li>Generate match scores based on relevance</li>
          <li>Get notified about top matching opportunities</li>
        </ul>
      </Card>
    </div>
  );
}
