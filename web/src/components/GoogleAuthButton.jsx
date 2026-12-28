import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../context/useLanguage';
import PasswordToggleButton from './PasswordToggleButton';
import { GRADES, validatePassword } from '../utils/passwordValidation';

const DEFAULT_GOOGLE_CLIENT_ID =
  '387633284085-ab7jv3b1utg5p9420d1jn2dbm3jcvjab.apps.googleusercontent.com';

const ROLE_ROUTES = {
  admin: '/admin',
  teacher: '/teacher',
  registrar: '/registrar',
  parent: '/parent',
  student: '/student',
  head: '/head'
};

export default function GoogleAuthButton({ onError, onSuccessMessage }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t, language } = useLanguage();

  const [googleLoading, setGoogleLoading] = useState(false);
  const [pendingGoogle, setPendingGoogle] = useState(null); // { accessToken, googleProfile }
  const [modalForm, setModalForm] = useState({
    fullName: '',
    role: 'student',
    gradeLevel: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigateByRole = (role) => {
    navigate(ROLE_ROUTES[role] || '/');
  };

  const handleGoogleClick = () => {
    onError?.('');
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID;

    if (!clientId) {
      onError?.(
        language === 'am'
          ? 'Google መግቢያ ገና አልተገናኘም፤ እባክዎ የGoogle OAuth Client ID (VITE_GOOGLE_CLIENT_ID) ያስገቡ።'
          : 'Google Sign-In is not configured yet. Please add VITE_GOOGLE_CLIENT_ID in environment settings.'
      );
      return;
    }

    if (!window.google?.accounts?.oauth2) {
      onError?.(
        language === 'am'
          ? 'የGoogle መግቢያ አገልግሎት በመጫን ላይ ነው፤ እባክዎ ትንሽ ቆይተው እንደገና ይሞክሩ።'
          : 'Google Sign-In script is still loading. Please try again in a moment.'
      );
      return;
    }

    setGoogleLoading(true);
    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: async (tokenResponse) => {
          if (tokenResponse.error || !tokenResponse.access_token) {
            setGoogleLoading(false);
            if (tokenResponse.error !== 'access_denied') {
              onError?.(
                language === 'am'
                  ? 'የGoogle መግቢያ አልተሳካም፤ እባክዎ እንደገና ይሞክሩ።'
                  : 'Google Sign-In failed. Please try again.'
              );
            }
            return;
          }

          try {
            const res = await API.post('/auth/google', {
              accessToken: tokenResponse.access_token
            });

            if (res.data.needsRegistration) {
              const profile = res.data.googleProfile;
              setPendingGoogle({
                accessToken: tokenResponse.access_token,
                googleProfile: profile
              });
              setModalForm({
                fullName: profile.fullName || '',
                role: 'student',
                gradeLevel: '',
                password: '',
                confirmPassword: ''
              });
              setModalError('');
            } else if (res.data.token && res.data.user) {
              login(res.data.user, res.data.token);
              navigateByRole(res.data.user.role);
            }
          } catch (err) {
            onError?.(
              err.response?.data?.message ||
                (language === 'am' ? 'በGoogle መግባት አልተቻለም።' : 'Google Sign-In failed.')
            );
          } finally {
            setGoogleLoading(false);
          }
        },
        error_callback: () => {
          setGoogleLoading(false);
        }
      });

      tokenClient.requestAccessToken({ prompt: 'select_account' });
    } catch {
      setGoogleLoading(false);
      onError?.(
        language === 'am'
          ? 'የGoogle መግቢያ መክፈት አልተቻለም።'
          : 'Could not open Google Sign-In.'
      );
    }
  };

  const handleCompleteRegistration = async (e) => {
    e.preventDefault();
    setModalError('');

    if (modalForm.password !== modalForm.confirmPassword) {
      setModalError(language === 'am' ? 'የይለፍ ቃሎች አይመሳሰሉም' : 'Passwords do not match');
      return;
    }

    const passwordErrors = validatePassword(modalForm.password, language);
    if (passwordErrors.length > 0) {
      setModalError(passwordErrors.join(', '));
      return;
    }

    if (modalForm.role === 'student' && !modalForm.gradeLevel) {
      setModalError(language === 'am' ? 'እባክዎ ክፍልዎን ይምረጡ' : 'Please select your grade level');
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.post('/auth/google', {
        accessToken: pendingGoogle.accessToken,
        fullName: modalForm.fullName,
        role: modalForm.role,
        gradeLevel: modalForm.role === 'student' ? modalForm.gradeLevel : undefined,
        password: modalForm.password
      });

      if (res.data.pendingApproval) {
        setPendingGoogle(null);
        onSuccessMessage?.(
          language === 'am'
            ? 'መለያዎ በGoogle ተፈጥሯል! የተማሪነት ምዝገባዎ በሬጅስትራር እስኪጸድቅ ድረስ ይጠብቁ።'
            : 'Account created with Google! Your student registration is pending approval by the registrar.'
        );
        setTimeout(() => navigate('/login'), 2500);
        return;
      }

      if (res.data.token && res.data.user) {
        login(res.data.user, res.data.token);
        setPendingGoogle(null);
        navigateByRole(res.data.user.role);
      }
    } catch (err) {
      setModalError(
        err.response?.data?.message ||
          (language === 'am' ? 'ምዝገባው አልተሳካም' : 'Registration failed')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button
        onClick={handleGoogleClick}
        disabled={googleLoading}
        type="button"
        className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-60 text-slate-700 font-bold py-2.5 rounded-xl transition shadow-xs text-sm cursor-pointer"
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        <span>
          {googleLoading
            ? language === 'am'
              ? 'በመገናኘት ላይ...'
              : 'Connecting to Google...'
            : t('continueWithGoogle') || 'Continue with Google'}
        </span>
      </button>

      {/* Complete Google Account Setup Modal (Role + Password) */}
      {pendingGoogle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-md p-6 sm:p-7 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  {language === 'am' ? 'መለያዎን ያጠናቅቁ' : 'Complete Your Account'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'am'
                    ? 'ሚናዎን እና የይለፍ ቃልዎን ያስገቡ'
                    : 'Choose your role and set a password to sign in'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPendingGoogle(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Verified Google Badge */}
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 mb-4">
              {pendingGoogle.googleProfile.picture ? (
                <img
                  src={pendingGoogle.googleProfile.picture}
                  alt={pendingGoogle.googleProfile.fullName}
                  className="w-10 h-10 rounded-full object-cover border border-emerald-300"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold">
                  {pendingGoogle.googleProfile.fullName?.charAt(0) || 'G'}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-emerald-800">
                  ✓ {language === 'am' ? 'በGoogle ተረጋግጧል' : 'Google Account Verified'}
                </p>
                <p className="text-xs text-emerald-700 truncate">
                  {pendingGoogle.googleProfile.email}
                </p>
              </div>
            </div>

            {modalError && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-medium">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCompleteRegistration} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {t('fullName') || 'Full Name'}
                </label>
                <input
                  type="text"
                  required
                  value={modalForm.fullName}
                  onChange={(e) => setModalForm({ ...modalForm, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {t('iAmA') || 'I am a...'}
                </label>
                <select
                  value={modalForm.role}
                  onChange={(e) =>
                    setModalForm({ ...modalForm, role: e.target.value, gradeLevel: '' })
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                >
                  <option value="student">{language === 'am' ? 'ተማሪ' : 'Student'}</option>
                  <option value="parent">{language === 'am' ? 'ወላጅ' : 'Parent'}</option>
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  {language === 'am'
                    ? 'የመምህር፣ የአስተዳዳሪ እና የሬጅስትራር መለያዎች በአድሚን ብቻ ይፈጠራሉ።'
                    : 'Teacher, Admin, and Registrar accounts are created by administrators only.'}
                </p>
              </div>

              {modalForm.role === 'student' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    {t('gradeLevel') || 'Grade Level'}
                  </label>
                  <select
                    required
                    value={modalForm.gradeLevel}
                    onChange={(e) => setModalForm({ ...modalForm, gradeLevel: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                  >
                    <option value="">
                      {language === 'am' ? '-- ክፍል ይምረጡ --' : '-- Select Grade --'}
                    </option>
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {t('password') || 'Password'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={modalForm.password}
                    onChange={(e) => setModalForm({ ...modalForm, password: e.target.value })}
                    placeholder={t('atLeast8Chars') || 'At least 8 characters'}
                    className="w-full px-3.5 py-2.5 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm [&::-ms-reveal]:hidden [&::-ms-clear]:hidden [&::-webkit-contacts-auto-fill-button]:hidden"
                  />
                  <PasswordToggleButton
                    visible={showPassword}
                    onToggle={() => setShowPassword(!showPassword)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {t('confirmNewPassword') || 'Confirm Password'}
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={modalForm.confirmPassword}
                    onChange={(e) =>
                      setModalForm({ ...modalForm, confirmPassword: e.target.value })
                    }
                    placeholder={language === 'am' ? 'የይለፍ ቃሉን ይድገሙ' : 'Repeat password'}
                    className="w-full px-3.5 py-2.5 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm [&::-ms-reveal]:hidden [&::-ms-clear]:hidden [&::-webkit-contacts-auto-fill-button]:hidden"
                  />
                  <PasswordToggleButton
                    visible={showConfirmPassword}
                    onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition text-sm shadow-md"
              >
                {submitting
                  ? language === 'am'
                    ? 'በመመዝገብ ላይ...'
                    : 'Creating account...'
                  : language === 'am'
                    ? 'መለያ ፍጠር እና ግባ'
                    : 'Create Account & Sign In'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
