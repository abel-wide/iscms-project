import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import CompactStatCard from '../../components/CompactStatCard';
import {
  UsersIcon,
  AcademicCapIcon,
  UserGroupIcon,
  BuildingIcon,
  CalendarIcon,
  ClipboardEditIcon,
  BookOpenIcon,
  CurrencyIcon,
  TrendingUpIcon,
  MegaphoneIcon,
  BoltIcon,
} from '../../components/DashboardIcons';

export default function AdminOverview() {
  const { t, language } = useLanguage();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await API.get('/reports/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: t('totalUsers') || 'Total Users',
      value: stats?.users?.total,
      icon: <UsersIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
      iconBg: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white',
      to: '/admin/users',
    },
    {
      title: t('students') || 'Students',
      value: stats?.users?.students,
      icon: <AcademicCapIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
      iconBg: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
      to: '/admin/students',
    },
    {
      title: t('teachers') || 'Teachers',
      value: stats?.users?.teachers,
      icon: <UserGroupIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
      iconBg: 'bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white',
      to: '/admin/teachers',
    },
    {
      title: t('classes') || 'Classes',
      value: stats?.academics?.classes,
      icon: <BuildingIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
      iconBg: 'bg-orange-50 text-orange-600 group-hover:bg-orange-600 group-hover:text-white',
      to: '/admin/classes',
    },
    {
      title: t('attendance') || 'Attendance',
      value: stats?.academics?.attendanceRecords,
      icon: <CalendarIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
      iconBg: 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white',
      to: '/admin/attendance',
    },
    {
      title: t('marksEntered') || 'Marks Entered',
      value: stats?.academics?.marksEntered,
      icon: <ClipboardEditIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
      iconBg: 'bg-pink-50 text-pink-600 group-hover:bg-pink-600 group-hover:text-white',
      to: '/admin/reports',
    },
    {
      title: t('resources') || 'Resources',
      value: stats?.academics?.resourcesUploaded,
      icon: <BookOpenIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
      iconBg: 'bg-teal-50 text-teal-600 group-hover:bg-teal-600 group-hover:text-white',
      to: '/admin/classes',
    },
    {
      title: t('feesCollected') || 'Fees Collected',
      value: `${stats?.finance?.totalCollected || 0} ${t('birr') || 'Birr'}`,
      icon: <CurrencyIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
      iconBg: 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white',
      to: '/admin/payments',
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Compact 3-Column Stat Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {statCards.map((card) => (
          <CompactStatCard key={card.title} {...card} />
        ))}
      </div>

      {/* Campus Banner */}
      <div className="relative overflow-hidden rounded-xl md:rounded-2xl shadow-lg">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10" />
        <img
          src="/wachemo-school.jpg"
          alt="Wachemo University Community Excellency School Campus"
          className="w-full h-40 sm:h-56 md:h-72 object-cover object-center"
        />
        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 z-20">
          <h2 className="text-lg md:text-2xl font-bold text-white mb-0.5 md:mb-1">
            {t('schoolName') || 'Wachemo Community Excellency School'}
          </h2>
          <p className="text-gray-200 text-xs md:text-sm">
            {language === 'am'
              ? 'የተቀናጀ የትምህርት ቤት ማህበረሰብ አስተዳደር ስርዓት (ISCMS)'
              : 'Integrated School Community Management System'}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-xs p-3.5 sm:p-5 border border-slate-100">
        <h2 className="text-sm sm:text-base font-bold text-gray-800 mb-3 flex items-center gap-2">
          <BoltIcon className="w-5 h-5 text-amber-500" />
          <span>{t('quickActions') || 'Quick Actions'}</span>
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          <QuickAction
            to="/admin/users"
            label={t('manageUsers') || 'Manage Users'}
            icon={<UsersIcon className="w-5 h-5" />}
            color="text-blue-600"
            bg="bg-blue-50"
            hoverBg="hover:bg-blue-100"
          />
          <QuickAction
            to="/admin/classes"
            label={t('manageClasses') || 'Manage Classes'}
            icon={<BuildingIcon className="w-5 h-5" />}
            color="text-orange-600"
            bg="bg-orange-50"
            hoverBg="hover:bg-orange-100"
          />
          <QuickAction
            to="/admin/reports"
            label={t('viewReports') || 'View Reports'}
            icon={<TrendingUpIcon className="w-5 h-5" />}
            color="text-green-600"
            bg="bg-green-50"
            hoverBg="hover:bg-green-100"
          />
          <QuickAction
            to="/admin/announcements"
            label={t('announcements') || 'Announcements'}
            icon={<MegaphoneIcon className="w-5 h-5" />}
            color="text-purple-600"
            bg="bg-purple-50"
            hoverBg="hover:bg-purple-100"
          />
        </div>
      </div>
    </div>
  );
}

function QuickAction({ to, label, icon, color, bg, hoverBg }) {
  return (
    <Link
      to={to}
      className={`${bg} ${hoverBg} p-2.5 sm:p-3.5 rounded-xl text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm border border-transparent hover:border-gray-200 flex flex-col items-center justify-center gap-1.5`}
    >
      <div className={`w-9 h-9 rounded-lg bg-white flex items-center justify-center shadow-xs ${color}`}>{icon}</div>
      <div className={`text-xs font-semibold ${color}`}>{label}</div>
    </Link>
  );
}
