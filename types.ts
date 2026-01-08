
export interface SchemaField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'select';
  required: boolean;
  options?: string[];
}

export interface CancellationPolicy {
  isAllowed: boolean;
  deadlineHours: number; // Number of hours before event start
  description: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  image: string;
  dateTime: string;
  location: string;
  capacity: number;
  registeredCount: number;
  price: number;
  rules: string; // General rules
  cancellationPolicy: CancellationPolicy; // New specific policy
  formSchema: SchemaField[];
  isActive: boolean;
}

export interface UserAccount {
  name: string;
  phone: string;
  role: 'admin' | 'user';
}

export interface Registration {
  id: string;
  eventId: string;
  eventTitle: string;
  userPhone: string;
  userName: string;
  registrationDate: string;
  trackingCode: string;
  submittedData: Record<string, any>;
  status: 'confirmed' | 'pending' | 'canceled';
}

// New Types for System Customization
export interface AdminUser {
  id: string;
  name: string;
  phone: string;
  password: string; // In a real app, this should be hashed
}

export interface SystemConfig {
  appName: string;
  primaryColor: string; // Hex Code
  darkMode: boolean; // New: Dark Mode Toggle
  admins: AdminUser[];
}
