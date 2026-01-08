
import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, ChevronLeft, Phone, Check, CreditCard, Clock, Info, X, Plus, Trash2, Edit, Settings, LayoutDashboard, Save, ArrowRight, LogIn, LogOut, Key, MessageSquare, User, FileSpreadsheet, List, Search, Filter, AlertTriangle, XCircle, Share2, Palette } from 'lucide-react';
import { Event, Registration, UserAccount, SystemConfig } from './types';
import { INITIAL_EVENTS } from './data';
import { enforceNumeric, formatDateTimeDisplay, downloadCSV, escapeCsv, formatJalaliFromIso, applyTheme } from './utils';

// Components
import Badge from './components/Badge';
import LoginModal from './components/LoginModal';
import SuccessModal from './components/SuccessModal';
import DynamicFormBuilder from './components/DynamicFormBuilder';
import AdminEventForm from './components/AdminEventForm';
import AdminEventList from './components/AdminEventList';
import AdminEventRegistrations from './components/AdminEventRegistrations';
import UserDashboard from './components/UserDashboard';
import ShareModal from './components/ShareModal';
import AdminSettings from './components/AdminSettings';

// Default Config
const DEFAULT_CONFIG: SystemConfig = {
    appName: 'ایوند پلاس',
    primaryColor: '#2563eb', // Blue-600
    darkMode: false,
    admins: [
        { id: '1', name: 'مدیر اصلی', phone: '09121111111', password: 'admin' }
    ]
};

const App = () => {
  // System Config State
  const [systemConfig, setSystemConfig] = useState<SystemConfig>(() => {
      try {
          const saved = localStorage.getItem('app_config');
          return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
      } catch {
          return DEFAULT_CONFIG;
      }
  });

  const [events, setEvents] = useState<Event[]>(() => {
    try {
      const saved = localStorage.getItem('app_events');
      return saved ? JSON.parse(saved) : INITIAL_EVENTS;
    } catch {
      return INITIAL_EVENTS;
    }
  });

  const [registrations, setRegistrations] = useState<Registration[]>(() => {
    try {
       const saved = localStorage.getItem('app_registrations');
       return saved ? JSON.parse(saved) : [];
    } catch {
       return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });

  // Share Logic State
  const [showShareModal, setShowShareModal] = useState(false);
  const [eventToShare, setEventToShare] = useState<Event | null>(null);

  // Apply Theme Effect
  useEffect(() => {
    applyTheme(systemConfig.primaryColor, systemConfig.darkMode);
    localStorage.setItem('app_config', JSON.stringify(systemConfig));
    document.title = systemConfig.appName;
  }, [systemConfig]);

  useEffect(() => {
    localStorage.setItem('app_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('app_registrations', JSON.stringify(registrations));
  }, [registrations]);

  const [view, setView] = useState<'list' | 'detail' | 'admin_list' | 'admin_create' | 'admin_edit' | 'admin_registrations' | 'user_dashboard' | 'admin_settings'>('list');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  
  const [user, setUser] = useState<UserAccount | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [regStep, setRegStep] = useState<'init' | 'phone' | 'otp' | 'form' | 'success'>('init');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [regData, setRegData] = useState<any>({});
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [trackingCode, setTrackingCode] = useState('');

  // URL Routing Logic (Handle Shared Links)
  useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const sharedEventId = params.get('eventId');
      if (sharedEventId) {
          const foundEvent = events.find(e => e.id === sharedEventId);
          if (foundEvent) {
              setSelectedEventId(sharedEventId);
              setView('detail');
              // Optional: Clean URL
              window.history.replaceState({}, '', window.location.pathname);
          }
      }
  }, [events]);

  const selectedEvent = events.find(e => e.id === selectedEventId);

  const handleEventClick = (id: string) => {
    setSelectedEventId(id);
    setView('detail');
    if (user) {
        if (events.find(e => e.id === id)?.formSchema.length) {
            setRegStep('form');
        } else {
             setRegStep('init');
        }
    } else {
        setRegStep('init');
    }
    setPhone('');
    setOtp('');
    setShowSuccessModal(false);
    setTrackingCode('');
  };

  const handleShareClick = (e: React.MouseEvent, event: Event) => {
      e.stopPropagation(); // Prevent opening detail view
      setEventToShare(event);
      setShowShareModal(true);
  };

  const handleBack = () => {
    setView('list');
    setSelectedEventId(null);
  };

  const handleAdminSave = (event: Event) => {
    if (view === 'admin_create') {
      setEvents(prev => [...prev, event]);
    } else if (view === 'admin_edit') {
      setEvents(prev => prev.map(e => e.id === event.id ? event : e));
    }
    setView('admin_list');
  };

  const handleDeleteEvent = (id: string) => {
    if (confirm('آیا از حذف این رویداد اطمینان دارید؟')) {
      setEvents(prev => prev.filter(e => e.id !== id));
    }
  };

  const handleCancelRegistration = (registrationId: string, eventId: string) => {
      if (confirm('آیا از لغو ثبت‌نام خود اطمینان دارید؟ این عملیات غیرقابل بازگشت است.')) {
          setRegistrations(prev => prev.map(r => r.id === registrationId ? { ...r, status: 'canceled' } : r));
          setEvents(prev => prev.map(e => {
              if (e.id === eventId) {
                  return { ...e, registeredCount: Math.max(0, e.registeredCount - 1) };
              }
              return e;
          }));
      }
  };

  const handleExportRegistrations = (eventId: string, eventTitle: string) => {
    const eventRegs = registrations.filter(r => r.eventId === eventId);
    
    if (eventRegs.length === 0) {
      alert('هیچ ثبت‌نامی برای این رویداد یافت نشد.');
      return;
    }

    const event = events.find(e => e.id === eventId);
    const dynamicFields = event?.formSchema || [];

    const headers = ['نام کاربر', 'شماره تماس', 'کد رهگیری', 'تاریخ ثبت‌نام', 'وضعیت'];
    dynamicFields.forEach(f => headers.push(f.label));
    
    const csvRows = [headers.join(',')];

    eventRegs.forEach(reg => {
      const statusLabel = reg.status === 'canceled' ? 'لغو شده' : 'تایید شده';
      const row = [
        escapeCsv(reg.userName),
        escapeCsv(reg.userPhone),
        escapeCsv(reg.trackingCode),
        escapeCsv(reg.registrationDate),
        escapeCsv(statusLabel)
      ];

      dynamicFields.forEach(f => {
        row.push(escapeCsv(reg.submittedData[f.name] || '-'));
      });

      csvRows.push(row.join(','));
    });

    const csvContent = csvRows.join('\n');
    const safeTitle = eventTitle.replace(/\s+/g, '-').substring(0, 30);
    const timestamp = Date.now();
    downloadCSV(csvContent, `registrations-${safeTitle}-${timestamp}.csv`);
  };

  const handleLoginSuccess = (userData: UserAccount) => {
    setUser(userData);
    setShowLoginModal(false);
  };

  const handleLogout = () => {
    setUser(null);
    setView('list');
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) return alert('شماره موبایل معتبر نیست');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setRegStep('otp');
    }, 1000);
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== '1234') return alert('کد وارد شده اشتباه است (کد تستی: 1234)');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (selectedEvent && selectedEvent.formSchema.length > 0) {
        setRegStep('form');
      } else {
        completeRegistration();
      }
    }, 1000);
  };

  const handleDynamicFormSubmit = (data: any) => {
    setRegData(data);
    setLoading(true);
    setTimeout(() => {
        completeRegistration(data);
    }, 1500);
  };

  const completeRegistration = (extraData: any = {}) => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const currentUserPhone = user ? user.phone : phone;
    const currentUserName = user ? user.name : 'کاربر مهمان';

    const newRegistration: Registration = {
      id: Date.now().toString(),
      eventId: selectedEvent!.id,
      eventTitle: selectedEvent!.title,
      userPhone: currentUserPhone,
      userName: currentUserName,
      registrationDate: new Date().toLocaleDateString('fa-IR'),
      trackingCode: code,
      submittedData: { ...regData, ...extraData },
      status: 'confirmed'
    };

    setRegistrations(prev => [...prev, newRegistration]);
    setTrackingCode(code);
    setLoading(false);
    setRegStep('success');
    setShowSuccessModal(true);
    
    if (selectedEvent) {
       setEvents(prev => prev.map(e => e.id === selectedEvent.id ? {...e, registeredCount: e.registeredCount + 1} : e));
    }
  };

  const filteredEvents = events.filter(event => {
    const matchesTitle = event.title.toLowerCase().includes(searchQuery.toLowerCase());
    let matchesDate = true;
    if (dateFilter.start || dateFilter.end) {
      const eventIsoDate = event.dateTime.split('T')[0];
      if (dateFilter.start && eventIsoDate < dateFilter.start) matchesDate = false;
      if (dateFilter.end && eventIsoDate > dateFilter.end) matchesDate = false;
    }
    const matchesStatus = view === 'list' ? event.isActive : true;
    return matchesTitle && matchesDate && matchesStatus;
  });

  const renderEventList = () => (
    <div className="animate-fadeIn">
      {filteredEvents.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-gray-300 dark:border-slate-700">
           <div className="flex justify-center mb-4">
               <div className="p-4 bg-gray-50 dark:bg-slate-700 rounded-full">
                  <Search className="w-8 h-8 text-gray-400 dark:text-slate-400" />
               </div>
           </div>
           <h3 className="text-lg font-bold text-gray-700 dark:text-gray-200">هیچ رویدادی با این مشخصات یافت نشد</h3>
           <p className="text-gray-500 dark:text-gray-400 mt-2">لطفاً جستجو یا فیلترهای خود را تغییر دهید</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map(event => {
            const isFull = event.registeredCount >= event.capacity;
            return (
              <div 
                key={event.id} 
                onClick={() => handleEventClick(event.id)}
                className="group bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden hover:shadow-2xl hover:border-primary/20 hover:scale-[1.02] transition-all duration-300 cursor-pointer flex flex-col h-full relative"
              >
                <button 
                    onClick={(e) => handleShareClick(e, event)}
                    className="absolute top-4 left-4 z-10 p-2 bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800 text-gray-700 dark:text-gray-200 hover:text-primary rounded-full backdrop-blur-sm shadow-sm transition-all duration-300 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
                    title="اشتراک‌گذاری"
                >
                    <Share2 className="w-4 h-4" />
                </button>

                <div className="aspect-video w-full overflow-hidden relative">
                  <img 
                    src={event.image} 
                    alt={event.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 flex gap-2">
                    {isFull ? (
                      <Badge variant="red">تکمیل ظرفیت</Badge>
                    ) : (
                      <Badge variant="green">ثبت‌نام باز</Badge>
                    )}
                    {event.price === 0 ? (
                        <Badge variant="green">رایگان</Badge>
                    ) : (
                        <Badge variant="blue">{event.price.toLocaleString()} تومان</Badge>
                    )}
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-grow">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-primary transition-colors">
                    {event.title}
                  </h3>
                  <div className="space-y-2 mt-auto text-gray-500 dark:text-gray-400 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDateTimeDisplay(event.dateTime)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <Users className="w-4 h-4" />
                      <span>ظرفیت: {event.registeredCount} / {event.capacity} نفر</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderDetail = () => {
    if (!selectedEvent) return null;

    const isFull = selectedEvent.registeredCount >= selectedEvent.capacity;
    const isRegistered = user && registrations.some(r => r.eventId === selectedEvent.id && r.userPhone === user.phone && r.status !== 'canceled');

    return (
      <div className="animate-fadeIn">
        <div className="flex items-center justify-between mb-6">
            <button 
              onClick={handleBack}
              className="flex items-center gap-2 text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition font-bold"
            >
              <ChevronLeft className="w-5 h-5" />
              بازگشت به لیست رویدادها
            </button>
            <button 
                onClick={(e) => handleShareClick(e, selectedEvent)}
                className="flex items-center gap-2 text-primary bg-gray-50 dark:bg-slate-800 px-4 py-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 transition font-bold"
            >
                <Share2 className="w-4 h-4" />
                اشتراک‌گذاری
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 space-y-8">
             <div className="aspect-video w-full rounded-[2rem] overflow-hidden shadow-lg relative group">
                <img src={selectedEvent.image} alt={selectedEvent.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 right-0 p-8 text-white">
                   <h1 className="text-3xl md:text-4xl font-black mb-2 shadow-black drop-shadow-lg">{selectedEvent.title}</h1>
                   <div className="flex items-center gap-4 text-white/90 font-medium">
                      <span className="flex items-center gap-2"><MapPin className="w-4 h-4" /> {selectedEvent.location}</span>
                   </div>
                </div>
             </div>

             <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-slate-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                   <Info className="w-5 h-5 text-primary" />
                   درباره رویداد
                </h2>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line text-lg text-justify">
                  {selectedEvent.description}
                </p>

                {selectedEvent.rules && (
                  <div className="mt-8 bg-orange-50 dark:bg-orange-900/20 p-6 rounded-2xl border border-orange-100 dark:border-orange-900/30">
                     <h3 className="font-bold text-orange-800 dark:text-orange-300 mb-2 text-sm flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        قوانین و نکات مهم
                     </h3>
                     <p className="text-orange-900/80 dark:text-orange-200 text-sm leading-relaxed">{selectedEvent.rules}</p>
                  </div>
                )}
             </div>
          </div>

          <div className="lg:col-span-1">
             <div className="bg-white dark:bg-slate-800 p-6 rounded-[2rem] shadow-lg border border-gray-100 dark:border-slate-700 sticky top-24">
                
                <div className="space-y-4 mb-8">
                   <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700 rounded-xl">
                      <span className="text-gray-500 dark:text-gray-300 text-sm flex items-center gap-2"><Calendar className="w-4 h-4" /> تاریخ</span>
                      <span className="font-bold text-gray-900 dark:text-white" dir="ltr">{formatDateTimeDisplay(selectedEvent.dateTime)}</span>
                   </div>
                   <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700 rounded-xl">
                      <span className="text-gray-500 dark:text-gray-300 text-sm flex items-center gap-2"><CreditCard className="w-4 h-4" /> هزینه</span>
                      <span className="font-bold text-primary">
                        {selectedEvent.price === 0 ? 'رایگان' : `${selectedEvent.price.toLocaleString()} تومان`}
                      </span>
                   </div>
                   <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700 rounded-xl">
                      <span className="text-gray-500 dark:text-gray-300 text-sm flex items-center gap-2"><Users className="w-4 h-4" /> ظرفیت</span>
                      <span className="font-bold text-gray-900 dark:text-white">{selectedEvent.registeredCount} / {selectedEvent.capacity}</span>
                   </div>
                </div>

                {isRegistered ? (
                   <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 p-4 rounded-xl text-center font-bold border border-green-200 dark:border-green-800 flex flex-col items-center gap-2">
                      <Check className="w-8 h-8 bg-white dark:bg-green-800 p-1 rounded-full text-green-600 dark:text-green-100 shadow-sm" />
                      شما در این رویداد ثبت‌نام کرده‌اید.
                      <button onClick={() => setView('user_dashboard')} className="text-xs text-green-800 dark:text-green-200 underline mt-1">مشاهده بلیط</button>
                   </div>
                ) : isFull ? (
                   <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 p-4 rounded-xl text-center font-bold border border-red-200 dark:border-red-800">
                      ظرفیت تکمیل شده است
                   </div>
                ) : (
                  <div className="space-y-4">
                     {(!user && regStep === 'init') && (
                        <div className="space-y-3">
                           <button 
                             onClick={() => setRegStep('phone')}
                             className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-primary-hover transition shadow-lg shadow-primary/20 flex items-center justify-center gap-2 active:scale-95"
                           >
                              ثبت‌نام در رویداد
                              <ArrowRight className="w-4 h-4" />
                           </button>
                           <p className="text-center text-xs text-gray-400 dark:text-gray-500">برای ثبت‌نام شماره موبایل خود را وارد کنید</p>
                        </div>
                     )}

                     {(user && regStep === 'init') && (
                        <button 
                           onClick={() => {
                             if (selectedEvent.formSchema.length > 0) {
                               setRegStep('form');
                             } else {
                               completeRegistration();
                             }
                           }}
                           className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-primary-hover transition shadow-lg shadow-primary/20 active:scale-95"
                        >
                           {loading ? 'در حال پردازش...' : 'تایید و ثبت‌نام نهایی'}
                        </button>
                     )}

                     {regStep === 'phone' && (
                        <form onSubmit={handlePhoneSubmit} className="space-y-3 animate-fadeIn">
                           <label className="text-sm font-bold text-gray-700 dark:text-gray-300">شماره موبایل خود را وارد کنید</label>
                           <div className="relative">
                              <input 
                                type="tel" 
                                value={phone}
                                onChange={e => setPhone(enforceNumeric(e.target.value))}
                                placeholder="09xxxxxxxxx"
                                className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary transition text-left dir-ltr font-bold text-lg dark:text-white"
                                maxLength={11}
                                autoFocus
                              />
                              <Phone className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" />
                           </div>
                           <button type="submit" disabled={loading} className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-primary-hover transition">
                              {loading ? '...' : 'ادامه'}
                           </button>
                           <button type="button" onClick={() => setRegStep('init')} className="w-full text-gray-400 text-sm hover:text-gray-600">بازگشت</button>
                        </form>
                     )}

                     {regStep === 'otp' && (
                        <form onSubmit={handleOtpSubmit} className="space-y-3 animate-fadeIn">
                           <label className="text-sm font-bold text-gray-700 dark:text-gray-300">کد تایید پیامک شده</label>
                           <input 
                             type="text" 
                             value={otp}
                             onChange={e => setOtp(enforceNumeric(e.target.value))}
                             placeholder="- - - -"
                             className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary transition text-center font-bold text-2xl tracking-[0.5em] dark:text-white"
                             maxLength={4}
                             autoFocus
                           />
                           <div className="text-xs text-center text-gray-400">کد آزمایشی: 1234</div>
                           <button type="submit" disabled={loading} className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-primary-hover transition">
                              {loading ? '...' : 'تایید و ادامه'}
                           </button>
                           <button type="button" onClick={() => setRegStep('phone')} className="w-full text-gray-400 text-sm hover:text-gray-600">اصلاح شماره</button>
                        </form>
                     )}

                     {regStep === 'form' && (
                        <div className="animate-fadeIn">
                           <div className="mb-4">
                              <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-1">تکمیل اطلاعات</h3>
                              <p className="text-xs text-gray-500 dark:text-gray-400">لطفا فرم زیر را با دقت پر کنید</p>
                           </div>
                           <DynamicFormBuilder 
                              schema={selectedEvent.formSchema} 
                              onSubmit={handleDynamicFormSubmit}
                              isSubmitting={loading}
                           />
                           <button onClick={() => setRegStep('init')} className="w-full text-gray-400 text-sm hover:text-gray-600 mt-4">انصراف</button>
                        </div>
                     )}
                     
                     {regStep === 'success' && (
                        <div className="text-center animate-fadeIn">
                             <div className="text-green-600 font-bold mb-2">ثبت‌نام انجام شد</div>
                        </div>
                     )}
                  </div>
                )}
             </div>
          </div>
        </div>
        
        <SuccessModal 
           isOpen={showSuccessModal} 
           onClose={() => { setShowSuccessModal(false); setRegStep('init'); }} 
           event={selectedEvent} 
           trackingCode={trackingCode}
        />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-50 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('list')}>
                    <div className="bg-primary text-white p-1.5 rounded-lg">
                        <Calendar className="w-6 h-6" />
                    </div>
                    <span className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">{systemConfig.appName}</span>
                </div>
                
                <div className="flex items-center gap-3">
                    {user ? (
                      <>
                        {user.role === 'admin' && (
                           <>
                           {/* Admin Navigation */}
                           <button 
                            onClick={() => setView(view.startsWith('admin') ? 'list' : 'admin_list')}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${view.startsWith('admin') ? 'bg-primary/10 text-primary' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700'}`}
                          >
                              {view.startsWith('admin') ? (
                                <>
                                  <ArrowRight className="w-4 h-4" />
                                  بازگشت به سایت
                                </>
                              ) : (
                                <>
                                  <LayoutDashboard className="w-4 h-4" />
                                  پنل مدیریت
                                </>
                              )}
                          </button>
                          
                          {/* Settings Button (Only visible in admin views) */}
                          {view.startsWith('admin') && (
                              <button 
                                onClick={() => setView('admin_settings')}
                                className={`p-2 rounded-lg transition ${view === 'admin_settings' ? 'text-primary bg-primary/10' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                                title="تنظیمات سیستم"
                              >
                                  <Settings className="w-5 h-5" />
                              </button>
                          )}
                          </>
                        )}

                        <button 
                          onClick={() => setView('user_dashboard')}
                          className="flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-slate-700 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-600 transition cursor-pointer"
                        >
                            <User className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                            <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{user.name}</span>
                        </button>
                        <button 
                          onClick={handleLogout}
                          className="text-gray-400 hover:text-red-500 transition-colors p-2"
                          title="خروج"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                      </>
                    ) : (
                      <button 
                        onClick={() => setShowLoginModal(true)}
                        className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-primary-hover transition flex items-center gap-2 shadow-md hover:shadow-lg"
                      >
                          <LogIn className="w-4 h-4" />
                          ورود / ثبت‌نام
                      </button>
                    )}
                </div>
            </div>
        </header>

        <LoginModal 
            isOpen={showLoginModal} 
            onClose={() => setShowLoginModal(false)} 
            onLogin={handleLoginSuccess}
            admins={systemConfig.admins}
        />
        
        {eventToShare && <ShareModal isOpen={showShareModal} onClose={() => setShowShareModal(false)} event={eventToShare} />}

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {view === 'list' && (
                <>
                    <div className="text-center mb-8">
                        <h1 className="text-4xl font-black text-gray-900 dark:text-white mb-4">رویدادهای پیش‌رو</h1>
                        <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">بهترین رویدادهای آموزشی، شبکه سازی و تکنولوژی را در اینجا پیدا کنید و به سادگی ثبت‌نام کنید.</p>
                    </div>

                    <div className="max-w-2xl mx-auto mb-12 space-y-4">
                        <div className="relative flex items-center gap-2">
                            <div className="relative flex-grow">
                                <Search className="absolute right-3 top-3.5 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    placeholder="جستجو در رویدادها..."
                                    className="w-full pr-10 pl-4 py-3 rounded-xl border border-gray-200 dark:border-slate-700 focus:ring-2 focus:ring-primary outline-none transition shadow-sm bg-white dark:bg-slate-800 dark:text-white"
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <button 
                                onClick={() => setShowFilters(!showFilters)}
                                className={`p-3 rounded-xl border border-gray-200 dark:border-slate-700 transition shadow-sm flex items-center justify-center ${showFilters ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-white dark:bg-slate-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-700'}`}
                                title="فیلتر تاریخ"
                            >
                                <Filter className="w-5 h-5" />
                            </button>
                        </div>

                        {showFilters && (
                            <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm animate-slideDown">
                                <h3 className="text-sm font-bold text-gray-700 dark:text-white mb-3 flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    فیلتر تاریخ برگزاری
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">از تاریخ</label>
                                        <input 
                                            type="date" 
                                            className="w-full border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg p-2 text-sm focus:border-primary outline-none"
                                            value={dateFilter.start}
                                            onChange={e => setDateFilter(prev => ({ ...prev, start: e.target.value }))}
                                        />
                                        {dateFilter.start && (
                                            <div className="text-xs text-primary mt-1 font-medium bg-primary/10 inline-block px-2 py-0.5 rounded">
                                                {formatJalaliFromIso(dateFilter.start)}
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">تا تاریخ</label>
                                        <input 
                                            type="date" 
                                            className="w-full border border-gray-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg p-2 text-sm focus:border-primary outline-none"
                                            value={dateFilter.end}
                                            onChange={e => setDateFilter(prev => ({ ...prev, end: e.target.value }))}
                                        />
                                        {dateFilter.end && (
                                            <div className="text-xs text-primary mt-1 font-medium bg-primary/10 inline-block px-2 py-0.5 rounded">
                                                {formatJalaliFromIso(dateFilter.end)}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="mt-4 flex justify-end">
                                    <button 
                                        onClick={() => setDateFilter({ start: '', end: '' })}
                                        className="text-xs text-red-500 hover:text-red-700 font-medium"
                                    >
                                        حذف فیلترها
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {renderEventList()}
                </>
            )}
            {view === 'detail' && renderDetail()}
            {view === 'user_dashboard' && user && <UserDashboard user={user} registrations={registrations} events={events} onCancelRegistration={handleCancelRegistration} onBack={() => setView('list')} />}
            
            {/* Admin Views */}
            {view === 'admin_list' && <AdminEventList events={events} registrations={registrations} onCreate={() => setView('admin_create')} onEdit={(id) => { setSelectedEventId(id); setView('admin_edit'); }} onDelete={handleDeleteEvent} onExport={handleExportRegistrations} onViewRegistrations={(id) => { setSelectedEventId(id); setView('admin_registrations'); }} />}
            {view === 'admin_create' && <AdminEventForm onSave={handleAdminSave} onCancel={() => setView('admin_list')} />}
            {view === 'admin_edit' && <AdminEventForm initialData={selectedEvent} onSave={handleAdminSave} onCancel={() => setView('admin_list')} />}
            {view === 'admin_registrations' && selectedEvent && <AdminEventRegistrations event={selectedEvent} registrations={registrations} onBack={() => setView('admin_list')} />}
            
            {/* Settings View */}
            {view === 'admin_settings' && (
                <AdminSettings 
                    config={systemConfig} 
                    events={events} 
                    registrations={registrations}
                    onUpdateConfig={setSystemConfig} 
                    onBack={() => setView('admin_list')} 
                />
            )}
        </main>
    </div>
  );
};

export default App;
