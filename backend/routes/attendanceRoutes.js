const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit'); // 👈 ተጨምሯል
const { drawSchoolLogo } = require('../utils/pdfHeader');
const User = require('../models/User'); // 👈 ተጨምሯል
const Attendance = require('../models/Attendance'); // 👈 ተጨምሯል

const {
  markAttendance,
  markBulkAttendance,
  getStudentAttendance,
  getClassAttendance,
  getDailyReport,
  updateAttendance,
  deleteAttendance,
  startAttendanceSession,
  closeAttendanceSession,
  getActiveSessions,
  selfMarkAttendance
} = require('../controllers/attendanceController');

const { protect, allow } = require('../middleware/auth');

// ==========================================
// ATTENDANCE ROUTES
// ==========================================

// Self-attendance session endpoints (Teacher triggers, Student checks in)
router.post(
  '/session/start',
  protect,
  allow('teacher', 'admin'),
  startAttendanceSession
);

router.post(
  '/session/:sessionId/close',
  protect,
  allow('teacher', 'admin'),
  closeAttendanceSession
);

router.get(
  '/session/active',
  protect,
  getActiveSessions
);

router.post(
  '/self-mark',
  protect,
  allow('student'),
  selfMarkAttendance
);

// Teacher marks single attendance
router.post(
  '/mark',
  protect,
  allow('teacher', 'admin'),
  markAttendance
);

// Teacher marks attendance for whole class
router.post(
  '/mark-bulk',
  protect,
  allow('teacher', 'admin'),
  markBulkAttendance
);

// View student's attendance (Student/Parent/Teacher/Admin/Head)
router.get(
  '/student/:studentId',
  protect,
  allow('student', 'parent', 'teacher', 'admin', 'registrar', 'head'),
  getStudentAttendance
);

// View class attendance (Teacher/Admin/Registrar/Head)
router.get(
  '/class/:classroomId',
  protect,
  allow('teacher', 'admin', 'registrar', 'head'),
  getClassAttendance
);

// Daily report (Teacher/Admin/Registrar/Head)
router.get(
  '/report/daily',
  protect,
  allow('teacher', 'admin', 'registrar', 'head'),
  getDailyReport
);

// ==========================================
// 👇 አዲሱ የ PDF ማውረድ መንገድ (Attendance Report PDF)
// ==========================================
router.get('/report/:studentId/download', protect, async (req, res) => {
  try {
    const student = await User.findById(req.params.studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const records = await Attendance.find({ student: req.params.studentId })
      .populate('classroom', 'className')
      .sort({ date: -1 })
      .limit(30);

    // PDF ፍጠር
    const doc = new PDFDocument();
    
    // 👇 ራስጌ አስቀድመህ አዘጋጅ
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="attendance_${student.fullName}.pdf"`);
    
    doc.pipe(res);

    // ርዕስ
    drawSchoolLogo(doc);
    doc.fontSize(20).text('Wachemo Community Excellency School', { align: 'center' });
    doc.fontSize(14).text('Attendance Report', { align: 'center' });
    doc.moveDown();

    // የተማሪ መረጃ
    doc.fontSize(12).text(`Student: ${student.fullName}`);
    doc.text(`Email: ${student.email}`);
    doc.text(`Grade: ${student.gradeLevel || 'N/A'}`);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`);
    doc.moveDown();

    // የክትትል ሰንጠረዥ
    doc.fontSize(12).text('Attendance Records:', { underline: true });
    doc.moveDown(0.5);

    if (records.length === 0) {
      doc.fontSize(10).text('No attendance records found.');
    } else {
      records.forEach((r) => {
        const dateStr = new Date(r.date).toLocaleDateString();
        doc.fontSize(10).text(`${dateStr} - ${r.status.toUpperCase()} (${r.classroom?.className || 'N/A'})`);
      });
    }

    doc.end();
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ message: 'Error generating PDF' });
  }
});

// ==========================================
// Update attendance (Teacher/Admin)
// ==========================================
router.put(
  '/:id',
  protect,
  allow('teacher', 'admin'),
  updateAttendance
);

// Delete attendance (Admin only)
router.delete(
  '/:id',
  protect,
  allow('admin'),
  deleteAttendance
);

module.exports = router;