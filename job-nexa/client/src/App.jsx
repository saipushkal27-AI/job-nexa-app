import React, { useState, Suspense, lazy } from 'react';
import Navbar from './components/Navbar.jsx';
import { RefreshCw, ShieldCheck, AlertTriangle } from 'lucide-react';
import { SpatialModal } from './spatial/SpatialUI.jsx';

const Home = lazy(() => import('./components/home/Home.jsx'));
const ResumeStudio = lazy(() => import('./components/resume/ResumeStudio.jsx'));
const JobSearchEngine = lazy(() => import('./components/jobs/JobSearchEngine.jsx'));
const MyApplications = lazy(() => import('./components/applications/MyApplications.jsx'));
const CareerIntelligence = lazy(() => import('./components/career/CareerIntelligence.jsx'));
const MyProfile = lazy(() => import('./components/profile/MyProfile.jsx'));
const TrustCenter = lazy(() => import('./components/trust/TrustCenter.jsx'));
const Settings = lazy(() => import('./components/settings/Settings.jsx'));
const RecruiterDashboard = lazy(() => import('./components/recruiter/RecruiterDashboard.jsx'));

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected view error' };
  }

  componentDidCatch(error) {
    console.error('UI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto my-16 px-4">
          <div className="premium-card rounded-2xl p-8 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 mx-auto text-[#E9A23B]" />
            <h2 className="text-lg font-extrabold premium-text-primary">Something went wrong loading this view</h2>
            <p className="text-xs premium-text-muted">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 btn-royal rounded-xl text-xs font-bold cursor-pointer"
            >
              Recover View
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function PageLoader() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col items-center justify-center premium-text-muted space-y-2">
      <RefreshCw className="w-6 h-6 text-[#315EF4] animate-spin" />
      <span className="text-xs font-semibold">Loading...</span>
    </div>
  );
}

export default function App() {
  const [activeModule, setActiveModule] = useState('home');
  const [searchParams, setSearchParams] = useState({ query: '', location: '' });
  const [userSessionVersion, setUserSessionVersion] = useState(0);
  const [legalModal, setLegalModal] = useState(null); // 'privacy' | 'terms' | 'support' | null
  const [consentDismissed, setConsentDismissed] = useState(() => {
    try {
      return localStorage.getItem('nexcareer_consent') === 'accepted';
    } catch {
      return false;
    }
  });

  const handleSearchFromHome = ({ query, location }) => {
    setSearchParams({ query, location });
    setActiveModule('jobs');
  };

  const handleSessionChange = () => {
    setUserSessionVersion(v => v + 1);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Navbar
        activeModule={activeModule}
        onNavigate={setActiveModule}
        onSessionChange={handleSessionChange}
      />

      <main className="flex-1" key={userSessionVersion}>
        <AppErrorBoundary key={activeModule}>
          <Suspense fallback={<PageLoader />}>
            {activeModule === 'home' && (
              <Home onNavigate={setActiveModule} onSearch={handleSearchFromHome} />
            )}
            {activeModule === 'resume' && (
              <ResumeStudio onNavigate={setActiveModule} />
            )}
            {activeModule === 'jobs' && (
              <JobSearchEngine initialSearch={searchParams} onNavigate={setActiveModule} />
            )}
            {activeModule === 'applications' && (
              <MyApplications onNavigate={setActiveModule} />
            )}
            {activeModule === 'assistant' && (
              <CareerIntelligence onNavigate={setActiveModule} />
            )}
            {activeModule === 'profile' && (
              <MyProfile onNavigate={setActiveModule} />
            )}
            {activeModule === 'trust' && (
              <TrustCenter onNavigate={setActiveModule} />
            )}
            {activeModule === 'settings' && (
              <Settings onNavigate={setActiveModule} />
            )}
            {activeModule === 'recruiter' && (
              <RecruiterDashboard />
            )}
          </Suspense>
        </AppErrorBoundary>
      </main>

      <footer
        className="bg-[#0B1220] text-[#DCE3ED] py-5 text-xs no-print"
        style={{ borderTop: '1px solid rgba(220, 227, 237, 0.12)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3">
          <span>© 2026 Job Nexa — AI-Powered IT Job Finder &amp; Resume Intelligence Platform</span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveModule('trust')}
              className="text-[#6D91FF] hover:underline font-semibold cursor-pointer"
            >
              Trust &amp; 24/7 Monitoring
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="text-[#DCE3ED] hover:underline cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="text-[#DCE3ED] hover:underline cursor-pointer"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('support')}
              className="text-[#DCE3ED] hover:underline cursor-pointer"
            >
              Support
            </button>
            <button
              type="button"
              onClick={() => setConsentDismissed(false)}
              className="text-[#DCE3ED] hover:underline cursor-pointer"
            >
              Cookies
            </button>
            <span className="text-[#16A36A] font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> Private-Sector IT Only
            </span>
          </div>
        </div>
      </footer>

      {!consentDismissed && (
        <div
          className="fixed bottom-4 right-4 z-40 max-w-sm premium-card rounded-2xl p-4 text-xs space-y-2.5 no-print"
          role="region"
          aria-label="Session cookie notice"
        >
          <p className="premium-text-secondary">
            Job Nexa uses essential session cookies (`HttpOnly`) and `localStorage` to preserve your theme and login state. No third-party ad tracking is enabled.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="px-3 py-1.5 btn-secondary rounded-lg font-semibold cursor-pointer"
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => {
                try { localStorage.setItem('nexcareer_consent', 'accepted'); } catch {}
                setConsentDismissed(true);
              }}
              className="px-3 py-1.5 btn-royal rounded-lg font-bold cursor-pointer"
            >
              Accept Essential
            </button>
          </div>
        </div>
      )}

      <SpatialModal
        isOpen={Boolean(legalModal)}
        onClose={() => setLegalModal(null)}
        title={
          legalModal === 'privacy'
            ? 'Privacy & Data Protection Notice'
            : legalModal === 'terms'
            ? 'Terms of Service'
            : 'Support & Security Disclosure'
        }
        maxWidth="max-w-lg"
      >
        <div className="space-y-3 text-xs premium-text-secondary leading-relaxed">
          {legalModal === 'privacy' && (
            <>
              <p><strong>Data Minimization:</strong> Uploaded PDF/DOCX/TXT resumes are parsed only to extract your stated qualifications, skills, academic marks, and projects. Missing fields are flagged for you rather than invented.</p>
              <p><strong>Your Rights:</strong> You may export your complete personal dataset (`Export My Data`) or permanently delete your registered account (`Delete Account`) at any time inside <em>Profile &amp; Preferences</em>.</p>
              <p><strong>External Integrations:</strong> Google OAuth and Gemini API calls occur only when verified tokens/keys are explicitly configured.</p>
            </>
          )}
          {legalModal === 'terms' && (
            <>
              <p><strong>Private-Sector IT Scope:</strong> Job Nexa exclusively indexes private-sector software, IT, AI/data, cybersecurity, QA, and cloud vacancies.</p>
              <p><strong>No Guarantee / No Auto-Submit:</strong> We do not guarantee vacancy availability or hiring outcomes, and we never auto-submit external job applications without your explicit confirmation on official company websites.</p>
            </>
          )}
          {legalModal === 'support' && (
            <>
              <p><strong>Platform Support:</strong> Contact your workspace administrator or deploy owner via your configured support channel.</p>
              <p><strong>Incident &amp; Recovery:</strong> System readiness is monitored at <code>/api/health/ready</code> with automated database snapshots and safe rollback scripts.</p>
            </>
          )}
        </div>
      </SpatialModal>
    </div>
  );
}
