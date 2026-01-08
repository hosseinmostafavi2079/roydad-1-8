
import React, { useState, useEffect } from 'react';
import { LogIn, X, Phone, MessageSquare, Key, ArrowRight, Loader2 } from 'lucide-react';
import { UserAccount, AdminUser } from '../types';
import { enforceNumeric } from '../utils';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: UserAccount) => void;
  admins: AdminUser[];
}

const LoginModal = ({ isOpen, onClose, onLogin, admins }: LoginModalProps) => {
  const [phone, setPhone] = useState('');
  const [authMethod, setAuthMethod] = useState<'otp' | 'password'>('otp');
  const [step, setStep] = useState<'input' | 'verify'>('input');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPhone('');
      setAuthMethod('otp');
      setStep('input');
      setOtp('');
      setPassword('');
      setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSendOtp = () => {
    if (phone.length < 10) return alert('شماره موبایل معتبر نیست');
    setLoading(true);
    // Simulate API call delay
    setTimeout(() => {
      setLoading(false);
      setStep('verify');
    }, 1500);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      
      if (authMethod === 'password') {
        // Check against dynamic admin list
        const adminUser = admins.find(a => a.phone === phone && a.password === password);
        
        if (adminUser) {
          onLogin({ name: adminUser.name, phone, role: 'admin' });
          onClose();
        } else {
          alert('اطلاعات ورود اشتباه است.');
        }
      } else {
        if (otp === '1234') {
          onLogin({ name: 'کاربر مهمان', phone, role: 'user' });
          onClose();
        } else {
          alert('کد تایید اشتباه است. (کد تست: 1234)');
        }
      }
    }, 1500);
  };

  // Handle Enter key in phone input
  const handlePhoneKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && authMethod === 'otp' && phone.length >= 10) {
      handleSendOtp();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-md transition-opacity duration-300" 
        onClick={onClose} 
      />
      
      {/* Modal Content */}
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md relative z-10 overflow-hidden flex flex-col animate-[scaleIn_0.3s_ease-out]">
        
        {/* Header */}
        <div className="px-8 pt-8 pb-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-gray-900 flex items-center gap-2">
              {step === 'verify' ? 'تایید شماره' : 'خوش‌آمدید!'}
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              {step === 'verify' 
                ? 'کد ارسال شده را وارد کنید' 
                : 'برای ادامه شماره موبایل خود را وارد کنید'}
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-8 pb-8">
          {step === 'input' ? (
            <div className="space-y-6">
               
               {/* Auth Method Tabs */}
               <div className="bg-gray-100 p-1.5 rounded-2xl flex relative">
                 <button 
                   onClick={() => setAuthMethod('otp')}
                   className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 relative z-10 ${authMethod === 'otp' ? 'bg-white text-primary shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-700'}`}
                 >
                   <MessageSquare className="w-4 h-4" />
                   پیامک کد
                 </button>
                 <button 
                   onClick={() => setAuthMethod('password')}
                   className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 relative z-10 ${authMethod === 'password' ? 'bg-white text-primary shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:text-gray-700'}`}
                 >
                   <Key className="w-4 h-4" />
                   رمز عبور
                 </button>
               </div>

               {/* Phone Input */}
               <div>
                 <label className="block text-sm font-bold text-gray-700 mb-2">شماره موبایل</label>
                 <div className="relative group">
                    <input 
                      type="tel" 
                      dir="ltr"
                      maxLength={11}
                      className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-2xl px-4 py-4 pl-12 outline-none transition-all duration-200 text-left font-medium text-lg placeholder:text-gray-400" 
                      placeholder="0912..."
                      value={phone}
                      onChange={e => setPhone(enforceNumeric(e.target.value))}
                      onKeyDown={handlePhoneKeyDown}
                      autoFocus
                    />
                    <Phone className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-primary" />
                 </div>
               </div>

               {/* Password Input (if active) */}
               {authMethod === 'password' && (
                 <form onSubmit={handleLogin} className="animate-[fadeIn_0.3s_ease-out]">
                   <div className="mb-6">
                     <label className="block text-sm font-bold text-gray-700 mb-2">رمز عبور</label>
                     <div className="relative group">
                        <input 
                          type="password" 
                          dir="ltr"
                          className="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-2xl px-4 py-4 pl-12 outline-none transition-all duration-200 text-lg placeholder:text-gray-400"
                          placeholder="********"
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                        />
                        <Key className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-primary" />
                     </div>
                   </div>
                   <button 
                     type="submit" 
                     disabled={loading}
                     className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-4 rounded-2xl shadow-lg hover:shadow-primary/30 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.98]"
                   >
                     {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                        <>
                          ورود به حساب
                          <ArrowRight className="w-5 h-5" />
                        </>
                     )}
                   </button>
                 </form>
               )}

               {/* OTP Button (if active) */}
               {authMethod === 'otp' && (
                 <div className="animate-[fadeIn_0.3s_ease-out]">
                   <button 
                     type="button"
                     onClick={handleSendOtp}
                     disabled={loading || phone.length < 10}
                     className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-4 rounded-2xl shadow-lg hover:shadow-primary/30 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.98]"
                   >
                     {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'دریافت کد تایید'}
                   </button>
                 </div>
               )}
            </div>
          ) : (
            // Verify OTP Step
            <form onSubmit={handleLogin} className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
               <div className="bg-blue-50 rounded-2xl p-4 flex items-center justify-between border border-blue-100">
                  <div className="flex flex-col">
                    <span className="text-xs text-blue-600 font-medium mb-1">شماره موبایل</span>
                    <span className="text-lg font-bold text-blue-900 dir-ltr font-mono">{phone}</span>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => setStep('input')}
                    className="text-primary hover:bg-blue-100 p-2 rounded-xl transition-colors text-sm font-bold"
                  >
                    ویرایش
                  </button>
               </div>
               
               <div>
                  <label className="block text-center text-sm font-bold text-gray-700 mb-4">کد ۴ رقمی را وارد کنید</label>
                  <input 
                      type="text" 
                      dir="ltr"
                      maxLength={4}
                      className="w-full text-center bg-gray-50 border border-gray-200 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 rounded-2xl py-5 outline-none text-3xl font-bold tracking-[1em] transition-all duration-200 font-mono text-gray-800 placeholder:text-gray-300" 
                      value={otp}
                      onChange={e => setOtp(enforceNumeric(e.target.value))}
                      placeholder="----"
                      autoFocus
                  />
                  <div className="text-center mt-3 text-xs text-gray-400">کد آزمایشی: 1234</div>
               </div>

               <button 
                  type="submit" 
                  disabled={loading || otp.length < 4}
                  className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-4 rounded-2xl shadow-lg hover:shadow-primary/30 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 active:scale-[0.98]"
               >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'تایید و ورود'}
               </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
