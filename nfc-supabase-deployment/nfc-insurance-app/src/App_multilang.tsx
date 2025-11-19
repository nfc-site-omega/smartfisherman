import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle, XCircle, AlertCircle, Nfc, Loader2, Shield, Sparkles, Zap, User, Scan } from 'lucide-react';
import { initReactI18next } from 'react-i18next';
import i18n from './i18n';
import LanguageSelector from './components/LanguageSelector';

// Initialize i18n
i18n.use(initReactI18next);

interface VerificationResult {
  status: 'active' | 'expired' | 'not_found';
  message: string;
  description: string;
  color: string;
  customer?: {
    name: string;
    insuranceNumber: string;
    activationDate: string;
    expiryDate: string;
  };
}

function App() {
  const { t } = useTranslation();
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string>('');
  const [nfcSupported, setNfcSupported] = useState<boolean | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // التحقق من دعم Web NFC API
    if ('NDEFReader' in window) {
      setNfcSupported(true);
    } else {
      setNfcSupported(false);
    }
  }, []);

  const verifyInsurance = async (insuranceNumber: string) => {
    try {
      setIsLoading(true);
      setError('');
      
      const response = await fetch('https://tahhjlvpyxknkjhxlkpv.supabase.co/functions/v1/verify-insurance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRhaGhqbHZweXhrbmtqaHhsa3B2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxNjg2MzcsImV4cCI6MjA3Nzc0NDYzN30.gFtusksOXv7WG73ZApnViW7byOW7JR1I2nQJbL55RSQ',
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRhaGhqbHZweXhrbmtqaHhsa3B2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxNjg2MzcsImV4cCI6MjA3Nzc0NDYzN30.gFtusksOXv7WG73ZApnViW7byOW7JR1I2nQJbL55RSQ'
        },
        body: JSON.stringify({ insuranceNumber }),
      });

      const data = await response.json();
      setResult(data);
      setIsLoading(false);
    } catch (err) {
      setError(t('errors.serverConnection'));
      setIsLoading(false);
      console.error(err);
    }
  };

  const startNFCScan = async () => {
    if (!nfcSupported) {
      setError(t('errors.nfcNotSupported'));
      return;
    }

    try {
      setIsScanning(true);
      setError('');
      setResult(null);

      // @ts-ignore - Web NFC API
      const ndef = new NDEFReader();
      await ndef.scan();

      console.log('بدأ مسح NFC. قرّب البطاقة من القارئ...');

      ndef.addEventListener('reading', ({ serialNumber }: any) => {
        console.log('تم قراءة البطاقة:', serialNumber);
        setIsScanning(false);
        
        verifyInsurance(serialNumber.replace(/:/g, ''));
      });

      ndef.addEventListener('readingerror', () => {
        setError(t('errors.nfcError'));
        setIsScanning(false);
      });
    } catch (err: any) {
      setError(t('errors.nfcScanError', { error: err.message }));
      setIsScanning(false);
      console.error(err);
    }
  };

  const handleManualVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualInput.trim()) {
      verifyInsurance(manualInput.trim());
    }
  };

  const getStatusIcon = () => {
    if (!result) return null;
    
    switch (result.status) {
      case 'active':
        return <CheckCircle className="w-40 h-40 text-emerald-400 drop-shadow-2xl animate-bounce-in" />;
      case 'expired':
        return <XCircle className="w-40 h-40 text-red-500 drop-shadow-2xl animate-shake" />;
      case 'not_found':
        return <AlertCircle className="w-40 h-40 text-gray-400 drop-shadow-2xl animate-fade-in" />;
    }
  };

  const getStatusColor = () => {
    if (!result) return '';
    
    switch (result.status) {
      case 'active':
        return 'bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50 border-3 border-emerald-300 shadow-emerald-200/50 shadow-2xl';
      case 'expired':
        return 'bg-gradient-to-br from-red-50 via-rose-50 to-pink-50 border-3 border-red-300 shadow-red-200/50 shadow-2xl';
      case 'not_found':
        return 'bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 border-3 border-slate-300 shadow-slate-200/50 shadow-2xl';
    }
  };

  const getStatusBorderGlow = () => {
    if (!result) return '';
    
    switch (result.status) {
      case 'active':
        return 'border-l-[8px] border-l-emerald-500';
      case 'expired':
        return 'border-l-[8px] border-l-red-500';
      case 'not_found':
        return 'border-l-[8px] border-l-slate-400';
    }
  };

  const getStatusMessageColor = () => {
    if (!result) return '';
    
    switch (result.status) {
      case 'active':
        return 'text-emerald-800';
      case 'expired':
        return 'text-red-800';
      case 'not_found':
        return 'text-slate-800';
    }
  };

  const getStatusMessage = () => {
    if (!result) return '';
    
    switch (result.status) {
      case 'active':
        return t('status.active');
      case 'expired':
        return t('status.expired');
      case 'not_found':
        return t('status.notFound');
    }
  };

  const getCustomerTranslation = (key: string, value: string) => {
    // For customer data, we'll pass through as-is for now
    // In a real app, you might want to translate names too
    return value;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4 relative overflow-hidden" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      {/* زر تبديل اللغة في الزاوية */}
      <div className="absolute top-4 right-4 z-50">
        <LanguageSelector />
      </div>

      {/* خلفية متحركة محسّنة */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float-reverse"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float-slow"></div>
        <div className="absolute top-1/2 right-1/3 w-60 h-60 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-15 animate-float-medium"></div>
      </div>

      <div className="max-w-4xl w-full bg-white/95 backdrop-blur-2xl rounded-3xl shadow-2xl p-10 md:p-12 relative z-10 animate-slide-up">
        {/* شعار OMEGA محسّن */}
        <div className="text-center mb-10">
          <div className={`inline-flex items-center gap-4 mb-8 ${i18n.language === 'ar' ? 'flex-row-reverse' : ''}`}>
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl blur-2xl opacity-60 animate-pulse"></div>
              <div className="relative bg-gradient-to-br from-purple-600 via-blue-600 to-purple-700 rounded-2xl p-5 shadow-2xl group-hover:scale-105 transition-transform duration-300">
                <Shield className="w-14 h-14 text-white" />
              </div>
            </div>
            <div className="text-right">
              <h1 className="text-6xl font-black bg-gradient-to-r from-purple-600 via-blue-600 to-purple-700 bg-clip-text text-transparent drop-shadow-lg">
                {t('app.title')}
              </h1>
              <div className={`flex items-center gap-2 ${i18n.language === 'ar' ? 'justify-end' : 'justify-start'}`}>
                <Sparkles className="w-5 h-5 text-amber-400 animate-spin" />
                <span className="text-lg font-bold text-gray-700">{t('app.subtitle')}</span>
              </div>
            </div>
          </div>
          
          <p className="text-xl text-gray-700 font-bold mb-2">
            {t('header.mainTitle')}
          </p>
          <p className="text-base text-gray-600">
            {t('header.subTitle')}
          </p>
        </div>

        {/* Error Message محسّن */}
        {error && (
          <div className="mb-8 p-6 bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-300 rounded-2xl shadow-lg animate-shake">
            <p className="text-red-700 text-center font-bold text-lg">{error}</p>
          </div>
        )}

        {/* الإدخال اليدوي - الخيار الأساسي */}
        <div className="mb-8">
          <div className="relative mb-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t-3 border-gradient-to-r from-purple-400 to-blue-400"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <div className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-full shadow-lg">
                <div className={`flex items-center gap-2 ${i18n.language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <User className="w-5 h-5" />
                  <span className="text-lg">{t('verification.mainTitle')}</span>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleManualVerify} className="space-y-6">
            <div className={`flex gap-4 ${i18n.language === 'ar' ? 'flex-row-reverse' : ''}`}>
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder={t('verification.placeholder')}
                className={`flex-1 px-6 py-5 text-xl border-3 border-gray-300 rounded-2xl focus:outline-none focus:ring-6 focus:ring-purple-500/40 focus:border-purple-500 transition-all shadow-lg hover:shadow-xl bg-gradient-to-r from-white to-gray-50 ${
                  i18n.language === 'ar' ? 'text-right' : 'text-left'
                }`}
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-10 py-5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl hover:from-purple-700 hover:to-blue-700 active:scale-95 transition-all font-black text-xl shadow-2xl hover:shadow-3xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-6 h-6 animate-spin" />
                    <span>{t('verification.checking')}</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-6 h-6" />
                    <span>{t('verification.verify')}</span>
                  </>
                )}
              </button>
            </div>
            
            {/* أرقام تجريبية محسّنة */}
            <div className="bg-gradient-to-r from-slate-50 to-gray-50 p-6 rounded-2xl border-2 border-slate-200 shadow-lg">
              <p className="text-sm text-gray-700 text-center font-bold mb-4 flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                {t('sample.title')}
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <span className="px-4 py-2 bg-emerald-100 text-emerald-800 rounded-xl text-sm font-bold border-2 border-emerald-200 hover:bg-emerald-200 transition-colors cursor-pointer">
                  {t('numbers.sample1')}
                </span>
                <span className="px-4 py-2 bg-red-100 text-red-800 rounded-xl text-sm font-bold border-2 border-red-200 hover:bg-red-200 transition-colors cursor-pointer">
                  {t('numbers.sample2')}
                </span>
                <span className="px-4 py-2 bg-slate-100 text-slate-800 rounded-xl text-sm font-bold border-2 border-slate-200 hover:bg-slate-200 transition-colors cursor-pointer">
                  {t('numbers.sample3')}
                </span>
              </div>
            </div>
          </form>
        </div>

        {/* زر NFC محسّن */}
        {nfcSupported && (
          <div className="mb-8">
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t-3 border-slate-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <div className="px-6 py-2 bg-slate-100 text-slate-600 font-semibold rounded-full shadow-md">
                  {t('verification.manualInput')}
                </div>
              </div>
            </div>
            
            <button
              onClick={startNFCScan}
              disabled={isScanning}
              className={`w-full py-6 px-8 rounded-2xl font-bold text-white text-xl transition-all duration-500 shadow-2xl relative overflow-hidden group ${
                isScanning
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-slate-600 to-gray-600 hover:from-slate-700 hover:to-gray-700 hover:shadow-3xl hover:scale-[1.02] active:scale-95'
              }`}
            >
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
              {isScanning ? (
                <span className={`flex items-center justify-center gap-3 relative z-10 ${i18n.language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <Loader2 className="w-8 h-8 animate-spin" />
                  <span>{t('verification.scanning')}</span>
                </span>
              ) : (
                <span className={`flex items-center justify-center gap-3 relative z-10 ${i18n.language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <Scan className="w-8 h-8 animate-pulse" />
                  <span>{t('verification.nfcButton')}</span>
                </span>
              )}
            </button>
          </div>
        )}

        {/* Result Display محسّن */}
        {result && (
          <div className={`mt-8 p-10 border-3 rounded-3xl ${getStatusColor()} ${getStatusBorderGlow()} shadow-3xl transition-all duration-700 animate-slide-up`}>
            <div className="flex flex-col items-center text-center">
              {getStatusIcon()}
              
              <h2 className={`text-5xl font-black mt-6 mb-4 ${getStatusMessageColor()}`}>
                {getStatusMessage()}
              </h2>
              
              <p className="text-xl text-gray-700 mb-8 font-semibold">
                {result.description}
              </p>

              {result.customer && (
                <div className="w-full mt-8 p-8 bg-white/90 backdrop-blur-sm rounded-3xl border-3 border-white shadow-2xl">
                  <div className="space-y-5 text-right">
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl hover:from-gray-100 hover:to-slate-100 transition-all duration-300 border-2 border-gray-200">
                      <span className="font-bold text-gray-700 text-xl flex items-center gap-2">
                        <User className="w-5 h-5" />
                        {t('customer.name')}:
                      </span>
                      <span className="text-gray-900 font-bold text-xl">{getCustomerTranslation('name', result.customer.name)}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl hover:from-gray-100 hover:to-slate-100 transition-all duration-300 border-2 border-gray-200">
                      <span className="font-bold text-gray-700 text-xl flex items-center gap-2">
                        <Shield className="w-5 h-5" />
                        {t('customer.insuranceNumber')}:
                      </span>
                      <span className="text-gray-900 font-mono font-black text-xl bg-gray-100 px-3 py-1 rounded-lg">{getCustomerTranslation('insuranceNumber', result.customer.insuranceNumber)}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl hover:from-gray-100 hover:to-slate-100 transition-all duration-300 border-2 border-gray-200">
                      <span className="font-bold text-gray-700 text-xl flex items-center gap-2">
                        <Sparkles className="w-5 h-5" />
                        {t('customer.activationDate')}:
                      </span>
                      <span className="text-gray-900 font-bold text-xl">{getCustomerTranslation('activationDate', result.customer.activationDate)}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-gray-50 to-slate-50 rounded-2xl hover:from-gray-100 hover:to-slate-100 transition-all duration-300 border-2 border-gray-200">
                      <span className="font-bold text-gray-700 text-xl flex items-center gap-2">
                        <AlertCircle className="w-5 h-5" />
                        {t('customer.expiryDate')}:
                      </span>
                      <span className="text-gray-900 font-bold text-xl">{getCustomerTranslation('expiryDate', result.customer.expiryDate)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Instructions محسّنة */}
        <div className="mt-10 p-8 bg-gradient-to-r from-blue-50 via-purple-50 to-indigo-50 border-3 border-blue-300 rounded-3xl shadow-2xl">
          <h3 className={`font-black text-blue-900 mb-6 text-2xl flex items-center gap-3 ${i18n.language === 'ar' ? 'flex-row-reverse' : ''}`}>
            <Zap className="w-6 h-6 text-amber-500" />
            {t('instructions.title')}
          </h3>
          <ul className="text-base text-blue-800 space-y-4 list-none">
            <li className="flex items-start gap-4 p-3 hover:bg-white/60 rounded-2xl transition-all duration-300 border-2 border-transparent hover:border-blue-200">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-black text-sm flex-shrink-0 mt-0.5 shadow-lg">1</span>
              <span className="font-semibold">{t('instructions.step1')}</span>
            </li>
            <li className="flex items-start gap-4 p-3 hover:bg-white/60 rounded-2xl transition-all duration-300 border-2 border-transparent hover:border-blue-200">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-black text-sm flex-shrink-0 mt-0.5 shadow-lg">2</span>
              <span className="font-semibold">{t('instructions.step2')}</span>
            </li>
            <li className="flex items-start gap-4 p-3 hover:bg-white/60 rounded-2xl transition-all duration-300 border-2 border-transparent hover:border-blue-200">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-black text-sm flex-shrink-0 mt-0.5 shadow-lg">3</span>
              <span className="font-semibold">{t('instructions.step3')}</span>
            </li>
          </ul>
        </div>

        {/* Footer محسّن */}
        <div className="mt-8 text-center">
          <p className={`text-base text-gray-600 font-semibold flex items-center gap-2 ${i18n.language === 'ar' ? 'flex-row-reverse justify-center' : 'justify-center'}`}>
            <Shield className="w-5 h-5 text-purple-600" />
            {t('footer.poweredBy')}
          </p>
        </div>
      </div>

      {/* CSS محسّن */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(30px, -60px) scale(1.1); }
          50% { transform: translate(-30px, 30px) scale(0.9); }
          75% { transform: translate(60px, 60px) scale(1.05); }
        }
        
        @keyframes float-reverse {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(-40px, 40px) scale(0.95); }
          50% { transform: translate(40px, -30px) scale(1.05); }
          75% { transform: translate(-20px, -50px) scale(0.9); }
        }
        
        @keyframes float-slow {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(-25px, 25px) scale(1.02); }
          66% { transform: translate(25px, -25px) scale(0.98); }
        }
        
        @keyframes float-medium {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(20px, -20px) scale(1.03); }
        }
        
        @keyframes bounce-in {
          0% {
            opacity: 0;
            transform: scale(0.3) translateY(-50px);
          }
          50% {
            opacity: 1;
            transform: scale(1.1) translateY(10px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(50px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.3);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-15px); }
          50% { transform: translateX(15px); }
          75% { transform: translateX(-5px); }
        }
        
        .animate-float {
          animation: float 15s infinite ease-in-out;
        }
        
        .animate-float-reverse {
          animation: float-reverse 18s infinite ease-in-out;
        }
        
        .animate-float-slow {
          animation: float-slow 20s infinite ease-in-out;
        }
        
        .animate-float-medium {
          animation: float-medium 16s infinite ease-in-out;
        }
        
        .animate-bounce-in {
          animation: bounce-in 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }
        
        .animate-slide-up {
          animation: slide-up 0.8s ease-out;
        }
        
        .animate-scale-in {
          animation: scale-in 0.6s ease-out;
        }
        
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        
        .animate-shake {
          animation: shake 0.6s ease-in-out;
        }
        
        .shadow-3xl {
          box-shadow: 0 35px 60px -12px rgba(0, 0, 0, 0.25);
        }
        
        .border-3 {
          border-width: 3px;
        }
        
        .border-t-3 {
          border-top-width: 3px;
        }
        
        .focus\:ring-6:focus {
          box-shadow: 0 0 0 6px var(--ring-color);
        }
      `}</style>
    </div>
  );
}

export default App;