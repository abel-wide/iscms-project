import { useState, useEffect } from 'react';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import { CalendarIcon, BuildingIcon, ClockIcon } from '../../components/DashboardIcons';

const DAYS = [
  { en: 'Monday', am: 'ሰኞ' },
  { en: 'Tuesday', am: 'ማክሰኞ' },
  { en: 'Wednesday', am: 'ረቡዕ' },
  { en: 'Thursday', am: 'ሐሙስ' },
  { en: 'Friday', am: 'አርብ' }
];

export default function MyTeachingSchedule() {
  const { t, language } = useLanguage();
  const isAm = language === 'am';

  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const res = await API.get('/timetable/my-timetable');
        if (res.data?.success && res.data.teacherSchedule) {
          setSchedule(res.data.teacherSchedule);
        }
      } catch (err) {
        console.error('Error fetching teacher schedule:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-400">
        {isAm ? 'የማስተማሪያ መርሃ-ግብርዎ በመጫን ላይ...' : 'Loading your teaching schedule...'}
      </div>
    );
  }

  const totalPeriodsThisWeek = schedule.reduce((acc, curr) => acc + (curr.slots?.length || 0), 0);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-emerald-600" />
            {t('teachingSchedule') || (isAm ? 'የማስተማሪያ መርሃ-ግብር' : 'My Teaching Schedule')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {isAm
              ? 'በየክፍሉ የሚያስተምሩባቸው ሳምንታዊ ክፍለ-ጊዜያት'
              : 'Weekly timetable of all your teaching periods across classes'}
          </p>
        </div>
        <div className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-sm font-semibold border border-emerald-100 self-start sm:self-auto">
          {isAm ? `${totalPeriodsThisWeek} ክፍለ-ጊዜ / ሳምንት` : `${totalPeriodsThisWeek} Periods / Week`}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {DAYS.map((day) => {
          const dayData = schedule.find((d) => d.day === day.en);
          const slots = dayData?.slots || [];

          return (
            <div key={day.en} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <h3 className="font-bold text-slate-800 text-base">{isAm ? day.am : day.en}</h3>
                <span className="text-xs bg-slate-100 text-slate-600 font-semibold px-2 py-0.5 rounded-full">
                  {isAm ? `${slots.length} ክፍሎች` : `${slots.length} Classes`}
                </span>
              </div>

              {slots.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 my-auto">
                  {isAm ? `ለ${day.am} የተመደበ ክፍል የለም` : `No classes scheduled for ${day.en}`}
                </div>
              ) : (
                <div className="space-y-2.5 flex-1">
                  {slots.map((slot, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100/80 hover:bg-emerald-100/60 transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-950">
                          {slot.subject}
                        </span>
                        <span className="text-[10px] font-semibold bg-white text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-200">
                          {isAm ? `ክፍለ-ጊዜ ${slot.period}` : `Period ${slot.period}`}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mt-1.5">
                        <span className="flex items-center gap-1"><BuildingIcon className="w-3.5 h-3.5 text-emerald-600" /> {slot.className}</span>
                        <span className="flex items-center gap-1"><ClockIcon className="w-3.5 h-3.5 text-emerald-600" /> {slot.startTime} - {slot.endTime}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
