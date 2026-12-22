import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import API from '../services/api';
import { useLanguage } from '../context/useLanguage';
import EmailInput, { normalizeEmailInput } from '../components/EmailInput';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { language, toggleLanguage } = useLanguage();

  const initialEmail =
    location.state?.email || searchParams.get('email') || '';
  const initialPendingApproval = Boolean(location.state?.pendingApproval);
  const justRegistered = Boolean(location.state?.justRegistered);
  const urlToken = searchParams.get('token') || '';

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(Boolean(urlToken));
  const [resending, setResending] = useState(false);
  const [verifiedState, setVerifiedState] = useState(null); // { pendingApproval, role }
  const [message, setMessage] = useState(() => {
    if (justRegistered && initialEmail) {
      return {
        type: 'info',
        text:
          language === 'am'
            ? `የ6-አሃዝ ማረጋገጫ ኮድ ወደ ${initialEmail} ተልኳል። እባክዎ ከኢሜይልዎ አይተው እዚህ ያስገቡ።`
            : `We sent a 6-digit verification code to ${initialEmail}. Enter it below to verify your email.`
      };
    }
    return null;
  });

  useEffect(() => {
    if (!urlToken) return;
    let cancelled = false;

    const verifyByToken = async () => {
      try {
        setLoading(true);
        const res = await API.post('/auth/verify-email', { token: urlToken });
        if (!cancelled) {
          setVerifiedState({
            pendingApproval: Boolean(res.data.pendingApproval),
            role: res.data.role
          });
          setMessage({
            type: 'success',
            text:
              res.data.pendingApproval
                ? language === 'am'
                  ? 'ኢሜይልዎ ተረጋግጧል! የተማሪነት ምዝገባዎ በሬጅስትራር እስኪጸድቅ ድረስ ይጠብቁ።'
                  : res.data.message
                : language === 'am'
                  ? 'ኢሜይልዎ በተሳካ ሁኔታ ተረጋግጧል! አሁን መግባት ይችላሉ።'
                  : res.data.message
          });
        }
      } catch (err) {
        if (!cancelled) {
          setMessage({
            type: 'error',
            text:
              err.response?.data?.message ||
              (language === 'am'
                ? 'የማረጋገጫ ሊንኩ ልክ አይደለም ወይም ጊዜው አልፏል።'
                : 'Invalid or expired verification link.')
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    verifyByToken();
    return () => {
      cancelled = true;
    };
  }, [urlToken, language]);

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    const normalizedEmail = normalizeEmailInput(email);
    setEmail(normalizedEmail);
    setMessage(null);
    setLoading(true);

    try {
      const res = await API.post('/auth/verify-email', {
        email: normalizedEmail,
        code: code.trim()
      });
      const isPending = Boolean(res.data.pendingApproval);
      setVerifiedState({ pendingApproval: isPending, role: res.data.role });
      setMessage({
        type: 'success',
        text: isPending
          ? language === 'am'
            ? 'ኢሜይልዎ ተረጋግጧል! የተማሪነት ምዝገባዎ በሬጅስትራር እስኪጸድቅ ድረስ ይጠብቁ።'
            : 'Email verified! Your student registration is now waiting for registrar approval.'
          : language === 'am'
            ? 'ኢሜይልዎ በተሳካ ሁኔታ ተረጋግጧል! ወደ መግቢያ ገጽ በመሄድ ላይ...'
            : 'Email verified successfully! Redirecting to login...'
      });

      if (!isPending) {
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text:
          err.response?.data?.message ||
          (language === 'am'
            ? 'የማረጋገጫ ኮዱ የተሳሳተ ነው ወይም ጊዜው አልፏል።'
            : 'Invalid or expired verification code.')
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    const normalizedEmail = normalizeEmailInput(email);
    if (!normalizedEmail) {
      setMessage({
        type: 'error',
        text: language === 'am' ? 'እባክዎ መጀመሪያ ኢሜይልዎን ያስገቡ' : 'Please enter your email first'
      });
      return;
    }
    setEmail(normalizedEmail);
    setResending(true);
    setMessage(null);
    try {
      await API.post('/auth/resend-verification', { email: normalizedEmail });
      setMessage({
        type: 'success',
        text:
          language === 'am'
            ? `አዲስ የ6-አሃዝ ማረጋገጫ ኮድ ወደ ${normalizedEmail} ተልኳል።`
            : `A new 6-digit verification code has been sent to ${normalizedEmail}.`
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text:
          err.response?.data?.message ||
          (language === 'am' ? 'ኮዱን እንደገና መላክ አልተቻለም' : 'Could not resend verification code')
      });
    } finally {
      setResending(false);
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
            {language === 'am' ? 'ኢሜይል ያረጋግጡ' : 'Verify Your Email'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'am'
              ? 'ወደ ኢሜይልዎ የተላከውን ባለ 6-አሃዝ ኮድ ያስገቡ'
              : 'Enter the 6-digit verification code sent to your email'}
          </p>
        </div>

        {message && (
          <div
            className={`mb-4 px-4 py-3 rounded-xl text-xs sm:text-sm font-medium border ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : message.type === 'info'
                  ? 'bg-indigo-50 text-indigo-800 border-indigo-200'
                  : 'bg-red-50 text-red-700 border-red-200'
            }`}
          >
            {message.text}
          </div>
        )}

        {(verifiedState?.pendingApproval || initialPendingApproval) && !verifiedState && (
          <div className="mb-4 px-4 py-2.5 rounded-xl text-xs bg-amber-50 text-amber-800 border border-amber-200 font-medium">
            {language === 'am'
              ? 'ማሳሰቢያ፡ ኢሜይልዎን ካረጋገጡ በኋላ የተማሪነት ምዝገባዎ በሬጅስትራር መጽደቅ አለበት።'
              : 'Note: After verifying your email, your student account will still wait for registrar approval.'}
          </div>
        )}

        {verifiedState ? (
          <div className="text-center space-y-4 pt-2">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <Link
              to="/login"
              className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition text-sm shadow-md"
            >
              {language === 'am' ? 'ወደ መግቢያ ገጽ ሂድ' : 'Go to Login'}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {language === 'am' ? 'ኢሜይል' : 'Email'}
              </label>
              <EmailInput
                value={email}
                onChange={setEmail}
                placeholder={language === 'am' ? 'abel12 (→ @gmail.com)' : 'abel12 (→ @gmail.com)'}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {language === 'am' ? 'የ6-አሃዝ ማረጋገጫ ኮድ' : '6-Digit Verification Code'}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-center text-2xl font-extrabold tracking-[0.4em] text-indigo-700"
              />
            </div>

            <button
              type="submit"
              disabled={loading || code.length < 6}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition text-sm shadow-md"
            >
              {loading
                ? language === 'am'
                  ? 'በማረጋገጥ ላይ...'
                  : 'Verifying...'
                : language === 'am'
                  ? 'ኢሜይል አረጋግጥ'
                  : 'Verify Email'}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs">
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="text-indigo-600 hover:text-indigo-800 font-bold disabled:opacity-50"
              >
                {resending
                  ? language === 'am'
                    ? 'በመላክ ላይ...'
                    : 'Sending...'
                  : language === 'am'
                    ? 'ኮድ እንደገና ላክ'
                    : 'Resend Code'}
              </button>
              <Link to="/login" className="text-slate-500 hover:text-slate-700 font-medium">
                {language === 'am' ? 'ወደ መግቢያ ይመለሱ' : 'Back to Login'}
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
