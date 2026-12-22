import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import CompactStatCard from '../../components/CompactStatCard';
import {
  UserGroupIcon,
  AcademicCapIcon,
  UsersIcon,
  BuildingIcon,
  ChartBarIcon,
  CalendarIcon,
  TrendingUpIcon,
  MegaphoneIcon,
} from '../../components/DashboardIcons';

export default function HeadOverview() {
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      API.get('/users?role=teacher'),
      API.get('/users?role=student'),
      API.get('/users?role=parent'),
      API.get('/classes'),
    ])
      .then(([teachers, students, parents, classes]) => {
        setStats({
          teachers: teachers.value?.data?.length || teachers.value?.data?.total || '—',
          students: students.value?.data?.length || students.value?.data?.total || '—',
          parents: parents.value?.data?.length || parents.value?.data?.total || '—',
          classes:
            classes.value?.data?.count ??
            classes.value?.data?.classes?.length ??
            classes.value?.data?.length ??
            '—',
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    {
      title: t('totalTeachers') || 'Total Teachers',
      value: loading ? '...' : stats?.teachers,
      to: '/head/teachers',
      iconBg: 'bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white',
      valueColor: 'text-purple-600',
      icon: <UserGroupIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
    },
    {
      title: t('totalStudents') || 'Total Students',
      value: loading ? '...' : stats?.students,
      to: '/head/reports',
      iconBg: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white',
      valueColor: 'text-blue-600',
      icon: <AcademicCapIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
    },
    {
      title: t('totalParents') || 'Total Parents',
      value: loading ? '...' : stats?.parents,
      to: '/head/reports',
      iconBg: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
      valueColor: 'text-emerald-600',
      icon: <UsersIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
    },
    {
      title: t('activeClasses') || 'Active Classes',
      value: loading ? '...' : stats?.classes,
      to: '/head/timetable',
      iconBg: 'bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white',
      valueColor: 'text-amber-600',
      icon: <BuildingIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
    },
  ];

  const quickLinks = [
    {
      label: t('viewReports') || 'View Reports',
      to: '/head/reports',
      icon: <ChartBarIcon className="w-5 h-5" />,
    },
    {
      label: t('timetables') || 'Timetables',
      to: '/head/timetable',
      icon: <CalendarIcon className="w-5 h-5" />,
    },
    {
      label: t('teacherPerformance') || 'Teacher Performance',
      to: '/head/teachers',
      icon: <TrendingUpIcon className="w-5 h-5" />,
    },
    {
      label: t('announcements') || 'Announcements',
      to: '/head/announcements',
      icon: <MegaphoneIcon className="w-5 h-5" />,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800">{t('schoolOverview') || 'School Overview'}</h2>
        <p className="text-gray-500 text-xs sm:text-sm mt-0.5">
          {t('schoolOverviewSubtitle') || "Real-time snapshot of the school's status"}
        </p>
      </div>

      {/* Compact 3-Column Stat Cards */}
      <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
        {cards.map((card) => (
          <CompactStatCard key={card.title} {...card} />
        ))}
      </div>

      {/* Quick links */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-100 p-4 sm:p-5">
        <h3 className="font-semibold text-gray-700 mb-3 text-sm sm:text-base">{t('quickActions') || 'Quick Actions'}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          {quickLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="group flex flex-col items-center gap-2 p-3 sm:p-4 bg-purple-50 hover:bg-purple-100 rounded-xl transition text-center text-purple-700"
            >
              <div className="w-9 h-9 rounded-lg bg-white text-purple-600 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                {link.icon}
              </div>
              <span className="text-xs font-medium text-purple-700">{link.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
