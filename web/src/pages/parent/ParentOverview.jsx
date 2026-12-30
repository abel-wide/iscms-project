import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; // 👈 ለመሄድ የሚያገለግል
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import CompactStatCard from '../../components/CompactStatCard';
import {
  ChartBarIcon,
  CalendarIcon,
  CurrencyIcon,
  AlertTriangleIcon,
  DocumentTextIcon,
  MegaphoneIcon,
  ChatBubbleIcon,
  UsersIcon,
} from '../../components/DashboardIcons';

export default function ParentOverview() {
  const { t, language } = useLanguage();
  const isAm = language === 'am';
  const navigate = useNavigate(); // 👈 ለመሄድ የሚያገለግል
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [childData, setChildData] = useState({
    grades: null,
    attendance: null,
    payments: null
  });
  const [recentNotifications, setRecentNotifications] = useState([]);
  const [policy, setPolicy] = useState(null);
  const [showPolicy, setShowPolicy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchChildren = async () => {
      try {
        const [res, rulesRes] = await Promise.all([
          API.get('/auth/my-children'),
          API.get('/payments/school-rules').catch(() => ({ data: { policy: null } }))
        ]);
        if (!cancelled) {
          const kids = res.data.children || [];
          setChildren(kids);
          if (kids.length > 0) setSelectedChild(kids[0]);
          if (rulesRes.data?.policy?.isPublishedToParents) {
            setPolicy(rulesRes.data.policy);
          }
        }
      } catch (err) {
        console.error('Failed to load children:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchChildren();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!selectedChild) return;
    let cancelled = false;

    const fetchChildData = async () => {
      try {
        const [gradesRes, attRes, payRes, notifRes] = await Promise.all([
          API.get(`/grades/student/${selectedChild._id}`).catch(() => ({ data: null })),
          API.get(`/attendance/student/${selectedChild._id}`).catch(() => ({ data: null })),
          API.get(`/payments/student/${selectedChild._id}`).catch(() => ({ data: null })),
          API.get('/notifications/my?limit=4').catch(() => ({ data: { notifications: [] } }))
        ]);

        if (!cancelled) {
          setChildData({
            grades: gradesRes.data,
            attendance: attRes.data,
            payments: payRes.data
          });
          setRecentNotifications(notifRes.data?.notifications || []);
        }
      } catch (err) {
        console.error('Failed to load child data:', err);
      }
    };

    fetchChildData();
    return () => { cancelled = true; };
  }, [selectedChild]);

  if (loading) return <div className="text-center py-12 text-gray-500">{t('loading')}</div>;

  if (children.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">{t('parentDashboard') || 'Parent Dashboard'}</h1>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
            <UsersIcon className="w-7 h-7" />
          </div>
          <p className="text-amber-800 font-bold text-lg mb-2">{t('noChildrenLinked') || 'No children linked to your account'}</p>
          <p className="text-sm text-amber-700">
            {t('contactAdminLinkChild') || "Please contact the school administrator to link your child's account."}
          </p>
        </div>
      </div>
    );
  }

  const overallAvg = childData.grades?.subjectSummary?.length
    ? Math.round(
        (childData.grades.subjectSummary.reduce((sum, s) => sum + s.average, 0) /
          childData.grades.subjectSummary.length) * 100
      ) / 100
    : 0;

  const attendanceRate = childData.attendance?.summary?.attendanceRate || '0%';
  const totalPaid = childData.payments?.summary?.totalPaid || 0;
  const totalPenalty = childData.payments?.summary?.totalPenalty || 0;

  return (
    <div className="max-w-7xl mx-auto space-y-4 sm:space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">{t('parentDashboard') || 'Parent Dashboard'}</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
          {t('parentOverviewSubtitle') || "Overview of your child's academic progress"}
        </p>
      </div>

      {/* Child Selector & Info Card */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-4 sm:p-5 flex flex-col md:flex-row items-center gap-4">
        <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-sm shrink-0">
          {selectedChild?.fullName?.charAt(0) || '?'}
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-lg sm:text-xl font-bold text-gray-800">{selectedChild?.fullName}</h2>
          <p className="text-xs sm:text-sm text-gray-500">{selectedChild?.email}</p>
          <div className="mt-2 flex flex-wrap gap-2 justify-center md:justify-start">
            <button
              onClick={() => navigate('/parent/chat')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-xl transition shadow-xs"
            >
              <ChatBubbleIcon className="w-4 h-4" />
              <span>{t('chatWithTeacher') || 'Chat with Teacher'}</span>
            </button>
          </div>
        </div>

        {children.length > 1 && (
          <div className="w-full md:w-auto">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 text-center md:text-left">
              {t('selectChild') || 'Select Child'}
            </label>
            <select
              value={selectedChild?._id || ''}
              onChange={(e) => {
                const c = children.find((k) => k._id === e.target.value);
                setSelectedChild(c);
              }}
              className="w-full md:w-48 px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50 font-medium text-sm text-gray-700"
            >
              {children.map((c) => (
                <option key={c._id} value={c._id}>{c.fullName}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Compact 3-Column Stats Grid */}
      <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
        <CompactStatCard
          title={t('overallAverage') || 'Overall Average'}
          value={`${overallAvg}%`}
          iconBg="bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"
          icon={<ChartBarIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
          onClick={() => navigate('/parent/grades')}
        />
        <CompactStatCard
          title={t('attendanceRate') || 'Attendance Rate'}
          value={attendanceRate}
          iconBg="bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white"
          icon={<CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
          onClick={() => navigate('/parent/attendance')}
        />
        <CompactStatCard
          title={t('totalPaid') || 'Total Paid'}
          value={`${totalPaid} ${t('birr') || 'Birr'}`}
          iconBg="bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white"
          icon={<CurrencyIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
          onClick={() => navigate('/parent/history')}
        />
        <CompactStatCard
          title={t('penalties') || 'Penalties'}
          value={`${totalPenalty} ${t('birr') || 'Birr'}`}
          iconBg="bg-red-50 text-red-600 group-hover:bg-red-600 group-hover:text-white"
          icon={<AlertTriangleIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
          onClick={() => navigate('/parent/history')}
        />
      </div>

      {/* Summary Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Grades */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <DocumentTextIcon className="w-5 h-5 text-indigo-600" />
            <span>{t('recentGrades') || 'Recent Grades'}</span>
          </h3>
          {childData.grades?.subjectSummary?.length > 0 ? (
            <ul className="space-y-3">
              {childData.grades.subjectSummary.slice(0, 5).map((s) => (
                <li key={s.subject} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">{s.subject}</span>
                  <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                    {s.average}%
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-8 text-gray-500 text-sm italic">
              {t('noGradesYet') || 'No grades yet'}
            </div>
          )}
        </section>

        {/* Recent Payments */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <CurrencyIcon className="w-5 h-5 text-emerald-600" />
            <span>{t('recentPayments') || 'Recent Payments'}</span>
          </h3>
          {childData.payments?.payments?.length > 0 ? (
            <ul className="space-y-3">
              {childData.payments.payments.slice(0, 5).map((p) => (
                <li key={p._id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <span className="text-sm font-medium text-gray-700">{p.periodLabel || 'Payment'}</span>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                    p.status === 'paid' ? 'bg-emerald-100 text-emerald-700' :
                    p.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                    p.status === 'overdue' ? 'bg-orange-100 text-orange-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {t(p.status) || p.status}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-8 text-gray-500 text-sm italic">
              {t('noPaymentsYet') || 'No payments yet'}
            </div>
          )}
        </section>

        {/* Recent Notifications / School Updates */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <MegaphoneIcon className="w-5 h-5 text-purple-600" />
              <span>{t('notifications') || 'Notifications & Updates'}</span>
            </h3>
            <button
              onClick={() => navigate('/parent/notifications')}
              className="text-xs font-semibold text-purple-600 hover:text-purple-700 bg-purple-50 px-3 py-1.5 rounded-lg transition"
            >
              {t('viewAll') || 'View All'} →
            </button>
          </div>
          {recentNotifications.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recentNotifications.map((n) => (
                <div
                  key={n._id}
                  onClick={() => navigate('/parent/notifications')}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    !n.isRead ? 'bg-purple-50/60 border-purple-200 hover:bg-purple-50' : 'bg-slate-50 border-slate-200/70 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-sm ${!n.isRead ? 'font-bold text-purple-950' : 'font-medium text-slate-700'}`}>
                      {n.title}
                    </p>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{n.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-400 text-sm italic">
              {t('noNotifications') || 'No notifications yet'}
            </div>
          )}
        </section>
      </div>

      {/* School Rules & Payment Business Rule Notice */}
      {policy && (
        <section className="bg-amber-50/90 border border-amber-200 rounded-2xl overflow-hidden shadow-xs">
          <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 bg-amber-100/70">
            <h3 className="text-sm sm:text-base font-bold text-amber-950 flex items-center gap-2">
              <DocumentTextIcon className="w-5 h-5 text-amber-700 shrink-0" />
              <span>
                {isAm
                  ? 'የትምህርት ቤታችን ህግና ደንብ እንዲሁም የወርሃዊ ክፍያ ስርዓት'
                  : 'School Rules, Regulations & Monthly Payment System'}
              </span>
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/parent/payments')}
                className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition"
              >
                {isAm ? 'ክፍያ ይፈጽሙ' : 'Go to Payments'}
              </button>
              <button
                type="button"
                onClick={() => setShowPolicy(!showPolicy)}
                className="text-xs font-semibold text-amber-900 bg-white/80 hover:bg-white border border-amber-300 px-3 py-1.5 rounded-lg transition"
              >
                {showPolicy ? (isAm ? 'ደብቅ ▲' : 'Hide ▲') : (isAm ? 'ሙሉውን ያንብቡ ▼' : 'Read Full Notice ▼')}
              </button>
            </div>
          </div>
          {showPolicy && (
            <div className="p-5 text-xs sm:text-sm text-amber-950 whitespace-pre-line leading-relaxed">
              {isAm ? policy.policyAm : policy.policyEn}
            </div>
          )}
        </section>
      )}
    </div>
  );
}