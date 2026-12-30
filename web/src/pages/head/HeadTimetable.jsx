import { useState, useEffect } from 'react';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import { CalendarIcon, DocumentTextIcon } from '../../components/DashboardIcons';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const DAY_KEYS = { Monday: 'monday', Tuesday: 'tuesday', Wednesday: 'wednesday', Thursday: 'thursday', Friday: 'friday' };
const PERIODS = [1, 2, 3, 4, 5, 6];

export default function HeadTimetable() {
  const { t } = useLanguage();
  const [timetable, setTimetable] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    API.get('/classes')
      .then(r => {
        const list = r.data?.classes || (Array.isArray(r.data) ? r.data : []);
        setClasses(list);
        if (list.length > 0) setSelectedClass(list[0]._id);
      })
      .catch(() => setClasses([]));
  }, []);

  const fetchTimetable = async () => {
    if (!selectedClass) return;
    setLoading(true);
    setNotFound(false);
    try {
      const res = await API.get(`/timetable/class/${selectedClass}`);
      setTimetable(res.data?.data || null);
    } catch (err) {
      setTimetable(null);
      if (err.response?.status === 404) setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!selectedClass) return;
    try {
      const response = await API.get(`/timetable/class/${selectedClass}/pdf`, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `timetable_${timetable?.classroom?.className || 'class'}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('PDF download error:', err);
      alert('Could not download timetable PDF.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2.5">
        <span className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
          <CalendarIcon className="w-5 h-5" />
        </span>
        <span>{t('schoolTimetables') || 'School Timetables'}</span>
      </h2>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6 flex flex-col sm:flex-row gap-3">
        <select
          value={selectedClass}
          onChange={e => setSelectedClass(e.target.value)}
          className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-purple-400 outline-none bg-white"
        >
          <option value="">{t('selectClass') || 'Select a class'}</option>
          {Array.isArray(classes) && classes.map(c => (
            <option key={c._id} value={c._id}>{c.name || c.className} ({c.gradeLevel})</option>
          ))}
        </select>
        <button
          onClick={fetchTimetable}
          disabled={!selectedClass || loading}
          className="bg-purple-600 text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-purple-700 transition disabled:opacity-50"
        >
          {loading ? (t('loading') || 'Loading...') : (t('viewTimetable') || 'View Timetable')}
        </button>
        {timetable && (
          <button
            onClick={handleDownloadPDF}
            className="bg-emerald-600 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-emerald-700 transition inline-flex items-center gap-1.5"
          >
            <DocumentTextIcon className="w-4 h-4" />
            {t('downloadPdf') || 'Download PDF'}
          </button>
        )}
      </div>

      {!timetable ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center text-gray-400">
          {notFound
            ? (t('noTimetableGenerated') || 'No timetable has been generated for this class yet.')
            : (t('selectClassAndView') || 'Select a class and click "View Timetable".')}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4">
          <div className="p-4 border-b border-gray-100 bg-purple-50 flex items-center justify-between">
            <h3 className="font-semibold text-purple-800">
              {timetable.classroom?.className || t('timetable') || 'Class Timetable'} — {timetable.academicYear}
            </h3>
            <span className="text-xs text-purple-600 font-medium">
              {t('room') || 'Room'}: {timetable.classroom?.roomNumber || t('mainBlock') || 'Main Block'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="text-left px-4 py-3">{t('day') || 'Day'}</th>
                  {PERIODS.map(p => <th key={p} className="text-center px-3 py-3">{t('periodLabel') || 'Period'} {p}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {DAYS.map(day => {
                  const daySchedule = timetable.schedule?.find(d => d.day === day);
                  return (
                    <tr key={day} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-semibold text-gray-700 whitespace-nowrap">{t(DAY_KEYS[day]) || day}</td>
                      {PERIODS.map(periodNum => {
                        const slot = daySchedule?.slots?.find(s => s.period === periodNum);
                        return (
                          <td key={periodNum} className="px-3 py-3 text-center">
                            {slot ? (
                              <div className="bg-purple-50/60 p-2 rounded-lg border border-purple-100">
                                <p className="font-medium text-gray-800">{slot.subject}</p>
                                <p className="text-xs text-gray-500">{slot.teacher?.fullName || t('teacherAssigned') || 'Teacher Assigned'}</p>
                              </div>
                            ) : (
                              <span className="text-gray-300">{t('free') || 'Free'}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
