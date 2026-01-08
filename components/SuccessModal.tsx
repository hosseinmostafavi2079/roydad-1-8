
import React from 'react';
import { Check, X } from 'lucide-react';
import { Event } from '../types';
import { formatDateTimeDisplay } from '../utils';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event | undefined;
  trackingCode: string;
}

const SuccessModal = ({ isOpen, onClose, event, trackingCode }: SuccessModalProps) => {
  if (!isOpen || !event) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden animate-scaleIn transform transition-all">
        <div className="bg-green-600 h-32 flex items-center justify-center relative overflow-hidden">
           <div className="absolute w-64 h-64 bg-white/10 rounded-full -top-10 -right-10" />
           <div className="absolute w-32 h-32 bg-white/10 rounded-full bottom-0 left-10" />
           <div className="bg-white p-4 rounded-full shadow-lg relative z-10 animate-bounce-short">
             <Check className="w-8 h-8 text-green-600" />
           </div>
           <button onClick={onClose} className="absolute top-4 left-4 text-white/80 hover:text-white transition-colors">
             <X className="w-6 h-6" />
           </button>
        </div>
        <div className="p-8 text-center">
          <h2 className="text-2xl font-black text-gray-800 mb-2">ثبت‌نام موفقیت‌آمیز!</h2>
          <p className="text-gray-500 text-sm mb-6 leading-relaxed">
            شما با موفقیت در رویداد ثبت‌نام کردید. اطلاعات بلیط و جزئیات ورود برای شما پیامک خواهد شد.
          </p>
          <div className="bg-gray-50 rounded-2xl p-5 space-y-3 mb-8 border border-gray-100 text-right">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">نام رویداد:</span>
              <span className="font-bold text-gray-800 truncate max-w-[150px]">{event.title}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-500">زمان برگزاری:</span>
              <span className="font-medium text-gray-800" dir="rtl">{formatDateTimeDisplay(event.dateTime)}</span>
            </div>
            <div className="border-t border-dashed border-gray-200 my-2 pt-2 flex justify-between items-center">
              <span className="text-gray-500">کد پیگیری:</span>
              <span className="font-mono font-bold text-blue-600 text-xl tracking-wider">{trackingCode}</span>
            </div>
          </div>
          <button onClick={onClose} className="w-full bg-gray-900 text-white font-bold py-3.5 rounded-xl hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl active:scale-95">
            متوجه شدم
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;
