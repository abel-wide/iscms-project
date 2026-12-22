import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useLanguage } from '../context/useLanguage';
import EmailInput, { normalizeEmailInput } from '../components/EmailInput';
import PasswordToggleButton from '../components/PasswordToggleButton';
import { validatePassword } from '../utils/passwordValidation';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { language, toggleLanguage } = useLanguage();

  const [step, setStep] = useState('request'); // 'request' | 'reset'
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSendReset = async (e) => {
    e.preventDefault();
    const normalizedEmail = normalizeEmailInput(email);
    setEmail(normalizedEmail);
    setMessage(null);
    setLoading(true);

    try {
      await API.post('/auth/forgot-password', { email: normalizedEmail }, { timeout: 30000 });
      setMessage({
        type: 'success',
        text:
          language === 'am'
            ? `የ6-አሃዝ ኮድ እና የይለፍ ቃል መቀየሪያ ሊንክ ወደ ${normalizedEmail} ተልኳል።`
            : `A 6-digit reset code and reset link have been sent to ${normalizedEmail}.`
      });
      setStep('reset');
    } catch (err) {
      if (err.code === 'ECONNABORTED') {
        setMessage({
          type: 'error',
          text: language === 'am' ? 'ጊዜው አልፏል፤ እባክዎ እንደገና ይሞክሩ።' : 'Request timed out. Please try again.'
        });
      } else {
        setMessage({
          type: 'error',
          text:
            err.response?.data?.message ||
            (language === 'am' ? 'ኢሜይል መላክ አልተቻለም' : 'Failed to send email')
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetWithCode = async (e) => {
    e.preventDefault();
    const normalizedEmail = normalizeEmailInput(email);
    setEmail(normalizedEmail);
    setMessage(null);

    if (password !== confirmPassword) {
      setMessage({
        type: 'error',
        text: language === 'am' ? 'የይለፍ ቃሎች አይመሳሰሉም' : 'Passwords do not match'
      });
      return;
    }

    const errors = validatePassword(password, language);
    if (errors.length > 0) {
      setMessage({ type: 'error', text: errors.join(', ') });
      return;
    }

    setLoading(true);
    try {
      await API.post('/auth/reset-password-code', {
        email: normalizedEmail,
        code: code.trim(),
        password
      });
      setMessage({
        type: 'success',
        text:
          language === 'am'
            ? 'የይለፍ ቃልዎ በተሳካ ሁኔታ ተቀይሯል! ወደ መግቢያ በመቀየር ላይ...'
            : 'Password reset successful! Redirecting to login...'
      });
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setMessage({
        type: 'error',
        text:
          err.response?.data?.message ||
          (language === 'am' ? 'የይለፍ ቃል መቀየር አልተቻለም' : 'Failed to reset password')
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-4 relative py-12">
      <Link
        to="/login"
        className="absolute top-6 left-6 flex items-center gap-2 text-white/90 hover:text-white font-medium transition-colors bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl backdrop-blur-md border border-white/10 text-sm shadow-sm"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span>{language === 'am' ? 'ወደ መግቢያ' : 'Back to Login'}</span>
      </Link>

      <button
        onClick={toggleLanguage}
        className="absolute top-6 right-6 flex items-center gap-1.5 text-white/90 hover:text-white font-bold transition-colors bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-xl backdrop-blur-md border border-white/10 text-xs shadow-sm"
      >
        <span>🌐</span>
        <span>{language === 'am' ? 'English' : 'አማርኛ'}</span>
      </button>

      <div className="bg-white p-7 sm:p-9 rounded-3xl shadow-2xl w-full max-w-md border border-slate-100 my-8">
        <div className="text-center mb-6">
          <div className="w-28 h-16 bg-white border border-slate-200 rounded-2xl mx-auto mb-3 p-2 flex items-center justify-center shadow-md">
            <img src="/school-logo.png" alt="Wachemo School" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {step === 'request'
              ? language === 'am'
                ? 'የይለፍ ቃል ረሱ?'
                : 'Forgot Password?'
              : language === 'am'
                ? 'አዲስ የይለፍ ቃል ያስገቡ'
                : 'Reset Your Password'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
            {step === 'request'
              ? language === 'am'
                ? 'ኢሜይልዎን ያስገቡ እና ባለ 6-አሃዝ ኮድ እንልክልዎታለን።'
                : "Enter your email and we'll send you a 6-digit reset code and link."
              : language === 'am'
                ? 'ወደ ኢሜይልዎ የተላከውን ኮድ እና አዲሱን የይለፍ ቃል ያስገቡ።'
                : 'Enter the 6-digit code from your email and your new password.'}
          </p>
        </div>

        {message && (
          <div
            className={`mb-4 px-4 py-3 rounded-xl text-xs sm:text-sm font-medium border ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-red-50 text-red-700 border-red-200'
            }`}
          >
            {message.text}
          </div>
        )}

        {step === 'request' ? (
          <form onSubmit={handleSendReset} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {language === 'am' ? 'የኢሜይል አድራሻ' : 'Email Address'}
              </label>
              <EmailInput
                value={email}
                onChange={setEmail}
                placeholder={language === 'am' ? 'abel12 (→ @gmail.com)' : 'abel12 (→ @gmail.com)'}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition text-sm shadow-md"
            >
              {loading
                ? language === 'am'
                  ? 'በመላክ ላይ...'
                  : 'Sending...'
                : language === 'am'
                  ? 'መቀየሪያ ኮድ ላክ'
                  : 'Send Reset Code'}
            </button>

            <button
              type="button"
              onClick={() => setStep('reset')}
              className="w-full text-xs text-indigo-600 hover:text-indigo-800 font-semibold pt-1"
            >
              {language === 'am' ? 'ቀድሞውኑ ባለ 6-አሃዝ ኮድ አለዎት? እዚህ ይጫኑ' : 'Already have a 6-digit code? Enter it here'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetWithCode} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {language === 'am' ? 'ኢሜይል' : 'Email'}
              </label>
              <EmailInput
                value={email}
                onChange={setEmail}
                placeholder="abel12@gmail.com"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {language === 'am' ? 'የ6-አሃዝ ኮድ' : '6-Digit Reset Code'}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-center text-xl font-extrabold tracking-[0.35em] text-indigo-700"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {language === 'am' ? 'አዲስ የይለፍ ቃል' : 'New Password'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={language === 'am' ? 'ቢያንስ 8 ፊደላት/ቁጥሮች' : 'At least 8 characters'}
                  className="w-full px-3.5 py-2.5 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                />
                <PasswordToggleButton visible={showPassword} onToggle={() => setShowPassword(!showPassword)} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {language === 'am' ? 'አዲሱን የይለፍ ቃል ያረጋግጡ' : 'Confirm Password'}
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={language === 'am' ? 'የይለፍ ቃሉን ይድገሙ' : 'Repeat password'}
                  className="w-full px-3.5 py-2.5 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                />
                <PasswordToggleButton
                  visible={showConfirmPassword}
                  onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || code.length < 6}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition text-sm shadow-md mt-1"
            >
              {loading
                ? language === 'am'
                  ? 'በመቀየር ላይ...'
                  : 'Resetting...'
                : language === 'am'
                  ? 'የይለፍ ቃል ቀይር'
                  : 'Reset Password'}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep('request');
                setMessage(null);
              }}
              className="w-full text-xs text-slate-500 hover:text-slate-700 font-medium pt-1"
            >
              {language === 'am' ? '← ኮድ እንደገና ላክ' : '← Request a new code'}
            </button>
          </form>
        )}

        <div className="text-center mt-5 pt-4 border-t border-slate-100">
          <Link to="/login" className="text-sm text-indigo-600 hover:text-indigo-800 font-bold">
            ← {language === 'am' ? 'ወደ መግቢያ ተመለስ' : 'Back to Login'}
          </Link>
        </div>
      </div>
    </div>
  );
}
