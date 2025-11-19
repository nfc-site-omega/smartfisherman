import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, ChevronDown, Languages } from 'lucide-react';

const LanguageSelector = () => {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const languages = [
    { code: 'ar', name: t('languages.arabic'), flag: '🇸🇦', fullName: 'العربية' },
    { code: 'fr', name: t('languages.french'), flag: '🇫🇷', fullName: 'Français' },
    { code: 'en', name: t('languages.english'), flag: '🇺🇸', fullName: 'English' }
  ];

  const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

  const changeLanguage = (languageCode: string) => {
    i18n.changeLanguage(languageCode);
    localStorage.setItem('omega-language', languageCode);
    setIsOpen(false);
    
    // تحديث اتجاه النص
    document.documentElement.dir = languageCode === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = languageCode;
  };

  useEffect(() => {
    // تعيين اتجاه النص عند التحميل
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return (
    <div className="relative z-50">
      {/* زر تبديل اللغة محسّن */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 backdrop-blur-xl rounded-2xl border-2 border-gray-600/50 hover:border-gray-500/70 transition-all duration-300 text-white font-bold shadow-2xl hover:shadow-3xl hover:scale-105 active:scale-95 min-w-[180px] justify-center"
      >
        {/* خلفية متوهجة */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        <div className="relative flex items-center gap-3">
          <div className="relative">
            <Globe className="w-6 h-6 text-blue-400 group-hover:text-blue-300 transition-colors" />
            <div className="absolute inset-0 bg-blue-400 rounded-full opacity-20 blur-md group-hover:opacity-30 transition-opacity"></div>
          </div>
          
          <span className="text-2xl group-hover:scale-110 transition-transform">{currentLanguage.flag}</span>
          
          <div className="text-right">
            <div className="text-lg font-bold group-hover:text-blue-300 transition-colors">
              {currentLanguage.fullName}
            </div>
            <div className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors">
              {t('languages.select')}
            </div>
          </div>
          
          <ChevronDown className={`w-5 h-5 text-gray-400 group-hover:text-gray-300 transition-all duration-300 ${isOpen ? 'rotate-180 scale-110' : 'group-hover:scale-105'}`} />
        </div>
      </button>

      {/* القائمة المنسدلة محسّنة */}
      {isOpen && (
        <div className="absolute top-full mt-3 right-0 bg-white/95 backdrop-blur-2xl rounded-2xl shadow-2xl border-2 border-gray-200/80 py-3 min-w-[200px] overflow-hidden">
          {/* عنوان القائمة */}
          <div className="px-4 py-2 border-b border-gray-200/50">
            <div className="flex items-center gap-2 text-gray-600 font-semibold">
              <Languages className="w-4 h-4" />
              <span className="text-sm">{t('languages.title')}</span>
            </div>
          </div>
          
          {/* خيارات اللغات */}
          {languages.map((language) => (
            <button
              key={language.code}
              onClick={() => changeLanguage(language.code)}
              className={`w-full flex items-center gap-4 px-4 py-4 text-right hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-200 group relative ${
                i18n.language === language.code 
                  ? 'bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 border-l-4 border-blue-500' 
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              {/* أيقونة تحديد اللغة النشطة */}
              {i18n.language === language.code && (
                <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full shadow-lg animate-pulse"></div>
                </div>
              )}
              
              <span className="text-3xl group-hover:scale-110 transition-transform">{language.flag}</span>
              
              <div className="flex-1 text-right">
                <div className="font-bold text-lg">{language.name}</div>
                <div className="text-sm opacity-70 group-hover:opacity-100 transition-opacity">
                  {language.fullName}
                </div>
              </div>
              
              {/* خط فاصل أبيض */}
              <div className="w-1 h-8 bg-gradient-to-b from-gray-300 to-gray-400 rounded-full group-hover:from-blue-400 group-hover:to-purple-400 transition-all duration-300"></div>
            </button>
          ))}
          
          {/* تذييل القائمة */}
          <div className="px-4 py-2 border-t border-gray-200/50 text-center">
            <div className="text-xs text-gray-500 font-medium">
              {t('languages.footer')}
            </div>
          </div>
        </div>
      )}

      {/* ظل الخلفية عند فتح القائمة */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[-1]"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default LanguageSelector;