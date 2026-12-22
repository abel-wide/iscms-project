import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../context/useLanguage';
import API from '../services/api';
import PasswordToggleButton from '../components/PasswordToggleButton';
import GoogleAuthButton from '../components/GoogleAuthButton';
import EmailInput, { normalizeEmailInput } from '../components/EmailInput';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setUnverifiedEmail('');
    setLoading(true);

    const normalizedEmail = normalizeEmailInput(email);
    setEmail(normalizedEmail);

    try {
      const res = await API.post('/auth/login', { email: normalizedEmail, password }, { timeout: 10000 });
      
      login(res.data.user, res.data.token);

      const role = res.data.user.role;
      if (role === 'admin') navigate('/admin');
      else if (role === 'teacher') navigate('/teacher');
      else if (role === 'registrar') navigate('/registrar');
      else if (role === 'parent') navigate('/parent');
      else if (role === 'student') navigate('/student');
      else if (role === 'head') navigate('/head');
      else navigate('/');
      
    } catch (err) {
      console.error("Login Error:", err);
      
      if (err.code === 'ECONNABORTED') {
        setError(language === 'am' ? 'የኢንተርኔት ግንኙነትዎ ዘግይቷል፤ እባክዎ እንደገና ይሞክሩ።' : 'Request timed out. Please check your internet connection and try again.');
      } else if (err.message === 'Network Error') {
        setError(language === 'am' ? 'ሰርቨሩን ማግኘት አልተቻለም፤ እባክዎ ሰርቨሩ እየሰራ መሆኑን ያረጋግጡ።' : 'Could not reach the server. Please make sure the server is running.');
      } else {
        if (err.response?.data?.requiresVerification) {
          setUnverifiedEmail(err.response.data.email || normalizedEmail);
        }
        setError(err.response?.data?.message || (language === 'am' ? 'መግባት አልተቻለም። እባክዎ እንደገና ይሞክሩ።' : 'Login failed. Please try again.'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-4 relative selection:bg-indigo-500 selection:text-white">
      
      {/* Back to Home Link */}
      <Link 
        to="/" 
        className="absolute top-6 left-6 flex items-center gap-2 text-white/90 hover:text-white font-medium transition-colors bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl backdrop-blur-md border border-white/10 text-sm shadow-sm"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span>{language === 'am' ? 'ወደ ዋና ገጽ' : 'Back to Home'}</span>
      </Link>

      {/* Language Switcher Button Top Right */}
      <button
        onClick={toggleLanguage}
        className="absolute top-6 right-6 flex items-center gap-1.5 text-white/90 hover:text-white font-bold transition-colors bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-xl backdrop-blur-md border border-white/10 text-xs shadow-sm"
        title="Switch Language"
      >
        <span>🌐</span>
        <span>{language === 'am' ? 'English' : 'አማርኛ'}</span>
      </button>

      <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-2xl w-full max-w-md border border-slate-100">
        <div className="text-center mb-7">
          <div className="w-28 h-16 mx-auto mb-3.5 rounded-2xl overflow-hidden border border-slate-200 shadow-md p-2 bg-white flex items-center justify-center">
            <img 
              src="/school-logo.png" 
              alt="Wachemo School" 
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {t('schoolName') || 'Wachemo Community Excellency School'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            {t('signInToAccount') || 'Sign in to access your school portal'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              {t('email') || 'Email'}
            </label>
            <EmailInput
              value={email}
              onChange={setEmail}
              leadingIcon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              }
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition text-sm text-slate-800"
              placeholder={language === 'am' ? 'abel12 (→ @gmail.com)' : 'abel12 (→ @gmail.com)'}
            />
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              {t('password') || 'Password'}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition text-sm text-slate-800 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden [&::-webkit-contacts-auto-fill-button]:hidden"
                placeholder={t('enterPassword') || '••••••••'}
                autoComplete="current-password"
              />   
              
              {/* Toggle Eye */}
              <PasswordToggleButton
                visible={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
              />    
            </div>
          </div>

          {/* Success / Error Message */}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium">
              {successMessage}
            </div>
          )}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium space-y-2">
              <p>{error}</p>
              {unverifiedEmail && (
                <Link
                  to={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
                  className="inline-block text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-lg transition"
                >
                  {language === 'am' ? 'ኢሜይል አሁን ያረጋግጡ →' : 'Verify Email Now →'}
                </Link>
              )}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-50 shadow-md shadow-indigo-100 hover:shadow-indigo-200 hover:-translate-y-0.5 text-sm"
          >
            {loading ? (t('signingIn') || 'Signing in...') : (t('signInButton') || 'Sign In')}
          </button>
        </form>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase font-semibold">
            <span className="px-3 bg-white text-slate-400">{t('or') || 'Or'}</span>
          </div>
        </div>

        <GoogleAuthButton
          onError={(msg) => {
            setSuccessMessage('');
            setError(msg || '');
          }}
          onSuccessMessage={(msg) => {
            setError('');
            setSuccessMessage(msg || '');
          }}
        />

        {/* Footer Links */}
        <div className="text-center mt-6 pt-5 border-t border-slate-100">
          <p className="text-sm text-slate-600 font-medium">
            {t('dontHaveAccount') || "Don't have an account?"}{' '}
            <Link
              to="/signup"
              className="text-indigo-600 hover:text-indigo-800 font-bold ml-1"
            >
              {t('signup') || 'Sign Up'}
            </Link>
          </p>
          <Link
            to="/forgot-password"
            className="text-xs text-slate-400 hover:text-slate-600 mt-2.5 inline-block font-medium"
          >
            {t('forgotPasswordPrompt') || 'Forgot password?'}
          </Link>
        </div>
      </div>
    </div>
  );
}
