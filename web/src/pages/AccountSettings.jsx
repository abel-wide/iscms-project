import { useEffect, useState } from 'react';
import API from '../services/api';
import { useAuth } from '../context/useAuth';
import { useLanguage } from '../context/useLanguage';
import EmailInput, { normalizeEmailInput } from '../components/EmailInput';
import PasswordToggleButton from '../components/PasswordToggleButton';
import { GRADES, validatePassword } from '../utils/passwordValidation';
import { UserCircleIcon, AcademicCapIcon, ShieldCheckIcon } from '../components/DashboardIcons';

export default function AccountSettings() {
  const { user, updateUser } = useAuth();
  const { t, language } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    subject: '',
    gradeLevel: '',
    role: user?.role || '',
    authProvider: 'local',
    createdAt: null
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      try {
        const res = await API.get('/auth/me');
        const u = res.data.user;
        if (!cancelled && u) {
          setProfile({
            fullName: u.fullName || '',
            email: u.email || '',
            phone: u.phone || '',
            address: u.address || '',
            subject: u.subject || '',
            gradeLevel: u.gradeLevel || '',
            role: u.role || user?.role || '',
            authProvider: u.authProvider || 'local',
            createdAt: u.createdAt || null
          });
        }
      } catch (err) {
        if (!cancelled) {
          setMessage({
            type: 'error',
            text:
              err.response?.data?.message ||
              (language === 'am' ? 'መገለጫዎን ማምጣት አልተቻለም' : 'Failed to load profile')
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [user?.role, language]);

  const roleLabels = {
    admin: t('admin') || 'Admin',
    teacher: t('teacher') || 'Teacher',
    student: t('student') || 'Student',
    parent: t('parents') || 'Parent',
    registrar: t('registrar') || 'Registrar',
    head: t('departmentHead') || 'School Principal'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    const normalizedEmail = normalizeEmailInput(profile.email);
    if (!profile.fullName.trim()) {
      setMessage({
        type: 'error',
        text: language === 'am' ? 'ሙሉ ስም ባዶ መሆን አይችልም' : 'Full name is required'
      });
      return;
    }

    const payload = {
      fullName: profile.fullName.trim(),
      email: normalizedEmail,
      phone: profile.phone.trim(),
      address: profile.address.trim()
    };

    if (profile.role === 'teacher') {
      payload.subject = profile.subject.trim();
    }
    if (profile.role === 'student' && profile.gradeLevel) {
      payload.gradeLevel = profile.gradeLevel;
    }

    if (passwords.newPassword || passwords.confirmPassword || passwords.currentPassword) {
      if (!passwords.currentPassword) {
        setMessage({
          type: 'error',
          text:
            language === 'am'
              ? 'የይለፍ ቃል ለመቀየር እባክዎ የአሁኑን የይለፍ ቃል ያስገቡ'
              : 'Please enter your current password to change your password'
        });
        return;
      }
      if (passwords.newPassword !== passwords.confirmPassword) {
        setMessage({
          type: 'error',
          text: t('passwordsDoNotMatch') || 'Passwords do not match'
        });
        return;
      }
      const passwordErrors = validatePassword(passwords.newPassword, language);
      if (passwordErrors.length > 0) {
        setMessage({ type: 'error', text: passwordErrors.join(', ') });
        return;
      }
      payload.currentPassword = passwords.currentPassword;
      payload.newPassword = passwords.newPassword;
    }

    setSaving(true);
    try {
      const res = await API.put('/auth/me', payload);
      const updated = res.data.user;

      updateUser({
        ...user,
        name: updated.name || updated.fullName,
        fullName: updated.fullName,
        email: updated.email,
        gradeLevel: updated.gradeLevel,
        phone: updated.phone,
        subject: updated.subject,
        address: updated.address
      });

      setProfile((prev) => ({
        ...prev,
        fullName: updated.fullName,
        email: updated.email,
        phone: updated.phone || '',
        address: updated.address || '',
        subject: updated.subject || '',
        gradeLevel: updated.gradeLevel || ''
      }));

      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setMessage({
        type: 'success',
        text:
          language === 'am'
            ? 'የመለያ መረጃዎ በተሳካ ሁኔታ ተዘምኗል!'
            : 'Your account has been updated successfully!'
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text:
          err.response?.data?.message ||
          (language === 'am' ? 'መለያውን ማዘመን አልተቻለም' : 'Failed to update account')
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500">{t('loading') || 'Loading...'}</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-extrabold text-2xl border border-indigo-100 shrink-0">
          {(profile.fullName || 'U').charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 text-center sm:text-left min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
            {t('myAccount') || 'My Account'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t('myAccountSubtitle') || 'Update your personal information, email, phone, and password'}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2 justify-center sm:justify-start">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 capitalize">
              <ShieldCheckIcon className="w-3.5 h-3.5" />
              <span>{roleLabels[profile.role] || profile.role}</span>
            </span>
            {profile.gradeLevel && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                <AcademicCapIcon className="w-3.5 h-3.5" />
                <span>{profile.gradeLevel}</span>
              </span>
            )}
            {profile.createdAt && (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                {t('joined') || 'Joined'}: {new Date(profile.createdAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {message && (
        <div
          className={`px-4 py-3 rounded-xl text-xs sm:text-sm font-medium border ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Profile Details */}
        <section className="bg-white rounded-2xl shadow-xs border border-slate-100 p-5 sm:p-6 space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <UserCircleIcon className="w-5 h-5 text-indigo-600" />
            <span>{t('personalInfo') || 'Personal Information'}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {t('fullName') || 'Full Name'}
              </label>
              <input
                type="text"
                required
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {t('email') || 'Email'}
              </label>
              <EmailInput
                value={profile.email}
                onChange={(val) => setProfile({ ...profile, email: val })}
                placeholder="abel12 (→ @gmail.com)"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {t('phone') || 'Phone Number'}
              </label>
              <input
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="+251 9XX XXX XXX"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {t('addressLabel') || 'Address'}
              </label>
              <input
                type="text"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                placeholder={language === 'am' ? 'ሆሳዕና / አድራሻ' : 'City / Sub-city'}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
              />
            </div>

            {profile.role === 'teacher' && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {t('subject') || 'Subject / Specialization'}
                </label>
                <input
                  type="text"
                  value={profile.subject}
                  onChange={(e) => setProfile({ ...profile, subject: e.target.value })}
                  placeholder={language === 'am' ? 'ለምሳሌ፡ ሂሳብ፣ እንግሊዝኛ' : 'e.g., Mathematics, English'}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                />
              </div>
            )}

            {profile.role === 'student' && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  {t('gradeLevel') || 'Grade Level'}
                </label>
                <select
                  value={profile.gradeLevel}
                  onChange={(e) => setProfile({ ...profile, gradeLevel: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </section>

        {/* Change Password Section */}
        <section className="bg-white rounded-2xl shadow-xs border border-slate-100 p-5 sm:p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base sm:text-lg font-bold text-slate-800">
              {t('changePassword') || 'Change Password'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('leavePasswordBlank') || 'Leave blank if you do not want to change your current password.'}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              {t('currentPassword') || 'Current Password'}
            </label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
              />
              <PasswordToggleButton visible={showCurrent} onToggle={() => setShowCurrent((v) => !v)} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {t('newPassword') || 'New Password'}
              </label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                  placeholder={t('atLeast8Chars') || 'At least 8 characters'}
                  className="w-full px-3.5 py-2.5 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                />
                <PasswordToggleButton visible={showNew} onToggle={() => setShowNew((v) => !v)} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                {t('confirmNewPassword') || 'Confirm New Password'}
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                  placeholder={language === 'am' ? 'አዲሱን የይለፍ ቃል ይድገሙ' : 'Repeat new password'}
                  className="w-full px-3.5 py-2.5 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm [&::-ms-reveal]:hidden [&::-ms-clear]:hidden"
                />
                <PasswordToggleButton visible={showConfirm} onToggle={() => setShowConfirm((v) => !v)} />
              </div>
            </div>
          </div>

          {passwords.newPassword && passwords.confirmPassword && (
            <div className="text-xs font-semibold">
              {passwords.newPassword === passwords.confirmPassword ? (
                <span className="text-emerald-600">✓ {t('passwordsMatch') || 'Passwords match'}</span>
              ) : (
                <span className="text-red-600">✕ {t('passwordsDoNotMatch') || 'Passwords do not match'}</span>
              )}
            </div>
          )}

          <p className="text-[11px] text-slate-400">
            {t('passwordStrength')}
          </p>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-7 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold rounded-xl transition text-sm shadow-md shadow-indigo-100"
          >
            {saving ? (t('saving') || 'Saving...') : (t('saveChanges') || 'Save Changes')}
          </button>
        </div>
      </form>
    </div>
  );
}
