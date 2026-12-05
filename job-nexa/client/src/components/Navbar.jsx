import React, { useState, useEffect } from 'react';
import {
  Home as HomeIcon, FileText, Briefcase, Layers, Bot,
  Bell, ChevronDown, User, Settings, ShieldCheck, Building2,
  Check, Sun, Moon, LogIn, LogOut
} from 'lucide-react';
import {
  getCurrentUser, switchUser, logoutUser,
  getNotifications, markNotificationRead, markAllNotificationsRead
} from '../utils/api.js';
import { useTheme } from '../context/ThemeContext.jsx';
import AuthModal from './auth/AuthModal.jsx';

export default function Navbar({ activeModule, onNavigate, onSessionChange = () => {} }) {
  const { theme, toggleTheme } = useTheme();
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [demoModeEnabled, setDemoModeEnabled] = useState(true);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [authModalState, setAuthModalState] = useState({ open: false, mode: 'login' });

  useEffect(() => {
    loadUser();
    loadNotifications();
  }, []);

  const loadUser = async () => {
    try {
      const data = await getCurrentUser();
      setIsAuthenticated(Boolean(data.authenticated));
      setDemoModeEnabled(data.demoModeEnabled !== false);
      if (data.user) {
        setCurrentUser(data.user);
        setAvailableUsers(data.availableDemoUsers || []);
      }
    } catch {
      setIsAuthenticated(false);
    }
  };

  const loadNotifications = async () => {
    try {
      const data = await getNotifications();
      if (data.notifications) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch {}
  };

  const handleSwitchUser = async (userId) => {
    try {
      const res = await switchUser(userId);
      if (res.user) {
        setCurrentUser(res.user);
        setIsAuthenticated(true);
        setAccountMenuOpen(false);
        onNavigate(res.user.role === 'recruiter' ? 'recruiter' : 'home');
        loadNotifications();
        onSessionChange();
      }
    } catch (err) {
      alert('Failed to switch user: ' + err.message);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      setIsAuthenticated(false);
      setAccountMenuOpen(false);
      await loadUser();
      onSessionChange();
    } catch {}
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.read) {
      try {
        await markNotificationRead(notif.id);
        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch {}
    }
    setNotifOpen(false);
    const link = String(notif.link || '');
    if (link.includes('application')) onNavigate('applications');
    else if (link.includes('resume')) onNavigate('resume');
    else if (link.includes('trust') || link.includes('monitor')) onNavigate('trust');
    else onNavigate('jobs');
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch {}
  };

  // ONLY 5 Primary Navigation Sections
  const primaryNav = [
    { id: 'home', label: 'Home', icon: HomeIcon },
    { id: 'resume', label: 'My Resume', icon: FileText },
    { id: 'jobs', label: 'Recommended Jobs', icon: Briefcase },
    { id: 'applications', label: 'My Applications', icon: Layers },
    { id: 'assistant', label: 'AI Assistant', icon: Bot }
  ];

  return (
    <>
      <header
        className="sticky top-0 z-40 no-print bg-[#0B1220] text-[#F7F9FC] shadow-sm"
        style={{ borderBottom: '1px solid rgba(220, 227, 237, 0.14)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Brand */}
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 cursor-pointer text-left shrink-0"
            >
              <img
                src="/icon-192.png"
                alt="Job Nexa app icon"
                className="w-9 h-9 rounded-xl object-cover shadow-xs shrink-0"
              />
              <div>
                <span className="text-base font-extrabold tracking-tight text-[#F7F9FC] block leading-none">
                  Job Nexa
                </span>
                <span className="text-[10px] font-medium text-[#8A96A8] block mt-0.5">
                  AI IT Job &amp; Resume Platform
                </span>
              </div>
            </button>

            {/* 5 Primary Navigation Sections */}
            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
              {primaryNav.map(item => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    style={isActive ? { backgroundColor: '#315EF4', color: '#F7F9FC' } : undefined}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-[#315EF4] text-[#F7F9FC] shadow-xs'
                        : 'text-[#DCE3ED] hover:bg-[#111C32] hover:text-[#F7F9FC]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: Theme Toggle, Notifications, Account */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'Clean Light' : 'Midnight Dark'} theme`}
                title={`Theme: ${theme === 'dark' ? 'Midnight Dark' : 'Clean Light'} (click to toggle)`}
                className="p-2 rounded-xl bg-[#111C32] hover:bg-[#1a2946] text-[#DCE3ED] border border-white/10 transition cursor-pointer flex items-center gap-1.5"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-[#E9A23B]" /> : <Moon className="w-4 h-4 text-[#6D91FF]" />}
                <span className="hidden xl:inline text-[11px] font-semibold">
                  {theme === 'dark' ? 'Dark' : 'Light'}
                </span>
              </button>

              {/* Notifications Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(!notifOpen);
                    setAccountMenuOpen(false);
                  }}
                  aria-label="Notifications"
                  className="p-2 rounded-xl bg-[#111C32] hover:bg-[#1a2946] text-[#DCE3ED] border border-white/10 relative transition cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#315EF4] text-white text-[9px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 premium-card rounded-2xl p-4 z-50 text-xs">
                    <div
                      className="flex justify-between items-center pb-2 mb-2"
                      style={{ borderBottom: '1px solid var(--border-subtle)' }}
                    >
                      <span className="font-bold premium-text-primary">Notifications ({unreadCount} new)</span>
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] premium-text-link font-semibold hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="premium-text-muted py-4 text-center">No notifications</p>
                      ) : (
                        notifications.map(n => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleNotificationClick(n)}
                            className={`w-full text-left p-2.5 rounded-xl border cursor-pointer transition ${
                              n.read ? 'premium-subtle opacity-75' : 'badge-brand'
                            }`}
                          >
                            <strong className="block text-xs premium-text-primary">{n.title}</strong>
                            <p className="text-[11px] premium-text-muted mt-0.5">{n.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Secondary Account & Settings Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(!accountMenuOpen);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#111C32] hover:bg-[#1a2946] border border-white/10 transition cursor-pointer"
                >
                  <img
                    src={currentUser?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'}
                    alt={currentUser?.name || 'Account'}
                    className="w-6 h-6 rounded-full object-cover border border-white/20"
                  />
                  <span className="text-xs font-semibold text-[#F7F9FC] hidden sm:inline max-w-[110px] truncate">
                    {currentUser?.name || 'Sign In'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8A96A8]" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 premium-card rounded-2xl p-3 z-50 text-xs space-y-2">
                    <div className="px-2 pb-2" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <strong className="premium-text-primary block">{currentUser?.name || 'Guest Visitor'}</strong>
                      <span className="text-[11px] premium-text-muted">{currentUser?.email || 'Not signed in'}</span>
                    </div>

                    {/* Auth Actions */}
                    <div className="flex gap-1.5 px-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          setAuthModalState({ open: true, mode: 'login' });
                        }}
                        className="flex-1 py-1.5 px-2.5 btn-royal rounded-lg font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <LogIn className="w-3.5 h-3.5" /> Sign In / Register
                      </button>
                      {isAuthenticated && (
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="py-1.5 px-2.5 btn-secondary rounded-lg font-bold flex items-center gap-1 cursor-pointer"
                          title="Sign out"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Secondary Navigation Links */}
                    <div className="space-y-1 pt-1" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                      <button
                        type="button"
                        onClick={() => { setAccountMenuOpen(false); onNavigate('profile'); }}
                        className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 font-semibold flex items-center gap-2 cursor-pointer premium-text-primary"
                      >
                        <User className="w-4 h-4 text-[#6D91FF]" /> Profile &amp; Preferences
                      </button>
                      <button
                        type="button"
                        onClick={() => { setAccountMenuOpen(false); onNavigate('trust'); }}
                        className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 font-semibold flex items-center gap-2 cursor-pointer premium-text-primary"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#16A36A]" /> Job Verification &amp; 24/7 Monitor
                      </button>
                      <button
                        type="button"
                        onClick={() => { setAccountMenuOpen(false); onNavigate('settings'); }}
                        className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 font-semibold flex items-center gap-2 cursor-pointer premium-text-primary"
                      >
                        <Settings className="w-4 h-4 premium-text-muted" /> Settings &amp; Google API
                      </button>
                      <button
                        type="button"
                        onClick={() => { setAccountMenuOpen(false); onNavigate('recruiter'); }}
                        className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 font-semibold flex items-center gap-2 cursor-pointer premium-text-primary"
                      >
                        <Building2 className="w-4 h-4 premium-text-muted" /> Employer IT Portal
                      </button>
                    </div>

                    {demoModeEnabled && availableUsers.length > 0 && (
                      <div className="pt-2 space-y-1" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                        <span className="text-[10px] font-bold uppercase premium-text-muted px-2 block">
                          Switch Demo Account
                        </span>
                        {availableUsers.map(u => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => handleSwitchUser(u.id)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-xl flex items-center justify-between cursor-pointer ${
                              currentUser?.id === u.id ? 'badge-brand font-bold' : 'premium-text-secondary hover:opacity-85'
                            }`}
                          >
                            <span className="truncate">
                              {u.name} ({u.role === 'recruiter' ? 'IT Recruiter' : u.experienceYears === 0 ? 'CSE Fresher' : 'Senior Dev'})
                            </span>
                            {currentUser?.id === u.id && <Check className="w-3.5 h-3.5 shrink-0" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Responsive Mobile Primary 5-Tab Bar */}
        <div
          className="md:hidden flex overflow-x-auto gap-1 px-3 py-2 bg-[#111C32] text-xs font-bold"
          style={{ borderTop: '1px solid rgba(220, 227, 237, 0.12)' }}
        >
          {primaryNav.map(item => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer ${
                  isActive ? 'bg-[#315EF4] text-white' : 'text-[#DCE3ED]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <AuthModal
        isOpen={authModalState.open}
        initialMode={authModalState.mode}
        onClose={() => setAuthModalState({ open: false, mode: 'login' })}
        onSuccess={(res) => {
          if (res?.user) {
            setCurrentUser(res.user);
            setIsAuthenticated(true);
            loadUser();
            loadNotifications();
            onSessionChange();
            onNavigate(res.user.role === 'recruiter' ? 'recruiter' : 'home');
          }
        }}
      />
    </>
  );
}
