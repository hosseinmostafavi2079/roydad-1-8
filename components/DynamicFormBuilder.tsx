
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
             <select
               className="border border-gray-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-all w-full"
               onChange={(e) => handleChange(field.name, e.target.value, field.type)}
               required={field.required}
               value={formData[field.name] || ''}
             >
               <option value="">انتخاب کنید...</option>
               {field.options?.filter(opt => opt.trim() !== '').map(opt => <option key={opt} value={opt.trim()}>{opt.trim()}</option>)}
             </select>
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
