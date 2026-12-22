import { useState, useEffect } from 'react';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import { TrendingUpIcon } from '../../components/DashboardIcons';

export default function HeadTeacherPerformance() {
  const { t } = useLanguage();
  const [performance, setPerformance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/reports/teacher/performance')
      .then(r => setPerformance(r.data?.performance || []))
      .catch(() => setPerformance([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-64">
      <div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2.5">
        <span className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
          <TrendingUpIcon className="w-5 h-5" />
        </span>
        <span>{t('teacherPerformance') || 'Teacher Performance'}</span>
      </h2>
      <p className="text-gray-500 text-sm mb-6">{t('teacherPerformanceSubtitle') || 'Overview of teacher activity across classes, attendance, grades, and resources'}</p>

      {performance.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
          {t('noTeacherPerformance') || 'No teacher performance data available.'}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="always-scrollbar-x pb-1">
            <table className="w-full text-sm min-w-[620px]">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="text-left px-5 py-3">#</th>
                  <th className="text-left px-5 py-3">{t('teacher') || 'Teacher'}</th>
                  <th className="text-center px-5 py-3">{t('classes') || 'Classes'}</th>
                  <th className="text-center px-5 py-3">{t('attendanceMarked') || 'Attendance Marked'}</th>
                  <th className="text-center px-5 py-3">{t('marksEntered') || 'Marks Entered'}</th>
                  <th className="text-center px-5 py-3">{t('resourcesUploaded') || 'Resources Uploaded'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {performance.map((item, idx) => (
                  <tr key={item.teacher?.id || idx} className="hover:bg-gray-50 transition">
                    <td className="px-5 py-3 text-gray-400">{idx + 1}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold text-sm">
                          {(item.teacher?.name || 'T').charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{item.teacher?.name}</p>
                          <p className="text-xs text-gray-500">{item.teacher?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-center font-semibold text-gray-700">{item.classesAsHomeroom}</td>
                    <td className="px-5 py-3 text-center font-semibold text-emerald-600">{item.attendanceMarked}</td>
                    <td className="px-5 py-3 text-center font-semibold text-indigo-600">{item.marksEntered}</td>
                    <td className="px-5 py-3 text-center font-semibold text-amber-600">{item.resourcesUploaded}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
