import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { useLanguage } from '../context/useLanguage';
import PasswordToggleButton from '../components/PasswordToggleButton';
import { validatePassword } from '../utils/passwordValidation';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { language, toggleLanguage } = useLanguage();

  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (form.password !== form.confirmPassword) {
      setMessage({
        type: 'error',
        text: language === 'am' ? 'የይለፍ ቃሎች አይመሳሰሉም' : 'Passwords do not match'
      });
      return;
    }

    const errors = validatePassword(form.password, language);
    if (errors.length > 0) {
      setMessage({ type: 'error', text: errors.join(', ') });
      return;
    }

    setLoading(true);

    try {
      await API.put(`/auth/reset-password/${token}`, {
        password: form.password
      });

      setMessage({
        type: 'success',
        text:
          language === 'am'
            ? 'የይለፍ ቃልዎ በተሳካ ሁኔታ ተቀይሯል! አሁን መግባት ይችላሉ።'
            : 'Password reset successful. You can now login.'
      });

      setTimeout(() => {
        navigate('/login');
      }, 2000);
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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-4 relative">
      <button
        onClick={toggleLanguage}
        className="absolute top-6 right-6 flex items-center gap-1.5 text-white/90 hover:text-white font-bold transition-colors bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-xl backdrop-blur-md border border-white/10 text-xs shadow-sm"
      >
        <span>🌐</span>
        <span>{language === 'am' ? 'English' : 'አማርኛ'}</span>
      </button>

      <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md border border-slate-100">
        <div className="text-center mb-6">
          <div className="w-28 h-16 bg-white border border-slate-200 rounded-2xl mx-auto mb-3 p-2 flex items-center justify-center shadow-md">
            <img src="/school-logo.png" alt="Wachemo School" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {language === 'am' ? 'የይለፍ ቃል ቀይር' : 'Reset Password'}
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            {language === 'am' ? 'አዲሱን የይለፍ ቃልዎን ከታች ያስገቡ።' : 'Enter your new password below.'}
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {language === 'am' ? 'አዲስ የይለፍ ቃል' : 'New Password'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={language === 'am' ? 'ቢያንስ 8 ፊደላት/ቁጥሮች' : 'At least 8 characters'}
                className="w-full px-3.5 py-2.5 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
              />
              <PasswordToggleButton visible={showPassword} onToggle={() => setShowPassword(!showPassword)} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {language === 'am' ? 'የይለፍ ቃሉን ያረጋግጡ' : 'Confirm Password'}
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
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
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition text-sm shadow-md"
          >
            {loading
              ? language === 'am'
                ? 'በመቀየር ላይ...'
                : 'Resetting...'
              : language === 'am'
                ? 'የይለፍ ቃል ቀይር'
                : 'Reset Password'}
          </button>
        </form>

        <div className="text-center mt-5 pt-4 border-t border-slate-100">
          <Link to="/login" className="text-sm text-indigo-600 hover:text-indigo-800 font-bold">
            ← {language === 'am' ? 'ወደ መግቢያ ተመለስ' : 'Back to Login'}
          </Link>
        </div>
      </div>
    </div>
  );
}
