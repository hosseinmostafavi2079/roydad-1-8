
import React, { useState } from 'react';
import { List, Ticket, X, CheckCircle2, XCircle, QrCode, User, Clock, MapPin, AlertTriangle } from 'lucide-react';
import { UserAccount, Registration, Event } from '../types';
import { formatDateTimeDisplay, toPersianDigits } from '../utils';

interface UserDashboardProps {
  user: UserAccount;
  registrations: Registration[];
  events: Event[];
  onCancelRegistration: (regId: string, eventId: string) => void;
  onBack: () => void;
}

const UserDashboard = ({ user, registrations, events, onCancelRegistration, onBack }: UserDashboardProps) => {
  const [selectedTicket, setSelectedTicket] = useState<{reg: Registration, event: Event} | null>(null);

  const userRegs = registrations.filter(r => r.userPhone === user.phone);
  
  // Sort by date (newest first - assuming id is timestamp-based)
  const sortedRegs = [...userRegs].sort((a, b) => Number(b.id) - Number(a.id));

  const handleCancelClick = (reg: Registration, event: Event) => {
      // 1. Check if cancellation is generally allowed
      if (!event.cancellationPolicy?.isAllowed) {
          alert('انصراف از این رویداد طبق قوانین برگزارکننده امکان‌پذیر نمی‌باشد.');
          return;
      }

      // 2. Check Time Deadline
      const eventTime = new Date(event.dateTime).getTime();
      const now = new Date().getTime();
      const deadlineHours = event.cancellationPolicy.deadlineHours || 0;
      const hoursRemaining = (eventTime - now) / (1000 * 60 * 60);

      if (hoursRemaining < deadlineHours) {
          alert(`مهلت انصراف به پایان رسیده است. طبق قوانین، انصراف فقط تا ${deadlineHours} ساعت قبل از رویداد مجاز است.`);
          return;
      }

      // 3. Proceed
      onCancelRegistration(reg.id, event.id);
  };

  return (
    <div className="animate-fadeIn max-w-4xl mx-auto space-y-8">
      {/* Header Section */}
      <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-l from-blue-50/50 to-transparent pointer-events-none" />
         
         <div className="flex items-center gap-5 relative z-10">
            <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center border-4 border-white shadow-lg text-blue-600">
                <User className="w-10 h-10" />
            </div>
            <div>
                <h2 className="text-2xl font-black text-gray-900 mb-1">سلام، {user.name}</h2>
                <p className="text-gray-500 font-medium">{user.phone}</p>
            </div>
         </div>

         <div className="flex gap-3 relative z-10">
             <div className="bg-white px-6 py-3 rounded-2xl border border-gray-100 shadow-sm text-center">
                 <span className="block text-gray-400 text-xs font-bold mb-1">رویدادهای من</span>
                 <span className="text-2xl font-black text-gray-900">{toPersianDigits(userRegs.length)}</span>
             </div>
             <button onClick={onBack} className="bg-gray-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-black transition shadow-lg flex items-center gap-2">
                 <List className="w-4 h-4" />
                 لیست رویدادها
             </button>
         </div>
      </div>

      {/* Content */}
      {sortedRegs.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-gray-200">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
               <Ticket className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">هنوز بلیطی ندارید</h3>
            <p className="text-gray-500 mb-8">لیست رویدادها را بررسی کنید و در رویداد مورد علاقه خود ثبت‌نام کنید.</p>
            <button onClick={onBack} className="text-blue-600 font-bold hover:bg-blue-50 px-6 py-2 rounded-xl transition">
              مشاهده رویدادها
            </button>
          </div>
      ) : (
          <div className="grid gap-6">
             {sortedRegs.map(reg => {
                const event = events.find(e => e.id === reg.eventId);
                if (!event) return null;
                
                const isCanceled = reg.status === 'canceled';

                // Check Cancellation State for UI display
                const eventTime = new Date(event.dateTime).getTime();
                const now = new Date().getTime();
                const deadlineHours = event.cancellationPolicy?.deadlineHours || 0;
                const canCancel = event.cancellationPolicy?.isAllowed && ((eventTime - now) / (1000 * 60 * 60) > deadlineHours);

                return (
                 <div key={reg.id} className={`bg-white rounded-[2rem] shadow-sm border overflow-hidden transition-all group ${isCanceled ? 'border-red-100 opacity-75' : 'border-gray-100 hover:border-blue-200 hover:shadow-md'}`}>
                   <div className="flex flex-col md:flex-row">
                       {/* Image Section */}
                       <div className="md:w-48 h-48 md:h-auto relative flex-shrink-0">
                           <img src={event.image} className={`w-full h-full object-cover ${isCanceled ? 'grayscale' : ''}`} alt={event.title} />
                           <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent md:bg-gradient-to-r" />
                           <div className="absolute bottom-4 right-4 text-white md:hidden">
                               <span className="text-xs bg-black/50 px-2 py-1 rounded backdrop-blur-sm">{formatDateTimeDisplay(event.dateTime)}</span>
                           </div>
                       </div>

                       {/* Content Section */}
                       <div className="p-6 flex-grow flex flex-col justify-between w-full">
                           <div className="flex flex-col sm:flex-row justify-between items-start mb-4 gap-4">
                               <div>
                                   <div className="flex items-center gap-2 mb-2">
                                       {isCanceled ? (
                                           <span className="bg-red-50 text-red-600 text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                                               <XCircle className="w-3 h-3" /> لغو شده
                                           </span>
                                       ) : (
                                           <span className="bg-green-50 text-green-600 text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                                               <CheckCircle2 className="w-3 h-3" /> ثبت‌نام قطعی
                                           </span>
                                       )}
                                       <span className="text-gray-400 text-xs">{reg.registrationDate}</span>
                                   </div>
                                   <h3 className={`text-xl font-bold ${isCanceled ? 'text-gray-500 line-through' : 'text-gray-900'}`}>{event.title}</h3>
                               </div>
                               {!isCanceled && (
                                   <button 
                                     onClick={() => setSelectedTicket({reg, event})}
                                     className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition flex items-center gap-2 active:scale-95 w-full sm:w-auto justify-center"
                                   >
                                       <Ticket className="w-4 h-4" />
                                       مشاهده بلیط
                                   </button>
                               )}
                           </div>
                           
                           <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                               <div className="flex items-center gap-2">
                                   <Clock className="w-4 h-4 text-gray-400" />
                                   <span>{formatDateTimeDisplay(event.dateTime).split(' - ')[1] || '---'}</span>
                               </div>
                               <div className="flex items-center gap-2 col-span-2">
                                   <MapPin className="w-4 h-4 text-gray-400" />
                                   <span className="truncate">{event.location}</span>
                               </div>
                               <div className="flex flex-col items-end">
                                   <span className="text-xs text-gray-400">کد رهگیری</span>
                                   <span className="font-mono font-bold text-lg text-gray-800 tracking-wider">{reg.trackingCode}</span>
                               </div>
                           </div>
                           
                           {!isCanceled && (
                               <div className="mt-6 pt-4 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                                   {event.cancellationPolicy?.description && (
                                       <p className="text-xs text-gray-500 flex items-center gap-1">
                                           <AlertTriangle className="w-3 h-3 text-orange-400" />
                                           {event.cancellationPolicy.description}
                                       </p>
                                   )}
                                   <button 
                                     onClick={() => handleCancelClick(reg, event)}
                                     className={`text-xs font-bold px-3 py-1.5 rounded-lg transition ${canCancel ? 'text-red-500 hover:bg-red-50' : 'text-gray-400 cursor-not-allowed bg-gray-50'}`}
                                     title={!canCancel ? 'مهلت انصراف به پایان رسیده است یا برای این رویداد مجاز نیست' : ''}
                                   >
                                       انصراف از رویداد
                                   </button>
                               </div>
                           )}
                       </div>
                   </div>
                 </div>
                );
             })}
          </div>
      )}

      {/* Ticket Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity" onClick={() => setSelectedTicket(null)} />
          <div className="bg-white w-full max-w-sm rounded-[2rem] overflow-hidden relative z-10 animate-scaleIn shadow-2xl">
             {/* Ticket Header (Image) */}
             <div className="h-40 relative">
                 <img src={selectedTicket.event.image} className="w-full h-full object-cover" alt="" />
                 <div className="absolute inset-0 bg-gradient-to-t from-blue-900/90 to-transparent" />
                 <button onClick={() => setSelectedTicket(null)} className="absolute top-4 left-4 bg-black/20 hover:bg-black/40 text-white rounded-full p-1 transition backdrop-blur-md">
                     <X className="w-5 h-5" />
                 </button>
                 <div className="absolute bottom-4 right-4 text-white">
                     <h3 className="font-bold text-lg shadow-black drop-shadow-md">{selectedTicket.event.title}</h3>
                 </div>
             </div>
             
             {/* Ticket Body */}
             <div className="p-6 bg-white relative">
                 {/* Cutout Circles */}
                 <div className="absolute -top-3 -left-3 w-6 h-6 bg-gray-900 rounded-full" />
                 <div className="absolute -top-3 -right-3 w-6 h-6 bg-gray-900 rounded-full" />
                 
                 <div className="text-center mb-6">
                     <div className="text-xs text-gray-400 font-bold mb-1">کد رهگیری شما</div>
                     <div className="text-3xl font-mono font-black text-blue-600 tracking-[0.2em]">{selectedTicket.reg.trackingCode}</div>
                 </div>

                 <div className="space-y-4 mb-8">
                     <div className="flex justify-between items-center py-3 border-b border-dashed border-gray-100">
                         <span className="text-gray-400 text-xs">نام شرکت‌کننده</span>
                         <span className="font-bold text-gray-800">{selectedTicket.reg.userName}</span>
                     </div>
                     <div className="flex justify-between items-center py-3 border-b border-dashed border-gray-100">
                         <span className="text-gray-400 text-xs">تاریخ برگزاری</span>
                         <span className="font-bold text-gray-800" dir="ltr">{formatDateTimeDisplay(selectedTicket.event.dateTime)}</span>
                     </div>
                     <div className="flex justify-between items-center py-3 border-b border-dashed border-gray-100">
                         <span className="text-gray-400 text-xs">مکان</span>
                         <span className="font-bold text-gray-800 text-xs max-w-[200px] truncate">{selectedTicket.event.location}</span>
                     </div>
                 </div>

                 {/* QR Code Placeholder */}
                 <div className="bg-gray-900 rounded-2xl p-4 text-white flex items-center justify-between">
                     <div>
                         <div className="text-[10px] text-gray-400 mb-1">اسکن جهت ورود</div>
                         <div className="font-bold text-sm">مجوز ورود معتبر</div>
                     </div>
                     <div className="bg-white p-1 rounded-lg">
                         <QrCode className="w-10 h-10 text-black" />
                     </div>
                 </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
