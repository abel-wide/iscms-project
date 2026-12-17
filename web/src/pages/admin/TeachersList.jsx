import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';

export default function TeachersList() {
  const { t } = useLanguage();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        // 👇 ልክ እንደ ተማሪዎቹ ሮሉን 'teacher' በማድረግ እናመጣለን
        const res = await API.get('/users?role=teacher'); 
        setTeachers(res.data);
      } catch (err) {
        console.error("Error fetching teachers:", err);
        setError('መምህራንን ማምጣት አልተቻለም። እባክህ የኤፒአይ አድራሻውን አረጋግጥ።');
      } finally {
        setLoading(false);
      }
    };

    fetchTeachers();
  }, []);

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
          <h1 className="text-2xl font-bold text-slate-800">የመምህራን ዝርዝር</h1>
          <p className="text-sm text-slate-500">በትምህርት ቤቱ የሚያስተምሩ መምህራንን እዚህ ማየት ይችላሉ።</p>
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
                <th className="p-4 font-semibold whitespace-nowrap">ስም (Name)</th>
                <th className="p-4 font-semibold whitespace-nowrap">ኢሜይል (Email)</th>
                <th className="p-4 font-semibold whitespace-nowrap">ልዩ ሙያ (Subject)</th>
                <th className="p-4 font-semibold whitespace-nowrap">ሁኔታ (Status)</th>
                <th className="p-4 font-semibold text-right whitespace-nowrap">ተግባር (Action)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teachers.length > 0 ? (
                teachers.map((teacher) => (
                  <tr key={teacher._id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold shrink-0">
                          {(teacher.fullName || teacher.name || 'T').charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-800">{teacher.fullName || teacher.name || 'Not Recorded'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-slate-600 whitespace-nowrap">{teacher.email}</td>
                    <td className="p-4 text-slate-600 whitespace-nowrap">{teacher.subject || 'አልተመዘገበም'}</td>
                    <td className="p-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                        {teacher.isActive !== false ? (t('active') || 'Active') : (t('inactive') || 'Inactive')}
                      </span>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <Link to={`/admin/teachers/${teacher._id}`} className="text-indigo-600 hover:text-indigo-800 font-medium text-sm">
                        ዝርዝር ይመልከቱ
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-500">
                    ምንም መምህር አልተገኘም።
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