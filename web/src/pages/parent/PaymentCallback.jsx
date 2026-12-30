import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { useLanguage } from '../../context/useLanguage';
import { ClockIcon, CheckCircleIcon, AlertTriangleIcon } from '../../components/DashboardIcons';

export default function PaymentCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isAm = language === 'am';

  const [status, setStatus] = useState('verifying');
  const [amount, setAmount] = useState('');
  const [receiptNumber, setReceiptNumber] = useState('');
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    const verify = async () => {
      // Chapa may append 'trx_ref' or redirect to return_url as-is; fallback to localStorage
      const txRef =
        searchParams.get('trx_ref') ||
        searchParams.get('tx_ref') ||
        searchParams.get('ref') ||
        localStorage.getItem('pending_chapa_tx_ref');

      if (!txRef) {
        setStatus('error');
        setErrorText(
          isAm ? 'የግብይት መለያ አልተገኘም። እባክዎ አስተዳደሩን ያግኙ።' : 'No transaction reference found. Please contact support.'
        );
        return;
      }

      try {
        const res = await API.get(`/payments/chapa/verify/${txRef}`);
        localStorage.removeItem('pending_chapa_tx_ref');
        const receipt = res.data.receiptNumber || res.data.payment?.receiptNumber || '';
        setReceiptNumber(receipt);
        setAmount(res.data.payment?.totalAmount || '');
        setStatus('success');
        setTimeout(() => navigate('/parent/history'), 4000);
      } catch (err) {
        setStatus('error');
        setErrorText(
          err.response?.data?.message ||
            (isAm ? 'ክፍያውን ማረጋገጥ አልተቻለም። እባክዎ እንደገና ይሞክሩ።' : 'Payment verification failed. Please try again.')
        );
      }
    };

    verify();
  }, [searchParams, navigate, isAm]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center">
        {status === 'verifying' && (
          <>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ClockIcon className="w-9 h-9 animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">
              {isAm ? 'በማረጋገጥ ላይ...' : 'Verifying...'}
            </h1>
            <p className="text-gray-600 mt-2">
              {isAm ? 'ክፍያዎን በChapa በኩል በማረጋገጥ ላይ ነን።' : 'Verifying your payment...'}
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircleIcon className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold text-green-600">
              {isAm ? 'ክፍያው ተሳክቷል!' : 'Payment Successful!'}
            </h1>
            <p className="text-gray-600 mt-2">
              {isAm
                ? `${amount} ብር ክፍያዎ በተሳካ ሁኔታ ተረጋግጧል።`
                : `Payment of ${amount} ETB verified successfully!`}
            </p>
            {receiptNumber && (
              <p className="text-sm font-mono font-bold text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg mt-3 inline-block">
                {isAm ? 'የደረሰኝ ቁጥር' : 'Receipt'}: {receiptNumber}
              </p>
            )}
            <p className="text-xs text-amber-700 mt-3">
              {isAm
                ? 'ሪስትዎን ወደ ፋይል ማውረድዎን አይርሱ — ወደ የክፍያ ታሪክ በመሄድ ላይ...'
                : 'Remember to download your receipt file — redirecting to payment history...'}
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
              <AlertTriangleIcon className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-bold text-red-600">
              {isAm ? 'ክፍያው አልተሳካም' : 'Payment Failed'}
            </h1>
            <p className="text-gray-600 mt-2">{errorText}</p>
            <button
              onClick={() => navigate('/parent/payments')}
              className="mt-4 bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-medium"
            >
              {isAm ? 'እንደገና ይሞክሩ' : 'Try Again'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
