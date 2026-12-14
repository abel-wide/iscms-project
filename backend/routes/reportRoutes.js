const express = require('express');
const router = express.Router();
const {
  getStudentAttendanceReport,
  getClassAttendanceReport,
  getStudentGradeReport,
  getClassGradeReport,
  getFinanceSummary,
  getClassFinanceReport,
  getDashboardOverview,
  getTeacherPerformance
} = require('../controllers/reportController');
const { protect, allow } = require('../middleware/auth');

// ==========================================
// ATTENDANCE REPORTS
// ==========================================
router.get(
  '/attendance/student/:studentId',
  protect,
  allow('student', 'parent', 'teacher', 'admin', 'registrar', 'head'),
  getStudentAttendanceReport
);

router.get(
  '/attendance/class/:classId',
  protect,
  allow('teacher', 'admin', 'registrar', 'head'),
  getClassAttendanceReport
);

// ==========================================
// GRADE REPORTS
// ==========================================
router.get(
  '/grades/student/:studentId',
  protect,
  allow('student', 'parent', 'teacher', 'admin', 'registrar', 'head'),
  getStudentGradeReport
);

router.get(
  '/grades/class/:classId',
  protect,
  allow('teacher', 'admin', 'registrar', 'head'),
  getClassGradeReport
);

// ==========================================
// FINANCE REPORTS (Admin/Registrar/Head)
// ==========================================
router.get(
  '/finance/summary',
  protect,
  allow('admin', 'registrar', 'head'),
  getFinanceSummary
);

router.get(
  '/finance/class/:classId',
  protect,
  allow('admin', 'registrar', 'head'),
  getClassFinanceReport
);

// ==========================================
// DASHBOARD (Admin/Registrar/Head)
// ==========================================
router.get(
  '/dashboard',
  protect,
  allow('admin', 'registrar', 'head'),
  getDashboardOverview
);

// ==========================================
// TEACHER PERFORMANCE (Admin/Registrar/Head)
// ==========================================
router.get(
  '/teacher/performance',
  protect,
  allow('admin', 'registrar', 'head'),
  getTeacherPerformance
);

module.exports = router;