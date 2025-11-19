import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle, XCircle, AlertCircle, Nfc, Loader2, Shield, Sparkles, Zap, User, Scan, Globe } from 'lucide-react';
import { initReactI18next } from 'react-i18next';
import i18n from './i18n';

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
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);

  useEffect(() => {
    // التحقق من دعم Web NFC API
    if ('NDEFReader' in window) {
      setNfcSupported(true);
    } else {
      setNfcSupported(false);
    }
    
    // تحديث اتجاه النص
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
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

  const changeLanguage = (languageCode: string) => {
    i18n.changeLanguage(languageCode);
    setCurrentLanguage(languageCode);
    localStorage.setItem('omega-language', languageCode);
    
    // تحديث اتجاه النص
    document.documentElement.dir = languageCode === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = languageCode;
  };

  const getStatusIcon = () => {
    if (!result) return null;
    
    switch (result.status) {
      case 'active':
        return <CheckCircle className="w-24 h-24 text-emerald-500" />;
      case 'expired':
        return <XCircle className="w-24 h-24 text-red-500" />;
      case 'not_found':
        return <AlertCircle className="w-24 h-24 text-gray-500" />;
    }
  };

  const getStatusColor = () => {
    if (!result) return '';
    
    switch (result.status) {
      case 'active':
        return 'border-l-[6px] border-l-emerald-500';
      case 'expired':
        return 'border-l-[6px] border-l-red-500';
      case 'not_found':
        return 'border-l-[6px] border-l-gray-500';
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
    return value;
  };

  const getCurrentLanguageInfo = () => {
    const languages = {
      'ar': { name: t('languages.arabic'), flag: '🇸🇦', fullName: 'العربية' },
      'fr': { name: t('languages.french'), flag: '🇫🇷', fullName: 'Français' },
      'en': { name: t('languages.english'), flag: '🇺🇸', fullName: 'English' }
    };
    return languages[currentLanguage as keyof typeof languages] || languages['ar'];
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4" dir={currentLanguage === 'ar' ? 'rtl' : 'ltr'}>
      
      {/* زر تبديل اللغة - بسيط وواضح */}
      <div className="absolute top-4 right-4 z-50">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600 font-medium">{t('languages.select')}:</span>
          <button
            onClick={() => {
              const languages = ['ar', 'fr', 'en'];
              const currentIndex = languages.indexOf(currentLanguage);
              const nextIndex = (currentIndex + 1) % languages.length;
              changeLanguage(languages[nextIndex]);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors"
          >
            <span className="text-lg">{getCurrentLanguageInfo().flag}</span>
            <span className="font-medium text-gray-700">{getCurrentLanguageInfo().name}</span>
            <Globe className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-lg p-8">
        
        {/* العنوان الرئيسي */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">OMEGA</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">{t('app.title')}</h2>
          <p className="text-lg text-gray-600">{t('header.mainTitle')}</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-center font-medium">{error}</p>
          </div>
        )}

        {/* الإدخال اليدوي */}
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">{t('verification.mainTitle')}</h3>
          
          <form onSubmit={handleManualVerify} className="space-y-4">
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder={t('verification.placeholder')}
              className={`w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 text-center text-lg ${
                currentLanguage === 'ar' ? 'text-right' : 'text-left'
              }`}
            />
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-lg transition-colors"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {t('verification.checking')}
                </span>
              ) : (
                t('verification.verify')
              )}
            </button>
          </form>

          {/* أرقام تجريبية */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 text-center mb-3 font-medium">{t('sample.title')}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded text-sm font-medium">
                {t('numbers.sample1')}
              </span>
              <span className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm font-medium">
                {t('numbers.sample2')}
              </span>
              <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm font-medium">
                {t('numbers.sample3')}
              </span>
            </div>
          </div>
        </div>

        {/* زر NFC */}
        {nfcSupported && (
          <div className="mb-6">
            <div className="text-center mb-3">
              <span className="text-sm text-gray-600">{t('verification.manualInput')}</span>
            </div>
            
            <button
              onClick={startNFCScan}
              disabled={isScanning}
              className={`w-full py-3 rounded-lg font-semibold text-white transition-colors ${
                isScanning
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gray-600 hover:bg-gray-700'
              }`}
            >
              {isScanning ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {t('verification.scanning')}
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Nfc className="w-5 h-5" />
                  {t('verification.nfcButton')}
                </span>
              )}
            </button>
          </div>
        )}

        {/* Result Display */}
        {result && (
          <div className={`mt-6 p-6 bg-white border-2 rounded-lg ${getStatusColor()}`}>
            <div className="text-center">
              {getStatusIcon()}
              
              <h2 className="text-2xl font-bold text-gray-800 mt-4 mb-2">
                {getStatusMessage()}
              </h2>
              
              <p className="text-gray-600 mb-4">{result.description}</p>

              {result.customer && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">{t('customer.name')}:</span>
                      <span className="text-gray-800">{getCustomerTranslation('name', result.customer.name)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">{t('customer.insuranceNumber')}:</span>
                      <span className="text-gray-800 font-mono">{getCustomerTranslation('insuranceNumber', result.customer.insuranceNumber)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">{t('customer.activationDate')}:</span>
                      <span className="text-gray-800">{getCustomerTranslation('activationDate', result.customer.activationDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-600">{t('customer.expiryDate')}:</span>
                      <span className="text-gray-800">{getCustomerTranslation('expiryDate', result.customer.expiryDate)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 text-center">{t('instructions.title')}</h3>
          <ol className="text-sm text-gray-600 space-y-2">
            <li className="flex items-start gap-2">
              <span className="font-medium">1.</span>
              <span>{t('instructions.step1')}</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium">2.</span>
              <span>{t('instructions.step2')}</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="font-medium">3.</span>
              <span>{t('instructions.step3')}</span>
            </li>
          </ol>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">{t('footer.poweredBy')}</p>
          <p className="text-xs text-gray-400 mt-1">Created by MiniMax Agent</p>
        </div>
      </div>
    </div>
  );
}

export default App;