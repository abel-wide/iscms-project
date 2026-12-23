import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useLanguage } from '../context/useLanguage';
import {
  AcademicCapIcon,
  ChartBarIcon,
  BuildingIcon,
  CreditCardIcon,
  ChatBubbleIcon,
  MapPinIcon,
  SparklesIcon,
  LightBulbIcon,
  PhoneIcon,
  MailIcon,
} from '../components/DashboardIcons';

export default function LandingPage({ defaultSection }) {
  const { t, language, toggleLanguage } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const slides = [
    {
      image: '/school-building-1.jpg',
      tag: 'Wachemo Campus',
      tagAm: 'ዋቸሞ ግቢ'
    },
    {
      image: '/wachemo-school.jpg',
      tag: 'Community Excellence',
      tagAm: 'የልህቀት ማዕከል'
    },
    {
      image: '/school-building-2.jpg',
      tag: 'Modern Facilities',
      tagAm: 'ዘመናዊ የመማሪያ ህንፃ'
    }
  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-slide every 6 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handlePrev = (e) => {
    e?.stopPropagation();
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  useEffect(() => {
    if (defaultSection === 'about' || location.pathname === '/about' || location.hash === '#about') {
      setTimeout(() => {
        const el = document.getElementById('about');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
    }
  }, [defaultSection, location.pathname, location.hash]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-900 selection:bg-indigo-500 selection:text-white">
      {/* 1. Header Navigation Bar (matching reference layout) */}
      <nav className="bg-white/95 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            
            {/* Logo & Brand */}
            <Link to="/" className="flex items-center gap-3">
              <div className="w-16 h-11 rounded-xl overflow-hidden border border-amber-400/50 shadow-md bg-white p-1 flex items-center justify-center shrink-0">
                <img
                  src="/school-logo.png"
                  alt="Wachemo University Community Excellency School"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="leading-tight">
                <span className="font-extrabold text-sm sm:text-base xl:text-lg text-slate-900 tracking-tight block">
                  {language === 'am' ? 'ዋቸሞ ' : 'Wachemo '}
                  <span className="text-[#d97706]">{language === 'am' ? 'ዩኒቨርሲቲ' : 'University'}</span>
                </span>
                <span className="text-[11px] font-semibold text-slate-500 block">
                  {language === 'am' ? 'የማህበረሰብ ልህቀት ትምህርት ቤት' : 'Community Excellency School'}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links with Rounded Pill Styling & Icons */}
            <div className="hidden lg:flex items-center space-x-1.5 bg-slate-100/80 border border-slate-200/80 p-1.5 rounded-2xl">
              <a
                href="#home"
                className="px-3.5 py-2 rounded-xl text-xs lg:text-sm font-bold text-slate-800 hover:text-indigo-600 hover:bg-white transition flex items-center gap-2 shadow-xs group"
              >
                <svg className="w-4 h-4 text-slate-600 group-hover:text-indigo-600 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 10.5L12 3l9 7.5V20a2 2 0 01-2 2H5a2 2 0 01-2-2v-9.5z" />
                  <path d="M9 22V12h6v10" />
                </svg>
                <span>{language === 'am' ? 'መነሻ' : 'Home'}</span>
              </a>
              <a
                href="#about"
                className="px-3.5 py-2 rounded-xl text-xs lg:text-sm font-bold text-slate-800 hover:text-indigo-600 hover:bg-white transition flex items-center gap-2 shadow-xs group"
              >
                <svg className="w-4 h-4 text-slate-600 group-hover:text-indigo-600 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                  <path d="M9 22v-4h6v4" />
                  <path d="M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01" />
                </svg>
                <span>{language === 'am' ? 'ስለ እኛ' : 'About'}</span>
              </a>
              <a
                href="#services"
                className="px-3.5 py-2 rounded-xl text-xs lg:text-sm font-bold text-slate-800 hover:text-indigo-600 hover:bg-white transition flex items-center gap-2 shadow-xs group"
              >
                <svg className="w-4 h-4 text-slate-600 group-hover:text-indigo-600 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                <span>{language === 'am' ? 'አገልግሎቶች' : 'Services'}</span>
              </a>
              <a
                href="#contact"
                className="px-3.5 py-2 rounded-xl text-xs lg:text-sm font-bold text-slate-800 hover:text-indigo-600 hover:bg-white transition flex items-center gap-2 shadow-xs group"
              >
                <svg className="w-4 h-4 text-slate-600 group-hover:text-indigo-600 transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
                </svg>
                <span>{language === 'am' ? 'ያግኙን' : 'Contact'}</span>
              </a>
            </div>

            {/* Language Switcher & Auth Buttons */}
            <div className="hidden md:flex items-center gap-3">
              {/* Exact Language Switcher Pill matching screenshot 2 & 3 */}
              <button
                onClick={toggleLanguage}
                title={language === 'am' ? 'ወደ English ቀይር' : 'ወደ አማርኛ ቀይር'}
                className="px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:text-indigo-700 hover:bg-slate-100 rounded-xl transition flex items-center gap-1.5 border border-slate-200"
              >
                <span>🌐</span>
                <span>{language === 'am' ? 'Eng' : 'አማ'}</span>
              </button>

              <Link
                to="/login"
                className="text-slate-800 hover:text-indigo-600 px-3.5 py-2 rounded-xl text-sm font-bold transition"
              >
                {language === 'am' ? 'ይግቡ' : 'Log In'}
              </Link>
              
              <Link
                to="/signup"
                className="bg-[#1d4ed8] hover:bg-[#1e40af] text-white px-5 py-2.5 rounded-xl font-bold text-sm transition shadow-md shadow-blue-200 hover:-translate-y-0.5"
              >
                {language === 'am' ? 'ይመዝገቡ' : 'Sign up'}
              </Link>
            </div>

            {/* Mobile Actions: Language toggle + Hamburger */}
            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={toggleLanguage}
                className="px-2.5 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1"
              >
                <span>🌐</span>
                <span>{language === 'am' ? 'Eng' : 'አማ'}</span>
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-slate-600 hover:text-indigo-600 focus:outline-none rounded-lg"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {isMobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu (matching screenshot 3) */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 px-4 pt-3 pb-5 space-y-2 shadow-xl">
            <a
              href="#home"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 text-slate-800 hover:text-indigo-600 font-bold py-2.5 px-3.5 rounded-xl hover:bg-slate-50 border border-slate-100 shadow-xs"
            >
              <svg className="w-5 h-5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 10.5L12 3l9 7.5V20a2 2 0 01-2 2H5a2 2 0 01-2-2v-9.5z" />
                <path d="M9 21V12h6v9" />
              </svg>
              <span>{language === 'am' ? 'መነሻ' : 'Home'}</span>
            </a>
            <a
              href="#about"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 text-slate-800 hover:text-indigo-600 font-bold py-2.5 px-3.5 rounded-xl hover:bg-slate-50 border border-slate-100 shadow-xs"
            >
              <svg className="w-5 h-5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                <path d="M9 22v-4h6v4" />
                <path d="M8 6h.01M16 6h.01M12 6h.01M8 10h.01M16 10h.01M12 10h.01M8 14h.01M16 14h.01M12 14h.01" />
              </svg>
              <span>{language === 'am' ? 'ስለ እኛ' : 'About'}</span>
            </a>
            <a
              href="#services"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 text-slate-800 hover:text-indigo-600 font-bold py-2.5 px-3.5 rounded-xl hover:bg-slate-50 border border-slate-100 shadow-xs"
            >
              <svg className="w-5 h-5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span>{language === 'am' ? 'አገልግሎቶች' : 'Services'}</span>
            </a>
            <a
              href="#contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 text-slate-800 hover:text-indigo-600 font-bold py-2.5 px-3.5 rounded-xl hover:bg-slate-50 border border-slate-100 shadow-xs"
            >
              <svg className="w-5 h-5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
              </svg>
              <span>{language === 'am' ? 'ያግኙን' : 'Contact'}</span>
            </a>
            <hr className="my-2 border-slate-100" />
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-center border-2 border-slate-200 text-slate-800 font-bold py-2.5 rounded-xl hover:bg-slate-50"
              >
                {language === 'am' ? 'ይግቡ' : 'Log In'}
              </Link>
              <Link
                to="/signup"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-center bg-[#1d4ed8] text-white font-bold py-2.5 rounded-xl hover:bg-[#1e40af] shadow-md"
              >
                {language === 'am' ? 'ይመዝገቡ' : 'Sign up'}
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* 2. Hero Section: Exact Banner matching user's reference photo */}
      <section id="home" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
        <div className="relative w-full min-h-[420px] sm:min-h-[480px] md:min-h-[520px] lg:min-h-[550px] rounded-3xl overflow-hidden shadow-2xl border border-slate-200 bg-[#edf2f7] group select-none">
          
          {/* Background Images on the right side */}
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`absolute right-0 top-0 bottom-0 w-full md:w-[54%] lg:w-[50%] h-full transition-opacity duration-1000 ease-in-out ${
                index === currentSlide ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                alt="Wachemo University Community Excellency School Campus"
                className={`w-full h-full object-cover ${
                  slide.image === '/school-building-1.jpg' ? 'object-[8%_center]' : 'object-center'
                }`}
              />
            </div>
          ))}

          {/* Desktop Elegant Swoop Curve with Gold Border (matching Ring Property Services) */}
          <div className="absolute inset-0 pointer-events-none z-10 hidden md:block">
            <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1000 500">
              {/* Left light background shape */}
              <path
                d="M 0,0 L 475,0 Q 555,240 445,500 L 0,500 Z"
                fill="#edf2f7"
              />
              {/* Swoop Gold Accent Border */}
              <path
                d="M 475,0 Q 555,240 445,500"
                fill="none"
                stroke="#d97706"
                strokeWidth="7"
              />
              {/* Bottom Curved Golden Arc (matching bottom arc from screenshot) */}
              <path
                d="M 0,430 Q 220,510 455,470"
                fill="none"
                stroke="#d97706"
                strokeWidth="5"
                opacity="0.8"
              />
            </svg>
          </div>

          {/* Mobile Overlay: Smooth subtle gradient for readability on small screens */}
          <div className="md:hidden absolute inset-0 bg-gradient-to-r from-[#edf2f7] via-[#edf2f7]/95 to-[#edf2f7]/50 z-10 pointer-events-none"></div>

          {/* Left Hero Content */}
          <div className="relative z-20 h-full flex flex-col justify-center px-6 sm:px-10 md:px-12 lg:px-14 py-12 md:py-16 max-w-2xl md:max-w-[48%]">
            
            <div className="mb-3 sm:mb-4">
              {/* Title with Vertical Line Separator (matching reference) */}
              <div className="border-l-4 border-slate-700 pl-4 sm:pl-5 py-1">
                <h1 className="text-2xl sm:text-3xl md:text-[32px] lg:text-[40px] xl:text-[44px] font-extrabold tracking-tight leading-[1.15]">
                  <span className="text-slate-900 block sm:inline">
                    {language === 'am' ? 'ዋቸሞ ዩኒቨርሲቲ ' : 'Wachemo University '}
                  </span>
                  <span className="text-[#d97706] block sm:inline">
                    {language === 'am' ? 'የማህበረሰብ ልህቀት ትምህርት ቤት' : 'Community Excellency School'}
                  </span>
                </h1>
                
                {/* Tagline / Subtitle (matching "Opening Doors, Fulfilling Dreams" style) */}
                <p className="text-lg sm:text-xl md:text-2xl text-slate-800 font-semibold italic mt-2 tracking-wide font-serif">
                  {language === 'am' ? 'ዘመናዊ የትምህርት ቤት አስተዳደር ስርዓት' : 'Modern School Management System'}
                </p>
              </div>
            </div>

            {/* Extra description */}
            <p className="text-xs sm:text-sm md:text-base text-slate-600 font-medium mt-4 max-w-lg leading-relaxed pl-1">
              {language === 'am'
                ? 'በዋቸሞ ዩኒቨርሲቲ ግቢ ውስጥ ለሚገኙ ተማሪዎች፣ መምህራን እና ወላጆች የተዘጋጀ የተቀናጀ የትምህርት መድረክ።'
                : 'Integrated School Community Management System for students, teachers, and parents within Wachemo University Campus.'}
            </p>

            {/* Mobile App Download Button (Web Browser Only) */}
            <div className="mt-5 pl-1">
              <a
                href={`${(import.meta.env.VITE_API_URL || 'https://iscms-backend.onrender.com/api').replace(/\/api$/, '')}/api/download-app`}
                download="Wachemo-ISCMS.apk"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/95 hover:bg-white text-indigo-800 border border-indigo-200 rounded-xl font-bold text-xs sm:text-sm shadow-sm hover:shadow-md transition"
              >
                <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
                </svg>
                <span>{t('downloadAndroidApp') || 'Download Android App'}</span>
              </a>
            </div>

          </div>

          {/* Bottom Right Call-to-Action Button (matching the [ 🏠 View Properties > ] button from screenshot) */}
          <div className="absolute right-4 sm:right-8 md:right-12 bottom-5 sm:bottom-8 z-20">
            <Link
              to="/login"
              className="inline-flex items-center gap-2.5 px-5 sm:px-7 py-3 sm:py-3.5 bg-[#172554]/95 hover:bg-[#172554] text-white font-bold text-sm sm:text-base md:text-lg rounded-2xl border-2 border-white/20 shadow-2xl backdrop-blur-md hover:scale-105 transition-all duration-300"
            >
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 10.5L12 3l9 7.5V20a2 2 0 01-2 2H5a2 2 0 01-2-2v-9.5z" />
                <path d="M9 21V12h6v9" />
              </svg>
              <span>{language === 'am' ? 'ወደ ፖርታል ግባ' : 'View Portals'}</span>
              <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {/* Left Arrow Button (matching screenshot) */}
          <button
            onClick={handlePrev}
            className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/70 hover:bg-white text-slate-800 backdrop-blur-md border border-slate-300 flex items-center justify-center transition shadow-lg hover:scale-110"
            title="Previous Slide"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Right Arrow Button (matching screenshot) */}
          <button
            onClick={handleNext}
            className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-30 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/70 hover:bg-white text-slate-800 backdrop-blur-md border border-slate-300 flex items-center justify-center transition shadow-lg hover:scale-110"
            title="Next Slide"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Slide Indicator Dots at Bottom */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-slate-800/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentSlide(idx);
                }}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentSlide ? 'bg-amber-400 w-6' : 'bg-white/60 hover:bg-white w-2'
                }`}
                title={`Slide ${idx + 1}`}
              />
            ))}
          </div>

        </div>
      </section>

      {/* 3. About Section */}
      <section id="about" className="py-20 bg-white relative overflow-hidden border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center mb-16">
            <span className="text-indigo-600 font-bold tracking-widest uppercase text-xs sm:text-sm bg-indigo-50 px-3.5 py-1.5 rounded-full border border-indigo-100">
              {t('ourStory') || 'Our Story'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-4 mb-3 tracking-tight">
              {language === 'am' ? 'ስለ ዋቸሞ ዩኒቨርሲቲ የማህበረሰብ ልህቀት ትምህርት ቤት' : 'About Wachemo University Community Excellency School'}
            </h2>
            <div className="w-24 h-1.5 bg-gradient-to-r from-indigo-600 to-amber-500 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            
            {/* Image Preview with badge */}
            <div className="relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                <img
                  src="/wachemo-school.jpg"
                  alt="Wachemo University Community Excellency School Campus"
                  className="w-full h-[360px] md:h-[460px] object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent"></div>
                <div className="absolute bottom-6 left-6 text-white">
                  <p className="text-xs font-semibold text-amber-300 uppercase tracking-wider">
                    {language === 'am' ? 'የሚገኝበት ቦታ' : 'Campus Location'}
                  </p>
                  <p className="text-xl font-bold mt-1">
                    {t('campusLocation') || 'Wachemo University Campus'}
                  </p>
                </div>
              </div>

              {/* Floating Stat Badge */}
              <div className="absolute -bottom-6 -right-2 sm:-bottom-8 sm:-right-6 bg-white p-4 sm:p-5 rounded-2xl shadow-2xl border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-100">
                  <AcademicCapIcon className="w-7 h-7 sm:w-8 sm:h-8" />
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {t('studentsEnrolledCount') || '500+'}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                    {t('studentsEnrolled') || 'Students Accept'}
                  </p>
                </div>
              </div>
            </div>

            {/* Info Points */}
            <div className="space-y-6 mt-6 lg:mt-0">
              
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 transition border border-slate-100">
                <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center flex-shrink-0">
                  <MapPinIcon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    {t('ourLocation') || 'Our Location'}
                  </h3>
                  <p className="text-slate-600 leading-relaxed mt-1 text-sm sm:text-base">
                    {t('locationDesc') || "Located in the Hadiya Zone, Central Ethiopia (Anbicho city area), within the Wachemo University campus—situated to the east of the university and west of the teachers' dormitory."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 hover:bg-green-50/50 transition border border-slate-100">
                <div className="w-11 h-11 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center flex-shrink-0">
                  <SparklesIcon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    {t('ourHistory') || 'Our History & Growth'}
                  </h3>
                  <p className="text-slate-600 leading-relaxed mt-1 text-sm sm:text-base">
                    {t('historyDesc') || 'Founded in 2016 E.C, the school began by providing early childhood education (KG) for the children of university faculty and staff. Over time, we have grown and expanded to include Primary education, welcoming the local community.'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 hover:bg-amber-50/50 transition border border-slate-100">
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                  <BuildingIcon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    {t('ourOperations') || 'Our Operations & Capacity'}
                  </h3>
                  <p className="text-slate-600 leading-relaxed mt-1 text-sm sm:text-base">
                    {t('operationsDesc') || 'Operating on the second floor of the main university building, we currently host approximately 500 students. To manage student enrollments, daily operations, and service fees efficiently, we rely on modern digital solutions.'}
                  </p>
                </div>
              </div>

              {/* Callout Box */}
              <div className="mt-8 p-6 bg-gradient-to-r from-indigo-700 to-indigo-900 rounded-3xl shadow-xl text-white">
                <h3 className="text-lg sm:text-xl font-bold mb-2 flex items-center gap-2">
                  <LightBulbIcon className="w-6 h-6 text-amber-300 flex-shrink-0" />
                  <span>{t('whySystemTitle') || 'Why the ISCMS Platform?'}</span>
                </h3>
                <p className="text-indigo-100 leading-relaxed text-sm sm:text-base">
                  {t('whySystemDesc') || 'As our student body expands, digital management is essential. ISCMS eliminates paper-based delays, automates attendance and grading, streamlines Chapa fee payments, and bridges the gap between parents, teachers, and school administrators.'}
                </p>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* 4. Digital Services Section */}
      <section id="services" className="py-20 bg-slate-50 relative overflow-hidden border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center mb-16">
            <span className="text-indigo-600 font-bold tracking-widest uppercase text-xs sm:text-sm bg-indigo-50 px-3.5 py-1.5 rounded-full border border-indigo-100">
              {t('services') || 'Services'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-4 mb-3 tracking-tight">
              {t('ourServicesTitle') || 'Our Digital Services'}
            </h2>
            <p className="text-base text-slate-600 max-w-2xl mx-auto">
              {t('ourServicesSubtitle') || 'Integrated features crafted for teachers, students, parents, and administrative staff'}
            </p>
            <div className="w-20 h-1.5 bg-indigo-600 mx-auto rounded-full mt-4"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Service 1 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200 hover:-translate-y-1.5 flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5 border border-indigo-100">
                  <AcademicCapIcon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2.5">
                  {t('serviceStudentTitle') || 'Student & Academic Management'}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {t('serviceStudentDesc') || 'Classroom allocations, student profiles, automated clash-free timetables, and overall academic administration.'}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 text-xs font-bold text-indigo-600 flex items-center gap-1">
                <span>{language === 'am' ? 'የተሟላ አስተዳደር' : 'Full Administration'}</span>
                <span>→</span>
              </div>
            </div>

            {/* Service 2 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200 hover:-translate-y-1.5 flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5 border border-emerald-100">
                  <ChartBarIcon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2.5">
                  {t('serviceAttendanceTitle') || 'Attendance & Grade Tracking'}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {t('serviceAttendanceDesc') || 'Daily period-by-period attendance logging, real-time grading, automated report cards, and performance analytics.'}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 text-xs font-bold text-emerald-600 flex items-center gap-1">
                <span>{language === 'am' ? 'ፈጣን ሪፖርት' : 'Live Reporting'}</span>
                <span>→</span>
              </div>
            </div>

            {/* Service 3 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200 hover:-translate-y-1.5 flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-5 border border-amber-100">
                  <CreditCardIcon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2.5">
                  {t('serviceChapaTitle') || 'Seamless Chapa Fee Payments'}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {t('serviceChapaDesc') || 'Fast and secure online payments using Telebirr, CBEBirr, and debit cards with automated receipt generation.'}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 text-xs font-bold text-amber-600 flex items-center gap-1">
                <span>{language === 'am' ? 'አስተማማኝ ክፍያ' : 'Chapa Integrated'}</span>
                <span>→</span>
              </div>
            </div>

            {/* Service 4 */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200 hover:-translate-y-1.5 flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5 border border-blue-100">
                  <ChatBubbleIcon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2.5">
                  {t('serviceCommTitle') || 'Direct Parent-Teacher Hub'}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {t('serviceCommDesc') || "Real-time communication, announcements, academic notifications, and transparency for every student's family."}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 text-xs font-bold text-blue-600 flex items-center gap-1">
                <span>{language === 'am' ? 'የቀጥታ ግንኙነት' : 'Direct Messages'}</span>
                <span>→</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 5. Contact Section */}
      <section id="contact" className="py-20 bg-white relative border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-16">
            <span className="text-indigo-600 font-bold tracking-widest uppercase text-xs sm:text-sm bg-indigo-50 px-3.5 py-1.5 rounded-full border border-indigo-100">
              {t('contact') || 'Contact'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-4 mb-3 tracking-tight">
              {t('contactTitle') || 'Get in Touch'}
            </h2>
            <p className="text-base text-slate-600 max-w-2xl mx-auto">
              {t('contactSubtitle') || 'Have questions or need assistance? Reach out to our school administration team.'}
            </p>
            <div className="w-20 h-1.5 bg-indigo-600 mx-auto rounded-full mt-4"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center max-w-4xl mx-auto">
            
            {/* Address */}
            <div className="p-8 bg-slate-50 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-lg transition hover:-translate-y-1">
              <div className="w-14 h-14 mx-auto bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center mb-5">
                <MapPinIcon className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2 text-lg">
                {t('addressLabel') || 'Address'}
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                {t('addressValue') || 'Wachemo University Campus, Hosanna, Central Ethiopia'}
              </p>
            </div>

            {/* Phone */}
            <a
              href="tel:+251911000000"
              className="p-8 bg-slate-50 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-lg transition hover:-translate-y-1 block"
            >
              <div className="w-14 h-14 mx-auto bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mb-5">
                <PhoneIcon className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2 text-lg">
                {t('phoneLabel') || 'Phone'}
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">+251 91 X XXXX</p>
            </a>

            {/* Email */}
            <a
              href="mailto:info@wachemoschool.edu.et"
              className="p-8 bg-slate-50 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-lg transition hover:-translate-y-1 block"
            >
              <div className="w-14 h-14 mx-auto bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mb-5">
                <MailIcon className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-slate-900 mb-2 text-lg">
                {t('emailLabel') || 'Email'}
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed break-all">info@wachemoschool.edu.et</p>
            </a>

          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="bg-slate-950 text-white pt-16 pb-12 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            
            <div className="lg:col-span-2">
              <h3 className="text-xl sm:text-2xl font-extrabold text-white mb-4 flex items-center gap-3">
                <span className="bg-white rounded-xl px-2 py-1 shadow-sm inline-flex items-center justify-center shrink-0">
                  <img src="/school-logo.png" alt="Wachemo University Community Excellency School" className="h-8 w-auto object-contain" />
                </span>
                <span><span className="text-[#d97706]">Wachemo University</span> Community Excellency School</span>
              </h3>
              <p className="text-slate-400 leading-relaxed text-sm max-w-md">
                {t('footerDesc') || 'Connecting our community with modern educational solutions. Empowering students, teachers, and parents through a transparent and efficient management system.'}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-4">
                {language === 'am' ? 'ፈጣን ማገናኛዎች' : 'Quick Navigation'}
              </h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li><a href="#home" className="hover:text-amber-400 transition">{language === 'am' ? 'መነሻ' : 'Home'}</a></li>
                <li><a href="#about" className="hover:text-amber-400 transition">{language === 'am' ? 'ስለ እኛ' : 'About'}</a></li>
                <li><a href="#services" className="hover:text-amber-400 transition">{language === 'am' ? 'አገልግሎቶች' : 'Services'}</a></li>
                <li><a href="#contact" className="hover:text-amber-400 transition">{language === 'am' ? 'ያግኙን' : 'Contact'}</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-4">
                {language === 'am' ? 'የመግቢያ በሮች' : 'Portal Access'}
              </h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li><Link to="/login" className="hover:text-amber-400 transition">{language === 'am' ? 'ይግቡ' : 'Log In'}</Link></li>
                <li><Link to="/signup" className="hover:text-amber-400 transition">{language === 'am' ? 'ይመዝገቡ' : 'Sign up'}</Link></li>
                <li>
                  <a
                    href={`${(import.meta.env.VITE_API_URL || 'https://iscms-backend.onrender.com/api').replace(/\/api$/, '')}/api/download-app`}
                    download="Wachemo-ISCMS.apk"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-amber-400 transition inline-flex items-center gap-1.5"
                  >
                    <span>📱</span>
                    <span>{t('downloadAndroidApp') || 'Download Android App'}</span>
                  </a>
                </li>
                <li>
                  <button onClick={toggleLanguage} className="hover:text-amber-400 transition">
                    🌐 {language === 'am' ? 'Switch to English' : 'ወደ አማርኛ ቀይር'}
                  </button>
                </li>
              </ul>
            </div>

          </div>

          <div className="border-t border-slate-900 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>© {new Date().getFullYear()} Wachemo University Community Excellency School. {t('allRightsReserved') || 'All rights reserved.'}</p>
            <p className="text-slate-500">ISCMS • {t('modernSchoolManagementSystem') || 'Modern School Management System'}</p>
          </div>

        </div>
      </footer>
    </div>
  );
}
