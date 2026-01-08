
import React, { useState } from 'react';
import { SchemaField } from '../types';
import { enforceNumeric } from '../utils';

interface DynamicFormBuilderProps {
  schema: SchemaField[];
  onSubmit: (data: any) => void;
  isSubmitting: boolean;
}

const DynamicFormBuilder = ({ schema, onSubmit, isSubmitting }: DynamicFormBuilderProps) => {
  const [formData, setFormData] = useState<Record<string, any>>({});

  const handleChange = (name: string, value: any, type: string) => {
    const processedValue = type === 'number' ? enforceNumeric(value) : value;
    setFormData(prev => ({ ...prev, [name]: processedValue }));
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(formData); }} className="space-y-4 animate-fadeIn">
      {schema.map((field) => (
        <div key={field.id} className="flex flex-col text-right">
          <label className="text-sm font-medium text-gray-700 mb-1">
            {field.label} {field.required && <span className="text-red-500">*</span>}
          </label>
          {field.type === 'select' ? (
             <div className="relative">
               <select
                 className="appearance-none border border-gray-300 rounded-lg p-2.5 w-full focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-all text-gray-700"
                 onChange={(e) => handleChange(field.name, e.target.value, field.type)}
                 required={field.required}
                 value={formData[field.name] || ''}
               >
                 <option value="">انتخاب کنید...</option>
                 {field.options?.filter(opt => opt.trim() !== '').map(opt => <option key={opt} value={opt.trim()}>{opt.trim()}</option>)}
               </select>
               <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center px-2 text-gray-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
               </div>
             </div>
          ) : (
            <input
              type={field.type === 'number' ? 'tel' : field.type} 
              inputMode={field.type === 'number' ? 'numeric' : undefined}
              className="border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              value={formData[field.name] || ''}
              onChange={(e) => handleChange(field.name, e.target.value, field.type)}
              required={field.required}
            />
          )}
        </div>
      ))}
      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md"
      >
        {isSubmitting ? 'در حال پردازش...' : 'ثبت اطلاعات و ادامه'}
      </button>
    </form>
  );
};

export default DynamicFormBuilder;
