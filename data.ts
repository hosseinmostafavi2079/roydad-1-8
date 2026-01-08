
import { Event } from './types';

export const INITIAL_EVENTS: Event[] = [
  {
    id: '1',
    title: 'کنفرانس بزرگ هوش مصنوعی',
    description: 'این رویداد به بررسی آخرین دستاوردهای هوش مصنوعی و یادگیری ماشین می‌پردازد. با حضور سخنرانان برجسته از سراسر جهان.',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&q=80&w=1000',
    dateTime: '2025-01-04T10:00',
    location: 'تهران، مرکز همایش‌های برج میلاد',
    capacity: 200,
    registeredCount: 180,
    price: 500000,
    rules: 'همراه داشتن کارت شناسایی الزامی است.',
    cancellationPolicy: {
        isAllowed: true,
        deadlineHours: 48,
        description: 'امکان انصراف و عودت کامل وجه تا ۴۸ ساعت قبل از شروع رویداد وجود دارد.'
    },
    isActive: true,
    formSchema: [
      { id: 'f1', name: 'job_title', label: 'عنوان شغلی', type: 'text', required: true },
      { id: 'f2', name: 'expertise', label: 'حوزه تخصص', type: 'select', required: true, options: ['برنامه‌نویسی', 'مدیریت محصول', 'طراحی', 'دیگر'] }
    ]
  },
  {
    id: '2',
    title: 'کارگاه آموزشی React پیشرفته',
    description: 'یادگیری عمیق مفاهیم React، هوک‌ها، و بهینه‌سازی پرفورمنس در پروژه‌های بزرگ.',
    image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=1000',
    dateTime: '2025-01-09T14:00', 
    location: 'آنلاین (اسکای‌روم)',
    capacity: 50,
    registeredCount: 10,
    price: 0,
    rules: 'لینک کلاس ۱۵ دقیقه قبل از شروع ارسال می‌شود.',
    cancellationPolicy: {
        isAllowed: false,
        deadlineHours: 0,
        description: 'این رویداد امکان انصراف ندارد.'
    },
    isActive: true,
    formSchema: [
      { id: 'f1', name: 'github_id', label: 'آیدی گیت‌هاب', type: 'text', required: true }
    ]
  }
];
