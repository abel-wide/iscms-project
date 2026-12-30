import { useEffect, useState } from 'react';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import { ChartBarIcon, CurrencyIcon, AcademicCapIcon } from '../../components/DashboardIcons';

export default function Reports() {
  const { t, language } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [finance, setFinance] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchAll = async () => {
      try {
        const [dashboardRes, financeRes, teachersRes] = await Promise.all([
          API.get('/reports/dashboard'),
          API.get('/reports/finance/summary'),
          API.get('/reports/teacher/performance')
        ]);

        if (!cancelled) {
          setDashboard(dashboardRes.data);
          setFinance(financeRes.data);
          setTeachers(teachersRes.data.performance || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Failed to load reports');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <div className="text-center py-12 text-gray-500">{t('loading') || 'Loading reports...'}</div>;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">{t('reports') || 'Reports & Analytics'}</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          {t('reportsSubtitle') || 'Overview of school-wide performance metrics'}
        </p>
      </div>

      {/* Overview Section */}
      <section className="mb-6">
        <h2 className="text-base sm:text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
          <ChartBarIcon className="w-5 h-5 text-indigo-600" />
          {t('overview') || 'Overview'}
        </h2>
        <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
          <MetricCard
            title={t('totalUsers') || 'Total Users'}
            value={dashboard?.users?.total}
            subtitle={`${dashboard?.users?.students || 0} ${t('students')}, ${dashboard?.users?.teachers || 0} ${t('teachers')}`}
            color="blue"
          />
          <MetricCard
            title={t('classes') || 'Classes'}
            value={dashboard?.academics?.classes}
            subtitle={t('activeClasses') || 'Active classes'}
            color="green"
          />
          <MetricCard
            title={t('attendanceRecords') || 'Attendance Records'}
            value={dashboard?.academics?.attendanceRecords}
            subtitle={`${dashboard?.academics?.todayAttendance || 0} ${language === 'am' ? 'ዛሬ' : 'today'}`}
            color="indigo"
          />
          <MetricCard
            title={t('marksEntered') || 'Marks Entered'}
            value={dashboard?.academics?.marksEntered}
            subtitle={`${dashboard?.academics?.resourcesUploaded || 0} ${t('resources') || 'resources'}`}
            color="purple"
          />
        </div>
      </section>

      {/* Finance Section */}
      <section className="mb-6">
        <h2 className="text-base sm:text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
          <CurrencyIcon className="w-5 h-5 text-emerald-600" />
          {language === 'am' ? 'ፋይናንስ' : 'Finance'}
        </h2>
        <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
          <MetricCard
            title={t('totalCollected') || 'Total Collected'}
            value={`${finance?.summary?.totalPaid || 0} ${t('birr') || 'Birr'}`}
            subtitle={t('allPaymentRecords') || 'All payments'}
            color="emerald"
          />
          <MetricCard
            title={t('paid') || 'Paid'}
            value={finance?.summary?.paidCount || 0}
            subtitle={t('paidPayments') || 'Completed'}
            color="green"
          />
          <MetricCard
            title={t('pending') || 'Pending'}
            value={finance?.summary?.pendingCount || 0}
            subtitle={t('pendingPayments') || 'Awaiting payment'}
            color="yellow"
          />
          <MetricCard
            title={t('penalties') || 'Penalties'}
            value={`${finance?.summary?.totalPenalties || 0} ${t('birr') || 'Birr'}`}
            subtitle={t('totalPenalties') || 'Late fees'}
            color="red"
          />
        </div>
      </section>

      {/* Teacher Performance Section */}
      <section>
        <h2 className="text-base sm:text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
          <AcademicCapIcon className="w-5 h-5 text-purple-600" />
          {t('teacherPerformance') || 'Teacher Performance'}
        </h2>
        {teachers.length === 0 ? (
          <div className="text-gray-500 text-center py-6 bg-gray-50 rounded-lg">
            {t('noTeacherActivity') || 'No teacher activity recorded yet.'}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="always-scrollbar-x pb-1">
              <table className="w-full min-w-[600px]">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      {t('teacher') || 'Teacher'}
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      {t('classes') || 'Classes'}
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      {t('attendance') || 'Attendance'}
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      {t('marks') || 'Marks'}
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      {t('resources') || 'Resources'}
                    </th>
                  </tr>
                </thead>
              <tbody>
                {teachers.map((t) => (
                  <tr key={t.teacher.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium text-gray-800">{t.teacher.name}</div>
                      <div className="text-xs text-gray-500">{t.teacher.email}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-center">{t.classesAsHomeroom}</td>
                    <td className="px-4 py-3 text-sm text-center">{t.attendanceMarked}</td>
                    <td className="px-4 py-3 text-sm text-center">{t.marksEntered}</td>
                    <td className="px-4 py-3 text-sm text-center">{t.resourcesUploaded}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function MetricCard({ title, value, subtitle, color }) {
  const colors = {
    blue: 'border-l-blue-500',
    green: 'border-l-green-500',
    indigo: 'border-l-indigo-500',
    purple: 'border-l-purple-500',
    emerald: 'border-l-emerald-500',
    yellow: 'border-l-yellow-500',
    red: 'border-l-red-500'
  };

  return (
    <div className={`bg-white rounded-xl shadow-xs p-2.5 sm:p-4 border border-slate-100 border-l-4 ${colors[color] || 'border-l-gray-500'}`}>
      <div className="text-[10px] sm:text-xs font-semibold text-gray-500 mb-1 leading-tight line-clamp-2">{title}</div>
      <div className="text-base sm:text-2xl font-bold text-gray-800 truncate">{value ?? 0}</div>
      {subtitle && <div className="text-[10px] sm:text-xs text-gray-400 mt-1 truncate">{subtitle}</div>}
    </div>
  );
}