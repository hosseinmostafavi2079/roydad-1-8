
import React, { useState, useMemo } from 'react';
import { Plus, Edit, Trash2, FileSpreadsheet, Search, Filter, TrendingUp, Users, Calendar, BarChart3, CheckCircle2, XCircle, AlertCircle, Eye, MapPin, Clock } from 'lucide-react';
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-gray-500 text-xs font-bold mb-1">کل رویدادها</p>
            <p className="text-2xl font-black text-gray-900">{toPersianDigits(stats.totalEvents)}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-green-50 p-3 rounded-xl text-green-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-gray-500 text-xs font-bold mb-1">رویدادهای فعال</p>
            <p className="text-2xl font-black text-gray-900">{toPersianDigits(stats.activeEvents)}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="bg-purple-50 p-3 rounded-xl text-purple-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-gray-500 text-xs font-bold mb-1">مجموع ثبت‌نام‌ها</p>
            <p className="text-2xl font-black text-gray-900">{toPersianDigits(stats.totalRegistrations)}</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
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
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl border border-gray-200 shadow-sm sticky top-20 z-10 backdrop-blur-md bg-white/90 supports-[backdrop-filter]:bg-white/60">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-grow md:flex-grow-0">
            <Search className="absolute right-3 top-3 text-gray-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="جستجوی رویداد..." 
              className="w-full md:w-64 pl-4 pr-10 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex bg-gray-100 p-1 rounded-xl">
             <button 
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${statusFilter === 'all' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
             >
                همه
             </button>
             <button 
                onClick={() => setStatusFilter('active')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${statusFilter === 'active' ? 'bg-white shadow-sm text-green-600' : 'text-gray-500 hover:text-gray-700'}`}
             >
                فعال
             </button>
             <button 
                onClick={() => setStatusFilter('draft')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${statusFilter === 'draft' ? 'bg-white shadow-sm text-gray-600' : 'text-gray-500 hover:text-gray-700'}`}
             >
                پیش‌نویس
             </button>
          </div>
        </div>

        <button 
          onClick={onCreate}
          className="w-full md:w-auto bg-gray-900 text-white px-6 py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-black transition shadow-lg shadow-gray-200 font-bold active:scale-95 text-sm"
        >
          <Plus className="w-4 h-4" />
          رویداد جدید
        </button>
      </div>

      {/* Card Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredEvents.length === 0 ? (
            <div className="col-span-full text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-gray-200">
                <div className="flex flex-col items-center gap-4">
                    <div className="bg-gray-50 p-4 rounded-full">
                        <Search className="w-12 h-12 text-gray-300" />
                    </div>
                    <span className="text-gray-500 font-medium">هیچ رویدادی با این مشخصات یافت نشد.</span>
                </div>
            </div>
          ) : (
            filteredEvents.map(event => {
                const percent = Math.min(100, Math.round((event.registeredCount / event.capacity) * 100));
                
                // Calculate Stats
                const eventRegs = registrations.filter(r => r.eventId === event.id);
                const confirmed = eventRegs.filter(r => r.status === 'confirmed').length;
                const canceled = eventRegs.filter(r => r.status === 'canceled').length;
                const pending = eventRegs.filter(r => r.status === 'pending').length;

                return (
                    <div key={event.id} className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col overflow-hidden">
                        {/* Image Header */}
                        <div className="relative h-48 overflow-hidden">
                            <img 
                                src={event.image} 
                                alt={event.title} 
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/400x200?text=No+Image')} 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            
                            {/* Top Badges */}
                            <div className="absolute top-4 right-4 flex gap-2">
                                {event.isActive ? (
                                    <span className="bg-white/90 backdrop-blur-md text-green-700 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                                        <CheckCircle2 className="w-3 h-3" /> فعال
                                    </span>
                                ) : (
                                    <span className="bg-white/90 backdrop-blur-md text-gray-600 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                                        <XCircle className="w-3 h-3" /> پیش‌نویس
                                    </span>
                                )}
                            </div>

                            <div className="absolute bottom-4 right-4 text-white">
                                <h3 className="font-bold text-lg leading-tight shadow-black drop-shadow-md truncate w-64">{event.title}</h3>
                                <div className="flex items-center gap-3 text-xs mt-1 text-white/90 font-medium">
                                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3"/> {formatDateTimeDisplay(event.dateTime).split(' - ')[0]}</span>
                                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/> {event.location}</span>
                                </div>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="p-5 flex-grow flex flex-col gap-4">
                            
                            {/* Capacity Progress */}
                            <div>
                                <div className="flex justify-between text-xs mb-1.5 font-bold text-gray-500">
                                    <span>ظرفیت پر شده</span>
                                    <span>{toPersianDigits(percent)}٪</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                                    <div 
                                        className={`h-full rounded-full transition-all duration-700 ${percent >= 100 ? 'bg-red-500' : percent > 80 ? 'bg-orange-500' : 'bg-blue-500'}`} 
                                        style={{ width: `${percent}%` }}
                                    />
                                </div>
                                <div className="flex justify-between mt-1 text-[10px] text-gray-400">
                                    <span>{toPersianDigits(event.registeredCount)} نفر</span>
                                    <span>{toPersianDigits(event.capacity)} نفر</span>
                                </div>
                            </div>

                            {/* Mini Stats Grid */}
                            <div className="grid grid-cols-3 gap-2">
                                <div className="bg-green-50 rounded-xl p-2 text-center border border-green-100">
                                    <span className="block text-[10px] text-green-600/80 font-bold mb-0.5">تایید شده</span>
                                    <span className="block text-lg font-black text-green-700 leading-none">{toPersianDigits(confirmed)}</span>
                                </div>
                                <div className="bg-amber-50 rounded-xl p-2 text-center border border-amber-100">
                                    <span className="block text-[10px] text-amber-600/80 font-bold mb-0.5">در انتظار</span>
                                    <span className="block text-lg font-black text-amber-700 leading-none">{toPersianDigits(pending)}</span>
                                </div>
                                <div className="bg-red-50 rounded-xl p-2 text-center border border-red-100">
                                    <span className="block text-[10px] text-red-600/80 font-bold mb-0.5">لغو شده</span>
                                    <span className="block text-lg font-black text-red-700 leading-none">{toPersianDigits(canceled)}</span>
                                </div>
                            </div>
                            
                            <div className="flex items-center justify-between text-xs font-bold text-gray-500 bg-gray-50 p-2 rounded-lg border border-gray-100">
                                <span>قیمت بلیط:</span>
                                <span className={event.price === 0 ? "text-green-600" : "text-gray-800"}>
                                    {event.price === 0 ? 'رایگان' : `${event.price.toLocaleString()} تومان`}
                                </span>
                            </div>
                        </div>

                        {/* Actions Footer */}
                        <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between gap-2">
                            <button 
                                onClick={() => onViewRegistrations(event.id)}
                                className="flex-1 bg-white border border-gray-200 text-gray-600 hover:text-indigo-600 hover:border-indigo-200 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm hover:shadow-md"
                            >
                                <Eye className="w-3.5 h-3.5" />
                                لیست نفرات
                            </button>
                            <div className="w-px h-6 bg-gray-200"></div>
                            <div className="flex items-center gap-1">
                                <button 
                                    onClick={() => onExport(event.id, event.title)}
                                    className="p-2 text-green-600 bg-green-50 hover:bg-green-100 border border-green-200 rounded-xl transition-all"
                                    title="خروجی اکسل"
                                >
                                    <FileSpreadsheet className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={() => onEdit(event.id)}
                                    className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-all"
                                    title="ویرایش"
                                >
                                    <Edit className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={() => onDelete(event.id)}
                                    className="p-2 text-red-500 bg-white hover:bg-red-50 border border-gray-200 hover:border-red-200 rounded-xl transition-all"
                                    title="حذف"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })
          )}
      </div>
    </div>
  );
};

export default AdminEventList;
