import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useLanguage } from '../context/useLanguage';
import PasswordToggleButton from '../components/PasswordToggleButton';
import GoogleAuthButton from '../components/GoogleAuthButton';
import EmailInput, { normalizeEmailInput } from '../components/EmailInput';
import { GRADES, validatePassword } from '../utils/passwordValidation';

export default function Signup() {
  const navigate = useNavigate();
  const { t, language, toggleLanguage } = useLanguage();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    gradeLevel: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [gradeSearch, setGradeSearch] = useState('');

  const filteredGrades = GRADES.filter((g) =>
    g.toLowerCase().includes(gradeSearch.toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    const trimmedName = form.fullName.trim();
    if (trimmedName.length < 2 || !/[a-zA-Z\u1200-\u137F]{2,}/.test(trimmedName)) {
      setMessage({
        type: 'error',
        text: language === 'am' ? 'እባክዎ ትክክለኛ ሙሉ ስም ያስገቡ (ቢያንስ 2 ፊደላት)' : 'Please enter a valid full name (at least 2 letters)'
      });
      return;
    }

    if (form.phone.trim()) {
      const cleanedPhone = form.phone.trim().replace(/[\s-]/g, '');
      if (!/^(\+?[1-9]\d{7,14}|0[79]\d{8})$/.test(cleanedPhone)) {
        setMessage({
          type: 'error',
          text: language === 'am' ? 'እባክዎ ትክክለኛ ስልክ ቁጥር ያስገቡ (ለምሳሌ 0912345678)' : 'Please enter a valid phone number (e.g. 0912345678)'
        });
        return;
      }
    }

    if (form.password !== form.confirmPassword) {
      setMessage({
        type: 'error',
        text: language === 'am' ? 'የይለፍ ቃሎች አይመሳሰሉም' : 'Passwords do not match'
      });
      return;
    }

    const passwordErrors = validatePassword(form.password, language);
    if (passwordErrors.length > 0) {
      setMessage({ type: 'error', text: passwordErrors.join(', ') });
      return;
    }

    if (form.role === 'student' && !form.gradeLevel) {
      setMessage({
        type: 'error',
        text: language === 'am' ? 'እባክዎ ክፍልዎን ይምረጡ' : 'Please select your grade level'
      });
      return;
    }

    setLoading(true);
    const normalizedEmail = normalizeEmailInput(form.email);
    setForm((prev) => ({ ...prev, email: normalizedEmail }));

    try {
      const res = await API.post('/auth/register', {
        fullName: trimmedName,
        email: normalizedEmail,
        phone: form.phone.trim() || undefined,
        password: form.password,
        role: form.role,
        gradeLevel: form.role === 'student' ? form.gradeLevel : undefined
      });

      if (res.data?.requiresVerification) {
        navigate(`/verify-email?email=${encodeURIComponent(res.data.email || normalizedEmail)}`, {
          state: {
            email: res.data.email || normalizedEmail,
            pendingApproval: Boolean(res.data.pendingApproval),
            justRegistered: true
          }
        });
        return;
      }

      setMessage({
        type: 'success',
        text: language === 'am' ? 'መለያዎ በተሳካ ሁኔታ ተፈጥሯል! ወደ መግቢያ በመቀየር ላይ...' : 'Account created successfully! Redirecting to login...'
      });

      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || (language === 'am' ? 'መመዝገብ አልተቻለም' : 'Registration failed')
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-4 relative selection:bg-indigo-500 selection:text-white py-12">
      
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

      <div className="bg-white p-8 sm:p-10 rounded-3xl shadow-2xl w-full max-w-md border border-slate-100 my-8">
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-28 h-16 bg-white border border-slate-200 rounded-2xl mx-auto mb-3 p-2 flex items-center justify-center shadow-md">
            <img
              src="/school-logo.png"
              alt="Wachemo School"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {t('createAccount') || 'Create Account'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            {t('schoolName') || 'Wachemo Community Excellency School'}
          </p>
        </div>

        {/* Google Login Button */}
        <div className="mb-4">
          <GoogleAuthButton
            onError={(msg) => setMessage(msg ? { type: 'error', text: msg } : null)}
            onSuccessMessage={(msg) => setMessage({ type: 'success', text: msg })}
          />
        </div>

        <div className="relative mb-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase font-semibold">
            <span className="px-3 bg-white text-slate-400">{t('or') || 'Or'}</span>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-4 px-4 py-3 rounded-xl text-xs sm:text-sm font-medium ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {t('fullName') || 'Full Name'}
            </label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder={language === 'am' ? 'አበበ ከበደ' : 'John Doe'}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {t('email') || 'Email'}
            </label>
            <EmailInput
              value={form.email}
              onChange={(val) => setForm({ ...form, email: val })}
              placeholder="abel12 (→ abel12@gmail.com)"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition"
            />
          </div>

          {/* Phone (optional) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {language === 'am' ? 'ስልክ ቁጥር (አማራጭ)' : 'Phone Number (Optional)'}
            </label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="0912345678"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition"
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {t('iAmA') || 'I am a...'}
            </label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value, gradeLevel: '' })}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition"
            >
              <option value="student">{language === 'am' ? 'ተማሪ' : 'Student'}</option>
              <option value="parent">{language === 'am' ? 'ወላጅ' : 'Parent'}</option>
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              {language === 'am'
                ? 'የመምህር፣ የአስተዳዳሪ እና የሬጅስትራር መለያዎች በአድሚን ብቻ ይፈጠራሉ።'
                : 'Teacher, Admin, and Registrar accounts are created by school administrators only.'}
            </p>
          </div>

          {/* Grade Level for Student */}
          {form.role === 'student' && (
            <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100">
              <label className="block text-xs font-bold text-indigo-950 uppercase tracking-wider mb-1">
                {t('gradeLevel') || 'Grade Level'}
              </label>
              <input
                type="text"
                placeholder={t('searchGrade') || 'Search grade...'}
                value={gradeSearch}
                onChange={(e) => setGradeSearch(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg mb-2 focus:ring-2 focus:ring-indigo-500 outline-none text-xs"
              />
              <select
                required
                value={form.gradeLevel}
                onChange={(e) => setForm({ ...form, gradeLevel: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-xs font-medium"
              >
                <option value="">{language === 'am' ? '-- ክፍል ይምረጡ --' : '-- Select Grade --'}</option>
                {filteredGrades.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          )}

          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {t('password') || 'Password'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={t('atLeast8Chars') || 'At least 8 characters'}
                className="w-full px-3.5 py-2.5 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition [&::-ms-reveal]:hidden [&::-ms-clear]:hidden [&::-webkit-contacts-auto-fill-button]:hidden"
              />
              <PasswordToggleButton
                visible={showPassword}
                onToggle={() => setShowPassword(!showPassword)}
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {t('confirmNewPassword') || 'Confirm Password'}
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder={language === 'am' ? 'የይለፍ ቃሉን ይድገሙ' : 'Repeat password'}
                className="w-full px-3.5 py-2.5 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition [&::-ms-reveal]:hidden [&::-ms-clear]:hidden [&::-webkit-contacts-auto-fill-button]:hidden"
              />
              <PasswordToggleButton
                visible={showConfirmPassword}
                onToggle={() => setShowConfirmPassword(!showConfirmPassword)}
              />
            </div>
          </div>

          {/* Password Match Indicator */}
          {form.password && form.confirmPassword && (
            <div className="text-xs font-semibold">
              {form.password === form.confirmPassword ? (
                <span className="text-green-600">✅ {t('passwordsMatch') || 'Passwords match'}</span>
              ) : (
                <span className="text-red-600">❌ {t('passwordsDoNotMatch') || 'Passwords do not match'}</span>
              )}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold py-3 rounded-xl transition text-sm shadow-md shadow-indigo-100 hover:shadow-indigo-200 hover:-translate-y-0.5 mt-2"
          >
            {loading ? (language === 'am' ? 'በመመዝገብ ላይ...' : 'Creating account...') : (t('createAccount') || 'Create Account')}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center mt-5 pt-4 border-t border-slate-100">
          <p className="text-sm text-slate-600 font-medium">
            {t('alreadyHaveAccount') || 'Already have an account?'}{' '}
            <Link to="/login" className="text-indigo-600 hover:text-indigo-800 font-bold ml-1">
              {t('login') || 'Login'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
