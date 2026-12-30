import { useEffect, useState } from 'react';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import {
  DocumentTextIcon,
  AlertTriangleIcon,
  CurrencyIcon,
  BellIcon,
  CheckCircleIcon,
} from '../../components/DashboardIcons';

const defaultDueDateStr = () => {
  const d = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  return d.toISOString().split('T')[0];
};

const defaultPeriodLabel = () => {
  return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

export default function Payments() {
  const { t, language } = useLanguage();
  const isAm = language === 'am';

  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState([]);
  const [finance, setFinance] = useState(null);
  const [periods, setPeriods] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [overdueData, setOverdueData] = useState(null);
  const [showDeadlineForm, setShowDeadlineForm] = useState(false);
  const [showRulesPanel, setShowRulesPanel] = useState(false);
  const [message, setMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [savingRules, setSavingRules] = useState(false);

  const [form, setForm] = useState({
    classroomId: 'all',
    currentDueDate: defaultDueDateStr(),
    periodLabel: defaultPeriodLabel(),
    baseAmount: 1500,
    penaltyRules: { 1: 200, 2: 400, 3: 500, 4: 500 },
    blockAfterDays: 5,
    notifyParents: true
  });

  const [policyForm, setPolicyForm] = useState({
    policyAm: '',
    policyEn: '',
    isPublishedToParents: true
  });

  const loadData = async (isCancelled = () => false) => {
    try {
      const [classesRes, financeRes, periodsRes, rulesRes] = await Promise.all([
        API.get('/classes'),
        API.get('/reports/finance/summary'),
        API.get('/payments/periods').catch(() => ({ data: { periods: [] } })),
        API.get('/payments/school-rules').catch(() => ({ data: { policy: null } }))
      ]);

      if (!isCancelled()) {
        setClasses(classesRes.data.classes || []);
        setFinance(financeRes.data);
        setPeriods(periodsRes.data.periods || []);
        if (rulesRes.data?.policy) {
          setPolicyForm({
            policyAm: rulesRes.data.policy.policyAm || '',
            policyEn: rulesRes.data.policy.policyEn || '',
            isPublishedToParents: Boolean(rulesRes.data.policy.isPublishedToParents)
          });
        }
      }
    } catch (err) {
      if (!isCancelled()) {
        setMessage({
          type: 'error',
          text: err.response?.data?.message || (isAm ? 'መረጃውን ማምጣት አልተቻለም' : 'Failed to load data')
        });
      }
    } finally {
      if (!isCancelled()) setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      try {
        const [classesRes, financeRes, periodsRes, rulesRes] = await Promise.all([
          API.get('/classes'),
          API.get('/reports/finance/summary'),
          API.get('/payments/periods').catch(() => ({ data: { periods: [] } })),
          API.get('/payments/school-rules').catch(() => ({ data: { policy: null } }))
        ]);

        if (!cancelled) {
          setClasses(classesRes.data.classes || []);
          setFinance(financeRes.data);
          setPeriods(periodsRes.data.periods || []);
          if (rulesRes.data?.policy) {
            setPolicyForm({
              policyAm: rulesRes.data.policy.policyAm || '',
              policyEn: rulesRes.data.policy.policyEn || '',
              isPublishedToParents: Boolean(rulesRes.data.policy.isPublishedToParents)
            });
          }
        }
      } catch (err) {
        if (!cancelled) {
          setMessage({
            type: 'error',
            text: err.response?.data?.message || (isAm ? 'መረጃውን ማምጣት አልተቻለም' : 'Failed to load data')
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    init();
    return () => {
      cancelled = true;
    };
  }, [isAm]);

  const loadOverdue = async (classId) => {
    try {
      const res = await API.get(`/payments/overdue/${classId}`);
      setOverdueData(res.data);
    } catch (err) {
      setOverdueData(null);
      console.error(err);
    }
  };

  const handleSendReminders = async () => {
    if (!selectedClass) return;
    setMessage(null);
    try {
      const res = await API.post(`/payments/send-reminders/${selectedClass}`);
      setMessage({
        type: 'success',
        text: isAm
          ? `${res.data.sentCount || 0} ለሆኑ ወላጆች የክፍያ ማስታወሻ ተልኳል።`
          : res.data.message
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || (isAm ? 'ማስታወሻ መላክ አልተቻለም' : 'Failed to send reminders')
      });
    }
  };

  const handleSetDeadline = async (e) => {
    e.preventDefault();
    setMessage(null);
    setSubmitting(true);

    try {
      const res = await API.post('/payments/set-deadline', form);
      setMessage({
        type: 'success',
        text: isAm
          ? `ወርሃዊ ክፍያ ለ${res.data.settingsCount || 1} ክፍል(ሎች) አክቲቬት ተደርጓል፤ ለ${res.data.notifiedParentsCount || 0} ወላጆች መልዕክት ተልኳል።`
          : res.data.message
      });
      setShowDeadlineForm(false);
      setForm({
        classroomId: 'all',
        currentDueDate: defaultDueDateStr(),
        periodLabel: defaultPeriodLabel(),
        baseAmount: 1500,
        penaltyRules: { 1: 200, 2: 400, 3: 500, 4: 500 },
        blockAfterDays: 5,
        notifyParents: true
      });
      await loadData();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || (isAm ? 'የክፍያ ጊዜውን ማስጀመር አልተቻለም' : 'Failed to activate monthly billing')
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClosePeriod = async (periodId) => {
    const confirmText = periodId === 'all'
      ? (isAm ? 'ሁሉንም ንቁ የክፍያ ጊዜያት መዝጋት ይፈልጋሉ?' : 'Close all active billing periods?')
      : (isAm ? 'ይህን የክፍያ ጊዜ መዝጋት ይፈልጋሉ?' : 'Close this active payment period?');
    if (!window.confirm(confirmText)) return;

    setMessage(null);
    try {
      const res = await API.put(`/payments/deadline/${periodId}/close`);
      setMessage({
        type: 'success',
        text: isAm ? 'የክፍያ ጊዜው በተሳካ ሁኔታ ተዘግቷል።' : res.data.message
      });
      await loadData();
      if (selectedClass) loadOverdue(selectedClass);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || (isAm ? 'የክፍያ ጊዜውን መዝጋት አልተቻለም' : 'Failed to close payment period')
      });
    }
  };

  const handlePublishRules = async (sendNotification) => {
    setSavingRules(true);
    setMessage(null);
    try {
      const res = await API.post('/payments/school-rules/publish', {
        ...policyForm,
        sendNotification
      });
      setMessage({
        type: 'success',
        text: isAm
          ? (sendNotification
            ? `የትምህርት ቤቱ ህግና የክፍያ ስርዓት ተቀምጦ ለ${res.data.notifiedParentsCount || 0} ወላጆች ተልኳል።`
            : 'የትምህርት ቤቱ ህግና የክፍያ ስርዓት በተሳካ ሁኔታ ተዘምኗል።')
          : res.data.message
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || (isAm ? 'ህጉን ማስቀመጥ አልተቻለም' : 'Failed to update school rules')
      });
    } finally {
      setSavingRules(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-500">{t('loading')}</div>;
  }

  const activePeriods = periods.filter((p) => p.isActive);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">{t('payments') || (isAm ? 'ክፍያዎች' : 'Payments')}</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            {isAm
              ? 'ወርሃዊ ክፍያ ያስጀምሩ፣ የትምህርት ቤቱን ደንብ ለወላጆች ይላኩ፣ ክፍያዎችን ይዝጉ እና የዘገዩትን ይከታተሉ'
              : 'Activate monthly billing cycles, manage parent school rules, close periods, and track overdue students'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setShowRulesPanel(!showRulesPanel);
              setShowDeadlineForm(false);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition flex items-center gap-1.5 ${
              showRulesPanel
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <DocumentTextIcon className="w-4 h-4 shrink-0" />
            <span>{isAm ? 'የት/ቤቱ ህግና የክፍያ ደንብ' : 'School & Payment Rules'}</span>
          </button>
          <button
            onClick={() => {
              setShowDeadlineForm(!showDeadlineForm);
              setShowRulesPanel(false);
            }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium shrink-0"
          >
            {showDeadlineForm
              ? t('cancel')
              : (isAm ? '+ ወርሃዊ ክፍያ አክቲቬት አድርግ' : '+ Activate Monthly Billing')}
          </button>
        </div>
      </div>

      {message && (
        <div
          className={`px-4 py-3 rounded-lg text-sm ${
            message.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* School Rules & Payment Business Rule Editor */}
      {showRulesPanel && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-amber-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3">
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                {isAm ? 'ለወላጆች የሚተላለፍ የትምህርት ቤቱ ህግና የክፍያ ስርዓት' : 'Parent School Rules & Monthly Fee Policy'}
              </h2>
              <p className="text-xs text-gray-500">
                {isAm
                  ? 'ወላጆች በዳሽቦርዳቸው እና በክፍያ ገጻቸው ላይ የሚያዩትን ህግ ያስተዳድሩ እና ማሳወቂያ ይላኩ'
                  : 'Control the policy notice displayed to parents on their portal and push notifications.'}
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={policyForm.isPublishedToParents}
                onChange={(e) => setPolicyForm({ ...policyForm, isPublishedToParents: e.target.checked })}
                className="w-4 h-4 text-indigo-600 rounded"
              />
              {isAm ? 'በወላጅ ፖርታል ላይ ይታይ' : 'Visible in Parent Portal'}
            </label>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {isAm ? 'የአማርኛ መልዕክት እና ደንብ' : 'Amharic Rules Notice'}
              </label>
              <textarea
                rows={12}
                value={policyForm.policyAm}
                onChange={(e) => setPolicyForm({ ...policyForm, policyAm: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs leading-relaxed focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                {isAm ? 'የእንግሊዝኛ መልዕክት እና ደንብ' : 'English Rules Notice'}
              </label>
              <textarea
                rows={12}
                value={policyForm.policyEn}
                onChange={(e) => setPolicyForm({ ...policyForm, policyEn: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs leading-relaxed focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={savingRules}
              onClick={() => handlePublishRules(false)}
              className="bg-slate-700 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50"
            >
              {isAm ? 'ለውጦችን አስቀምጥ' : 'Save Changes'}
            </button>
            <button
              type="button"
              disabled={savingRules}
              onClick={() => handlePublishRules(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50"
            >
              {isAm ? 'አስቀምጥ እና ለሁሉም ወላጆች ላክ' : 'Save & Notify All Parents'}
            </button>
          </div>
        </div>
      )}

      {/* Activate Monthly Billing Form */}
      {showDeadlineForm && (
        <form
          onSubmit={handleSetDeadline}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4"
        >
          <h2 className="text-lg font-bold text-gray-800">
            {isAm ? 'ወርሃዊ ክፍያ አክቲቬት ያድርጉ (ለ30 ቀናት)' : 'Activate Monthly Tuition Billing (30-Day Window)'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {isAm ? 'ክፍል' : 'Class'}
              </label>
              <select
                required
                value={form.classroomId}
                onChange={(e) => setForm({ ...form, classroomId: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                <option value="all">{isAm ? 'ሁሉም ክፍሎች' : 'All Classes'}</option>
                {classes.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.className}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {isAm ? 'የወሩ ስም (Period)' : 'Period Label'}
              </label>
              <input
                required
                type="text"
                placeholder={isAm ? 'ለምሳሌ፡ ሚያዝያ 2019 / April 2027' : 'e.g., April 2027'}
                value={form.periodLabel}
                onChange={(e) => setForm({ ...form, periodLabel: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {isAm ? 'የመጨረሻ ቀን (ከታዘዘበት 30 ቀን)' : 'Due Date (Default: 30 Days from Today)'}
              </label>
              <input
                required
                type="date"
                value={form.currentDueDate}
                onChange={(e) => setForm({ ...form, currentDueDate: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {isAm ? 'መደበኛ ወርሃዊ ክፍያ (ብር)' : 'Monthly Tuition Fee (Birr)'}
              </label>
              <input
                required
                type="number"
                value={form.baseAmount}
                onChange={(e) => setForm({ ...form, baseAmount: Number(e.target.value) })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <p className="text-sm font-medium text-gray-700 mb-3">
              {isAm
                ? 'ከ30 ቀናት ገደብ በኋላ የሚተገበሩ የቅጣት ህጎች'
                : 'Late Penalty Business Rules (After 30-Day Window)'}
            </p>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center bg-white p-3 rounded-lg border">
                <div className="text-xs text-gray-500">{isAm ? '1 ቀን ሲያልፍ' : '1 day late'}</div>
                <div className="text-base sm:text-lg font-bold text-red-600">+200 {t('birr')}</div>
                <div className="text-[11px] text-gray-500">{Number(form.baseAmount) + 200} {t('birr')}</div>
              </div>
              <div className="text-center bg-white p-3 rounded-lg border">
                <div className="text-xs text-gray-500">{isAm ? '2 ቀናት ሲያልፍ' : '2 days late'}</div>
                <div className="text-base sm:text-lg font-bold text-red-600">+400 {t('birr')}</div>
                <div className="text-[11px] text-gray-500">{Number(form.baseAmount) + 400} {t('birr')}</div>
              </div>
              <div className="text-center bg-white p-3 rounded-lg border">
                <div className="text-xs text-gray-500">{isAm ? '3 ቀናት ሲያልፍ' : '3 days late'}</div>
                <div className="text-base sm:text-lg font-bold text-red-600">+500 {t('birr')}</div>
                <div className="text-[11px] text-gray-500">{Number(form.baseAmount) + 500} {t('birr')}</div>
              </div>
            </div>
            <div className="mt-3 text-center text-xs sm:text-sm text-red-700 bg-red-50 p-2.5 rounded-lg flex items-center justify-center gap-1.5">
              <AlertTriangleIcon className="w-4 h-4 shrink-0" />
              <span>
                {isAm
                  ? '5 ቀንና ከዚያ በላይ ካለፈ ክፍያ ይዘጋል — ወላጅ በአካል ት/ቤት መገኘት አለበት'
                  : '5+ days overdue → Online payment is BLOCKED (Parent must appear at school in person)'}
              </span>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.notifyParents}
              onChange={(e) => setForm({ ...form, notifyParents: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded"
            />
            {isAm
              ? 'አክቲቬት እንደሆነ ወዲያውኑ ለወላጆች የክፍያ ማሳወቂያ መልዕክት ይላክ'
              : 'Automatically send payment notification to all parents on activation'}
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl font-medium disabled:opacity-50"
          >
            {submitting
              ? (isAm ? 'በማስጀመር ላይ...' : 'Activating...')
              : (isAm ? 'ወርሃዊ ክፍያ አክቲቬት አድርግ' : 'Activate Monthly Billing')}
          </button>
        </form>
      )}

      {/* Active Monthly Billing Periods */}
      <section className="bg-white rounded-2xl shadow-xs border border-slate-100 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2 className="text-base sm:text-lg font-bold text-gray-800">
            {isAm ? 'ንቁ እና የተዘጉ የወርሃዊ ክፍያ ጊዜያት' : 'Monthly Billing Cycles'}
          </h2>
          {activePeriods.length > 0 && (
            <button
              type="button"
              onClick={() => handleClosePeriod('all')}
              className="text-xs font-semibold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 px-3 py-1.5 rounded-lg transition"
            >
              {isAm ? `ሁሉንም ንቁ (${activePeriods.length}) ዝጋ` : `Close All Active (${activePeriods.length})`}
            </button>
          )}
        </div>

        {periods.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">
            {isAm ? 'እስካሁን የተከፈተ የክፍያ ጊዜ የለም።' : 'No monthly billing periods activated yet.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b text-xs text-gray-500 uppercase">
                <tr>
                  <th className="px-3 py-2.5 text-left">{isAm ? 'ክፍል' : 'Class'}</th>
                  <th className="px-3 py-2.5 text-left">{isAm ? 'ወር / ጊዜ' : 'Period'}</th>
                  <th className="px-3 py-2.5 text-left">{isAm ? 'መጠን' : 'Fee'}</th>
                  <th className="px-3 py-2.5 text-left">{isAm ? 'የመጨረሻ ቀን' : 'Due Date'}</th>
                  <th className="px-3 py-2.5 text-center">{t('status')}</th>
                  <th className="px-3 py-2.5 text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {periods.slice(0, 20).map((p) => (
                  <tr key={p._id} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="px-3 py-2.5 font-medium text-gray-800 whitespace-nowrap">
                      {p.classroom?.className || '—'}
                    </td>
                    <td className="px-3 py-2.5 text-gray-700 whitespace-nowrap">{p.periodLabel}</td>
                    <td className="px-3 py-2.5 font-semibold text-gray-800 whitespace-nowrap">
                      {p.baseAmount} {t('birr')}
                    </td>
                    <td className="px-3 py-2.5 text-gray-600 whitespace-nowrap">
                      {new Date(p.currentDueDate).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2.5 text-center whitespace-nowrap">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${
                          p.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {p.isActive ? (isAm ? 'ክፍት (ንቁ)' : 'Active / Open') : (isAm ? 'ተዘግቷል' : 'Closed')}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      {p.isActive ? (
                        <button
                          type="button"
                          onClick={() => handleClosePeriod(p._id)}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 bg-red-50 px-2.5 py-1 rounded-lg"
                        >
                          {isAm ? 'ዝጋ' : 'Close'}
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400">
                          {p.closedAt ? new Date(p.closedAt).toLocaleDateString() : '—'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Finance Summary */}
      <section>
        <h2 className="text-base sm:text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
          <CurrencyIcon className="w-5 h-5 text-emerald-600" />
          {isAm ? 'የፋይናንስ ማጠቃለያ' : 'Finance Summary'}
        </h2>
        <div className="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
          <FinanceCard
            title={t('totalCollected') || 'Total Collected'}
            value={`${finance?.summary?.totalPaid || 0} ${t('birr')}`}
            color="emerald"
          />
          <FinanceCard
            title={t('paid') || 'Paid'}
            value={finance?.summary?.paidCount || 0}
            color="green"
          />
          <FinanceCard
            title={t('pending') || 'Pending'}
            value={finance?.summary?.pendingCount || 0}
            color="yellow"
          />
          <FinanceCard
            title={t('penalties') || 'Penalties'}
            value={`${finance?.summary?.totalPenalties || 0} ${t('birr')}`}
            color="red"
          />
        </div>
      </section>

      {/* Overdue Tracker */}
      <section>
        <h2 className="text-lg font-bold text-gray-700 mb-3 flex items-center gap-2">
          <AlertTriangleIcon className="w-5 h-5 text-amber-600" />
          {isAm ? 'ክፍያ ያዘገዩ ተማሪዎች' : 'Overdue Students'}
        </h2>

        <div className="bg-white p-4 rounded-xl shadow-xs border border-slate-100 mb-4 flex flex-wrap gap-3 items-center">
          <label className="text-sm font-medium text-gray-700">
            {isAm ? 'ክፍል ይምረጡ:' : 'Select Class:'}
          </label>
          <select
            value={selectedClass}
            onChange={(e) => {
              setSelectedClass(e.target.value);
              if (e.target.value) loadOverdue(e.target.value);
              else setOverdueData(null);
            }}
            className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="">{isAm ? '-- ክፍል ይምረጡ --' : '-- Choose class --'}</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.className}
              </option>
            ))}
          </select>
          {selectedClass && (
            <button
              type="button"
              onClick={handleSendReminders}
              className="ml-auto bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5"
            >
              <BellIcon className="w-4 h-4" />
              {isAm ? 'የክፍያ / የቅጣት ማስታወሻ ላክ' : 'Send Fee / Penalty Reminders'}
            </button>
          )}
        </div>

        {overdueData && (
          <div className="bg-white rounded-xl shadow-xs border border-slate-100 overflow-x-auto">
            {overdueData.daysLate <= 0 ? (
              <div className="p-6 text-center text-green-600 font-medium flex items-center justify-center gap-2">
                <CheckCircleIcon className="w-5 h-5 shrink-0" />
                <span>{isAm ? 'ሁሉም በወቅቱ ከፍለዋል — የዘገየ ተማሪ የለም!' : 'No overdue students — everyone paid on time!'}</span>
              </div>
            ) : overdueData.count === 0 ? (
              <div className="p-6 text-center text-gray-500">
                {isAm ? 'ለዚህ ክፍል የዘገየ ተማሪ የለም።' : 'No overdue students for this class.'}
              </div>
            ) : (
              <>
                <div className="bg-yellow-50 px-4 py-3 border-b border-yellow-200">
                  <span className="text-sm font-medium text-yellow-800">
                    {isAm
                      ? `${overdueData.count} ተማሪ(ዎች) በ${overdueData.daysLate} ቀን(ናት) ዘግይተዋል`
                      : `${overdueData.count} student(s) overdue by ${overdueData.daysLate} day(s)`}
                  </span>
                </div>
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        {t('student')}
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        {t('daysLate')}
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        {t('penalty')}
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                        {t('status')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {overdueData.overdueStudents.map((s) => (
                      <tr key={s.student.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm">
                          <div className="font-medium text-gray-800">{s.student.fullName}</div>
                          <div className="text-xs text-gray-500">{s.student.email}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-center">{s.daysLate}</td>
                        <td className="px-4 py-3 text-sm text-center">
                          {s.blocked ? '—' : `${s.penalty} ${t('birr')}`}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {s.blocked ? (
                            <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-800 font-semibold">
                              {isAm ? 'ታግዷል (በአካል ይቅረቡ)' : 'BLOCKED'}
                            </span>
                          ) : (
                            <span className="text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-800 font-semibold">
                              {t('overdue')}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}

        {!overdueData && (
          <div className="text-center py-6 text-gray-500 bg-gray-50 rounded-xl">
            {isAm ? 'የዘገዩ ተማሪዎችን ለማየት ከላይ ክፍል ይምረጡ።' : 'Select a class above to see overdue students.'}
          </div>
        )}
      </section>
    </div>
  );
}

function FinanceCard({ title, value, color }) {
  const colors = {
    emerald: 'border-l-emerald-500',
    green: 'border-l-green-500',
    yellow: 'border-l-yellow-500',
    red: 'border-l-red-500'
  };

  return (
    <div className={`bg-white rounded-xl shadow-xs p-2.5 sm:p-4 border border-slate-100 border-l-4 ${colors[color]}`}>
      <div className="text-[10px] sm:text-xs font-semibold text-gray-500 mb-1 leading-tight line-clamp-2">{title}</div>
      <div className="text-base sm:text-2xl font-bold text-gray-800 truncate">{value ?? 0}</div>
    </div>
  );
}
