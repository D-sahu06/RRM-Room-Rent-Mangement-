export type Language = 'en' | 'hi';

export interface TranslationDictionary {
  [key: string]: {
    en: string;
    hi: string;
  };
}

export const translations: TranslationDictionary = {
  // Navigation
  dashboard: { en: 'Dashboard', hi: 'डैशबोर्ड' },
  myProperties: { en: 'My Properties', hi: 'मेरी संपत्तियां' },
  properties: { en: 'Properties', hi: 'संपत्तियां' },
  rooms: { en: 'Rooms', hi: 'कमरे' },
  myRoom: { en: 'My Room', hi: 'मेरा कमरा' },
  myProperty: { en: 'My Property', hi: 'मेरी संपत्ति' },
  tenants: { en: 'Tenants', hi: 'किराएदार' },
  rentManagement: { en: 'Rent Management', hi: 'किराया प्रबंधन' },
  myRentBills: { en: 'My Rent & Bills', hi: 'मेरा किराया और बिल' },
  paymentsUpi: { en: 'Payments & UPI', hi: 'भुगतान और UPI' },
  payOnlineUpi: { en: 'Pay Online (UPI)', hi: 'ऑनलाइन भुगतान (UPI)' },
  paymentReceipts: { en: 'Payment Receipts', hi: 'भुगतान रसीदें' },
  electricityBills: { en: 'Electricity Bills', hi: 'बिजली बिल' },
  documents: { en: 'Documents', hi: 'दस्तावेज़' },
  myDocuments: { en: 'My Documents', hi: 'मेरे दस्तावेज़' },
  complaints: { en: 'Complaints', hi: 'शिकायतें' },
  raiseComplaint: { en: 'Raise Complaint', hi: 'शिकायत दर्ज करें' },
  maintenance: { en: 'Maintenance', hi: 'रखरखाव (Maintenance)' },
  notifications: { en: 'Notifications', hi: 'सूचनाएं' },
  reports: { en: 'Reports', hi: 'रिपोर्ट्स' },
  profileSettings: { en: 'Profile & Settings', hi: 'प्रोफाइल और सेटिंग्स' },
  settings: { en: 'Settings', hi: 'सेटिंग्स' },
  myProfile: { en: 'My Profile', hi: 'मेरी प्रोफाइल' },
  owners: { en: 'Landlords (Owners)', hi: 'मकान मालिक' },
  auditLogs: { en: 'Audit Logs', hi: 'ऑडिट लॉग' },

  // Role Badges & Portals
  superAdminPortal: { en: 'Super Admin Portal', hi: 'सुपर एडमिन पोर्टल' },
  ownerManagement: { en: 'Owner Management', hi: 'मकान मालिक पोर्टल' },
  tenantPortal: { en: 'Tenant Portal', hi: 'किराएदार पोर्टल' },
  owner: { en: 'Owner', hi: 'मकान मालिक' },
  tenant: { en: 'Tenant', hi: 'किराएदार' },
  superadmin: { en: 'Super Admin', hi: 'सुपर एडमिन' },
  authorizedUser: { en: 'Authorized User', hi: 'अधिकृत उपयोगकर्ता' },
  signOut: { en: 'Sign Out', hi: 'लॉग आउट' },
  loggingOut: { en: 'Signing out...', hi: 'लॉग आउट हो रहा है...' },

  // Topbar
  activeProperty: { en: 'Active Property', hi: 'सक्रिय संपत्ति' },
  switchLanguage: { en: 'Change Language', hi: 'भाषा बदलें' },
  english: { en: 'English', hi: 'English' },
  hindi: { en: 'हिन्दी', hi: 'हिन्दी (Hindi)' },
  unreadNotice: { en: 'unread notification(s)', hi: 'नई सूचना(एं)' },

  // Common Actions
  create: { en: 'Create', hi: 'बनाएं' },
  add: { en: 'Add', hi: 'जोड़ें' },
  edit: { en: 'Edit', hi: 'संपादित करें' },
  delete: { en: 'Delete', hi: 'हटाएं' },
  save: { en: 'Save', hi: 'सुरक्षित करें' },
  saveChanges: { en: 'Save Changes', hi: 'बदलाव सुरक्षित करें' },
  cancel: { en: 'Cancel', hi: 'रद्द करें' },
  submit: { en: 'Submit', hi: 'जमा करें' },
  search: { en: 'Search', hi: 'खोजें' },
  filter: { en: 'Filter', hi: 'फ़िल्टर' },
  download: { en: 'Download', hi: 'डाउनलोड' },
  view: { en: 'View', hi: 'देखें' },
  back: { en: 'Back', hi: 'वापस' },
  close: { en: 'Close', hi: 'बंद करें' },
  loading: { en: 'Loading...', hi: 'लोड हो रहा है...' },
  actions: { en: 'Actions', hi: 'कार्य' },
  refresh: { en: 'Refresh', hi: 'ताज़ा करें' },

  // Statuses
  status: { en: 'Status', hi: 'स्थिति' },
  active: { en: 'Active', hi: 'सक्रिय (Active)' },
  inactive: { en: 'Inactive', hi: 'निष्क्रिय (Inactive)' },
  suspended: { en: 'Suspended', hi: 'निलंबित (Suspended)' },
  paid: { en: 'Paid', hi: 'भुगतान हो गया (Paid)' },
  unpaid: { en: 'Unpaid', hi: 'बाकी (Unpaid)' },
  pending: { en: 'Pending', hi: 'प्रतीक्षारत (Pending)' },
  overdue: { en: 'Overdue', hi: 'अतिदेय (Overdue)' },
  verified: { en: 'Verified', hi: 'सत्यापित (Verified)' },
  rejected: { en: 'Rejected', hi: 'अस्वीकृत (Rejected)' },
  occupied: { en: 'Occupied', hi: 'भरा हुआ (Occupied)' },
  vacant: { en: 'Vacant', hi: 'खाली (Vacant)' },
  open: { en: 'Open', hi: 'खुला (Open)' },
  inProgress: { en: 'In Progress', hi: 'प्रक्रिया में (In Progress)' },
  resolved: { en: 'Resolved', hi: 'हल हो गया (Resolved)' },

  // Property & Rooms
  room: { en: 'Room', hi: 'कमरा' },
  totalRooms: { en: 'Total Rooms', hi: 'कुल कमरे' },
  monthlyRent: { en: 'Monthly Rent', hi: 'मासिक किराया' },
  securityDeposit: { en: 'Security Deposit', hi: 'सुरक्षा राशि (Deposit)' },
  unitCost: { en: 'Electricity Rate/Unit', hi: 'बिजली दर/यूनिट' },
  amount: { en: 'Amount', hi: 'राशि (₹)' },
  dueAmount: { en: 'Due Amount', hi: 'बकाया राशि' },
  dueDate: { en: 'Due Date', hi: 'अंतिम तिथि' },
  paymentMethod: { en: 'Payment Method', hi: 'भुगतान का प्रकार' },
  cash: { en: 'Cash', hi: 'नकद (Cash)' },
  onlineUpi: { en: 'Online (UPI)', hi: 'ऑनलाइन (UPI)' },

  // Messages & Notifications
  sendNotification: { en: 'Send Notification', hi: 'सूचना भेजें' },
  noNotifications: { en: 'No notifications found', hi: 'कोई सूचना नहीं मिली' },
  allNotificationsRead: { en: 'All notifications caught up', hi: 'सभी सूचनाएं पढ़ ली गई हैं' }
};

export const getTranslation = (key: string, lang: Language, fallback?: string): string => {
  if (translations[key] && translations[key][lang]) {
    return translations[key][lang];
  }
  return fallback || key;
};
