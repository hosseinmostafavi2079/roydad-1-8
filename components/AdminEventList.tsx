
import React, { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, FileSpreadsheet, Search, Filter, TrendingUp, Users, Calendar, MoreHorizontal, BarChart3, CheckCircle2, XCircle, AlertCircle, Eye } from 'lucide-react';
import { Event, Registration } from '../types';
import { formatDateTimeDisplay, toPersianDigits } from '../utils';

interface AdminEventListProps {
  events: Event[];
  registrations: Registration[];
  onCreate: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onExport: (id: string, title: string) => void;
  onViewRegistrations: (id: string) => void;
}

const AdminEventList = ({ events, registrations, onCreate, onEdit, onDelete, onExport, onViewRegistrations }: AdminEventListProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft'>('all');

  // Stats Calculation
  const stats = useMemo(() => {
    const totalEvents = events.length;
    const activeEvents = events.filter(e => e.isActive).length;
    const totalRegistrations = events.reduce((acc, curr) => acc + curr.registeredCount, 0);
    const totalCapacity = events.reduce((acc, curr) => acc + curr.capacity, 0);
    const capacityRate = totalCapacity > 0 ? Math.round((totalRegistrations / totalCapacity) * 100) : 0;

    return { totalEvents, activeEvents, totalRegistrations, capacityRate };
  }, [events]);

  // Filtering
  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' 
      ? true 
      : statusFilter === 'active' ? event.isActive : !event.isActive;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="animate-fadeIn space-y-8">
      {/* Header & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-gray-500 text-xs font-bold mb-1">کل رویدادها</p>
            <p className="text-2xl font-black text-gray-900">{toPersianDigits(stats.totalEvents)}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-green-50 p-3 rounded-xl text-green-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-gray-500 text-xs font-bold mb-1">رویدادهای فعال</p>
            <p className="text-2xl font-black text-gray-900">{toPersianDigits(stats.activeEvents)}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-purple-50 p-3 rounded-xl text-purple-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-gray-500 text-xs font-bold mb-1">مجموع ثبت‌نام‌ها</p>
            <p className="text-2xl font-black text-gray-900">{toPersianDigits(stats.totalRegistrations)}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="bg-orange-50 p-3 rounded-xl text-orange-600">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-gray-500 text-xs font-bold mb-1">نرخ تکمیل ظرفیت</p>
            <p className="text-2xl font-black text-gray-900">٪{toPersianDigits(stats.capacityRate)}</p>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-grow md:flex-grow-0">
            <Search className="absolute right-3 top-3 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="جستجوی رویداد..." 
              className="w-full md:w-64 pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex bg-gray-100 p-1 rounded-xl">
             <button 
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold transition ${statusFilter === 'all' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
             >
                همه
             </button>
             <button 
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold transition ${statusFilter === 'active' ? 'bg-white shadow-sm text-green-600' : 'text-gray-500 hover:text-gray-700'}`}
             >
                فعال
             </button>
             <button 
                onClick={() => setStatusFilter('draft')}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold transition ${statusFilter === 'draft' ? 'bg-white shadow-sm text-gray-600' : 'text-gray-500 hover:text-gray-700'}`}
             >
                پیش‌نویس
             </button>
          </div>
        </div>

        <button 
          onClick={onCreate}
          className="w-full md:w-auto bg-gray-900 text-white px-6 py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-black transition shadow-lg shadow-gray-200 font-bold active:scale-95"
        >
          <Plus className="w-5 h-5" />
          رویداد جدید
        </button>
      </div>

      {/* Data Grid */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-50/50 border-b border-gray-100 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-5 font-bold">مشخصات رویداد</th>
                <th className="px-6 py-5 font-bold text-center">وضعیت</th>
                <th className="px-6 py-5 font-bold">زمان برگزاری</th>
                <th className="px-6 py-5 font-bold">آمار شرکت‌کنندگان</th>
                <th className="px-6 py-5 font-bold">وضعیت ظرفیت</th>
                <th className="px-6 py-5 font-bold">قیمت</th>
                <th className="px-6 py-5 font-bold text-left">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-gray-400">
                    <div className="flex flex-col items-center gap-2">
                        <Search className="w-10 h-10 opacity-20" />
                        <span>هیچ رویدادی یافت نشد.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredEvents.map(event => {
                  const percent = Math.min(100, Math.round((event.registeredCount / event.capacity) * 100));
                  
                  // Calculate Stats
                  const eventRegs = registrations.filter(r => r.eventId === event.id);
                  const confirmed = eventRegs.filter(r => r.status === 'confirmed').length;
                  const canceled = eventRegs.filter(r => r.status === 'canceled').length;
                  const pending = eventRegs.filter(r => r.status === 'pending').length;

                  return (
                    <tr key={event.id} className="group hover:bg-blue-50/30 transition-colors duration-200">
                      <td className="px-6 py-4">
                        <div 
                          className="flex items-center gap-4 cursor-pointer group/item" 
                          onClick={() => onViewRegistrations(event.id)}
                          title="مشاهده جزئیات ثبت‌نام"
                        >
                          <div className="w-14 h-14 rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 flex-shrink-0 group-hover/item:border-blue-400 transition-colors">
                              <img src={event.image} className="w-full h-full object-cover" alt="" onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/150')} />
                          </div>
                          <div>
                              <span className="font-bold text-gray-800 text-sm block mb-1 truncate max-w-[200px] group-hover/item:text-blue-600 transition-colors">{event.title}</span>
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Users className="w-3 h-3" />
                                {toPersianDigits(event.registeredCount)} نفر ثبت‌نام
                              </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                         {event.isActive ? (
                             <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-green-50 text-green-700 border border-green-100">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span className="text-xs font-bold">فعال</span>
                             </div>
                         ) : (
                             <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 text-gray-600 border border-gray-200">
                                <XCircle className="w-3.5 h-3.5" />
                                <span className="text-xs font-bold">پیش‌نویس</span>
                             </div>
                         )}
                      </td>
                      <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-700">{formatDateTimeDisplay(event.dateTime).split(' - ')[0]}</div>
                          <div className="text-xs text-gray-400 mt-1">{formatDateTimeDisplay(event.dateTime).split(' - ')[1]}</div>
                      </td>
                      {/* Stats Column */}
                      <td className="px-6 py-4">
                          <div className="flex flex-col gap-1.5">
                             <div className="flex items-center justify-between text-xs bg-green-50 text-green-700 px-2 py-1 rounded-md border border-green-100" title="تایید شده">
                                 <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> تایید</span>
                                 <span className="font-bold">{toPersianDigits(confirmed)}</span>
                             </div>
                             {canceled > 0 && (
                                 <div className="flex items-center justify-between text-xs bg-red-50 text-red-700 px-2 py-1 rounded-md border border-red-100" title="لغو شده">
                                     <span className="flex items-center gap-1"><XCircle className="w-3 h-3"/> لغو</span>
                                     <span className="font-bold">{toPersianDigits(canceled)}</span>
                                 </div>
                             )}
                             {pending > 0 && (
                                 <div className="flex items-center justify-between text-xs bg-amber-50 text-amber-700 px-2 py-1 rounded-md border border-amber-100" title="در انتظار">
                                     <span className="flex items-center gap-1"><AlertCircle className="w-3 h-3"/> انتظار</span>
                                     <span className="font-bold">{toPersianDigits(pending)}</span>
                                 </div>
                             )}
                             {canceled === 0 && pending === 0 && confirmed === 0 && (
                                 <span className="text-xs text-gray-400 text-center">-</span>
                             )}
                          </div>
                      </td>
                      <td className="px-6 py-4 align-middle">
                        <div className="w-32">
                            <div className="flex justify-between text-xs mb-1.5 font-medium">
                                <span className="text-gray-700">{toPersianDigits(percent)}٪</span>
                                <span className="text-gray-400">{toPersianDigits(event.capacity)} ظرفیت</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                                <div 
                                    className={`h-full rounded-full transition-all duration-500 ${percent >= 100 ? 'bg-red-500' : percent > 80 ? 'bg-orange-500' : 'bg-blue-500'}`} 
                                    style={{ width: `${percent}%` }}
                                />
                            </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-gray-800">
                        {event.price === 0 ? <span className="text-green-600">رایگان</span> : `${event.price.toLocaleString()} ت`}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                           <button 
                            onClick={() => onViewRegistrations(event.id)}
                            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                            title="مشاهده شرکت‌کنندگان"
                          >
                            <Eye className="w-4.5 h-4.5" />
                          </button>
                           <button 
                            onClick={() => onExport(event.id, event.title)}
                            className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all"
                            title="خروجی اکسل"
                          >
                            <FileSpreadsheet className="w-4.5 h-4.5" />
                          </button>
                          <button 
                            onClick={() => onEdit(event.id)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                            title="ویرایش"
                          >
                            <Edit className="w-4.5 h-4.5" />
                          </button>
                          <button 
                             onClick={() => onDelete(event.id)}
                             className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                             title="حذف"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminEventList;
