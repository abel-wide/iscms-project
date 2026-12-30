import { useState, useEffect } from 'react';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import { CalendarIcon, DocumentTextIcon, ClockIcon, UsersIcon } from '../../components/DashboardIcons';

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

export default function ChildTimetable() {
  const { t, language } = useLanguage();
  const isAm = language === 'am';

  const [timetable, setTimetable] = useState(null);
  const [childName, setChildName] = useState('');
  const [className, setClassName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        const res = await API.get('/timetable/my-timetable');
        if (res.data?.success) {
          setTimetable(res.data.data);
          setChildName(res.data.childName || (isAm ? 'ተማሪ' : 'Child'));
          setClassName(res.data.className || '');
        }
      } catch (err) {
        console.error('Error fetching child timetable:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTimetable();
  }, [isAm]);

  const handleDownloadPDF = async () => {
    if (!timetable?.classroom?._id) return;
    try {
      const response = await API.get(`/timetable/class/${timetable.classroom._id}/pdf`, {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `timetable_${className || 'child_class'}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      alert(isAm ? 'የክፍለ-ጊዜ ሰሌዳ PDF ማውረድ አልተቻለም።' : 'Could not download timetable PDF.');
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-400">
        {isAm ? 'የልጅዎ የክፍለ-ጊዜ ሰሌዳ በመጫን ላይ...' : 'Loading your child’s timetable...'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-purple-600" />
            <span>{isAm ? `የ${childName} የክፍለ-ጊዜ ሰሌዳ` : `${childName}’s Class Timetable`}</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isAm ? 'ሳምንታዊ የትምህርት ሰሌዳ ለ ' : 'Weekly class schedule for '}
            <span className="font-semibold text-purple-600">{className || (isAm ? 'የተመዘገበበት ክፍል' : 'Enrolled Class')}</span>
          </p>
        </div>
        {timetable && (
          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-medium text-sm rounded-xl transition shadow-sm flex items-center gap-1.5 self-start sm:self-auto"
          >
            <DocumentTextIcon className="w-4 h-4" />
            {t('downloadPDF') || (isAm ? 'PDF አውርድ' : 'Download PDF')}
          </button>
        )}
      </div>

      {!timetable ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
            <ClockIcon className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800">
            {isAm ? 'እስካሁን የታተመ የክፍለ-ጊዜ ሰሌዳ የለም' : 'No Timetable Published Yet'}
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            {isAm
              ? 'የትምህርት ቤቱ አስተዳደር ለዚህ ክፍል ሰሌዳውን ገና አላዘጋጀም።'
              : 'The school administration has not generated the timetable for this class yet.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <th className="p-3.5 w-28">{isAm ? 'ቀን' : 'Day'}</th>
                  {STANDARD_PERIODS.map((p) => (
                    <th key={p.period} className="p-3.5 text-center">
                      <div>{isAm ? `ክፍለ-ጊዜ ${p.period}` : `Period ${p.period}`}</div>
                      <div className="text-[10px] font-normal text-slate-500">{p.time}</div>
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
                              <div className="bg-purple-50/80 p-2.5 rounded-xl border border-purple-200/70 text-left">
                                <p className="text-xs font-bold text-purple-950 truncate">
                                  {slot.subject}
                                </p>
                                <p className="text-[10px] text-slate-500 mt-0.5 truncate flex items-center gap-1">
                                  <UsersIcon className="w-3.5 h-3.5 shrink-0 text-purple-500" />
                                  <span className="truncate">{slot.teacher?.fullName || (isAm ? 'የተመደበ መምህር' : 'Assigned Teacher')}</span>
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
