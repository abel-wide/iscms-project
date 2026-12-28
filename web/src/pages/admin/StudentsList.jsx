import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';

export default function StudentsList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t, language } = useLanguage();
  const isAm = language === 'am';

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await API.get('/users?role=student');
        setStudents(res.data);
      } catch (err) {
        console.error('Error fetching students:', err);
        setError(isAm ? 'ተማሪዎችን ማምጣት አልተቻለም።' : 'Failed to load students.');
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, [isAm]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{t('studentsList')}</h1>
          <p className="text-sm text-slate-500">
            {isAm ? 'በትምህርት ቤቱ የተመዘገቡ ተማሪዎችን እዚህ ማየት ይችላሉ።' : 'View all students enrolled in the school.'}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="always-scrollbar-x pb-1">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-sm">
                <th className="p-4 font-semibold whitespace-nowrap">{t('name')}</th>
                <th className="p-4 font-semibold whitespace-nowrap">{t('email')}</th>
                <th className="p-4 font-semibold whitespace-nowrap">{t('class')}</th>
                <th className="p-4 font-semibold whitespace-nowrap">{t('status')}</th>
                <th className="p-4 font-semibold text-right whitespace-nowrap">{t('action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.length > 0 ? (
                students.map((student) => (
                  <tr key={student._id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                          {(student.fullName || student.name || 'S').charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-800">{student.fullName || student.name || t('notRecorded')}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 whitespace-nowrap">{student.email}</td>
                    <td className="p-4 text-slate-600 whitespace-nowrap">{student.gradeLevel || student.className || t('notAssigned')}</td>
                    <td className="p-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${student.isActive !== false ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {student.isActive !== false ? t('active') : t('pending')}
                      </span>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <Link to={`/admin/students/${student._id}`} className="text-indigo-600 hover:text-indigo-800 font-medium text-sm">
                        {t('viewDetails')}
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500">
                    {isAm ? 'ምንም ተማሪ አልተገኘም።' : 'No students found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}