import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useLanguage } from '../context/useLanguage';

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
      {/* 1. Modern Sticky Navigation Bar */}
      <nav className="bg-white/95 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Logo & School Name */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl overflow-hidden border-2 border-indigo-100 shadow-md group-hover:scale-105 transition-transform bg-white p-0.5">
                <img
                  src="/wachemo-school.jpg"
                  alt="Wachemo School"
                  className="w-full h-full object-cover rounded-xl"
                />
              </div>
              <div>
                <span className="font-extrabold text-lg sm:text-xl text-slate-900 tracking-tight block">
                  Wachemo <span className="text-indigo-600">School</span>
                </span>
                <span className="text-[11px] font-medium text-slate-500 hidden sm:block">
                  {language === 'am' ? 'የልህቀት ትምህርት ቤት' : 'Community Excellency School'}
                </span>
              </div>
            </Link>

            {/* Desktop Menu with Icons (matching reference) */}
            <div className="hidden md:flex items-center space-x-1 lg:space-x-2 bg-slate-50/80 border border-slate-200/80 p-1.5 rounded-2xl">
              <a
                href="#home"
                className="px-3.5 py-2 rounded-xl text-xs lg:text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-white transition flex items-center gap-1.5 shadow-xs"
              >
                <span>🏠</span>
                <span>{t('home') || 'Home'}</span>
              </a>
              <a
                href="#about"
                className="px-3.5 py-2 rounded-xl text-xs lg:text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-white transition flex items-center gap-1.5 shadow-xs"
              >
                <span>ℹ️</span>
                <span>{t('about') || 'About'}</span>
              </a>
              <a
                href="#services"
                className="px-3.5 py-2 rounded-xl text-xs lg:text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-white transition flex items-center gap-1.5 shadow-xs"
              >
                <span>⚡</span>
                <span>{t('services') || 'Services'}</span>
              </a>
              <Link
                to="/careers"
                className="px-3.5 py-2 rounded-xl text-xs lg:text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-white transition flex items-center gap-1.5 shadow-xs"
              >
                <span>💼</span>
                <span>{t('careers') || 'Careers'}</span>
              </Link>
              <a
                href="#contact"
                className="px-3.5 py-2 rounded-xl text-xs lg:text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-white transition flex items-center gap-1.5 shadow-xs"
              >
                <span>📞</span>
                <span>{t('contact') || 'Contact'}</span>
              </a>
            </div>

            {/* Language Switcher & Auth Buttons */}
            <div className="hidden md:flex items-center gap-3">
              {/* Language Switcher Pill */}
              <button
                onClick={toggleLanguage}
                title="ቋንቋ ቀይር / Switch Language"
                className="px-3.5 py-2 bg-slate-100 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 rounded-xl text-xs font-bold text-slate-700 hover:text-indigo-700 transition flex items-center gap-1.5 shadow-xs"
              >
                <span>🌐</span>
                <span>{language === 'am' ? 'English' : 'አማርኛ'}</span>
              </button>

              <Link
                to="/login"
                className="text-slate-700 hover:text-indigo-600 px-3.5 py-2 rounded-xl text-sm font-bold transition"
              >
                {t('login') || 'Login'}
              </Link>
              <Link
                to="/signup"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition shadow-md shadow-indigo-100 hover:shadow-indigo-200 hover:-translate-y-0.5"
              >
                {t('signup') || 'Sign Up'}
              </Link>
            </div>

            {/* Mobile Actions: Language toggle + Hamburger */}
            <div className="md:hidden flex items-center gap-2">
              <button
                onClick={toggleLanguage}
                className="px-2.5 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 flex items-center gap-1"
              >
                <span>🌐</span>
                <span>{language === 'am' ? 'EN' : 'አማ'}</span>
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

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 px-4 pt-3 pb-5 space-y-2.5 shadow-xl">
            <a
              href="#home"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 font-semibold py-2 px-3 rounded-lg hover:bg-slate-50"
            >
              <span>🏠</span> {t('home') || 'Home'}
            </a>
            <a
              href="#about"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 font-semibold py-2 px-3 rounded-lg hover:bg-slate-50"
            >
              <span>ℹ️</span> {t('about') || 'About'}
            </a>
            <a
              href="#services"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 font-semibold py-2 px-3 rounded-lg hover:bg-slate-50"
            >
              <span>⚡</span> {t('services') || 'Services'}
            </a>
            <Link
              to="/careers"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 font-semibold py-2 px-3 rounded-lg hover:bg-slate-50"
            >
              <span>💼</span> {t('careers') || 'Careers'}
            </Link>
            <a
              href="#contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 text-slate-700 hover:text-indigo-600 font-semibold py-2 px-3 rounded-lg hover:bg-slate-50"
            >
              <span>📞</span> {t('contact') || 'Contact'}
            </a>
            <hr className="my-2 border-slate-100" />
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-center border border-slate-200 text-slate-700 font-bold py-2.5 rounded-xl hover:bg-slate-50"
              >
                {t('login') || 'Login'}
              </Link>
              <Link
                to="/signup"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-center bg-indigo-600 text-white font-bold py-2.5 rounded-xl hover:bg-indigo-700 shadow-sm"
              >
                {t('signup') || 'Sign Up'}
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* 2. Hero Section: Full-Width Panoramic Banner matching user's photo */}
      <section id="home" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-8">
        <div className="relative w-full min-h-[500px] sm:min-h-[540px] md:min-h-[580px] lg:min-h-[620px] rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 group">
          
          {/* Background Images Slider */}
          {slides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
                index === currentSlide ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                alt="Wachemo School Campus"
                className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-10000 ease-linear"
              />
            </div>
          ))}

          {/* Aesthetic Modern Gradient Overlays */}
          {/* Main Dark/Indigo Translucent Gradient from Left to Right */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 md:via-slate-950/65 to-slate-950/30 md:to-transparent z-10 pointer-events-none"></div>

          {/* Bottom Shadow Gradient for Text Legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent z-10 pointer-events-none"></div>

          {/* Curved Decorative Gold/Amber Swoop Accent (Inspired by Ring banner) */}
          <div className="absolute -bottom-16 -left-16 w-96 h-96 rounded-full border-[10px] border-amber-400/20 blur-sm z-10 pointer-events-none"></div>
          <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl z-10 pointer-events-none"></div>

          {/* Foreground Hero Content on top of the image */}
          <div className="relative z-20 h-full flex flex-col justify-center px-6 sm:px-10 md:px-16 py-12 md:py-16 max-w-3xl">
            
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/60 backdrop-blur-md border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-bold tracking-wide uppercase mb-5 self-start shadow-lg">
              <span>🎓</span>
              <span>{t('schoolName') || 'Wachemo Community Excellency School'}</span>
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-[1.15] tracking-tight drop-shadow-lg">
              {t('modernSchoolManagement') || 'Modern School Management'}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-200 to-indigo-200 text-2xl sm:text-3xl md:text-4xl font-bold mt-2 sm:mt-3">
                {t('integratedPlatform') || 'Integrated Community Platform'}
              </span>
            </h1>

            {/* Tagline */}
            <p className="text-base sm:text-lg md:text-xl text-slate-100 font-medium mt-4 sm:mt-5 leading-relaxed drop-shadow-md">
              {t('heroTagline') || 'Opening Doors, Fulfilling Dreams • Empowering the Future Generation'}
            </p>

            {/* Sub-description */}
            <p className="text-xs sm:text-sm md:text-base text-slate-300/90 mt-2.5 max-w-xl leading-relaxed hidden sm:block drop-shadow-sm">
              {t('heroSubtitle') || 'A comprehensive digital ecosystem uniting students, teachers, parents, and administrators in Wachemo University Campus.'}
            </p>

            {/* Action Buttons (Styled like reference photo) */}
            <div className="flex flex-wrap items-center gap-4 mt-8 sm:mt-10">
              <Link
                to="/login"
                className="inline-flex items-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 hover:from-indigo-500 hover:to-indigo-700 text-white font-bold text-sm sm:text-base rounded-2xl shadow-xl shadow-indigo-950/70 hover:shadow-indigo-500/40 transition-all duration-300 hover:-translate-y-1 border border-indigo-400/40"
              >
                <span className="text-lg">🏫</span>
                <span>{t('viewPortals') || 'Explore Portals'}</span>
                <svg className="w-5 h-5 ml-0.5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <a
                href="#about"
                className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 sm:py-4 bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-bold text-sm sm:text-base rounded-2xl transition-all duration-300 border border-white/30 hover:border-white/60 shadow-lg hover:-translate-y-0.5"
              >
                <span>📖</span>
                <span>{t('learnMore') || 'Learn More'}</span>
              </a>
            </div>

            {/* Small Location Tag inside Banner */}
            <div className="mt-8 flex items-center gap-2 text-xs font-semibold text-slate-300/80">
              <span>📍</span>
              <span>{language === 'am' ? 'ዋቸሞ ዩኒቨርሲቲ ግቢ፣ ሆሳዕና' : 'Wachemo University Campus, Hosanna'}</span>
            </div>

          </div>

          {/* Left Arrow Button */}
          <button
            onClick={handlePrev}
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-indigo-600 text-white backdrop-blur-md border border-white/25 flex items-center justify-center transition-all duration-200 shadow-xl hover:scale-110 active:scale-95"
            title="Previous Slide"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Right Arrow Button (Matching reference) */}
          <button
            onClick={handleNext}
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-indigo-600 text-white backdrop-blur-md border border-white/25 flex items-center justify-center transition-all duration-200 shadow-xl hover:scale-110 active:scale-95"
            title="Next Slide"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Slide Indicator Dots at Bottom */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-black/30 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentSlide(idx);
                }}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentSlide ? 'bg-amber-400 w-7' : 'bg-white/50 hover:bg-white w-2'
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
              {t('aboutSchoolTitle') || 'About Wachemo Community Excellency School'}
            </h2>
            <div className="w-24 h-1.5 bg-gradient-to-r from-indigo-600 to-amber-500 mx-auto rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            
            {/* Image Preview with badge */}
            <div className="relative group">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white transition-all duration-500 group-hover:-translate-y-1">
                <img
                  src="/wachemo-school.jpg"
                  alt="Wachemo School Campus"
                  className="w-full h-[360px] md:h-[460px] object-cover transition-transform duration-700 group-hover:scale-105"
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
              <div className="absolute -bottom-6 -right-2 sm:-bottom-8 sm:-right-6 bg-white p-4 sm:p-5 rounded-2xl shadow-2xl border border-slate-100 flex items-center gap-4 transition-transform hover:scale-105">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-indigo-50 rounded-xl flex items-center justify-center text-2xl sm:text-3xl border border-indigo-100">
                  🎓
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    {t('studentsEnrolledCount') || '500+'}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                    {t('studentsEnrolled') || 'Students Enrolled'}
                  </p>
                </div>
              </div>
            </div>

            {/* Info Points */}
            <div className="space-y-6 mt-6 lg:mt-0">
              
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 transition border border-slate-100">
                <div className="w-11 h-11 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg flex-shrink-0">
                  📍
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
                <div className="w-11 h-11 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center font-bold text-lg flex-shrink-0">
                  🌱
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
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-lg flex-shrink-0">
                  🏫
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
                  <span>💡</span>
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
                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-2xl font-bold mb-5 border border-indigo-100">
                  👨‍🎓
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
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl font-bold mb-5 border border-emerald-100">
                  📊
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
                <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-2xl font-bold mb-5 border border-amber-100">
                  💳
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
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl font-bold mb-5 border border-blue-100">
                  💬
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
              <div className="w-14 h-14 mx-auto bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center mb-5 text-2xl font-bold">
                📍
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
              <div className="w-14 h-14 mx-auto bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mb-5 text-2xl font-bold">
                📞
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
              <div className="w-14 h-14 mx-auto bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mb-5 text-2xl font-bold">
                ✉️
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
              <h3 className="text-2xl font-extrabold text-white mb-4 flex items-center gap-2">
                <span className="text-indigo-400">Wachemo</span> School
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
                <li><a href="#home" className="hover:text-indigo-400 transition">{t('home') || 'Home'}</a></li>
                <li><a href="#about" className="hover:text-indigo-400 transition">{t('about') || 'About'}</a></li>
                <li><a href="#services" className="hover:text-indigo-400 transition">{t('services') || 'Services'}</a></li>
                <li><Link to="/careers" className="hover:text-indigo-400 transition">{t('careers') || 'Careers'}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-4">
                {language === 'am' ? 'የመግቢያ በሮች' : 'Portal Access'}
              </h4>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li><Link to="/login" className="hover:text-indigo-400 transition">{t('login') || 'Login'}</Link></li>
                <li><Link to="/signup" className="hover:text-indigo-400 transition">{t('signup') || 'Sign Up'}</Link></li>
                <li><button onClick={toggleLanguage} className="hover:text-amber-400 transition">🌐 {language === 'am' ? 'English Version' : 'የአማርኛ ስሪት'}</button></li>
              </ul>
            </div>

          </div>

          <div className="border-t border-slate-900 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
            <p>© {new Date().getFullYear()} Wachemo Community Excellency School. {t('allRightsReserved') || 'All rights reserved.'}</p>
            <p className="text-slate-500">ISCMS v2.0 • Powered by Modern Web & Mobile Architecture</p>
          </div>

        </div>
      </footer>
    </div>
  );
}
