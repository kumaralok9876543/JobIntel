import { Outlet } from 'react-router-dom';
import { ProfileSidebar } from './ProfileSidebar';
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';

export function ProfileLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-background">
      <ProfileSidebar />

      {/* Mobile drawer trigger */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerTrigger asChild>
            <Button variant="ghost" size="icon" onClick={() => setOpen(true)} className="bg-white border border-gray-200 shadow-sm">
              <Menu className="h-5 w-5" />
            </Button>
          </DrawerTrigger>
          <DrawerContent className="w-full max-w-xs p-0">
            <div className="p-4 pb-6">
              {/* Mobile Header */}
              <div className="mb-6 flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">👤</span>
                </div>
                <span className="font-bold text-foreground">Profile</span>
              </div>

              {/* User Info */}
              {user && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-gray-600">Logged in as</p>
                  <p className="font-semibold text-gray-900 truncate">{user.email}</p>
                </div>
              )}

              {/* Navigation */}
              <nav className="flex flex-col gap-2 mb-4">
                <a href="/profile/resume" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted transition-colors">
                  📄 Resume & Skills
                </a>
                <a href="/profile/preferences" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted transition-colors">
                  ⚡ AI Preferences
                </a>
                <a href="/profile/account" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted transition-colors">
                  👤 Account
                </a>
              </nav>

              {/* Divider */}
              <div className="border-t pt-4">
                <button
                  onClick={() => {
                    handleLogout();
                    setOpen(false);
                  }}
                  className="w-full rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted transition-colors text-destructive flex items-center gap-2"
                >
                  <span>🚪 Logout</span>
                </button>
              </div>

              {/* Links */}
              <div className="mt-4 border-t pt-4 space-y-2">
                <a href="/jobs" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted transition-colors block">
                  ← Back to Jobs
                </a>
              </div>
            </div>
          </DrawerContent>
        </Drawer>
      </div>

      <main className="ml-0 lg:ml-64 transition-all duration-300">
        <div className="p-4 lg:p-6">
          {/* Header Bar for Mobile */}
          <div className="lg:hidden mb-6 flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
            <div>
              <h1 className="font-bold text-gray-900">Profile</h1>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
