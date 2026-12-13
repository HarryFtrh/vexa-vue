export interface NavItem {
  title: string;
  to?: string;
  icon: string;
  action?: string;
  subject?: string;
  permission?: string;
  badge?: { text: string; variant: 'primary' | 'success' | 'warning' | 'danger' | 'info' };
  children?: Array<{
    title: string;
    to: string;
    icon?: string;
    action?: string;
    subject?: string;
    permission?: string;
  }>;
}

export interface NavGroup {
  heading?: string;
  items: NavItem[];
}

export interface StatMetric {
  id: string;
  label: string;
  value: string;
  delta: string;
  trend: 'up' | 'down';
  icon: string;
  color: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  subtitle?: string;
}

export interface UserRecord {
  id: string;
  name: string;
  username: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Author' | 'Maintainer' | 'Subscriber';
  plan: 'Enterprise' | 'Team' | 'Company' | 'Basic';
  billing: 'Auto Debit' | 'Manual - Paypal' | 'Manual - Cash';
  status: 'Active' | 'Pending' | 'Inactive';
  avatarBg: string;
  initials: string;
  country: string;
  joinedAt: string;
}

export interface InvoiceRecord {
  id: string;
  client: string;
  clientEmail: string;
  company: string;
  total: number;
  balance: number;
  issuedDate: string;
  dueDate: string;
  status: 'Paid' | 'Sent' | 'Partial' | 'Draft' | 'Overdue';
  items: Array<{ name: string; description: string; qty: number; price: number }>;
}

export interface KanbanTask {
  id: string;
  title: string;
  tag: 'UX' | 'Charts' | 'Code Review' | 'App' | 'Design' | 'Security';
  tagColor: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  dueDate: string;
  comments: number;
  attachments: number;
  assignees: string[];
  description: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  tasks: KanbanTask[];
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
}

export interface ChatContact {
  id: string;
  name: string;
  role: string;
  initials: string;
  avatarBg: string;
  status: 'online' | 'busy' | 'away' | 'offline';
  unread: number;
  lastTime: string;
  messages: ChatMessage[];
}

export interface EmailItem {
  id: string;
  from: string;
  email: string;
  initials: string;
  avatarBg: string;
  subject: string;
  preview: string;
  body: string;
  folder: 'inbox' | 'sent' | 'draft' | 'spam' | 'trash';
  labels: Array<'Personal' | 'Company' | 'Important' | 'Private'>;
  starred: boolean;
  read: boolean;
  time: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  category: 'Business' | 'Personal' | 'Family' | 'Holiday' | 'ETC';
  location?: string;
  description?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  read: boolean;
  initials: string;
  color: 'primary' | 'success' | 'warning' | 'danger' | 'info';
}
