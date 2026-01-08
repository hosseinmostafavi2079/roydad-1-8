
import React, { useState, useEffect } from 'react';
import { Edit, Plus, ToggleRight, ToggleLeft, X, Info, Clock, MapPin, CreditCard, Settings, FileSpreadsheet, Trash2, Save, ArrowLeft, Layout, Sparkles, AlertCircle, HelpCircle } from 'lucide-react';
import { Event, SchemaField } from '../types';
import { enforceNumeric, formatJalaliFromIso } from '../utils';

interface AdminEventFormProps {
  initialData?: Event;
  onSave: (event: Event) => void;
  onCancel: () => void;
}

const AdminEventForm = ({ initialData, onSave, onCancel }: AdminEventFormProps) => {
  const [formData, setFormData] = useState<Event>(initialData || {
    id: Date.now().toString(),
    title: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&q=80&w=1000',
    dateTime: '',
    location: '',
    capacity: 100,
    registeredCount: 0,
    price: 0,
    rules: '',
    formSchema: [],
    isActive: true
  });

  const [dateDate, setDateDate] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [activeTab, setActiveTab] = useState<'details' | 'form'>('details');

  useEffect(() => {
    if (formData.dateTime) {
      const parts = formData.dateTime.split('T');
      if (parts.length === 2) {
        setDateDate(parts[0]);
        setDateTime(parts[1]);
      } else {
        setDateDate(formData.dateTime.split(' ')[0] || '');
      }
    }
  }, []); 

  const handleBasicChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const processedValue = type === 'number' ? enforceNumeric(value) : value;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(processedValue) : processedValue
    }));
  };
  
  const handleToggleActive = () => {
      setFormData(prev => ({ ...prev, isActive: !prev.isActive }));
  };

  const handleSave = () => {
    if (dateDate && dateTime) {
      const finalDateTime = `${dateDate}T${dateTime}`;
      onSave({ ...formData, dateTime: finalDateTime });
    } else {
      alert('لطفاً تاریخ و زمان برگزاری را وارد کنید.');
    }
  };

  const addSchemaField = () => {
    setFormData(prev => ({
      ...prev,
      formSchema: [
        ...prev.formSchema,
        { id: Date.now().toString(), name: `field_${prev.formSchema.length + 1}`, label: 'سوال جدید', type: 'text', required: false, options: [] }
      ]
    }));
    setActiveTab('form');
  };

  const removeSchemaField = (id: string) => {
    setFormData(prev => ({
      ...prev,
      formSchema: prev.formSchema.filter(f => f.id !== id)
    }));
  };

  const updateSchemaField = (id: string, updates: Partial<SchemaField>) => {
    setFormData(prev => ({
      ...prev,
      formSchema: prev.formSchema.map(f => f.id === id ? { ...f, ...updates } : f)
    }));
  };

  return (
    <div className="flex flex-col xl:flex-row gap-6 animate-slideUp">
      
      {/* Main Form Area */}
      <div className="flex-grow space-y-6">
        
        {/* Top Bar */}
        <div className="bg-white rounded-[1.5rem] p-4 shadow-sm border border-gray-200 flex items-center justify-between sticky top-4 z-20">
             <div className="flex items-center gap-4 px-2">
                 <button onClick={onCancel} className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition">
                     <ArrowLeft className="w-5 h-5 text-gray-500" />
                 </button>
                 <div>
                     <h2 className="text-xl font-black text-gray-900">{initialData ? 'ویرایش رویداد' : 'ایجاد رویداد جدید'}</h2>
                 </div>
             </div>
             <div className="flex items-center gap-3">
                 <button 
                   onClick={handleSave} 
                   className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-black transition shadow-lg flex items-center gap-2"
                 >
                     <Save className="w-4 h-4" />
                     ذخیره
                 </button>
             </div>
        </div>

        {/* Tab Switcher */}
        <div className="bg-white rounded-2xl p-2 border border-gray-200 inline-flex shadow-sm w-full md:w-auto">
            <button 
                onClick={() => setActiveTab('details')}
                className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 ${activeTab === 'details' ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
                <Layout className="w-4 h-4" />
                مشخصات رویداد
            </button>
            <button 
                onClick={() => setActiveTab('form')}
                className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-sm font-bold transition flex items-center justify-center gap-2 ${activeTab === 'form' ? 'bg-blue-50 text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
                <FileSpreadsheet className="w-4 h-4" />
                فرم ثبت‌نام
                <span className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-[10px]">{formData.formSchema.length}</span>
            </button>
        </div>

        {activeTab === 'details' ? (
            <div className="grid grid-cols-1 gap-6">
                {/* Section 1: Basic Info */}
                <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-gray-200">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <Info className="w-5 h-5 text-blue-500" />
                            اطلاعات پایه
                        </h3>
                        <div className="flex items-center gap-2 cursor-pointer" onClick={handleToggleActive}>
                            <span className={`text-xs font-bold ${formData.isActive ? "text-green-600" : "text-gray-400"}`}>
                                {formData.isActive ? 'وضعیت: فعال' : 'وضعیت: پیش‌نویس'}
                            </span>
                            {formData.isActive ? <ToggleRight className="w-8 h-8 text-green-500" /> : <ToggleLeft className="w-8 h-8 text-gray-300" />}
                        </div>
                    </div>
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1.5">عنوان رویداد</label>
                            <input 
                              name="title" 
                              value={formData.title} 
                              onChange={handleBasicChange} 
                              className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition font-bold text-gray-800 placeholder:font-normal" 
                              placeholder="عنوان جذاب برای رویداد..."
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1.5">توضیحات کامل</label>
                            <textarea 
                              name="description" 
                              value={formData.description} 
                              onChange={handleBasicChange} 
                              rows={5} 
                              className="w-full border border-gray-200 bg-gray-50 focus:bg-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition resize-none text-sm leading-relaxed" 
                              placeholder="توضیحاتی که شرکت‌کنندگان را جذب کند..." 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1.5">تصویر (URL)</label>
                            <div className="flex gap-3">
                                <input 
                                  name="image" 
                                  value={formData.image} 
                                  onChange={handleBasicChange} 
                                  className="flex-grow border border-gray-200 bg-gray-50 focus:bg-white rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none transition dir-ltr text-left text-sm" 
                                  dir="ltr"
                                  placeholder="https://..." 
                                />
                                <div className="w-16 h-12 rounded-lg bg-gray-100 border border-gray-200 overflow-hidden flex-shrink-0">
                                    <img src={formData.image} className="w-full h-full object-cover" alt="" onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/150')} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 2: Logistics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-gray-200">
                         <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-6">
                            <Clock className="w-5 h-5 text-orange-500" />
                            زمان و مکان
                        </h3>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5">تاریخ</label>
                                    <input type="date" value={dateDate} onChange={e => setDateDate(e.target.value)} className="w-full border border-gray-200 bg-gray-50 rounded-xl px-2 py-2.5 text-sm outline-none focus:border-orange-500 transition" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5">ساعت</label>
                                    <input type="time" value={dateTime} onChange={e => setDateTime(e.target.value)} className="w-full border border-gray-200 bg-gray-50 rounded-xl px-2 py-2.5 text-sm outline-none focus:border-orange-500 transition" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1.5">آدرس / لینک برگزاری</label>
                                <input name="location" value={formData.location} onChange={handleBasicChange} className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-orange-500 transition" placeholder="تهران، خیابان..." />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-gray-200">
                         <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-6">
                            <CreditCard className="w-5 h-5 text-emerald-500" />
                            ظرفیت و هزینه
                        </h3>
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5">ظرفیت (نفر)</label>
                                    <input type="text" inputMode="numeric" name="capacity" value={formData.capacity} onChange={handleBasicChange} className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500 transition font-mono text-center font-bold" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1.5">قیمت (تومان)</label>
                                    <input type="text" inputMode="numeric" name="price" value={formData.price} onChange={handleBasicChange} className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500 transition font-mono text-center font-bold" />
                                </div>
                            </div>
                             <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1.5">قوانین کنسلی/توضیحات</label>
                                <textarea name="rules" value={formData.rules} onChange={handleBasicChange} rows={2} className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500 transition resize-none" placeholder="قوانین..." />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        ) : (
            <div className="space-y-6">
                 <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-white p-2.5 rounded-xl shadow-sm text-blue-600">
                            <Settings className="w-6 h-6" />
                        </div>
                        <div>
                             <h3 className="font-bold text-blue-900">طراحی فرم ثبت‌نام</h3>
                             <p className="text-blue-700/70 text-sm">فیلدهایی که کاربر هنگام ثبت‌نام باید پر کند.</p>
                        </div>
                    </div>
                    <button onClick={addSchemaField} className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200 flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        افزودن سوال جدید
                    </button>
                 </div>

                 {formData.formSchema.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-gray-200 text-gray-400">
                        <p className="font-bold mb-1">هنوز سوالی اضافه نکرده‌اید</p>
                        <p className="text-sm">کاربران فقط با نام و شماره موبایل ثبت‌نام می‌کنند.</p>
                    </div>
                 ) : (
                    <div className="space-y-4">
                        {formData.formSchema.map((field, index) => (
                            <div key={field.id} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm relative group transition hover:border-blue-300">
                                <div className="absolute left-4 top-4">
                                     <button onClick={() => removeSchemaField(field.id)} className="text-gray-300 hover:text-red-500 transition p-1"><Trash2 className="w-4 h-4" /></button>
                                </div>
                                <div className="flex items-center gap-2 mb-4">
                                    <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded-md">سوال {index + 1}</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">عنوان سوال</label>
                                        <input value={field.label} onChange={e => updateSchemaField(field.id, { label: e.target.value })} className="w-full border-b border-gray-200 focus:border-blue-500 py-2 outline-none text-sm font-bold text-gray-800 bg-transparent transition" placeholder="مثال: کد ملی" />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">شناسه (لاتین)</label>
                                        <input value={field.name} onChange={e => updateSchemaField(field.id, { name: e.target.value })} className="w-full border-b border-gray-200 focus:border-blue-500 py-2 outline-none text-sm font-mono text-left dir-ltr text-gray-600 bg-transparent transition" placeholder="code_melli" />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-gray-400 mb-1">نوع فیلد</label>
                                        <select value={field.type} onChange={e => updateSchemaField(field.id, { type: e.target.value as any })} className="w-full border-b border-gray-200 focus:border-blue-500 py-2 outline-none text-sm bg-transparent cursor-pointer">
                                            <option value="text">متن</option>
                                            <option value="number">عدد</option>
                                            <option value="select">لیست کشویی</option>
                                        </select>
                                    </div>
                                </div>
                                {field.type === 'select' && (
                                    <div className="mt-4 bg-gray-50 p-3 rounded-xl">
                                        <label className="block text-xs text-gray-500 mb-1">گزینه‌ها (هر خط یک گزینه)</label>
                                        <textarea value={field.options?.join('\n')} onChange={e => updateSchemaField(field.id, { options: e.target.value.split('\n') })} className="w-full bg-white border border-gray-200 rounded-lg p-2 text-sm outline-none focus:border-blue-500" rows={3} />
                                    </div>
                                )}
                                <div className="mt-4 flex items-center gap-2">
                                     <input type="checkbox" id={`req-${field.id}`} checked={field.required} onChange={e => updateSchemaField(field.id, { required: e.target.checked })} className="rounded text-blue-600 focus:ring-blue-500" />
                                     <label htmlFor={`req-${field.id}`} className="text-sm text-gray-600 cursor-pointer select-none">پاسخ به این سوال اجباری باشد</label>
                                </div>
                            </div>
                        ))}
                    </div>
                 )}
            </div>
        )}

      </div>

      {/* Sidebar: Management Tips */}
      <div className="xl:w-80 flex-shrink-0 space-y-6">
           <div className="bg-indigo-900 text-white rounded-[1.5rem] p-6 shadow-xl relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
               <Sparkles className="w-8 h-8 text-yellow-300 mb-4" />
               <h3 className="text-lg font-bold mb-2">راهنمای مدیر</h3>
               <p className="text-indigo-200 text-sm leading-relaxed mb-6">
                   رعایت نکات زیر باعث افزایش ثبت‌نام در رویداد شما می‌شود:
               </p>
               <div className="space-y-4">
                   <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10">
                       <h4 className="font-bold text-xs text-yellow-200 mb-1 flex items-center gap-2">
                           <AlertCircle className="w-3 h-3" />
                           تصویر با کیفیت
                       </h4>
                       <p className="text-xs text-indigo-100">استفاده از تصاویر واقعی و جذاب، نرخ کلیک را تا ۴۰٪ افزایش می‌دهد.</p>
                   </div>
                   <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10">
                       <h4 className="font-bold text-xs text-yellow-200 mb-1 flex items-center gap-2">
                           <HelpCircle className="w-3 h-3" />
                           توضیحات شفاف
                       </h4>
                       <p className="text-xs text-indigo-100">دقیقا ذکر کنید شرکت‌کنندگان چه چیزی یاد می‌گیرند یا بدست می‌آورند.</p>
                   </div>
               </div>
           </div>

           <div className="bg-white rounded-[1.5rem] p-5 border border-gray-200 shadow-sm">
               <h3 className="font-bold text-gray-800 mb-4 text-sm">وضعیت انتشار</h3>
               <div className="space-y-3">
                   <div className="flex justify-between text-xs text-gray-500">
                       <span>آخرین ویرایش:</span>
                       <span dir="ltr">--</span>
                   </div>
                   <div className="flex justify-between text-xs text-gray-500">
                       <span>تعداد فیلد فرم:</span>
                       <span>{formData.formSchema.length}</span>
                   </div>
                   <div className={`text-center py-2 rounded-lg text-xs font-bold ${formData.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                       {formData.isActive ? 'رویداد فعال است' : 'پیش‌نویس (مخفی)'}
                   </div>
               </div>
           </div>
      </div>
    </div>
  );
};

export default AdminEventForm;
