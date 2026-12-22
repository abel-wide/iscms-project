import { useEffect, useState } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/useAuth';
import { useLanguage } from '../../context/useLanguage';
import CompactStatCard from '../../components/CompactStatCard';
import {
  BuildingIcon,
  AcademicCapIcon,
  MegaphoneIcon,
  CalendarIcon,
} from '../../components/DashboardIcons';

export default function TeacherOverview() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const [classesRes, announceRes] = await Promise.all([
          API.get('/classes').catch(() => ({ data: { classes: [] } })),
          API.get('/announcements/active').catch(() => ({ data: { announcements: [] } })),
        ]);

        if (!cancelled) {
          const myClasses = (classesRes.data.classes || []).filter(
            (c) => c.homeroomTeacher?._id === user.id
          );
          setClasses(myClasses);
          setAnnouncements(announceRes.data.announcements || []);
        }
      } catch (err) {
        console.error('Failed to load teacher overview:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  if (loading) {
    return <div className="text-center py-12 text-gray-500">{t('loading')}</div>;
  }

  const totalStudents = classes.reduce((sum, c) => sum + (c.students?.length || 0), 0);

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">{t('teacherDashboard') || 'Teacher Dashboard'}</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
          {t('teacherOverviewSubtitle') || 'Overview of your classes and activities'}
        </p>
      </div>

      {/* Compact 3-Column Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <CompactStatCard
          to="/teacher/attendance"
          title={t('myClasses') || 'My Classes'}
          value={classes.length}
          iconBg="bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white"
          icon={<BuildingIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
        />
        <CompactStatCard
          to="/teacher/grades"
          title={t('totalStudents') || 'Total Students'}
          value={totalStudents}
          iconBg="bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white"
          icon={<AcademicCapIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
        />
        <CompactStatCard
          to="/teacher/announcements"
          title={t('announcements') || 'Announcements'}
          value={announcements.length}
          iconBg="bg-orange-50 text-orange-600 group-hover:bg-orange-600 group-hover:text-white"
          icon={<MegaphoneIcon className="w-4 h-4 sm:w-5 sm:h-5" />}
        />
      </div>

      {/* My Classes */}
      <section className="mb-8">
        <h2 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
          <BuildingIcon className="w-5 h-5 text-blue-600" />
          <span>{t('myClasses') || 'My Classes'}</span>
        </h2>
        {classes.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center text-gray-500 border border-dashed border-gray-300">
            {t('noClassesAssigned') || 'You are not assigned to any class as homeroom teacher yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {classes.map((cls) => (
              <div key={cls._id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-shadow">
                <h3 className="text-lg font-bold text-gray-800">{cls.className}</h3>
                <p className="text-sm text-gray-500">
                  {cls.gradeLevel} - Section {cls.section}
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-sm text-gray-600">
                  <span className="flex items-center gap-1.5">
                    <AcademicCapIcon className="w-4 h-4 text-indigo-500" />
                    {cls.students?.length || 0} {t('students') || 'students'}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarIcon className="w-4 h-4 text-emerald-500" />
                    {cls.academicYear}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active announcements */}
      <section>
        <h2 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
          <MegaphoneIcon className="w-5 h-5 text-orange-500" />
          <span>{t('recentAnnouncements') || 'Recent Announcements'}</span>
        </h2>
        {announcements.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center text-gray-500 border border-dashed border-gray-300">
            {t('noAnnouncements') || 'No active announcements.'}
          </div>
        ) : (
          <div className="space-y-3">
            {announcements.slice(0, 3).map((a) => (
              <div key={a._id} className="bg-white rounded-xl shadow-sm border-l-4 border-l-blue-500 p-4 border border-slate-100">
                <h3 className="font-bold text-gray-800">{a.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{a.message}</p>
                <p className="text-xs text-gray-400 mt-2">
                  {t('by') || 'By'} {a.publishedBy?.fullName} · {new Date(a.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
