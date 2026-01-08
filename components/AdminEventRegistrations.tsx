
import React, { useState } from 'react';
import { ArrowRight, Search, Phone, Calendar, Hash, FileText, X, CheckCircle2, XCircle, AlertCircle, Eye } from 'lucide-react';
import { Event, Registration } from '../types';
import { toPersianDigits, formatDateTimeDisplay } from '../utils';
import Badge from './Badge';

interface AdminEventRegistrationsProps {
  event: Event;
  registrations: Registration[];
  onBack: () => void;
}

const AdminEventRegistrations = ({ event, registrations, onBack }: AdminEventRegistrationsProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReg, setSelectedReg] = useState<Registration | null>(null);

  // Filter registrations for this specific event
  const eventRegistrations = registrations.filter(r => r.eventId === event.id);

  // Apply search filter
  const filteredRegs = eventRegistrations.filter(reg => {
    const term = searchTerm.toLowerCase();
    return (
      reg.userName.toLowerCase().includes(term) ||
      reg.userPhone.includes(term) ||
      reg.trackingCode.includes(term)
    );
  });

  const getStatusBadge = (status: string) => {
      switch(status) {
          case 'confirmed': return <span className="inline-flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded-lg text-xs font-bold border border-green-100"><CheckCircle2 className="w-3 h-3"/> تایید شده</span>;
          case 'canceled': return <span className="inline-flex items-center gap-1 bg-red-50 text-red-700 px-2 py-1 rounded-lg text-xs font-bold border border-red-100"><XCircle className="w-3 h-3"/> لغو شده</span>;
          default: return <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-1 rounded-lg text-xs font-bold border border-amber-100"><AlertCircle className="w-3 h-3"/> در انتظار</span>;
      }
  };

  return (
    <div className="animate-slideUp space-y-6">
      {/* Header */}
      <div className="bg-white rounded-[1.5rem] p-4 shadow-sm border border-gray-200 flex items-center justify-between sticky top-4 z-20">
         <div className="flex items-center gap-4 px-2">
             <button onClick={onBack} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition group">
                 <ArrowRight className="w-5 h-5 text-gray-500 group-hover:text-gray-900" />
             </button>
             <div>
                 <h2 className="text-xl font-black text-gray-900">لیست شرکت‌کنندگان</h2>
                 <p className="text-xs text-gray-500 font-bold mt-1">{event.title}</p>
             </div>
         </div>
         <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-xl">
             <div className="text-center">
                 <span className="block text-xs text-gray-400 font-bold">کل ثبت‌نام</span>
                 <span className="text-lg font-black text-gray-800">{toPersianDigits(eventRegistrations.length)}</span>
             </div>
             <div className="w-px h-8 bg-gray-200"></div>
             <div className="text-center">
                 <span className="block text-xs text-gray-400 font-bold">ظرفیت کل</span>
                 <span className="text-lg font-black text-gray-800">{toPersianDigits(event.capacity)}</span>
             </div>
         </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute right-4 top-3.5 text-gray-400 w-5 h-5" />
        <input 
            type="text" 
            placeholder="جستجو بر اساس نام، شماره موبایل یا کد رهگیری..." 
            className="w-full bg-white border border-gray-200 rounded-xl pr-12 pl-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-50/50 border-b border-gray-100 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-5 font-bold">نام و نام خانوادگی</th>
                <th className="px-6 py-5 font-bold">شماره تماس</th>
                <th className="px-6 py-5 font-bold">وضعیت</th>
                <th className="px-6 py-5 font-bold">کد رهگیری</th>
                <th className="px-6 py-5 font-bold">تاریخ ثبت</th>
                <th className="px-6 py-5 font-bold text-center">جزئیات فرم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredRegs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-gray-400">
                    <div className="flex flex-col items-center gap-2">
                        <Search className="w-10 h-10 opacity-20" />
                        <span>موردی یافت نشد.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRegs.map(reg => (
                    <tr key={reg.id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="px-6 py-4 font-bold text-gray-800">{reg.userName}</td>
                        <td className="px-6 py-4 font-mono text-sm text-gray-600 dir-ltr text-right">{reg.userPhone}</td>
                        <td className="px-6 py-4">{getStatusBadge(reg.status)}</td>
                        <td className="px-6 py-4 font-mono font-bold text-gray-800 tracking-wider">{reg.trackingCode}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{reg.registrationDate}</td>
                        <td className="px-6 py-4 text-center">
                            <button 
                                onClick={() => setSelectedReg(reg)}
                                className="bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 px-4 py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 mx-auto"
                            >
                                <FileText className="w-4 h-4" />
                                مشاهده
                            </button>
                        </td>
                    </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {selectedReg && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedReg(null)} />
              <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl relative z-10 overflow-hidden animate-scaleIn">
                  <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                      <h3 className="font-bold text-gray-900 flex items-center gap-2">
                          <FileText className="w-5 h-5 text-blue-600" />
                          جزئیات ثبت‌نام
                      </h3>
                      <button onClick={() => setSelectedReg(null)} className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-red-100 hover:text-red-600 transition">
                          <X className="w-4 h-4" />
                      </button>
                  </div>
                  <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                      <div className="grid grid-cols-2 gap-4">
                          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                              <span className="block text-xs text-gray-500 mb-1">نام کاربر</span>
                              <span className="font-bold text-gray-800">{selectedReg.userName}</span>
                          </div>
                          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                              <span className="block text-xs text-gray-500 mb-1">شماره تماس</span>
                              <span className="font-bold text-gray-800">{selectedReg.userPhone}</span>
                          </div>
                      </div>
                      
                      <div className="border-t border-gray-100 pt-4">
                          <h4 className="font-bold text-sm text-gray-700 mb-3">پاسخ به سوالات فرم:</h4>
                          {event.formSchema.length === 0 ? (
                              <p className="text-sm text-gray-400 italic">این رویداد فرم اضافی نداشته است.</p>
                          ) : (
                              <div className="space-y-3">
                                  {event.formSchema.map(field => (
                                      <div key={field.id} className="flex flex-col">
                                          <span className="text-xs text-gray-500 mb-1">{field.label}</span>
                                          <div className="bg-blue-50/50 p-3 rounded-xl border border-blue-100 text-sm font-medium text-gray-800">
                                              {selectedReg.submittedData[field.name] || <span className="text-gray-400">-</span>}
                                          </div>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  </div>
                  <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end">
                      <button onClick={() => setSelectedReg(null)} className="bg-gray-900 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:shadow-xl transition">
                          بستن
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default AdminEventRegistrations;
