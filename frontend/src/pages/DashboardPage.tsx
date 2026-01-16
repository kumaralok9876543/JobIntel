import { Link, Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAuthStore } from '@/store/authStore';
import {
  Briefcase,
  TrendingUp,
  Settings,
  Bookmark,
  FileText,
  Crown,
  MapPin,
  Clock,
  ChevronRight,
  ExternalLink,
  Loader2,
  Calendar,
  Target,
  Zap,
  LogOut,
  FileUser,
  User as UserIcon,
  Sparkles,
  Bell,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface JobMatch {
  _id: string;
  jobId: string;
  score: number;
  job?: {
    title: string;
    company: string;
    location?: string;
    description?: string;
  };
  matchedAt: string;
}

interface ApplicationData {
  _id: string;
  jobId: string;
  status: string;
  appliedAt: string;
  job?: {
    title: string;
    company: string;
  };
}

interface DashboardStats {
  jobMatches: number;
  applications: number;
  interviews: number;
  savedJobs: number;
  profileCompletion: number;
}

const DashboardPage = () => {
  const { user, isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [jobMatches, setJobMatches] = useState<JobMatch[]>([]);
  const [applications, setApplications] = useState<ApplicationData[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    jobMatches: 0,
    applications: 0,
    interviews: 0,
    savedJobs: 0,
    profileCompletion: user?.profileCompletion || 0,
  });
  const [notifPrefs, setNotifPrefs] = useState({
    email: true,
    whatsapp: false,
    telegram: false,
  });

  // Fetch notification preferences from backend
  useEffect(() => {
    const fetchNotificationPrefs = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        };

        const userRes = await fetch(`/api/users/${user?.id}`, { headers });
        if (userRes.ok) {
          const userData = await userRes.json();
          if (userData.notificationPreferences) {
            setNotifPrefs(userData.notificationPreferences);
          }
        }
      } catch (err) {
        console.debug('Failed to fetch notification preferences:', err);
      }
    };

    if (user?.id) {
      fetchNotificationPrefs();
    }
  }, [user?.id]);

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Fetch dashboard data from backend
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        const headers = {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        };

        // Fetch job matches
        let matchesData: JobMatch[] = [];
        try {
          const matchesRes = await fetch('/api/ai/matches?limit=10&skip=0', { headers });
          if (matchesRes.ok) {
            matchesData = await matchesRes.json();
            setJobMatches(matchesData);
          }
        } catch (err) {
          console.debug('Failed to fetch matches:', err);
        }

        // Fetch applications with job details
        let appsData: ApplicationData[] = [];
        try {
          const appsRes = await fetch(`/api/applications?userId=${user?.id}`, { headers });
          if (appsRes.ok) {
            const apps = await appsRes.json();
            
            // Enhance apps with job details from backend
            const enhancedApps = await Promise.all(
              apps.map(async (app: any) => {
                if (app.jobId) {
                  try {
                    const jobRes = await fetch(`/api/jobs/${app.jobId}`, { headers });
                    if (jobRes.ok) {
                      const job = await jobRes.json();
                      return {
                        ...app,
                        job: {
                          title: job.title || 'Job Title',
                          company: job.company || job.meta?.company || 'Company',
                        },
                      };
                    }
                  } catch (err) {
                    console.debug('Failed to fetch job:', err);
                  }
                }
                return app;
              })
            );
            appsData = enhancedApps;
            setApplications(enhancedApps);
          }
        } catch (err) {
          console.debug('Failed to fetch applications:', err);
        }

        // Fetch user profile data for profile completion
        let profileCompletion = 0;
        try {
          const userRes = await fetch(`/api/users/${user?.id}`, { headers });
          if (userRes.ok) {
            const userData = await userRes.json();
            profileCompletion = userData.profileCompletion || 0;
          }
        } catch (err) {
          console.debug('Failed to fetch user data:', err);
        }

        // Calculate stats from backend data
        const interviewCount = appsData.filter((a: any) => 
          a.status?.toLowerCase() === 'interview'
        ).length;

        setStats({
          jobMatches: matchesData.length,
          applications: appsData.length,
          interviews: interviewCount,
          savedJobs: 0, // This would come from saved jobs endpoint if available
          profileCompletion: profileCompletion,
        });

        setLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        toast.error('Failed to load dashboard data');
        setLoading(false);
      }
    };

    if (user?.id) {
      fetchDashboardData();
    }
  }, [user?.id]);

  const getStatusBadge = (status: string) => {
    const statusMap: {
      [key: string]: { label: string; bgColor: string; textColor: string };
    } = {
      interview: { label: 'Interview', bgColor: 'bg-green-100', textColor: 'text-green-800' },
      'in-review': { label: 'In Review', bgColor: 'bg-blue-100', textColor: 'text-blue-800' },
      pending: { label: 'Pending', bgColor: 'bg-yellow-100', textColor: 'text-yellow-800' },
      offered: { label: 'Offered', bgColor: 'bg-purple-100', textColor: 'text-purple-800' },
      rejected: { label: 'Rejected', bgColor: 'bg-red-100', textColor: 'text-red-800' },
      declined: { label: 'Declined', bgColor: 'bg-red-100', textColor: 'text-red-800' },
    };

    const mapped = statusMap[status?.toLowerCase()] || { label: status, bgColor: 'bg-gray-100', textColor: 'text-gray-800' };
    return <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${mapped.bgColor} ${mapped.textColor}`}>{mapped.label}</span>;
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return 'Invalid Date';
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 flex overflow-hidden">
      {/* Sidebar Navigation - Desktop Only - NO SCROLL */}
      <aside className="w-72 bg-white border-r border-slate-200 shadow-sm hidden lg:flex flex-col overflow-hidden">
        {/* Logo Section */}
        <div className="p-6 border-b border-slate-200 flex-shrink-0">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">JobIntel</h1>
          <p className="text-xs text-slate-600 mt-1">AI-Powered Job Intelligence</p>
        </div>

        {/* User Profile Card */}
        <div className="p-4 border-b border-slate-200 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-md">
              <UserIcon className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-900 truncate text-sm">{user.name}</p>
              <p className="text-xs text-slate-600 truncate">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation Links - Scrollable */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <div className="text-xs font-semibold text-slate-600 px-3 py-2 uppercase tracking-wider">Main</div>
          <NavLink icon={Target} label="Dashboard" href="/dashboard" active />
          <NavLink icon={Briefcase} label="Browse Jobs" href="/jobs" />
          <NavLink icon={Crown} label="Pricing" href="/pricing" />

          <div className="text-xs font-semibold text-slate-600 px-3 py-2 uppercase tracking-wider mt-6">Profile</div>
          <NavLink icon={FileUser} label="Profile" href="/profile" />
          <NavLink icon={FileUser} label="Resume & Skills" href="/profile/resume" />
          <NavLink icon={Settings} label="AI Preferences" href="/profile/preferences" />
          <NavLink icon={Settings} label="Account" href="/profile/account" />
          <NavLink icon={Briefcase} label="My Applications" href="/applications" />

          <div className="text-xs font-semibold text-slate-600 px-3 py-2 uppercase tracking-wider mt-6">Account</div>
          <NavLink icon={Crown} label="Upgrade to Premium" href="/pricing" accent />
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors text-sm font-medium"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </nav>

        {/* Premium CTA - Fixed at bottom */}
        {user.tier !== 'premium' && (
          <div className="p-4 border-t border-slate-200 bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg m-4 border border-amber-200 flex-shrink-0">
            <div className="flex items-start gap-3 mb-3">
              <Sparkles className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm text-amber-900">Go Premium</p>
                <p className="text-xs text-amber-700 mt-1">Unlock AI matching & priority support</p>
              </div>
            </div>
            <Link to="/pricing" className="w-full">
              <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white text-xs h-8">
                Upgrade Now
              </Button>
            </Link>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-40 flex-shrink-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Dashboard</h1>
                <p className="text-sm text-slate-600 mt-1">Welcome back, {user.name.split(' ')[0]}! 👋</p>
              </div>
              <div className="flex items-center gap-3">
                {user.tier === 'free' && (
                  <Link to="/pricing">
                    <Button className="hidden sm:inline-flex bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white">
                      <Crown className="h-4 w-4 mr-2" />
                      Upgrade
                    </Button>
                  </Link>
                )}
                <Badge variant={user.tier === 'premium' ? 'default' : 'secondary'}>
                  {user.tier === 'premium' ? 'Premium' : 'Free'}
                </Badge>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content - Scrollable */}
        <div className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                { label: 'Job Matches', value: stats.jobMatches, icon: Target, color: 'from-blue-500 to-blue-600' },
                { label: 'Applications', value: stats.applications, icon: Briefcase, color: 'from-purple-500 to-purple-600' },
                { label: 'Interviews', value: stats.interviews, icon: Calendar, color: 'from-green-500 to-green-600' },
                { label: 'Saved Jobs', value: stats.savedJobs, icon: Bookmark, color: 'from-amber-500 to-amber-600' },
              ].map((stat) => (
                <div key={stat.label} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="text-sm font-medium text-slate-600 mb-2">{stat.label}</p>
                      <p className="text-4xl font-bold text-slate-900">{stat.value}</p>
                    </div>
                    <div className={`h-12 w-12 rounded-lg bg-gradient-to-br ${stat.color} p-2.5 flex items-center justify-center shadow-md`}>
                      <stat.icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Profile Completion */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900">Profile Completion</h2>
                <Link to="/profile/resume">
                  <Button variant="ghost" size="sm">
                    <Settings className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </Link>
              </div>
              <div className="mb-3">
                <Progress value={stats.profileCompletion || 0} className="h-2" />
              </div>
              <p className="text-sm text-slate-600">
                Your profile is <span className="font-semibold text-slate-900">{stats.profileCompletion || 0}%</span> complete. 
                <Link to="/profile/resume" className="text-blue-600 hover:text-blue-700 font-medium ml-1">
                  Complete now →
                </Link>
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Content Column */}
              <div className="lg:col-span-2 space-y-8">
                {/* Job Matches Section */}
                <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-blue-600" />
                      Top Job Matches
                    </h2>
                    <Link to="/jobs">
                      <Button variant="ghost" size="sm">
                        View All
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                  {jobMatches.length === 0 ? (
                    <div className="text-center py-12">
                      <Target className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-600 mb-4">No job matches yet</p>
                      <Link to="/jobs">
                        <Button>Browse Jobs</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {jobMatches.slice(0, 3).map((match: JobMatch) => (
                        <div key={match._id} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all group cursor-pointer">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">{match.job?.title || 'Job Title'}</h3>
                              <p className="text-sm text-slate-600">{match.job?.company || 'Company'}</p>
                            </div>
                            <span className="text-2xl font-bold text-green-600">
                              {Math.round(match.score)}%
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-slate-600">
                            {match.job?.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" /> {match.job.location}
                              </span>
                            )}
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" /> {formatDate(match.matchedAt)}
                            </span>
                          </div>
                          <Button variant="ghost" size="sm" className="mt-3">
                            View Details
                            <ChevronRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Applications Section */}
                <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-purple-600" />
                      Recent Applications
                    </h2>
                    <Link to="/jobs">
                      <Button variant="ghost" size="sm">
                        View All
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                  {applications.length === 0 ? (
                    <div className="text-center py-12">
                      <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-600 mb-4">No applications yet</p>
                      <Link to="/jobs">
                        <Button>Start Applying</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {applications.slice(0, 5).map((app: ApplicationData) => (
                        <div key={app._id} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-all">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-semibold text-slate-900">{app.job?.title || 'Job Title'}</h3>
                              <p className="text-sm text-slate-600">{app.job?.company || 'Company'}</p>
                              <p className="text-xs text-slate-500 mt-2">Applied {formatDate(app.appliedAt)}</p>
                            </div>
                            <div>{getStatusBadge(app.status)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              {/* Right Sidebar */}
              <div className="space-y-6">
                {/* Notification Channels */}
                <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Bell className="h-5 w-5" />
                    Notifications
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <Mail className="h-4 w-4 text-blue-600" />
                        <span>Email</span>
                      </label>
                      <input type="checkbox" defaultChecked className="w-4 h-4" />
                    </div>
                    <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <MessageCircle className="h-4 w-4 text-green-600" />
                        <span>WhatsApp</span>
                      </label>
                      <input type="checkbox" className="w-4 h-4" />
                    </div>
                    <div className="flex items-center justify-between p-2 hover:bg-slate-50 rounded">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <Send className="h-4 w-4 text-sky-600" />
                        <span>Telegram</span>
                      </label>
                      <input type="checkbox" className="w-4 h-4" />
                    </div>
                  </div>
                  {user.tier === 'free' && (
                    <div className="mt-4 p-3 bg-slate-100 rounded-lg border border-slate-200">
                      <p className="text-xs text-slate-600">
                        <span className="font-semibold">Premium feature</span> - Upgrade to enable all notifications
                      </p>
                    </div>
                  )}
                </section>

                {/* Quick Actions */}
                <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h3>
                  <div className="space-y-2">
                    <Link to="/jobs" className="w-full">
                      <Button variant="outline" className="w-full justify-start">
                        <Briefcase className="h-4 w-4 mr-2" />
                        Browse Jobs
                      </Button>
                    </Link>
                    <Link to="/profile/resume" className="w-full">
                      <Button variant="outline" className="w-full justify-start">
                        <FileText className="h-4 w-4 mr-2" />
                        Upload Resume
                      </Button>
                    </Link>
                    <Link to="/profile" className="w-full">
                      <Button variant="outline" className="w-full justify-start">
                        <Settings className="h-4 w-4 mr-2" />
                        Preferences
                      </Button>
                    </Link>
                  </div>
                </section>

                {/* Skills Section */}
                <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Zap className="h-5 w-5 text-yellow-600" />
                    Your Skills
                  </h3>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {(user.skills || []).slice(0, 5).map((skill: string) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                  <Link to="/profile/resume" className="w-full">
                    <Button variant="outline" className="w-full text-xs h-8">
                      + Add More Skills
                    </Button>
                  </Link>
                </section>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

function NavLink({ icon: Icon, label, href, active, accent }: any) {
  return (
    <Link to={href}>
      <button className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all text-sm font-medium ${
        accent
          ? 'text-blue-600 hover:bg-blue-50'
          : active 
          ? 'bg-blue-50 text-blue-600 border border-blue-200' 
          : 'text-slate-700 hover:bg-slate-100'
      }`}>
        <Icon className="h-4 w-4 flex-shrink-0" />
        <span className="truncate">{label}</span>
      </button>
    </Link>
  );
}

export default DashboardPage;
