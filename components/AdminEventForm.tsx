
import React, { useState, useEffect, useRef } from 'react';
import { Edit, Plus, ToggleRight, ToggleLeft, X, Info, Clock, MapPin, CreditCard, Settings, FileSpreadsheet, Trash2, Save, ArrowLeft, Layout, Sparkles, HelpCircle, ShieldAlert, Upload, Image as ImageIcon, GripVertical, Check } from 'lucide-react';
import { Event, SchemaField } from '../types';
import { enforceNumeric } from '../utils';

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
    image: '',
    dateTime: '',
    location: '',
    capacity: 100,
    registeredCount: 0,
    price: 0,
    rules: '',
    cancellationPolicy: {
      isAllowed: true,
      deadlineHours: 24,
      description: 'انصراف تا ۲۴ ساعت قبل از رویداد امکان‌پذیر است.'
    },
    formSchema: [],
    isActive: true
  });

  const [dateDate, setDateDate] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [activeTab, setActiveTab] = useState<'details' | 'form'>('details');
  const [optionInputs, setOptionInputs] = useState<Record<string, string>>({}); // State for new option inputs
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB Limit
        alert('حجم تصویر نباید بیشتر از ۲ مگابایت باشد.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, image: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePolicyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value, type } = e.target;
      setFormData(prev => ({
          ...prev,
          cancellationPolicy: {
              ...prev.cancellationPolicy,
              [name]: type === 'number' ? Number(value) : value
          }
      }));
  };

  const togglePolicyAllowed = () => {
      setFormData(prev => ({
          ...prev,
          cancellationPolicy: {
              ...prev.cancellationPolicy,
              isAllowed: !prev.cancellationPolicy.isAllowed
          }
      }));
  };
  
  const handleToggleActive = () => {
      setFormData(prev => ({ ...prev, isActive: !prev.isActive }));
  };

  const handleSave = () => {
    if (dateDate && dateTime) {
      const finalDateTime = `${dateDate}T${dateTime}`;
      if (!formData.image) {
          alert('لطفاً یک تصویر برای رویداد انتخاب کنید.');
          return;
      }
      onSave({ ...formData, dateTime: finalDateTime });
    } else {
      alert('لطفاً تاریخ و زمان برگزاری را وارد کنید.');
    }
  };

  // --- Schema Builder Logic ---

  const addSchemaField = () => {
    setFormData(prev => ({
      ...prev,
      formSchema: [
        ...prev.formSchema,
        { 
            id: Date.now().toString(), 
            name: `field_${prev.formSchema.length + 1}`, 
            label: 'سوال جدید', 
            type: 'text', 
            required: false, 
            options: [] 
        }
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
      formSchema: prev.formSchema.map(f => {
        if (f.id === id) {
            // Handle Type Change logic:
            // If switching AWAY from 'select', clear options.
            // If switching TO 'select', ensure options array exists.
            if (updates.type) {
                if (updates.type !== 'select') {
                    return { ...f, ...updates, options: [] };
                } else if (updates.type === 'select' && !f.options) {
                    return { ...f, ...updates, options: [] };
                }
            }
            return { ...f, ...updates };
        }
        return f;
      })
    }));
  };

  const handleAddOption = (fieldId: string) => {
    const val = optionInputs[fieldId]?.trim();
    if (!val) return;

    setFormData(prev => ({
        ...prev,
        formSchema: prev.formSchema.map(f => {
            if (f.id === fieldId) {
                const currentOptions = f.options || [];
                if (currentOptions.includes(val)) return f; // Prevent duplicates
                return { ...f, options: [...currentOptions, val] };
            }
            return f;
        })
    }));

    setOptionInputs(prev => ({ ...prev, [fieldId]: '' }));
  };

  const handleRemoveOption = (fieldId: string, optionToRemove: string) => {
    setFormData(prev => ({
        ...prev,
        formSchema: prev.formSchema.map(f => {
            if (f.id === fieldId) {
                return { ...f, options: f.options?.filter(o => o !== optionToRemove) };
            }
            return f;
        })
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
                        
                        {/* Image Upload Section */}
                        <div>
                            <label className="block text-xs font-bold text-gray-500 mb-1.5">تصویر رویداد</label>
                            <div className={`border-2 border-dashed rounded-2xl p-4 transition-all ${formData.image ? 'border-gray-200 bg-gray-50' : 'border-blue-300 bg-blue-50 hover:bg-blue-100 cursor-pointer'}`}>
                                
                                {formData.image ? (
                                    <div className="relative group/image">
                                        <img src={formData.image} alt="Preview" className="w-full h-64 object-cover rounded-xl shadow-sm" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/image:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-3 backdrop-blur-sm">
                                            <button 
                                                onClick={() => fileInputRef.current?.click()}
                                                className="bg-white text-gray-800 p-2 rounded-lg font-bold text-xs flex items-center gap-2 hover:bg-gray-100"
                                            >
                                                <Edit className="w-4 h-4" /> تغییر
                                            </button>
                                            <button 
                                                onClick={removeImage}
                                                className="bg-red-500 text-white p-2 rounded-lg font-bold text-xs flex items-center gap-2 hover:bg-red-600"
                                            >
                                                <Trash2 className="w-4 h-4" /> حذف
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-8 text-blue-500" onClick={() => fileInputRef.current?.click()}>
                                        <div className="bg-white p-4 rounded-full shadow-sm mb-3">
                                            <Upload className="w-8 h-8" />
                                        </div>
                                        <span className="font-bold text-sm">برای بارگذاری کلیک کنید</span>
                                        <span className="text-xs text-blue-400 mt-1">حداکثر ۲ مگابایت</span>
                                    </div>
                                )}
                                <input 
                                    type="file" 
                                    ref={fileInputRef}
                                    className="hidden" 
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                />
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
                                <label className="block text-xs font-bold text-gray-500 mb-1.5">قوانین و نکات مهم</label>
                                <textarea name="rules" value={formData.rules} onChange={handleBasicChange} rows={2} className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500 transition resize-none" placeholder="قوانین..." />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Section 3: Cancellation Policy (NEW) */}
                <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-gray-200">
                     <div className="flex items-center justify-between mb-6">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                            <ShieldAlert className="w-5 h-5 text-red-500" />
                            قوانین انصراف و عودت وجه
                        </h3>
                        <div className="flex items-center gap-2 cursor-pointer" onClick={togglePolicyAllowed}>
                            <span className={`text-xs font-bold ${formData.cancellationPolicy?.isAllowed ? "text-green-600" : "text-gray-400"}`}>
                                {formData.cancellationPolicy?.isAllowed ? 'انصراف مجاز است' : 'انصراف غیرمجاز'}
                            </span>
                            {formData.cancellationPolicy?.isAllowed ? <ToggleRight className="w-8 h-8 text-green-500" /> : <ToggleLeft className="w-8 h-8 text-gray-300" />}
                        </div>
                     </div>
                     
                     {formData.cancellationPolicy?.isAllowed && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
                             <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1.5">مهلت انصراف (ساعت قبل از رویداد)</label>
                                <div className="relative">
                                    <input 
                                      type="number" 
                                      name="deadlineHours" 
                                      value={formData.cancellationPolicy.deadlineHours} 
                                      onChange={handlePolicyChange} 
                                      className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-500 transition text-center font-bold" 
                                    />
                                    <span className="absolute left-3 top-2.5 text-xs text-gray-400">ساعت</span>
                                </div>
                                <p className="text-[10px] text-gray-400 mt-1">مثال: 48 یعنی کاربر تا ۴۸ ساعت مانده به شروع می‌تواند کنسل کند.</p>
                             </div>
                             <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1.5">توضیحات انصراف (نمایش به کاربر)</label>
                                <input 
                                  name="description" 
                                  value={formData.cancellationPolicy.description} 
                                  onChange={handlePolicyChange} 
                                  className="w-full border border-gray-200 bg-gray-50 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-red-500 transition" 
                                  placeholder="مثال: در صورت انصراف کل مبلغ عودت داده می‌شود."
                                />
                             </div>
                        </div>
                     )}
                </div>
            </div>
        ) : (
            <div className="space-y-6">
                 {/* Schema Builder Header */}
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
                    <button onClick={addSchemaField} className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-200 flex items-center gap-2 active:scale-95">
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
                            <div key={field.id} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm relative group transition hover:border-blue-300 animate-fadeIn">
                                <div className="absolute left-4 top-4">
                                     <button 
                                        onClick={() => removeSchemaField(field.id)} 
                                        className="text-gray-300 hover:bg-red-50 hover:text-red-500 transition p-2 rounded-lg"
                                        title="حذف سوال"
                                     >
                                        <Trash2 className="w-4 h-4" />
                                     </button>
                                </div>
                                <div className="flex items-center gap-2 mb-4">
                                    <GripVertical className="w-4 h-4 text-gray-300 cursor-grab" />
                                    <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded-md">سوال {index + 1}</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-2">عنوان سوال</label>
                                        <input 
                                            value={field.label} 
                                            onChange={e => updateSchemaField(field.id, { label: e.target.value })} 
                                            className="w-full border-b-2 border-gray-100 focus:border-blue-500 py-2 outline-none text-sm font-bold text-gray-800 bg-transparent transition" 
                                            placeholder="مثال: کد ملی" 
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-2">شناسه سیستمی (انگلیسی)</label>
                                        <input 
                                            value={field.name} 
                                            onChange={e => updateSchemaField(field.id, { name: e.target.value })} 
                                            className="w-full border-b-2 border-gray-100 focus:border-blue-500 py-2 outline-none text-sm font-mono text-left dir-ltr text-gray-600 bg-transparent transition" 
                                            placeholder="code_melli" 
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 mb-2">نوع پاسخ</label>
                                        <div className="relative">
                                            <select 
                                                value={field.type} 
                                                onChange={e => updateSchemaField(field.id, { type: e.target.value as any })} 
                                                className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 pr-8 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer font-bold text-gray-700"
                                            >
                                                <option value="text">متن کوتاه (Text)</option>
                                                <option value="number">عدد (Number)</option>
                                                <option value="select">لیست کشویی (Select)</option>
                                            </select>
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                                <Settings className="w-4 h-4 text-gray-400" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Dynamic Options for Select Type */}
                                {field.type === 'select' && (
                                    <div className="mt-6 bg-blue-50/50 p-5 rounded-2xl border border-blue-100 animate-fadeIn">
                                        <label className="block text-xs font-bold text-blue-800 mb-3">مدیریت گزینه‌های لیست</label>
                                        
                                        {/* Existing Options List */}
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {field.options?.length === 0 && (
                                                <span className="text-xs text-blue-400 italic">هنوز گزینه‌ای اضافه نشده است.</span>
                                            )}
                                            {field.options?.map((opt, idx) => (
                                                <div key={idx} className="bg-white border border-blue-200 text-blue-700 text-sm px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-sm animate-scaleIn">
                                                    <span>{opt}</span>
                                                    <button 
                                                        onClick={() => handleRemoveOption(field.id, opt)}
                                                        className="text-blue-300 hover:text-red-500 transition"
                                                    >
                                                        <X className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Add New Option Input */}
                                        <div className="flex gap-2">
                                            <input 
                                                value={optionInputs[field.id] || ''} 
                                                onChange={e => setOptionInputs(prev => ({...prev, [field.id]: e.target.value}))}
                                                onKeyDown={e => e.key === 'Enter' && handleAddOption(field.id)}
                                                className="flex-grow bg-white border border-blue-200 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition placeholder:text-gray-400" 
                                                placeholder="گزینه جدید را بنویسید و اینتر بزنید..."
                                            />
                                            <button 
                                                onClick={() => handleAddOption(field.id)}
                                                className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-700 transition flex items-center gap-1 shadow-md active:scale-95"
                                            >
                                                <Plus className="w-4 h-4" />
                                                افزودن
                                            </button>
                                        </div>
                                        <p className="text-[10px] text-blue-600/70 mt-2">کاربر یکی از این موارد را در فرم ثبت‌نام انتخاب خواهد کرد.</p>
                                    </div>
                                )}

                                <div className="mt-6 flex items-center gap-3 pt-4 border-t border-gray-100">
                                     <div className="flex items-center gap-2 cursor-pointer" onClick={() => updateSchemaField(field.id, { required: !field.required })}>
                                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition ${field.required ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-300'}`}>
                                            {field.required && <Check className="w-3.5 h-3.5 text-white" />}
                                        </div>
                                        <span className="text-sm text-gray-600 select-none">پاسخ به این سوال اجباری باشد</span>
                                     </div>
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
                           <ImageIcon className="w-3 h-3" />
                           تصویر با کیفیت (جدید)
                       </h4>
                       <p className="text-xs text-indigo-100">حتما تصویری جذاب با نسبت ۱۶:۹ آپلود کنید تا در کارت‌های اشتراک‌گذاری زیبا دیده شود.</p>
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
      </div>
    </div>
  );
};

export default AdminEventForm;
