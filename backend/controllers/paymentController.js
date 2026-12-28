const Payment = require('../models/Payment');
const PaymentSettings = require('../models/PaymentSettings');
const SchoolPolicy = require('../models/SchoolPolicy');
const User = require('../models/User');
const Class = require('../models/Class');
const Notification = require('../models/Notification');
const axios = require('axios');

const DEFAULT_PENALTY_RULES = { '1': 200, '2': 400, '3': 500, '4': 500 };
const DEFAULT_BLOCK_AFTER_DAYS = 5;
const DEFAULT_BASE_AMOUNT = 1500;

// ==========================================
// HELPER: Calculate penalty based on days late
// ==========================================
function calculatePenalty(daysLate, penaltyRules, blockAfterDays = DEFAULT_BLOCK_AFTER_DAYS) {
  if (daysLate <= 0) {
    return { penalty: 0, blocked: false };
  }

  const limit = Number(blockAfterDays) || DEFAULT_BLOCK_AFTER_DAYS;
  if (daysLate >= limit) {
    return { penalty: null, blocked: true };
  }

  const rules = penaltyRules instanceof Map
    ? Object.fromEntries(penaltyRules)
    : (penaltyRules || DEFAULT_PENALTY_RULES);

  let penalty = rules[daysLate.toString()];
  if (penalty === undefined || penalty === null) {
    // Walk down to the highest pre-block tier (e.g., day 4 uses day 3 penalty = 500)
    for (let d = daysLate - 1; d >= 1; d -= 1) {
      if (rules[d.toString()] !== undefined) {
        penalty = rules[d.toString()];
        break;
      }
    }
  }

  return { penalty: Number(penalty) || 0, blocked: false };
}

// ==========================================
// HELPER: Calculate days late
// ==========================================
function daysBetween(date1, date2) {
  const oneDay = 24 * 60 * 60 * 1000;
  const diff = Math.floor((date2 - date1) / oneDay);
  return diff;
}

// ==========================================
// 1. ACTIVATE / SET MONTHLY DEADLINE (Admin)
// POST /api/payments/set-deadline
// Supports single classroomId or classroomId='all'
// Default: 1500 Birr, 30 days due window, +200/+400/+500 penalties, block at 5+ days
// Automatically notifies parents of students in target classes
// ==========================================
exports.setDeadline = async (req, res) => {
  try {
    const {
      currentDueDate,
      periodLabel,
      baseAmount,
      classroomId,
      penaltyRules,
      blockAfterDays,
      notifyParents = true
    } = req.body;

    if (!periodLabel || !classroomId) {
      return res.status(400).json({
        message: 'periodLabel and classroomId are required'
      });
    }

    const activatedAt = new Date();
    const dueDateObj = currentDueDate
      ? new Date(currentDueDate)
      : new Date(activatedAt.getTime() + 30 * 24 * 60 * 60 * 1000);

    const amountValue = baseAmount !== undefined && baseAmount !== ''
      ? Number(baseAmount)
      : DEFAULT_BASE_AMOUNT;

    const rulesValue = penaltyRules || DEFAULT_PENALTY_RULES;
    const blockDaysValue = Number(blockAfterDays) || DEFAULT_BLOCK_AFTER_DAYS;

    const targetClasses = classroomId === 'all'
      ? await Class.find({}).populate('students', 'fullName parent')
      : await Class.find({ _id: classroomId }).populate('students', 'fullName parent');

    if (!targetClasses || targetClasses.length === 0) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const targetIds = targetClasses.map((c) => c._id);

    await PaymentSettings.updateMany(
      { classroom: { $in: targetIds }, isActive: true },
      { isActive: false, closedAt: activatedAt, closedBy: req.user._id }
    );

    const createdSettings = await PaymentSettings.insertMany(
      targetClasses.map((cls) => ({
        currentDueDate: dueDateObj,
        periodLabel: String(periodLabel).trim(),
        baseAmount: amountValue,
        classroom: cls._id,
        penaltyRules: rulesValue,
        blockAfterDays: blockDaysValue,
        activatedAt,
        setBy: req.user._id,
        isActive: true
      }))
    );

    let notifiedParentsCount = 0;
    if (notifyParents !== false) {
      const parentMap = new Map();
      targetClasses.forEach((cls) => {
        (cls.students || []).forEach((stu) => {
          if (stu.parent) {
            const pid = stu.parent.toString();
            if (!parentMap.has(pid)) parentMap.set(pid, []);
            parentMap.get(pid).push(stu.fullName);
          }
        });
      });

      const dueStr = dueDateObj.toLocaleDateString();
      const notifs = [];
      parentMap.forEach((studentNames, parentId) => {
        notifs.push({
          recipient: parentId,
          sender: req.user._id,
          title: `💳 Monthly Tuition Activated (${periodLabel})`,
          message: `${periodLabel} school fee (${amountValue} Birr) for ${studentNames.join(', ')} is now open for payment until ${dueStr} (30 days). Late penalties apply after due date (1d: 200, 2d: 400, 3d: 500 Birr; 5+ days blocked).`,
          type: 'payment',
          priority: 'high',
          link: '/parent/payments'
        });
      });

      if (notifs.length > 0) {
        await Notification.insertMany(notifs);
        notifiedParentsCount = notifs.length;
      }
    }

    res.status(201).json({
      message: `Monthly billing activated for ${createdSettings.length} class(es) and ${notifiedParentsCount} parent(s) notified.`,
      settings: createdSettings.length === 1 ? createdSettings[0] : createdSettings,
      settingsCount: createdSettings.length,
      notifiedParentsCount
    });
  } catch (error) {
    console.error('=== setDeadline ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error setting deadline',
      error: error.message
    });
  }
};

// ==========================================
// 1B. GET ALL BILLING PERIODS (Admin)
// GET /api/payments/periods
// ==========================================
exports.getPaymentPeriods = async (req, res) => {
  try {
    const periods = await PaymentSettings.find({})
      .populate('classroom', 'className gradeLevel section')
      .sort({ isActive: -1, createdAt: -1 })
      .limit(100);

    res.json({
      message: 'Payment periods fetched',
      count: periods.length,
      periods
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching payment periods',
      error: error.message
    });
  }
};

// ==========================================
// 1C. CLOSE BILLING PERIOD (Admin)
// PUT /api/payments/deadline/:id/close
// ==========================================
exports.closeDeadline = async (req, res) => {
  try {
    const { id } = req.params;
    const closedAt = new Date();

    if (id === 'all') {
      const result = await PaymentSettings.updateMany(
        { isActive: true },
        { isActive: false, closedAt, closedBy: req.user._id }
      );
      return res.json({
        message: `Closed ${result.modifiedCount} active payment period(s).`,
        modifiedCount: result.modifiedCount
      });
    }

    const updated = await PaymentSettings.findByIdAndUpdate(
      id,
      { isActive: false, closedAt, closedBy: req.user._id },
      { new: true }
    ).populate('classroom', 'className');

    if (!updated) {
      return res.status(404).json({ message: 'Payment period not found' });
    }

    res.json({
      message: 'Payment period closed successfully',
      period: updated
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error closing payment period',
      error: error.message
    });
  }
};

// ==========================================
// 1D. SCHOOL RULES & PAYMENT POLICY (Admin + Parents)
// GET /api/payments/school-rules
// POST /api/payments/school-rules/publish
// ==========================================
exports.getSchoolRules = async (req, res) => {
  try {
    let policy = await SchoolPolicy.findOne({ key: 'parent_rules_and_payment_policy' });
    if (!policy) {
      policy = await SchoolPolicy.create({
        key: 'parent_rules_and_payment_policy',
        policyAm: SchoolPolicy.DEFAULT_POLICY_AM,
        policyEn: SchoolPolicy.DEFAULT_POLICY_EN,
        isPublishedToParents: true
      });
    }

    res.json({
      message: 'School rules fetched',
      policy
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching school rules',
      error: error.message
    });
  }
};

exports.publishSchoolRules = async (req, res) => {
  try {
    const {
      policyAm,
      policyEn,
      isPublishedToParents = true,
      sendNotification = false
    } = req.body;

    let policy = await SchoolPolicy.findOne({ key: 'parent_rules_and_payment_policy' });
    if (!policy) {
      policy = new SchoolPolicy({ key: 'parent_rules_and_payment_policy' });
    }

    if (typeof policyAm === 'string' && policyAm.trim()) policy.policyAm = policyAm.trim();
    if (typeof policyEn === 'string' && policyEn.trim()) policy.policyEn = policyEn.trim();
    policy.isPublishedToParents = Boolean(isPublishedToParents);
    policy.updatedBy = req.user._id;
    if (sendNotification) {
      policy.lastPublishedAt = new Date();
    }
    await policy.save();

    let notifiedParentsCount = 0;
    if (sendNotification && policy.isPublishedToParents) {
      const parents = await User.find({ role: 'parent', isActive: true }).select('_id');
      if (parents.length > 0) {
        const notifs = parents.map((p) => ({
          recipient: p._id,
          sender: req.user._id,
          title: '📜 የትምህርት ቤታችን ህግና ደንብ እና የክፍያ ስርዓት / School Rules & Fee Policy',
          message: policy.policyAm,
          type: 'announcement',
          priority: 'high',
          link: '/parent/payments'
        }));
        await Notification.insertMany(notifs);
        notifiedParentsCount = notifs.length;
      }
    }

    res.json({
      message: sendNotification
        ? `School rules saved and sent to ${notifiedParentsCount} parent(s).`
        : 'School rules updated successfully.',
      policy,
      notifiedParentsCount
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error updating school rules',
      error: error.message
    });
  }
};

// ==========================================
// 2. GET ACTIVE DEADLINE FOR A CLASS
// GET /api/payments/deadline/:classId
// ==========================================
exports.getDeadline = async (req, res) => {
  try {
    const settings = await PaymentSettings.findOne({
      classroom: req.params.classId,
      isActive: true
    })
      .populate('classroom', 'className')
      .populate('setBy', 'fullName');

    if (!settings) {
      return res.status(404).json({
        message: 'No active payment deadline for this class'
      });
    }

    const now = new Date();
    const due = new Date(settings.currentDueDate);
    const daysLate = daysBetween(due, now);

    let status = 'on-time';
    let nextPenalty = 0;
    if (daysLate > 0 && daysLate < settings.blockAfterDays) {
      status = 'late';
      const rules = Object.fromEntries(settings.penaltyRules);
      nextPenalty = rules[daysLate.toString()] || 0;
    } else if (daysLate >= settings.blockAfterDays) {
      status = 'blocked';
    }

    res.json({
      message: 'Active deadline fetched',
      settings,
      currentStatus: status,
      daysLate: daysLate > 0 ? daysLate : 0,
      currentPenalty: nextPenalty
    });
  } catch (error) {
    console.error('=== getDeadline ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error fetching deadline',
      error: error.message
    });
  }
};

// ==========================================
// 3. CHECK PAYMENT STATUS FOR A STUDENT
// GET /api/payments/status/:studentId
// ==========================================
exports.checkPaymentStatus = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    const classroom = await Class.findOne({ students: studentId });
    if (!classroom) {
      return res.status(404).json({
        message: 'Student is not enrolled in any class'
      });
    }

    const settings = await PaymentSettings.findOne({
      classroom: classroom._id,
      isActive: true
    });

    if (!settings) {
      return res.json({
        message: 'No active payment period for this student\'s class',
        status: 'closed',
        canPay: false
      });
    }

    const existingPayment = await Payment.findOne({
      student: studentId,
      periodLabel: settings.periodLabel,
      status: 'paid'
    });

    if (existingPayment) {
      return res.json({
        message: 'Already paid for this period',
        status: 'paid',
        payment: existingPayment
      });
    }

    const now = new Date();
    const due = new Date(settings.currentDueDate);
    const daysLate = daysBetween(due, now);

    const { penalty, blocked } = calculatePenalty(
      daysLate,
      settings.penaltyRules,
      settings.blockAfterDays
    );

    if (blocked) {
      return res.json({
        message: 'Payment deadline has passed. Contact admin.',
        status: 'blocked',
        daysLate,
        baseAmount: settings.baseAmount,
        reason: `More than ${settings.blockAfterDays - 1} days late`
      });
    }

    const totalAmount = settings.baseAmount + (penalty || 0);

    res.json({
      message: 'Payment status checked',
      status: daysLate > 0 ? 'late' : 'pending',
      studentId,
      classroom: classroom._id,
      periodLabel: settings.periodLabel,
      dueDate: settings.currentDueDate,
      daysLate: daysLate > 0 ? daysLate : 0,
      baseAmount: settings.baseAmount,
      penalty: penalty || 0,
      totalAmount,
      canPay: true
    });
  } catch (error) {
    console.error('=== checkPaymentStatus ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error checking payment status',
      error: error.message
    });
  }
};

// ==========================================
// 4. INITIATE PAYMENT (Parent/Student)
// POST /api/payments/initiate
// ==========================================
exports.initiatePayment = async (req, res) => {
  try {
    const { studentId, periodLabel } = req.body;

    if (!studentId) {
      return res.status(400).json({ message: 'studentId is required' });
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (req.user.role === 'parent') {
      if (student.parent?.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: 'You can only pay for your own child'
        });
      }
    }

    const classroom = await Class.findOne({ students: studentId });
    if (!classroom) {
      return res.status(404).json({
        message: 'Student is not enrolled in any class'
      });
    }

    const settings = await PaymentSettings.findOne({
      classroom: classroom._id,
      isActive: true
    });

    if (!settings) {
      return res.status(404).json({
        message: 'No active payment settings for this class'
      });
    }

    const existing = await Payment.findOne({
      student: studentId,
      periodLabel: settings.periodLabel,
      status: 'paid'
    });

    if (existing) {
      return res.status(400).json({
        message: 'Already paid for this period',
        receiptNumber: existing.receiptNumber
      });
    }

    const now = new Date();
    const due = new Date(settings.currentDueDate);
    const daysLate = daysBetween(due, now);

    const { penalty, blocked } = calculatePenalty(
      daysLate,
      settings.penaltyRules,
      settings.blockAfterDays
    );

    if (blocked) {
      return res.status(403).json({
        message: `Payment is BLOCKED. You are ${daysLate} days late. Please contact the school admin.`,
        daysLate,
        status: 'blocked',
        baseAmount: settings.baseAmount
      });
    }

    let payment = await Payment.findOne({
      student: studentId,
      periodLabel: settings.periodLabel,
      status: { $in: ['pending', 'overdue'] }
    });

    if (payment) {
      payment.penalty = penalty || 0;
      payment.dueDate = settings.currentDueDate;
      payment.daysLate = daysLate > 0 ? daysLate : 0;
      payment.amount = settings.baseAmount;
      if (daysLate > 0) payment.status = 'overdue';
      await payment.save();
    } else {
      payment = await Payment.create({
        student: studentId,
        parent: req.user.role === 'parent' ? req.user._id : null,
        classroom: classroom._id,
        amount: settings.baseAmount,
        penalty: penalty || 0,
        periodLabel: settings.periodLabel,
        period: 'Monthly',
        dueDate: settings.currentDueDate,
        daysLate: daysLate > 0 ? daysLate : 0,
        status: daysLate > 0 ? 'overdue' : 'pending',
        method: 'Online',
        createdBy: req.user._id
      });
    }

    res.status(201).json({
      message: daysLate > 0
        ? `Payment initiated. You are ${daysLate} days late. Penalty: ${penalty} Birr`
        : 'Payment initiated successfully',
      payment,
      breakdown: {
        baseAmount: settings.baseAmount,
        penalty: penalty || 0,
        totalAmount: settings.baseAmount + (penalty || 0),
        daysLate: daysLate > 0 ? daysLate : 0
      },
      nextStep: 'Use POST /api/payments/verify with paymentId to complete'
    });
  } catch (error) {
    console.error('=== initiatePayment ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error initiating payment',
      error: error.message
    });
  }
};

// ==========================================
// 5. VERIFY PAYMENT (simulates gateway callback)
// POST /api/payments/verify
// ==========================================
exports.verifyPayment = async (req, res) => {
  try {
    const { paymentId, transactionId, method } = req.body;

    if (!paymentId) {
      return res.status(400).json({ message: 'paymentId is required' });
    }

    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    if (payment.status === 'paid') {
      return res.status(400).json({
        message: 'Payment already completed',
        receiptNumber: payment.receiptNumber
      });
    }

    const now = new Date();
    const due = new Date(payment.dueDate);
    const daysLate = daysBetween(due, now);

    const settings = await PaymentSettings.findOne({
      classroom: payment.classroom,
      isActive: true
    });

    if (settings) {
      const { blocked } = calculatePenalty(
        daysLate,
        settings.penaltyRules,
        settings.blockAfterDays
      );

      if (blocked) {
        payment.status = 'blocked';
        await payment.save();
        return res.status(403).json({
          message: 'Payment is BLOCKED due to excessive delay. Contact admin.',
          daysLate
        });
      }
    }

    payment.status = 'paid';
    payment.paymentDate = new Date();
    payment.transactionId = transactionId || `TXN-${Date.now()}`;
    payment.method = method || 'Online';
    payment.daysLate = daysLate > 0 ? daysLate : 0;

    await payment.save();

    res.json({
      message: 'Payment verified successfully',
      payment,
      receiptNumber: payment.receiptNumber
    });
  } catch (error) {
    console.error('=== verifyPayment ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error verifying payment',
      error: error.message
    });
  }
};

// ==========================================
// 6. GET STUDENT PAYMENT HISTORY
// GET /api/payments/student/:studentId
// ==========================================
exports.getStudentPayments = async (req, res) => {
  try {
    const { studentId } = req.params;

    if (req.user.role === 'parent') {
      const student = await User.findById(studentId);
      if (!student || student.parent?.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          message: 'You can only view your own child\'s payments'
        });
      }
    }
    if (req.user.role === 'student' && req.user._id.toString() !== studentId) {
      return res.status(403).json({
        message: 'You can only view your own payments'
      });
    }

    // For now, only return paid payment records in student payment history
    const payments = await Payment.find({ student: studentId, status: 'paid' })
      .populate('classroom', 'className')
      .sort({ createdAt: -1 });

    const totalPaid = payments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.totalAmount, 0);
    const totalPenalty = payments
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.penalty, 0);

    res.json({
      message: 'Payment history fetched',
      count: payments.length,
      summary: {
        totalPaid,
        totalPenalty,
        paidCount: payments.filter(p => p.status === 'paid').length,
        pendingCount: payments.filter(p => p.status === 'pending').length,
        overdueCount: payments.filter(p => p.status === 'overdue').length,
        blockedCount: payments.filter(p => p.status === 'blocked').length
      },
      payments
    });
  } catch (error) {
    console.error('=== getStudentPayments ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error fetching payments',
      error: error.message
    });
  }
};

// ==========================================
// 7. GET RECEIPT
// GET /api/payments/receipt/:paymentId
// ==========================================
exports.getReceipt = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId)
      .populate('student', 'fullName email')
      .populate('classroom', 'className')
      .populate('parent', 'fullName email');

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    if (payment.status !== 'paid') {
      return res.status(400).json({
        message: 'Receipt not available. Payment is not yet completed.'
      });
    }

    res.json({
      message: 'Receipt fetched',
      receipt: {
        receiptNumber: payment.receiptNumber,
        student: payment.student,
        parent: payment.parent,
        classroom: payment.classroom,
        periodLabel: payment.periodLabel,
        baseAmount: payment.amount,
        penalty: payment.penalty,
        totalAmount: payment.totalAmount,
        daysLate: payment.daysLate,
        paymentDate: payment.paymentDate,
        method: payment.method,
        transactionId: payment.transactionId
      }
    });
  } catch (error) {
    console.error('=== getReceipt ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error fetching receipt',
      error: error.message
    });
  }
};

// ==========================================
// 8. GET OVERDUE STUDENTS (Admin)
// GET /api/payments/overdue/:classId
// ==========================================
exports.getOverdueStudents = async (req, res) => {
  try {
    const { classId } = req.params;

    const settings = await PaymentSettings.findOne({
      classroom: classId,
      isActive: true
    });

    if (!settings) {
      return res.status(404).json({
        message: 'No active payment settings for this class'
      });
    }

    const classroom = await Class.findById(classId).populate('students', 'fullName email');
    if (!classroom) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const now = new Date();
    const due = new Date(settings.currentDueDate);
    const daysLate = daysBetween(due, now);

    if (daysLate <= 0) {
      return res.json({
        message: 'No overdue payments yet',
        daysLate: 0,
        overdueStudents: []
      });
    }

    const paidStudentIds = await Payment.find({
      classroom: classId,
      periodLabel: settings.periodLabel,
      status: 'paid'
    }).distinct('student');

    const paidSet = new Set(paidStudentIds.map((id) => id.toString()));
    const { penalty: overduePenalty, blocked: isBlocked } = calculatePenalty(
      daysLate,
      settings.penaltyRules,
      settings.blockAfterDays
    );

    const overdue = classroom.students
      .filter((s) => !paidSet.has(s._id.toString()))
      .map((s) => ({
        student: {
          id: s._id,
          fullName: s.fullName,
          email: s.email
        },
        daysLate,
        penalty: isBlocked ? null : overduePenalty,
        blocked: isBlocked
      }));

    res.json({
      message: 'Overdue students fetched',
      daysLate,
      blockAfterDays: settings.blockAfterDays,
      count: overdue.length,
      overdueStudents: overdue
    });
  } catch (error) {
    console.error('=== getOverdueStudents ERROR ===');
    console.error(error.stack);
    res.status(500).json({
      message: 'Error fetching overdue students',
      error: error.message
    });
  }
};
// ==========================================
// INITIATE CHAPA PAYMENT (Real Gateway)
// POST /api/payments/chapa/initiate
// ==========================================
exports.initiateChapaPayment = async (req, res) => {
  try {
    const { studentId, phoneNumber, paymentMethod } = req.body;

    if (!studentId) {
      return res.status(400).json({ message: 'studentId required' });
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (req.user.role === 'parent') {
      if (student.parent?.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Not your child' });
      }
    }

    const classroom = await Class.findOne({ students: studentId });
    if (!classroom) {
      return res.status(404).json({ message: 'Student not in class' });
    }

    const settings = await PaymentSettings.findOne({
      classroom: classroom._id,
      isActive: true
    });

    if (!settings) {
      return res.status(404).json({ message: 'No active payment period' });
    }

    const existing = await Payment.findOne({
      student: studentId,
      periodLabel: settings.periodLabel,
      status: 'paid'
    });

    if (existing) {
      return res.status(400).json({
        message: 'Already paid',
        receiptNumber: existing.receiptNumber
      });
    }

    const now = new Date();
    const due = new Date(settings.currentDueDate);
    const daysLate = daysBetween(due, now);

    const { penalty, blocked } = calculatePenalty(
      daysLate,
      settings.penaltyRules,
      settings.blockAfterDays
    );

    if (blocked) {
      return res.status(403).json({
        message: `Payment BLOCKED. ${daysLate} days late. Please appear at the school in person.`,
        daysLate,
        status: 'blocked'
      });
    }

    const totalAmount = settings.baseAmount + (penalty || 0);
    const tx_ref = `ISCMS-${Date.now()}-${Math.random().toString(36).substring(7)}`;

    const methodLabels = {
      telebirr: 'Chapa Telebirr',
      cbebirr: 'Chapa CBE Account',
      bank: 'Chapa Bank Transfer'
    };
    const chosenMethodLabel = methodLabels[paymentMethod] || 'Chapa';

    let payment = await Payment.findOne({
      student: studentId,
      periodLabel: settings.periodLabel,
      status: { $in: ['pending', 'overdue'] }
    });

    if (payment) {
      payment.penalty = penalty || 0;
      payment.dueDate = settings.currentDueDate;
      payment.daysLate = daysLate > 0 ? daysLate : 0;
      payment.amount = settings.baseAmount;
      payment.method = chosenMethodLabel;
      payment.transactionId = tx_ref;
      if (daysLate > 0) payment.status = 'overdue';
      await payment.save();
    } else {
      payment = await Payment.create({
        student: studentId,
        parent: req.user.role === 'parent' ? req.user._id : null,
        classroom: classroom._id,
        amount: settings.baseAmount,
        penalty: penalty || 0,
        periodLabel: settings.periodLabel,
        period: 'Monthly',
        dueDate: settings.currentDueDate,
        daysLate: daysLate > 0 ? daysLate : 0,
        status: daysLate > 0 ? 'overdue' : 'pending',
        method: chosenMethodLabel,
        transactionId: tx_ref,
        createdBy: req.user._id
      });
    }

    // Chapa API call with email, phone, and origin fallback
    let payerEmail = req.user.email;
    if (!payerEmail || payerEmail.endsWith('@iscms.com') || !payerEmail.includes('.')) {
      payerEmail = process.env.EMAIL_USER || 'abelyesfa5@gmail.com';
    }

    // Clean phone number for Chapa (supports 09xxxxxxxx / 07xxxxxxxx or +251...)
    let rawPhone = (phoneNumber || req.user.phone || '').toString().trim().replace(/[\s-]/g, '');
    if (rawPhone.startsWith('+251')) rawPhone = `0${rawPhone.slice(4)}`;
    if (rawPhone.startsWith('251')) rawPhone = `0${rawPhone.slice(3)}`;
    if (!/^0[79]\d{8}$/.test(rawPhone)) {
      rawPhone = '0900123456';
    }

    const userFullName = req.user.fullName || req.user.name || 'Parent User';
    const nameParts = userFullName.trim().split(/\s+/);
    const firstName = nameParts[0] || 'Parent';
    const lastName = nameParts.slice(1).join(' ') || 'User';

    const clientOrigin = req.headers.origin || process.env.CLIENT_URL || 'http://localhost:5173';
    // Chapa customization.description allows max 50 chars: letters, numbers, spaces, hyphens, underscores, dots
    const safeDesc = `Tuition ${student.fullName} ${settings.periodLabel}`
      .replace(/[^a-zA-Z0-9 ._-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 50);

    const chapaResponse = await axios.post(
      `${process.env.CHAPA_BASE_URL}/transaction/initialize`,
      {
        amount: totalAmount,
        currency: 'ETB',
        email: payerEmail,
        first_name: firstName,
        last_name: lastName,
        phone_number: rawPhone,
        tx_ref: tx_ref,
        callback_url: `${clientOrigin}/payment/callback`,
        return_url: `${clientOrigin}/payment/success?tx_ref=${tx_ref}`,
        customization: {
          title: 'ISCMS School Fee',
          description: safeDesc
        }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.status(201).json({
      message: 'Payment initiated',
      paymentId: payment._id,
      checkoutUrl: chapaResponse.data.data.checkout_url,
      tx_ref: tx_ref,
      amount: totalAmount
    });
  } catch (error) {
    console.error('=== Chapa initiate ERROR ===');
    console.error(error.response?.data || error.message);
    const rawErr = error.response?.data?.message || error.response?.data?.error || error.message;
    const formattedErr =
      typeof rawErr === 'object' && rawErr !== null
        ? Object.values(rawErr).flat().join(', ')
        : rawErr;
    res.status(500).json({
      message: 'Payment initiation failed',
      error: formattedErr
    });
  }
};
// ==========================================
// VERIFY CHAPA PAYMENT (Webhook / Return)
// GET /api/payments/chapa/verify/:txRef
// ==========================================
exports.verifyChapaPayment = async (req, res) => {
  try {
    const { txRef } = req.params;

    const chapaResponse = await axios.get(
      `${process.env.CHAPA_BASE_URL}/transaction/verify/${txRef}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`
        }
      }
    );

    const data = chapaResponse.data.data;

    if (data.status !== 'success') {
      return res.status(400).json({
        message: 'Payment not successful',
        status: data.status
      });
    }

    const payment = await Payment.findOne({ transactionId: txRef });
    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found' });
    }

    if (payment.status === 'paid') {
      return res.json({ message: 'Already paid', payment });
    }

    payment.status = 'paid';
    payment.paymentDate = new Date();
    if (!payment.method || !payment.method.startsWith('Chapa')) {
      payment.method = 'Chapa';
    }

    await payment.save();

    // Send payment confirmation notification
    try {
      const Notification = require('../models/Notification');
      const notifs = [];
      if (payment.parent) {
        notifs.push({
          recipient: payment.parent,
          title: '💳 Payment Received',
          message: `Your payment of ${payment.totalAmount} ETB for ${payment.periodLabel} has been confirmed. Receipt: ${payment.receiptNumber}`,
          type: 'payment',
          priority: 'normal',
          link: '/parent/history'
        });
      }
      if (payment.student) {
        notifs.push({
          recipient: payment.student,
          title: '💳 School Fee Paid',
          message: `School fee for ${payment.periodLabel} (${payment.totalAmount} ETB) has been paid successfully. Receipt: ${payment.receiptNumber}`,
          type: 'payment',
          priority: 'normal',
          link: '/student/payments'
        });
      }
      if (notifs.length > 0) {
        await Notification.insertMany(notifs);
      }
    } catch (notifErr) {
      console.warn('Failed to dispatch payment notification:', notifErr.message);
    }

    res.json({
      message: 'Payment verified successfully',
      payment,
      receiptNumber: payment.receiptNumber
    });
  } catch (error) {
    console.error('=== Chapa verify ERROR ===');
    console.error(error.response?.data || error.message);
    res.status(500).json({
      message: 'Verification failed',
      error: error.message
    });
  }
};

// ==========================================
// GET ALL PAYMENTS (Admin/Registrar/Head)
// GET /api/payments/all
// ==========================================
exports.getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find({})
      .populate('student', 'fullName email')
      .populate('classroom', 'className gradeLevel')
      .populate('parent', 'fullName email')
      .sort({ createdAt: -1 });

    res.json({
      message: 'All payments fetched',
      count: payments.length,
      payments
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching payments',
      error: error.message
    });
  }
};

// ==========================================
// SEND PAYMENT / PENALTY REMINDERS TO PARENTS
// POST /api/payments/send-reminders/:classId
// ==========================================
exports.sendPaymentReminders = async (req, res) => {
  try {
    const { classId } = req.params;
    const settings = await PaymentSettings.findOne({ classroom: classId, isActive: true });
    if (!settings) {
      return res.status(404).json({ message: 'No active payment deadline for this class' });
    }

    const classroom = await Class.findById(classId).populate('students', 'fullName parent');
    if (!classroom) {
      return res.status(404).json({ message: 'Class not found' });
    }

    const paidIds = await Payment.find({
      classroom: classId,
      periodLabel: settings.periodLabel,
      status: 'paid'
    }).distinct('student');
    const paidSet = new Set(paidIds.map((id) => id.toString()));

    const now = new Date();
    const due = new Date(settings.currentDueDate);
    const daysLate = daysBetween(due, now);
    const { penalty, blocked } = calculatePenalty(daysLate, settings.penaltyRules, settings.blockAfterDays);

    const Notification = require('../models/Notification');
    const notifs = [];

    classroom.students.forEach((student) => {
      if (paidSet.has(student._id.toString())) return;
      if (!student.parent) return;

      let title = '📅 Fee Payment Reminder';
      let msg = `Reminder: ${settings.periodLabel} school fee (${settings.baseAmount} Birr) for ${student.fullName} is due on ${due.toLocaleDateString()}.`;
      let priority = 'normal';

      if (blocked) {
        title = '🚫 Payment Blocked - Late Penalty';
        msg = `Payment for ${student.fullName} (${settings.periodLabel}) is ${daysLate} days overdue and is currently blocked. Please contact the school admin.`;
        priority = 'high';
      } else if (daysLate > 0) {
        title = '⚠️ Overdue Fee & Penalty Notice';
        msg = `${settings.periodLabel} fee for ${student.fullName} is ${daysLate} day(s) late. Current penalty: ${penalty} Birr (Total: ${settings.baseAmount + penalty} Birr).`;
        priority = 'high';
      }

      notifs.push({
        recipient: student.parent,
        sender: req.user._id,
        title,
        message: msg,
        type: 'payment',
        priority,
        link: '/parent/payments'
      });
    });

    if (notifs.length > 0) {
      await Notification.insertMany(notifs);
    }

    res.json({
      message: `Sent ${notifs.length} payment reminder notification(s)`,
      sentCount: notifs.length
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error sending payment reminders',
      error: error.message
    });
  }
};