import { useState, useEffect } from 'react';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import {
  CalendarIcon,
  BoltIcon,
  CogIcon,
  DocumentTextIcon,
  UsersIcon,
} from '../../components/DashboardIcons';

const STANDARD_PERIODS = [
  { period: 1, time: '08:30 - 09:15' },
  { period: 2, time: '09:20 - 10:05' },
  { period: 3, time: '10:25 - 11:10' },
  { period: 4, time: '11:15 - 12:00' },
  { period: 5, time: '01:00 - 01:45' },
  { period: 6, time: '01:50 - 02:35' }
];

const DAYS = [
  { en: 'Monday', am: 'ሰኞ' },
  { en: 'Tuesday', am: 'ማክሰኞ' },
  { en: 'Wednesday', am: 'ረቡዕ' },
  { en: 'Thursday', am: 'ሐሙስ' },
  { en: 'Friday', am: 'አርብ' }
];

export default function TimetableManagement() {
  const { t, language } = useLanguage();
  const isAm = language === 'am';

  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Load classrooms
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await API.get('/classes');
        const rawList = res.data?.classes || res.data?.data || res.data || [];
        const list = Array.isArray(rawList) ? rawList : [];
        setClasses(list);
        if (list.length > 0) {
          setSelectedClassId(list[0]._id);
        }
      } catch (err) {
        console.error('Error fetching classes:', err);
        setClasses([]);
      }
    };
    fetchClasses();
  }, []);

  // Fetch timetable whenever selectedClassId changes
  useEffect(() => {
    if (!selectedClassId) return;

    const fetchTimetable = async () => {
      setLoading(true);
      setError('');
      setMessage('');
      try {
        const res = await API.get(`/timetable/class/${selectedClassId}`);
        if (res.data?.success) {
          setTimetable(res.data.data);
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setTimetable(null);
        } else {
          setError(isAm ? 'ለዚህ ክፍል የክፍለ-ጊዜ ሰሌዳ ማምጣት አልተቻለም' : 'Failed to load timetable for this class');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchTimetable();
  }, [selectedClassId, isAm]);

  // Auto-generate timetable
  const handleAutoGenerate = async () => {
    if (!selectedClassId || generating) return;
    setGenerating(true);
    setError('');
    setMessage('');

    try {
      const res = await API.post(`/timetable/generate/${selectedClassId}`);
      if (res.data?.success) {
        setTimetable(res.data.data);
        setMessage(
          isAm
            ? '✨ ግጭት የሌለው ሳምንታዊ የክፍለ-ጊዜ ሰሌዳ በተሳካ ሁኔታ ተፈጥሯል!'
            : '✨ Balanced, clash-free timetable generated successfully!'
        );
      }
    } catch (err) {
      console.error('Error generating timetable:', err);
      setError(
        err.response?.data?.message ||
          (isAm ? 'የክፍለ-ጊዜ ሰሌዳውን በራስ-ሰር መፍጠር አልተቻለም' : 'Failed to auto-generate timetable')
      );
    } finally {
      setGenerating(false);
    }
  };

  const selectedClass = Array.isArray(classes) ? classes.find((c) => c._id === selectedClassId) : null;

  // Download PDF
  const handleDownloadPDF = async () => {
    if (!selectedClassId) return;
    try {
      const response = await API.get(`/timetable/class/${selectedClassId}/pdf`, {
        responseType: 'blob'
      });
      const contentType = response.headers['content-type'] || '';
      if (contentType.includes('application/json')) {
        const text = await response.data.text();
        const json = JSON.parse(text);
        throw new Error(json.message || 'PDF generation failed');
      }
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `timetable_${selectedClass?.className || 'class'}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      alert(isAm ? 'የክፍለ-ጊዜ ሰሌዳ PDF ማውረድ አልተቻለም።' : 'Could not download timetable PDF.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-indigo-600" />
              {isAm ? 'ራስ-ሰር የክፍለ-ጊዜ ሰሌዳ ዝግጅት' : 'Automated Timetable Generation'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {isAm
                ? 'ግጭት የሌለው እና የተመጣጠነ ሳምንታዊ የትምህርት ሰሌዳ ይፍጠሩ'
                : 'Generate clash-free weekly class schedules with balanced subject distribution'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Classroom Select */}
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {Array.isArray(classes) && classes.map((cls) => (
                <option key={cls._id} value={cls._id}>
                  {cls.className} ({cls.gradeLevel})
                </option>
              ))}
            </select>

            {/* Auto Generate Button */}
            <button
              onClick={handleAutoGenerate}
              disabled={generating || !selectedClassId}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium text-sm rounded-xl transition shadow-sm flex items-center gap-2"
            >
              {generating ? <CogIcon className="w-4 h-4 animate-spin" /> : <BoltIcon className="w-4 h-4" />}
              {generating
                ? (isAm ? 'በመፍጠር ላይ...' : 'Generating Schedule...')
                : (isAm ? 'ሰሌዳ በራስ-ሰር ፍጠር' : 'Auto-Generate Timetable')}
            </button>

            {/* Download PDF Button */}
            {timetable && (
              <button
                onClick={handleDownloadPDF}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-xl transition shadow-sm flex items-center gap-1.5"
              >
                <DocumentTextIcon className="w-4 h-4" />
                {t('downloadPDF') || (isAm ? 'PDF አውርድ' : 'Download PDF')}
              </button>
            )}
          </div>
        </div>

        {/* Status messages */}
        {message && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
            {error}
          </div>
        )}
      </div>

      {/* Timetable Grid View */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
          {t('loading')}
        </div>
      ) : !timetable ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <div className="w-16 h-16 mx-auto mb-3 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center">
            <CalendarIcon className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800">
            {isAm ? 'እስካሁን የተዘጋጀ የክፍለ-ጊዜ ሰሌዳ የለም' : 'No Timetable Generated Yet'}
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {isAm
              ? `ለ${selectedClass?.className || 'ዚህ ክፍል'} ሳምንታዊ ሰሌዳ ለመፍጠር "ሰሌዳ በራስ-ሰር ፍጠር" የሚለውን ይጫኑ።`
              : `Click "Auto-Generate Timetable" above to create a weekly schedule for ${selectedClass?.className || 'this class'}.`}
          </p>
          <button
            onClick={handleAutoGenerate}
            disabled={generating}
            className="mt-4 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition shadow-sm"
          >
            {isAm ? 'አሁን ፍጠር' : 'Generate Now'}
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-sm font-bold text-slate-800">
                {isAm ? 'ሳምንታዊ ሰሌዳ፡' : 'Weekly Schedule:'} {timetable.classroom?.className}
              </span>
              <span className="text-xs text-slate-500 ml-2">
                {isAm ? 'ክፍል፡' : 'Room:'} {timetable.classroom?.roomNumber || (isAm ? 'ዋና ህንፃ' : 'Main Block')} • {t('academicYear')}: {timetable.academicYear}
              </span>
            </div>
            <span className="text-xs bg-indigo-100 text-indigo-700 font-semibold px-2.5 py-1 rounded-full">
              {isAm ? '6 ክፍለ-ጊዜ / ቀን' : '6 Periods / Day'}
            </span>
          </div>

          {/* Responsive Timetable Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[750px]">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <th className="p-3.5 w-28">{isAm ? 'ቀን' : 'Day'}</th>
                  {STANDARD_PERIODS.map((p) => (
                    <th key={p.period} className="p-3.5 text-center">
                      <div>{isAm ? `ክፍለ-ጊዜ ${p.period}` : `Period ${p.period}`}</div>
                      <div className="text-[10px] font-normal text-slate-500 lowercase">{p.time}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {DAYS.map((day) => {
                  const dayData = timetable.schedule?.find((d) => d.day === day.en);
                  return (
                    <tr key={day.en} className="hover:bg-slate-50/50 transition">
                      <td className="p-3.5 font-bold text-slate-700 bg-slate-50/60 text-sm whitespace-nowrap">
                        {isAm ? day.am : day.en}
                      </td>
                      {STANDARD_PERIODS.map((periodInfo) => {
                        const slot = dayData?.slots?.find((s) => s.period === periodInfo.period);
                        return (
                          <td key={periodInfo.period} className="p-2.5 text-center align-top">
                            {slot ? (
                              <div className="bg-indigo-50/60 hover:bg-indigo-100/70 transition p-2.5 rounded-xl border border-indigo-100/80 text-left">
                                <p className="text-xs font-bold text-indigo-950 truncate">
                                  {slot.subject}
                                </p>
                                <p className="text-[11px] text-slate-500 mt-0.5 truncate flex items-center gap-1">
                                  <UsersIcon className="w-3.5 h-3.5 shrink-0 text-indigo-500" />
                                  <span className="truncate">{slot.teacher?.fullName || (isAm ? 'የተመደበ መምህር' : 'Teacher Assigned')}</span>
                                </p>
                              </div>
                            ) : (
                              <div className="p-2.5 text-xs text-slate-300 rounded-xl bg-slate-50">
                                {isAm ? 'ነጻ' : 'Free'}
                              </div>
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
