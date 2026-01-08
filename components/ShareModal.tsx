
import React, { useState } from 'react';
import { X, Copy, Share2, Check, Calendar, MapPin } from 'lucide-react';
import { Event } from '../types';
import { formatDateTimeDisplay } from '../utils';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: Event;
}

const ShareModal = ({ isOpen, onClose, event }: ShareModalProps) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const eventLink = `${window.location.origin}${window.location.pathname}?eventId=${event.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(eventLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: event.title,
          text: `دعوت به رویداد: ${event.title}\nزمان: ${formatDateTimeDisplay(event.dateTime)}`,
          url: eventLink,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-md transition-opacity" 
        onClick={onClose} 
      />
      
      <div className="relative z-10 w-full max-w-sm animate-scaleIn">
        {/* The Chic Card */}
        <div className="bg-white rounded-[2rem] overflow-hidden shadow-2xl relative">
            <button onClick={onClose} className="absolute top-4 left-4 z-20 bg-black/20 hover:bg-black/40 backdrop-blur-md text-white rounded-full p-2 transition">
                <X className="w-5 h-5" />
            </button>

            {/* Image Area */}
            <div className="relative h-64">
                <img src={event.image} alt={event.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-90" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <h3 className="text-2xl font-black mb-2 shadow-black drop-shadow-md leading-tight">{event.title}</h3>
                    <div className="flex flex-col gap-1.5 text-sm font-medium opacity-90">
                         <div className="flex items-center gap-2">
                             <Calendar className="w-4 h-4 text-blue-300" />
                             <span dir="ltr">{formatDateTimeDisplay(event.dateTime)}</span>
                         </div>
                         <div className="flex items-center gap-2">
                             <MapPin className="w-4 h-4 text-orange-300" />
                             <span>{event.location}</span>
                         </div>
                    </div>
                </div>
            </div>

            {/* Actions Area */}
            <div className="p-6 bg-white space-y-4">
                <div className="text-center">
                    <p className="text-gray-500 text-xs font-bold mb-3">لینک اختصاصی رویداد</p>
                    <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-xl border border-gray-100">
                        <input 
                           readOnly 
                           value={eventLink} 
                           className="bg-transparent text-left w-full text-xs text-gray-600 outline-none font-mono"
                        />
                        <button 
                           onClick={handleCopy}
                           className={`p-2 rounded-lg transition-all ${copied ? 'bg-green-500 text-white' : 'bg-white text-gray-500 hover:text-blue-600 shadow-sm'}`}
                        >
                           {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                <button 
                    onClick={handleNativeShare}
                    className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-200 flex items-center justify-center gap-2 active:scale-95"
                >
                    <Share2 className="w-5 h-5" />
                    اشتراک‌گذاری با دوستان
                </button>
            </div>
            
            {/* Branding Footer */}
            <div className="bg-gray-50 p-3 text-center border-t border-gray-100">
                <span className="text-[10px] font-bold text-gray-400 tracking-wider">EVAND PLUS EVENT SYSTEM</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
