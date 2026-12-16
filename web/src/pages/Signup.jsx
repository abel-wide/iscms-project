import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useLanguage } from '../context/useLanguage';

export default function Signup() {
  const navigate = useNavigate();
  const { t, language, toggleLanguage } = useLanguage();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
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

  // Password validation
  const validatePassword = (password) => {
    const errors = [];
    if (password.length < 8) {
      errors.push(language === 'am' ? 'ቢያንስ 8 ፊደላት' : 'At least 8 characters');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push(language === 'am' ? 'ቢያንስ አንድ ትልቅ ፊደል (A-Z)' : 'At least one uppercase letter (A-Z)');
    }
    if (!/[a-z]/.test(password)) {
      errors.push(language === 'am' ? 'ቢያንስ አንድ ትንሽ ፊደል (a-z)' : 'At least one lowercase letter (a-z)');
    }
    if (!/[0-9]/.test(password)) {
      errors.push(language === 'am' ? 'ቢያንስ አንድ ቁጥር (0-9)' : 'At least one number (0-9)');
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push(language === 'am' ? 'ቢያንስ አንድ ልዩ ምልክት (!@#$%^&*)' : 'At least one special character (!@#$%^&*)');
    }
    return errors;
  };

  const grades = [
    'KG', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 
    'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8'
  ];

  const filteredGrades = grades.filter(g => 
    g.toLowerCase().includes(gradeSearch.toLowerCase())
  );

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

    const passwordErrors = validatePassword(form.password);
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

    try {
      await API.post('/auth/register', {
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        role: form.role,
        gradeLevel: form.role === 'student' ? form.gradeLevel : undefined
      });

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

  const handleGoogleLogin = () => {
    alert(language === 'am' ? 'በGoogle መግባት በቅርቡ ይጀምራል!' : 'Google Sign-In will be implemented soon!');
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
        <button
          onClick={handleGoogleLogin}
          type="button"
          className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2.5 rounded-xl transition mb-4 shadow-xs text-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          {t('continueWithGoogle') || 'Continue with Google'}
        </button>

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
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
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
              <option value="teacher">{language === 'am' ? 'መምህር' : 'Teacher'}</option>
              <option value="parent">{language === 'am' ? 'ወላጅ' : 'Parent'}</option>
            </select>
            <p className="text-[11px] text-slate-500 mt-1">
              {language === 'am' ? 'የአስተዳዳሪ እና ሬጅስትራር መለያዎች በአድሚን ብቻ ይፈጠራሉ።' : 'Admin and Registrar accounts are created by administrators.'}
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
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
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
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
              >
                {showConfirmPassword ? '🙈' : '👁️'}
              </button>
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
