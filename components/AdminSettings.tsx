
import React, { useState } from 'react';
import { Settings, Save, UserPlus, Trash2, Layout, Shield, BarChart3, TrendingUp, Users, Calendar, DollarSign, Palette, Moon, Sun, Monitor } from 'lucide-react';
import { SystemConfig, AdminUser, Event, Registration } from '../types';
import { toPersianDigits, enforceNumeric } from '../utils';

interface AdminSettingsProps {
  config: SystemConfig;
  events: Event[];
  registrations: Registration[];
  onUpdateConfig: (newConfig: SystemConfig) => void;
  onBack: () => void;
}

const AdminSettings = ({ config, events, registrations, onUpdateConfig, onBack }: AdminSettingsProps) => {
  const [activeTab, setActiveTab] = useState<'general' | 'admins' | 'reports'>('general');
  
  // Settings State
  const [appName, setAppName] = useState(config.appName);
  const [primaryColor, setPrimaryColor] = useState(config.primaryColor);
  const [isDarkMode, setIsDarkMode] = useState(config.darkMode || false);
  
  // Admin Management State
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newAdminPass, setNewAdminPass] = useState('');

  const handleSaveGeneral = () => {
      onUpdateConfig({
          ...config,
          appName,
          primaryColor,
          darkMode: isDarkMode
      });
      alert('تنظیمات با موفقیت ذخیره شد.');
  };

  const handleAddAdmin = (e: React.FormEvent) => {
      e.preventDefault();
      if (newAdminPhone.length < 10 || !newAdminPass || !newAdminName) {
          alert('لطفا تمام فیلدها را به درستی پر کنید.');
          return;
      }

      if (config.admins.some(a => a.phone === newAdminPhone)) {
          alert('این شماره تماس قبلا ثبت شده است.');
          return;
      }

      const newAdmin: AdminUser = {
          id: Date.now().toString(),
          name: newAdminName,
          phone: newAdminPhone,
          password: newAdminPass
      };

      onUpdateConfig({
          ...config,
          admins: [...config.admins, newAdmin]
      });

      setNewAdminName('');
      setNewAdminPhone('');
      setNewAdminPass('');
  };

  const handleRemoveAdmin = (id: string) => {
      if (config.admins.length <= 1) {
          alert('حداقل یک مدیر باید در سیستم وجود داشته باشد.');
          return;
      }
      if (confirm('آیا از حذف این مدیر اطمینان دارید؟')) {
          onUpdateConfig({
              ...config,
              admins: config.admins.filter(a => a.id !== id)
          });
      }
  };

  // Reports Calculation
  const totalRevenue = events.reduce((acc, event) => {
      const confirmedRegs = registrations.filter(r => r.eventId === event.id && r.status === 'confirmed').length;
      return acc + (confirmedRegs * event.price);
  }, 0);

  const uniqueUsers = new Set(registrations.map(r => r.userPhone)).size;

  return (
    <div className="animate-slideUp max-w-5xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-800 p-6 rounded-[2rem] shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
          <div className="flex items-center gap-4">
             <div className="bg-gray-900 dark:bg-slate-950 text-white p-3 rounded-full">
                 <Settings className="w-8 h-8" />
             </div>
             <div>
                 <h2 className="text-2xl font-black text-gray-900 dark:text-white">تنظیمات سیستم</h2>
                 <p className="text-gray-500 dark:text-gray-400 text-sm">شخصی‌سازی، مدیریت دسترسی‌ها و آمار</p>
             </div>
          </div>
          <button onClick={onBack} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-bold transition">
              بازگشت به پنل
          </button>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar Tabs */}
          <div className="md:w-64 bg-white dark:bg-slate-800 rounded-[1.5rem] p-4 border border-gray-100 dark:border-slate-700 h-fit space-y-2 transition-colors">
              <button 
                onClick={() => setActiveTab('general')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition font-bold text-sm ${activeTab === 'general' ? 'bg-primary text-white shadow-lg' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700'}`}
              >
                  <Palette className="w-4 h-4" />
                  شخصی‌سازی
              </button>
              <button 
                onClick={() => setActiveTab('admins')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition font-bold text-sm ${activeTab === 'admins' ? 'bg-primary text-white shadow-lg' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700'}`}
              >
                  <Shield className="w-4 h-4" />
                  مدیران سیستم
              </button>
              <button 
                onClick={() => setActiveTab('reports')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition font-bold text-sm ${activeTab === 'reports' ? 'bg-primary text-white shadow-lg' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700'}`}
              >
                  <BarChart3 className="w-4 h-4" />
                  گزارشات کلان
              </button>
          </div>

          {/* Content Area */}
          <div className="flex-grow bg-white dark:bg-slate-800 rounded-[2rem] p-8 border border-gray-100 dark:border-slate-700 min-h-[500px] transition-colors">
              
              {/* --- TAB: GENERAL --- */}
              {activeTab === 'general' && (
                  <div className="space-y-8 animate-fadeIn">
                      <div className="border-b border-gray-100 dark:border-slate-700 pb-4 mb-4">
                          <h3 className="font-bold text-lg text-gray-800 dark:text-white">هویت بصری و نام‌گذاری</h3>
                          <p className="text-sm text-gray-400">نام و رنگ سازمانی خود را تنظیم کنید تا پنل مختص شما شود.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div>
                              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">نام سامانه</label>
                              <input 
                                value={appName}
                                onChange={(e) => setAppName(e.target.value)}
                                className="w-full bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary transition font-bold dark:text-white"
                                placeholder="مثال: ایوند پلاس"
                              />
                              <p className="text-xs text-gray-400 mt-2">این نام در سربرگ تمام صفحات نمایش داده می‌شود.</p>
                          </div>
                          
                          <div>
                              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">رنگ اصلی (تم)</label>
                              <div className="flex items-center gap-4">
                                  <input 
                                    type="color"
                                    value={primaryColor}
                                    onChange={(e) => setPrimaryColor(e.target.value)}
                                    className="w-16 h-16 rounded-xl cursor-pointer border-4 border-gray-100 dark:border-slate-600 p-1 bg-white dark:bg-slate-700"
                                  />
                                  <div className="flex flex-col gap-1">
                                      <span className="font-mono text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded text-sm">{primaryColor}</span>
                                      <span className="text-xs text-gray-400">جهت تغییر کلیک کنید</span>
                                  </div>
                              </div>
                          </div>

                          <div className="md:col-span-2 bg-gray-50 dark:bg-slate-700/50 p-6 rounded-2xl border border-gray-100 dark:border-slate-600 flex items-center justify-between">
                             <div>
                                <h4 className="font-bold text-gray-800 dark:text-white mb-1">حالت تاریک (Dark Mode)</h4>
                                <p className="text-xs text-gray-500 dark:text-gray-400">تغییر ظاهر برنامه به رنگ‌های تیره برای استفاده در شب.</p>
                             </div>
                             <div className="flex bg-gray-200 dark:bg-slate-800 p-1 rounded-xl">
                                <button 
                                  onClick={() => setIsDarkMode(false)}
                                  className={`p-2 rounded-lg transition-all flex items-center gap-2 text-sm font-bold ${!isDarkMode ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                                >
                                   <Sun className="w-4 h-4" />
                                   روز
                                </button>
                                <button 
                                  onClick={() => setIsDarkMode(true)}
                                  className={`p-2 rounded-lg transition-all flex items-center gap-2 text-sm font-bold ${isDarkMode ? 'bg-slate-600 shadow-sm text-white' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                                >
                                   <Moon className="w-4 h-4" />
                                   شب
                                </button>
                             </div>
                          </div>
                      </div>

                      <div className="mt-8 pt-6 border-t border-gray-100 dark:border-slate-700 flex justify-end">
                          <button 
                            onClick={handleSaveGeneral}
                            className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-hover transition shadow-lg flex items-center gap-2"
                          >
                              <Save className="w-4 h-4" />
                              ذخیره تغییرات
                          </button>
                      </div>
                  </div>
              )}

              {/* --- TAB: ADMINS --- */}
              {activeTab === 'admins' && (
                  <div className="space-y-8 animate-fadeIn">
                      <div className="border-b border-gray-100 dark:border-slate-700 pb-4 mb-4">
                          <h3 className="font-bold text-lg text-gray-800 dark:text-white">مدیریت مدیران</h3>
                          <p className="text-sm text-gray-400">افرادی که به پنل مدیریت دسترسی دارند.</p>
                      </div>

                      {/* Add New Admin Form */}
                      <form onSubmit={handleAddAdmin} className="bg-gray-50 dark:bg-slate-700/50 p-6 rounded-2xl border border-gray-200 dark:border-slate-600 flex flex-col md:flex-row gap-4 items-end">
                          <div className="flex-1 w-full">
                              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">نام کامل</label>
                              <input 
                                value={newAdminName}
                                onChange={e => setNewAdminName(e.target.value)}
                                className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm outline-none focus:border-primary dark:text-white"
                                placeholder="مدیر جدید"
                              />
                          </div>
                          <div className="flex-1 w-full">
                              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">شماره موبایل</label>
                              <input 
                                value={newAdminPhone}
                                onChange={e => setNewAdminPhone(enforceNumeric(e.target.value))}
                                className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm outline-none focus:border-primary dir-ltr text-right font-mono dark:text-white"
                                placeholder="09xxxxxxxxx"
                                maxLength={11}
                              />
                          </div>
                          <div className="flex-1 w-full">
                              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1">رمز عبور</label>
                              <input 
                                type="text"
                                value={newAdminPass}
                                onChange={e => setNewAdminPass(e.target.value)}
                                className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm outline-none focus:border-primary dir-ltr text-right dark:text-white"
                                placeholder="Password"
                              />
                          </div>
                          <button type="submit" className="bg-gray-900 dark:bg-slate-950 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-black transition flex items-center gap-2 h-[42px] whitespace-nowrap">
                              <UserPlus className="w-4 h-4" />
                              افزودن
                          </button>
                      </form>

                      {/* Admin List */}
                      <div className="space-y-3">
                          {config.admins.map(admin => (
                              <div key={admin.id} className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl shadow-sm hover:border-blue-100 transition">
                                  <div className="flex items-center gap-4">
                                      <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-lg">
                                          {admin.name.charAt(0)}
                                      </div>
                                      <div>
                                          <div className="font-bold text-gray-800 dark:text-white">{admin.name}</div>
                                          <div className="text-xs text-gray-400 font-mono">{admin.phone}</div>
                                      </div>
                                  </div>
                                  <div className="flex items-center gap-4">
                                      {/* Don't show password, visually clearer */}
                                      <div className="text-xs bg-gray-50 dark:bg-slate-700 px-2 py-1 rounded text-gray-400">رمز: ••••••</div>
                                      <button 
                                        onClick={() => handleRemoveAdmin(admin.id)}
                                        className="text-gray-300 hover:text-red-500 transition p-2"
                                        title="حذف دسترسی"
                                      >
                                          <Trash2 className="w-4 h-4" />
                                      </button>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              )}

              {/* --- TAB: REPORTS --- */}
              {activeTab === 'reports' && (
                  <div className="space-y-8 animate-fadeIn">
                       <div className="border-b border-gray-100 dark:border-slate-700 pb-4 mb-4">
                          <h3 className="font-bold text-lg text-gray-800 dark:text-white">گزارش عملکرد سیستم</h3>
                          <p className="text-sm text-gray-400">آمار کلی از زمان راه‌اندازی سامانه.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-6 text-white shadow-lg shadow-blue-200 dark:shadow-none">
                              <div className="flex items-start justify-between mb-4">
                                  <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm">
                                      <DollarSign className="w-8 h-8 text-white" />
                                  </div>
                                  <span className="text-xs font-bold bg-white/20 px-2 py-1 rounded-lg text-blue-50">درآمد کل</span>
                              </div>
                              <div className="text-4xl font-black mb-1">{toPersianDigits(totalRevenue.toLocaleString())}</div>
                              <div className="text-sm opacity-90">تومان</div>
                          </div>

                          <div className="bg-gradient-to-br from-gray-800 to-gray-900 dark:from-slate-700 dark:to-slate-800 rounded-3xl p-6 text-white shadow-lg">
                              <div className="flex items-start justify-between mb-4">
                                  <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm">
                                      <Users className="w-8 h-8 text-white" />
                                  </div>
                                  <span className="text-xs font-bold bg-white/20 px-2 py-1 rounded-lg text-gray-300">مخاطبین یکتا</span>
                              </div>
                              <div className="text-4xl font-black mb-1">{toPersianDigits(uniqueUsers)}</div>
                              <div className="text-sm opacity-90">نفر ثبت‌نام کننده</div>
                          </div>

                          <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm flex items-center gap-6">
                              <div className="p-4 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-2xl">
                                  <Calendar className="w-8 h-8" />
                              </div>
                              <div>
                                  <div className="text-3xl font-black text-gray-900 dark:text-white">{toPersianDigits(events.length)}</div>
                                  <div className="text-sm text-gray-500 dark:text-gray-400 font-bold">کل رویدادها</div>
                              </div>
                          </div>

                          <div className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-3xl p-6 shadow-sm flex items-center gap-6">
                              <div className="p-4 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-2xl">
                                  <TrendingUp className="w-8 h-8" />
                              </div>
                              <div>
                                  <div className="text-3xl font-black text-gray-900 dark:text-white">{toPersianDigits(registrations.length)}</div>
                                  <div className="text-sm text-gray-500 dark:text-gray-400 font-bold">تعداد کل بلیط‌های صادر شده</div>
                              </div>
                          </div>
                      </div>
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};

export default AdminSettings;
