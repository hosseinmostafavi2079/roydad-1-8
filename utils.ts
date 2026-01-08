
export const toEnglishDigits = (str: string) => {
  if (!str) return '';
  return str.replace(/[۰-۹]/g, d => '0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]);
};

export const enforceNumeric = (value: string) => {
  if (!value) return '';
  // First convert any Persian digits to English
  const englishValue = toEnglishDigits(value);
  // Then remove non-numeric characters
  return englishValue.replace(/[^0-9]/g, '');
};

export const toPersianDigits = (str: string | number) => {
  return String(str).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[parseInt(d)]);
};

// Simple Gregorian to Jalali Converter
function g2j(gy: number, gm: number, gd: number) {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let gy2 = (gm > 2) ? (gy + 1) : gy;
  let days = 355666 + (365 * gy) + ~~((gy2 + 3) / 4) - ~~((gy2 + 99) / 100) + ~~((gy2 + 399) / 400) + gd + g_d_m[gm - 1];
  let jy = -1595 + (33 * ~~(days / 12053));
  days %= 12053;
  jy += 4 * ~~(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += ~~((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let jm, jd;
  if (days < 186) {
    jm = 1 + ~~(days / 31);
    jd = 1 + (days % 31);
  } else {
    jm = 7 + ~~((days - 186) / 30);
    jd = 1 + ((days - 186) % 30);
  }
  return [jy, jm, jd];
}

export const getJalaliString = (isoDate: string) => {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    const [jy, jm, jd] = g2j(y, m, d);
    return `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;
};

export const formatJalaliFromIso = (isoDate: string) => {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const [jy, jm, jd] = g2j(y, m, d);
  return `${toPersianDigits(jy)}/${toPersianDigits(String(jm).padStart(2, '0'))}/${toPersianDigits(String(jd).padStart(2, '0'))}`;
};

// Helper to display ISO DateTime as Persian Date & Time
export const formatDateTimeDisplay = (isoString: string) => {
    if (!isoString) return '';
    // Fallback if not ISO
    if (!isoString.includes('T') && !isoString.includes('-')) return isoString;
    
    try {
        const [datePart, timePart] = isoString.split('T');
        if (!datePart) return isoString;
        
        const jalaliDate = getJalaliString(datePart); 
        const persianDate = toPersianDigits(jalaliDate);
        
        if (timePart) {
             return `${persianDate} - ${toPersianDigits(timePart)}`;
        }
        return persianDate;
    } catch (e) {
        return isoString;
    }
};

export const escapeCsv = (text: any) => {
  if (text === null || text === undefined) return '';
  const str = String(text);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

export const downloadCSV = (content: string, fileName: string) => {
  const bom = '\uFEFF'; // Byte Order Mark for UTF-8 to open correctly in Excel
  const blob = new Blob([bom + content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

// --- Theme Helpers ---

// Helper to darken a hex color slightly for hover states
const adjustColor = (color: string, amount: number) => {
    return '#' + color.replace(/^#/, '').replace(/../g, color => ('0'+Math.min(255, Math.max(0, parseInt(color, 16) + amount)).toString(16)).substr(-2));
}

export const applyTheme = (primaryColor: string, isDark: boolean) => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', primaryColor);
    // Create a darker shade for hover
    root.style.setProperty('--color-primary-hover', adjustColor(primaryColor, -20));
    
    if (isDark) {
        root.classList.add('dark');
    } else {
        root.classList.remove('dark');
    }
};
