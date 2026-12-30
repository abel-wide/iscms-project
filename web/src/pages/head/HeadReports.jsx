import { useState, useEffect } from 'react';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import { ChartBarIcon, CalendarIcon } from '../../components/DashboardIcons';

export default function HeadReports() {
  const { t } = useLanguage();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [marks, setMarks] = useState([]);
  const [attendanceSummary, setAttendanceSummary] = useState(null);
  const [finance, setFinance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.allSettled([
      API.get('/classes'),
      API.get('/reports/finance/summary')
    ]).then(([classesRes, financeRes]) => {
      if (classesRes.status === 'fulfilled') {
        const list = classesRes.value.data?.classes || (Array.isArray(classesRes.value.data) ? classesRes.value.data : []);
        setClasses(list);
        if (list.length > 0) setSelectedClass(list[0]._id);
      }
      if (financeRes.status === 'fulfilled') {
        setFinance(financeRes.value.data);
      }
    });
  }, []);

  const fetchClassReport = async () => {
    if (!selectedClass) return;
    setLoading(true);
    setError('');
    try {
      const [gradesRes, attRes] = await Promise.all([
        API.get(`/grades/class/${selectedClass}`),
        API.get(`/reports/attendance/class/${selectedClass}`).catch(() => ({ data: null }))
      ]);
      setMarks(gradesRes.data?.marks || (Array.isArray(gradesRes.data) ? gradesRes.data : []));
      setAttendanceSummary(attRes.data?.summary || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load class report');
      setMarks([]);
      setAttendanceSummary(null);
    } finally {
      setLoading(false);
    }
  };

  // Group marks by subject
  const bySubject = marks.reduce((acc, m) => {
    if (!acc[m.subject]) acc[m.subject] = [];
    acc[m.subject].push(m);
    return acc;
  }, {});

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
            <ChartBarIcon className="w-5 h-5" />
          </span>
          <span>{t('allReports') || 'All Reports'}</span>
        </h2>
        <p className="text-sm text-gray-500 mt-1">{t('reportsSubtitle') || 'Academic performance, attendance, and school finance overview'}</p>
      </div>

      {/* School Finance Snapshot */}
      {finance?.summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <p className="text-xs text-gray-500">{t('totalCollected') || 'Total Collected'}</p>
            <p className="text-xl font-bold text-emerald-600 mt-1">{finance.summary.totalPaid || 0} {t('birr') || 'Birr'}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <p className="text-xs text-gray-500">{t('paidPayments') || 'Paid Payments'}</p>
            <p className="text-xl font-bold text-green-600 mt-1">{finance.summary.paidCount || 0}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <p className="text-xs text-gray-500">{t('pendingPayments') || 'Pending Payments'}</p>
            <p className="text-xl font-bold text-amber-600 mt-1">{finance.summary.pendingCount || 0}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <p className="text-xs text-gray-500">{t('totalPenalties') || 'Total Penalties'}</p>
            <p className="text-xl font-bold text-red-600 mt-1">{finance.summary.totalPenalties || 0} {t('birr') || 'Birr'}</p>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col sm:flex-row gap-3">
        <select
          value={selectedClass}
          onChange={e => setSelectedClass(e.target.value)}
          className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-purple-400 outline-none bg-white"
        >
          <option value="">{t('selectClass') || 'Select a class'}</option>
          {Array.isArray(classes) && classes.map(c => (
            <option key={c._id} value={c._id}>{c.name || c.className} {c.section} ({c.academicYear})</option>
          ))}
        </select>
        <button
          onClick={fetchClassReport}
          disabled={!selectedClass || loading}
          className="bg-purple-600 text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-purple-700 transition disabled:opacity-50"
        >
          {loading ? (t('loading') || 'Loading...') : (t('loadReport') || 'Load Report')}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>
      )}

      {/* Class Attendance Summary */}
      {attendanceSummary && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-indigo-600" />
            {t('classAttendanceSummary') || 'Class Attendance Summary'}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
            <div className="p-3 bg-slate-50 rounded-xl">
              <p className="text-xs text-gray-500">{t('total') || 'Total'}</p>
              <p className="text-lg font-bold text-slate-800">{attendanceSummary.total}</p>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl">
              <p className="text-xs text-emerald-600">{t('present') || 'Present'}</p>
              <p className="text-lg font-bold text-emerald-700">{attendanceSummary.present}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-xl">
              <p className="text-xs text-red-600">{t('absent') || 'Absent'}</p>
              <p className="text-lg font-bold text-red-700">{attendanceSummary.absent}</p>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl">
              <p className="text-xs text-amber-600">{t('late') || 'Late'}</p>
              <p className="text-lg font-bold text-amber-700">{attendanceSummary.late}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-xl">
              <p className="text-xs text-purple-600">{t('rate') || 'Rate'}</p>
              <p className="text-lg font-bold text-purple-700">{attendanceSummary.attendanceRate}</p>
            </div>
          </div>
        </div>
      )}

      {/* Grade Results */}
      {Object.keys(bySubject).length === 0 && !loading && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
          {t('selectClassToLoad') || 'Select a class and click "Load Report" to view grades and attendance.'}
        </div>
      )}

      {Object.entries(bySubject).map(([subject, subjectMarks]) => {
        const avg = (subjectMarks.reduce((s, m) => s + ((m.score / (m.maxScore || 100)) * 100), 0) / subjectMarks.length).toFixed(1);
        return (
          <div key={subject} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800">{subject}</h3>
              <span className={`text-sm font-semibold px-3 py-1 rounded-full ${Number(avg) >= 70 ? 'bg-green-100 text-green-700' : Number(avg) >= 50 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-600'}`}>
                Class Avg: {avg}%
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 text-xs">
                  <tr>
                    <th className="text-left px-3 py-2">Student</th>
                    <th className="text-center px-3 py-2">Type</th>
                    <th className="text-center px-3 py-2">Score</th>
                    <th className="text-center px-3 py-2">%</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {subjectMarks.map(m => (
                    <tr key={m._id} className="hover:bg-gray-50">
                      <td className="px-3 py-2 font-medium text-gray-800">{m.student?.fullName || m.student?.name || 'Unknown'}</td>
                      <td className="px-3 py-2 text-center text-gray-500">{m.assessmentType}</td>
                      <td className="px-3 py-2 text-center font-semibold text-purple-700">{m.score}/{m.maxScore || 100}</td>
                      <td className="px-3 py-2 text-center">
                        <span className={`text-xs font-semibold ${(m.score / (m.maxScore || 100)) * 100 >= 70 ? 'text-green-600' : (m.score / (m.maxScore || 100)) * 100 >= 50 ? 'text-yellow-600' : 'text-red-500'}`}>
                          {((m.score / (m.maxScore || 100)) * 100).toFixed(0)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
