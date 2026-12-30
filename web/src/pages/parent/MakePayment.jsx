import { useEffect, useState } from 'react';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import { useAuth } from '../../context/useAuth';
import {
  DocumentTextIcon,
  CurrencyIcon,
  UsersIcon,
  ClockIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
} from '../../components/DashboardIcons';

export default function MakePayment() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const isAm = language === 'am';

  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [status, setStatus] = useState(null);
  const [policy, setPolicy] = useState(null);
  const [showPolicy, setShowPolicy] = useState(true);
  const [message, setMessage] = useState(null);
  const [processing, setProcessing] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState('telebirr');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');

  // 1. Fetch children linked to this parent + published school rules
  useEffect(() => {
    let cancelled = false;

    const fetchInitial = async () => {
      try {
        const [kidsRes, rulesRes] = await Promise.all([
          API.get('/auth/my-children'),
          API.get('/payments/school-rules').catch(() => ({ data: { policy: null } }))
        ]);
        if (!cancelled) {
          const kids = kidsRes.data.children || [];
          setChildren(kids);
          if (kids.length > 0) setSelectedChild(kids[0]);
          if (rulesRes.data?.policy?.isPublishedToParents) {
            setPolicy(rulesRes.data.policy);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchInitial();
    return () => { cancelled = true; };
  }, []);

  // 2. Fetch payment status for the selected child
  useEffect(() => {
    if (!selectedChild) return;
    let cancelled = false;

    const fetchStatus = async () => {
      try {
        const res = await API.get(`/payments/status/${selectedChild._id}`);
        if (!cancelled) {
          setStatus(res.data);
          setMessage(null);
        }
      } catch (err) {
        if (!cancelled) {
          setStatus(null);
          setMessage({
            type: 'error',
            text: err.response?.data?.message || t('fetchStatusError') || 'Unable to fetch payment status'
          });
        }
      }
    };

    fetchStatus();
    return () => { cancelled = true; };
  }, [selectedChild, t]);

  // 3. Handle Chapa Payment Initiation (Telebirr / CBE / Bank Transfer)
  const handleChapaPay = async () => {
    setProcessing(true);
    setMessage(null);

    try {
      const res = await API.post('/payments/chapa/initiate', {
        studentId: selectedChild._id,
        paymentMethod,
        phoneNumber: phoneNumber.trim() || undefined
      });
      if (res.data.tx_ref) {
        localStorage.setItem('pending_chapa_tx_ref', res.data.tx_ref);
      }
      window.location.href = res.data.checkoutUrl;
    } catch (err) {
      console.error('Chapa error:', err.response?.data);
      const errorMsg = err.response?.data?.error?.email?.[0]
        || (typeof err.response?.data?.error === 'string' ? err.response.data.error : null)
        || err.response?.data?.message
        || err.message
        || (isAm ? 'ክፍያ ማስጀመር አልተቻለም' : 'Payment initiation failed');
      setMessage({
        type: 'error',
        text: typeof errorMsg === 'string'
          ? errorMsg
          : (isAm ? 'ክፍያ ማስጀመር አልተቻለም፤ እባክዎ እንደገና ይሞክሩ።' : 'Payment initiation failed. Please try again.')
      });
      setProcessing(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-gray-500">{t('loading')}</div>;

  if (children.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
            <UsersIcon className="w-7 h-7" />
          </div>
          <p className="text-amber-800 font-bold text-lg mb-2">{t('noChildrenLinked')}</p>
          <p className="text-sm text-amber-700">{t('contactAdminLinkChild')}</p>
        </div>
      </div>
    );
  }

  const birrLabel = t('birr');
  const methods = [
    {
      id: 'telebirr',
      label: isAm ? 'ቴሌብር' : 'Telebirr',
      desc: isAm ? 'በChapa ቴሌብር' : 'Mobile Money'
    },
    {
      id: 'cbebirr',
      label: isAm ? 'ንግድ ባንክ / CBEBirr' : 'CBE Account / CBEBirr',
      desc: isAm ? 'የኢትዮጵያ ንግድ ባንክ' : 'Commercial Bank of Ethiopia'
    },
    {
      id: 'bank',
      label: isAm ? 'ሌሎች ባንኮች' : 'Other Banks / Card',
      desc: isAm ? 'ባንክ ትራንስፈር' : 'Abyssinia, Awash, Dashen'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">{t('makePayment')}</h1>
          <p className="text-sm text-gray-500 mt-1">{t('makePaymentSubtitle')}</p>
        </div>

        {children.length > 1 && (
          <div className="w-full sm:w-auto">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 sm:hidden">
              {t('selectChild')}
            </label>
            <select
              value={selectedChild?._id || ''}
              onChange={(e) => {
                const c = children.find((k) => k._id === e.target.value);
                setSelectedChild(c);
              }}
              className="w-full sm:w-48 px-4 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50 font-medium text-gray-700"
            >
              {children.map((c) => (
                <option key={c._id} value={c._id}>{c.fullName}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* School Rules & Monthly Payment System Notice */}
      {policy && (
        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl overflow-hidden shadow-xs">
          <button
            type="button"
            onClick={() => setShowPolicy(!showPolicy)}
            className="w-full px-5 py-3.5 flex items-center justify-between text-left bg-amber-100/70 hover:bg-amber-100 transition"
          >
            <span className="font-bold text-sm text-amber-950 flex items-center gap-2">
              <DocumentTextIcon className="w-5 h-5 text-amber-700 shrink-0" />
              <span>
                {isAm
                  ? 'የትምህርት ቤታችን ህግና ደንብ እንዲሁም የወርሃዊ ክፍያ ስርዓት'
                  : 'School Rules, Regulations & Monthly Payment Policy'}
              </span>
            </span>
            <span className="text-xs font-semibold text-amber-800">
              {showPolicy ? (isAm ? 'ደብቅ ▲' : 'Hide ▲') : (isAm ? 'አሳይ ▼' : 'Show ▼')}
            </span>
          </button>
          {showPolicy && (
            <div className="p-5 text-xs sm:text-sm text-amber-950 whitespace-pre-line leading-relaxed">
              {isAm ? policy.policyAm : policy.policyEn}
            </div>
          )}
        </div>
      )}

      {message && (
        <div className={`px-4 py-3 rounded-xl border ${
          message.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      {/* Closed Billing Period */}
      {status && status.status === 'closed' && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center shadow-xs">
          <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-slate-200/70 text-slate-600 flex items-center justify-center">
            <ClockIcon className="w-7 h-7" />
          </div>
          <p className="text-slate-800 font-bold text-lg mb-1">
            {isAm ? 'ወርሃዊ የክፍያ ጊዜ አሁን ዝግ ነው' : 'Monthly Payment Window Is Currently Closed'}
          </p>
          <p className="text-sm text-slate-600">
            {isAm
              ? 'አድሚኑ የሚቀጥለውን ወርሃዊ ክፍያ አክቲቬት ሲያደርግ ማሳወቂያ ይደርስዎታል።'
              : 'You will receive a notification as soon as the administrator activates the next monthly billing period.'}
          </p>
        </div>
      )}

      {/* Paid Status */}
      {status && status.status === 'paid' && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <CheckCircleIcon className="w-8 h-8" />
          </div>
          <p className="text-emerald-800 font-bold text-xl mb-2">{t('alreadyPaid')}</p>
          <p className="text-sm text-emerald-700">
            {t('receiptNumber')}: <span className="font-mono font-bold">{status.payment?.receiptNumber || 'N/A'}</span>
          </p>
        </div>
      )}

      {/* Blocked Status (5+ days late) */}
      {status && status.status === 'blocked' && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
            <AlertTriangleIcon className="w-8 h-8" />
          </div>
          <p className="text-red-800 font-bold text-xl mb-2">{t('paymentBlocked')}</p>
          <p className="text-sm text-red-700">
            {isAm
              ? `ወርሃዊ ክፍያው ${status.daysLate} ቀናት ስላለፈው በኦንላይን መክፈል አይቻልም። እባክዎ በአካል ወደ ትምህርት ቤታችን ይቅረቡ።`
              : `Your monthly fee is ${status.daysLate} days overdue (5+ days). Online payment is blocked; please come to the school in person.`}
          </p>
        </div>
      )}

      {/* Payment Details */}
      {status && status.status !== 'paid' && status.status !== 'blocked' && status.status !== 'closed' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-6 text-white">
            <h2 className="text-lg font-bold">{t('paymentDetails')}</h2>
            <p className="text-indigo-100 text-sm mt-1">
              {isAm
                ? 'በChapa ሙከራ/ክፍያ ስርዓት (ቴሌብር፣ ንግድ ባንክ እና ሌሎች ባንኮች) በደህንነት ይክፈሉ'
                : 'Secure payment via Chapa (Telebirr, CBE Account, and Other Banks)'}
            </p>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <dl className="space-y-3">
              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <dt className="text-gray-500 font-medium">{t('period')}</dt>
                <dd className="font-bold text-gray-800">{status.periodLabel || '—'}</dd>
              </div>
              {status.dueDate && (
                <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                  <dt className="text-gray-500 font-medium">{isAm ? 'የመጨረሻ ቀን (30 ቀን)' : 'Due Date (30-Day Window)'}</dt>
                  <dd className="font-semibold text-gray-800">
                    {new Date(status.dueDate).toLocaleDateString()}
                  </dd>
                </div>
              )}
              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <dt className="text-gray-500 font-medium">{t('baseAmount')}</dt>
                <dd className="font-bold text-gray-800">{status.baseAmount} {birrLabel}</dd>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <dt className="text-gray-500 font-medium">{t('daysLate')}</dt>
                <dd className={`font-bold ${status.daysLate > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {status.daysLate > 0 ? `${status.daysLate} ${t('days')}` : t('onTime')}
                </dd>
              </div>
              {status.penalty > 0 && (
                <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                  <dt className="text-gray-500 font-medium">{t('penalty')}</dt>
                  <dd className="font-bold text-red-600">+{status.penalty} {birrLabel}</dd>
                </div>
              )}

              <div className="flex justify-between items-center py-4 bg-indigo-50 px-4 rounded-xl mt-2">
                <dt className="font-bold text-indigo-900 text-lg">{t('totalDue')}</dt>
                <dd className="font-bold text-2xl text-indigo-600">
                  {status.totalAmount} <span className="text-lg">{birrLabel}</span>
                </dd>
              </div>
            </dl>

            {/* Chapa Channel Selector (Telebirr, CBE Account, Other Bank) */}
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700">
                {isAm ? 'የChapa መክፈያ ዘዴ ይምረጡ' : 'Select Chapa Payment Channel'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {methods.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    className={`p-3 rounded-xl border text-left transition ${
                      paymentMethod === m.id
                        ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200'
                        : 'border-slate-200 hover:border-indigo-300 bg-white'
                    }`}
                  >
                    <p className="font-bold text-sm text-gray-800">{m.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{m.desc}</p>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  {isAm ? 'የቴሌብር / የባንክ ስልክ ቁጥር' : 'Telebirr / Bank Mobile Number'}
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="0900123456"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  {isAm
                    ? 'በChapa ገጽ ላይ ቴሌብር፣ የንግድ ባንክ አካውንት ወይም ሌሎች ባንኮችን መርጠው መክፈል ይችላሉ፤ ከከፈሉ በኋላ ሪስትዎን ማውረድዎን አይርሱ።'
                    : 'On Chapa checkout you can pay using Telebirr, CBE Account / CBEBirr, or Other Banks. Remember to download your receipt afterwards.'}
                </p>
              </div>
            </div>

            {/* Chapa Payment Button */}
            <button
              onClick={handleChapaPay}
              disabled={processing}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
            >
              {processing ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  {t('redirecting')}
                </>
              ) : (
                <>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                  {(t('payWithChapa') || 'Pay {amount} Birr with Chapa').replace('{amount}', status.totalAmount)}
                </>
              )}
            </button>

            <p className="text-xs text-center text-slate-400 flex items-center justify-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
              {t('securePayment')}
            </p>
          </div>
        </div>
      )}

      {/* No active payment */}
      {!status && !message && (
        <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-slate-300 text-slate-500">
          <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CurrencyIcon className="w-8 h-8" />
          </div>
          {t('noActivePayment')}
        </div>
      )}
    </div>
  );
}
