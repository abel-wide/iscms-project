import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminDashboard from './pages/AdminDashboard';
import AdminOverview from './pages/admin/AdminOverview';
import ManageUsers from './pages/admin/ManageUsers';
import ManageClasses from './pages/admin/ManageClasses';
import Reports from './pages/admin/Reports';
import Payments from './pages/admin/Payments';
import Announcements from './pages/admin/Announcements';
import Settings from './pages/admin/Settings';
import StudentsList from './pages/admin/StudentsList';
import StudentProfile from './pages/admin/StudentProfile';
import TeachersList from './pages/admin/TeachersList';
import TeacherProfile from './pages/admin/TeacherProfile';
import TeacherDashboard from './pages/TeacherDashboard';
import TeacherOverview from './pages/teacher/TeacherOverview';
import MarkAttendance from './pages/teacher/MarkAttendance';
import AttendanceReport from './pages/admin/AttendanceReport';
import EnterGrades from './pages/teacher/EnterGrades';
import UploadResources from './pages/teacher/UploadResources';
import ClassAnnouncements from './pages/teacher/ClassAnnouncements';
import StudentDashboard from './pages/StudentDashboard';
import StudentOverview from './pages/student/StudentOverview';
import MyGrades from './pages/student/MyGrades';
import MyAttendance from './pages/student/MyAttendance';
import LearningHub from './pages/student/LearningHub';
import MyNotifications from './pages/student/MyNotifications';
import RegistrarDashboard from './pages/RegistrarDashboard';
import RegistrarOverview from './pages/registrar/RegistrarOverview';
import StudentApprovals from './pages/registrar/StudentApprovals';
import AcademicRules from './pages/registrar/AcademicRules';
import RegistrarReports from './pages/registrar/RegistrarReports';
import ParentDashboard from './pages/ParentDashboard';
import ParentOverview from './pages/parent/ParentOverview';
import ChildGrades from './pages/parent/ChildGrades';
import ChildAttendance from './pages/parent/ChildAttendance';
import MakePayment from './pages/parent/MakePayment';
import PaymentHistory from './pages/parent/PaymentHistory';
import PaymentCallback from './pages/parent/PaymentCallback';
import ChatHub from './components/ChatHub';
import TimetableManagement from './pages/admin/TimetableManagement';
import MyTimetable from './pages/student/MyTimetable';
import MyTeachingSchedule from './pages/teacher/MyTeachingSchedule';
import ChildTimetable from './pages/parent/ChildTimetable';
import TeacherExamList from './pages/teacher/TeacherExamList';
import CreateExam from './pages/teacher/CreateExam';
import ExamResults from './pages/teacher/ExamResults';
import StudentExamList from './pages/student/StudentExamList';
import OnlineExam from './pages/student/OnlineExam';
import HeadDashboard from './pages/HeadDashboard';
import HeadOverview from './pages/head/HeadOverview';
import HeadReports from './pages/head/HeadReports';
import HeadTimetable from './pages/head/HeadTimetable';
import HeadTeacherPerformance from './pages/head/HeadTeacherPerformance';
import HeadAnnouncements from './pages/head/HeadAnnouncements';
import AdminJobPostings from './pages/admin/AdminJobPostings';
import JobBoard from './pages/JobBoard';
import AccountSettings from './pages/AccountSettings';
import { useMobileApp } from './hooks/useMobileApp';

function MobileAppHandler() {
  useMobileApp();
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <MobileAppHandler />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Admin routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="classes" element={<ManageClasses />} />
            <Route path="reports" element={<Reports />} />
            <Route path="payments" element={<Payments />} />
            <Route path="announcements" element={<Announcements />} />
            <Route path="settings" element={<Settings />} />
            <Route path="students" element={<StudentsList />} />
            <Route path="/admin/students/:id" element={<StudentProfile />} />
            <Route path="teachers" element={<TeachersList />} />
            <Route path="teachers/:id" element={<TeacherProfile />} />
            <Route path="attendance" element={<AttendanceReport />} />
            <Route path="timetable" element={<TimetableManagement />} />
            <Route path="notifications" element={<MyNotifications />} />
            <Route path="chat" element={<ChatHub title="School Communication Hub" />} />
            <Route path="jobs" element={<AdminJobPostings />} />
            <Route path="account" element={<AccountSettings />} />
          </Route>

          {/* Teacher routes */}
          <Route
            path="/teacher"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<TeacherOverview />} />
            <Route path="attendance" element={<MarkAttendance />} />
            <Route path="grades" element={<EnterGrades />} />
            <Route path="resources" element={<UploadResources />} />
            <Route path="announcements" element={<ClassAnnouncements />} />
            <Route path="timetable" element={<MyTeachingSchedule />} />
            <Route path="exams" element={<TeacherExamList />} />
            <Route path="exams/create" element={<CreateExam />} />
            <Route path="exams/:id/results" element={<ExamResults />} />
            <Route path="notifications" element={<MyNotifications />} />
            <Route path="chat" element={<ChatHub title="Teacher-Parent Communication Hub" />} />
            <Route path="account" element={<AccountSettings />} />
          </Route>

          {/* Student routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentOverview />} />
            <Route path="grades" element={<MyGrades />} />
            <Route path="attendance" element={<MyAttendance />} />
            <Route path="resources" element={<LearningHub />} />
            <Route path="timetable" element={<MyTimetable />} />
            <Route path="exams" element={<StudentExamList />} />
            <Route path="exams/:id" element={<OnlineExam />} />
            <Route path="notifications" element={<MyNotifications />} />
            <Route path="account" element={<AccountSettings />} />
          </Route>

          {/* Registrar routes */}
          <Route
            path="/registrar"
            element={
              <ProtectedRoute allowedRoles={['registrar']}>
                <RegistrarDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<RegistrarOverview />} />
            <Route path="approvals" element={<StudentApprovals />} />
            <Route path="rules" element={<AcademicRules />} />
            <Route path="reports" element={<RegistrarReports />} />
            <Route path="timetable" element={<TimetableManagement />} />
            <Route path="notifications" element={<MyNotifications />} />
            <Route path="users" element={<StudentApprovals />} />
            <Route path="account" element={<AccountSettings />} />
          </Route>

          {/* Parent routes */}
          <Route
            path="/parent"
            element={
              <ProtectedRoute allowedRoles={['parent']}>
                <ParentDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<ParentOverview />} />
            <Route path="grades" element={<ChildGrades />} />
            <Route path="attendance" element={<ChildAttendance />} />
            <Route path="payments" element={<MakePayment />} />
            <Route path="history" element={<PaymentHistory />} />
            <Route path="timetable" element={<ChildTimetable />} />
            <Route path="notifications" element={<MyNotifications />} />
            <Route path="chat" element={<ChatHub title="Parent-Teacher Communication Hub" />} />
            <Route path="account" element={<AccountSettings />} />
          </Route>
          
          {/* Payment Callback Route */}
          <Route path="/payment/callback" element={<PaymentCallback />} />
          <Route path="/payment/success" element={<PaymentCallback />} />

          {/* Public Job Board */}
          <Route path="/careers" element={<JobBoard />} />

          {/* Head routes */}
          <Route
            path="/head"
            element={
              <ProtectedRoute allowedRoles={['head']}>
                <HeadDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<HeadOverview />} />
            <Route path="reports" element={<HeadReports />} />
            <Route path="timetable" element={<HeadTimetable />} />
            <Route path="teachers" element={<HeadTeacherPerformance />} />
            <Route path="announcements" element={<HeadAnnouncements />} />
            <Route path="notifications" element={<MyNotifications />} />
            <Route path="account" element={<AccountSettings />} />
          </Route>

          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<LandingPage defaultSection="about" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}