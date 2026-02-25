# Frontend Architecture Plan
## Multimedia & Organization ERP System

---

## 1. Technology Stack

| Component | Technology |
|-----------|------------|
| Framework | React 18+ with Vite |
| Language | TypeScript |
| UI Library | Tailwind CSS + shadcn/ui |
| State Management | Zustand + React Query |
| Routing | React Router v6 |
| Form Handling | React Hook Form + Zod |
| HTTP Client | Axios |
| Charts | Recharts |
| Date Handling | date-fns |
| Icons | Lucide React |
| Table | TanStack Table |
| PDF Viewer | react-pdf |
| Excel | SheetJS (xlsx) |
| Notifications | Sonner |
| Testing | Vitest + Testing Library |

---

## 2. Project Structure

```
frontend/
├── public/
│   ├── favicon.ico
│   └── assets/
│       └── images/
│
├── src/
│   ├── api/
│   │   ├── index.ts              # Axios instance & interceptors
│   │   ├── auth.api.ts           # Authentication endpoints
│   │   ├── user.api.ts           # User management endpoints
│   │   ├── division.api.ts       # Division endpoints
│   │   ├── platform.api.ts       # Platform endpoints
│   │   ├── task.api.ts           # Task management endpoints
│   │   ├── point.api.ts          # Point management endpoints
│   │   ├── room.api.ts           # Room management endpoints
│   │   ├── monitoring.api.ts     # Daily monitoring endpoints
│   │   ├── disiplin.api.ts       # Discipline endpoints
│   │   ├── asset.api.ts          # Asset management endpoints
│   │   ├── loan.api.ts           # Asset loan endpoints
│   │   ├── financial.api.ts      # Financial endpoints
│   │   ├── document.api.ts       # Document endpoints
│   │   ├── permit.api.ts         # Night permit endpoints
│   │   ├── report.api.ts         # Report export endpoints
│   │   └── dashboard.api.ts      # Dashboard analytics endpoints
│   │
│   ├── components/
│   │   ├── ui/                   # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── form.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ...
│   │   │
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── MainLayout.tsx
│   │   │   └── AuthLayout.tsx
│   │   │
│   │   ├── common/
│   │   │   ├── PageHeader.tsx
│   │   │   ├── DataTable.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   ├── GradeBadge.tsx
│   │   │   ├── Avatar.tsx
│   │   │   ├── FileUpload.tsx
│   │   │   ├── DatePicker.tsx
│   │   │   ├── DateRangePicker.tsx
│   │   │   ├── SearchInput.tsx
│   │   │   ├── FilterDropdown.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── ExportButton.tsx
│   │   │   └── PermissionGuard.tsx
│   │   │
│   │   ├── forms/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── UserForm.tsx
│   │   │   ├── TaskForm.tsx
│   │   │   ├── AssetForm.tsx
│   │   │   ├── LoanForm.tsx
│   │   │   ├── PermitForm.tsx
│   │   │   ├── MonitoringForm.tsx
│   │   │   ├── DisiplinReportForm.tsx
│   │   │   ├── FinancialForm.tsx
│   │   │   └── DocumentForm.tsx
│   │   │
│   │   ├── cards/
│   │   │   ├── StatCard.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   ├── UserCard.tsx
│   │   │   ├── AssetCard.tsx
│   │   │   ├── LoanCard.tsx
│   │   │   ├── PermitCard.tsx
│   │   │   └── NotificationCard.tsx
│   │   │
│   │   └── charts/
│   │       ├── LineChart.tsx
│   │       ├── BarChart.tsx
│   │       ├── PieChart.tsx
│   │       ├── AreaChart.tsx
│   │       ├── GradeDistributionChart.tsx
│   │       ├── TaskTrendChart.tsx
│   │       ├── PointProgressChart.tsx
│   │       └── FinancialChart.tsx
│   │
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── usePermission.ts
│   │   ├── useUsers.ts
│   │   ├── useTasks.ts
│   │   ├── usePoints.ts
│   │   ├── useAssets.ts
│   │   ├── useLoans.ts
│   │   ├── usePermits.ts
│   │   ├── useMonitoring.ts
│   │   ├── useFinancial.ts
│   │   ├── useDocuments.ts
│   │   ├── useDashboard.ts
│   │   ├── useDebounce.ts
│   │   ├── useLocalStorage.ts
│   │   └── useMediaQuery.ts
│   │
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── ChangePasswordPage.tsx
│   │   │   └── UnauthorizedPage.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── KetuaDashboard.tsx
│   │   │   ├── SDMDashboard.tsx
│   │   │   ├── BendaharaDashboard.tsx
│   │   │   ├── KepalaKamarDashboard.tsx
│   │   │   ├── AnggotaDashboard.tsx
│   │   │   └── BagianAlatDashboard.tsx
│   │   │
│   │   ├── users/
│   │   │   ├── UserListPage.tsx
│   │   │   ├── UserDetailPage.tsx
│   │   │   ├── UserFormPage.tsx
│   │   │   └── UserPointsPage.tsx
│   │   │
│   │   ├── divisions/
│   │   │   ├── DivisionListPage.tsx
│   │   │   └── DivisionFormPage.tsx
│   │   │
│   │   ├── platforms/
│   │   │   ├── PlatformListPage.tsx
│   │   │   └── PlatformFormPage.tsx
│   │   │
│   │   ├── rooms/
│   │   │   ├── RoomListPage.tsx
│   │   │   └── RoomDetailPage.tsx
│   │   │
│   │   ├── tasks/
│   │   │   ├── TaskListPage.tsx
│   │   │   ├── TaskDetailPage.tsx
│   │   │   ├── TaskFormPage.tsx
│   │   │   └── TaskApprovalPage.tsx
│   │   │
│   │   ├── points/
│   │   │   ├── PointLogsPage.tsx
│   │   │   ├── LeaderboardPage.tsx
│   │   │   └── PointAdjustPage.tsx
│   │   │
│   │   ├── monitoring/
│   │   │   ├── MonitoringListPage.tsx
│   │   │   ├── MonitoringFormPage.tsx
│   │   │   └── MonitoringReportPage.tsx
│   │   │
│   │   ├── disiplin/
│   │   │   ├── DisiplinReportListPage.tsx
│   │   │   ├── DisiplinReportFormPage.tsx
│   │   │   └── SPHistoryPage.tsx
│   │   │
│   │   ├── assets/
│   │   │   ├── AssetListPage.tsx
│   │   │   ├── AssetDetailPage.tsx
│   │   │   └── AssetFormPage.tsx
│   │   │
│   │   ├── loans/
│   │   │   ├── LoanListPage.tsx
│   │   │   ├── LoanDetailPage.tsx
│   │   │   ├── LoanFormPage.tsx
│   │   │   └── LoanApprovalPage.tsx
│   │   │
│   │   ├── financials/
│   │   │   ├── FinancialListPage.tsx
│   │   │   ├── FinancialFormPage.tsx
│   │   │   └── FinancialReportPage.tsx
│   │   │
│   │   ├── documents/
│   │   │   ├── DocumentListPage.tsx
│   │   │   └── DocumentFormPage.tsx
│   │   │
│   │   ├── permits/
│   │   │   ├── PermitListPage.tsx
│   │   │   ├── PermitDetailPage.tsx
│   │   │   ├── PermitFormPage.tsx
│   │   │   └── PermitApprovalPage.tsx
│   │   │
│   │   ├── reports/
│   │   │   ├── ReportExportPage.tsx
│   │   │   └── ReportPreviewPage.tsx
│   │   │
│   │   └── errors/
│   │       ├── NotFoundPage.tsx
│   │       └── ServerErrorPage.tsx
│   │
│   ├── stores/
│   │   ├── authStore.ts          # Authentication state
│   │   ├── sidebarStore.ts       # Sidebar collapse state
│   │   ├── notificationStore.ts  # Notifications state
│   │   └── filterStore.ts        # Global filter state
│   │
│   ├── types/
│   │   ├── auth.types.ts
│   │   ├── user.types.ts
│   │   ├── division.types.ts
│   │   ├── platform.types.ts
│   │   ├── task.types.ts
│   │   ├── point.types.ts
│   │   ├── room.types.ts
│   │   ├── monitoring.types.ts
│   │   ├── disiplin.types.ts
│   │   ├── asset.types.ts
│   │   ├── loan.types.ts
│   │   ├── financial.types.ts
│   │   ├── document.types.ts
│   │   ├── permit.types.ts
│   │   ├── dashboard.types.ts
│   │   ├── api.types.ts
│   │   └── common.types.ts
│   │
│   ├── utils/
│   │   ├── constants.ts          # App constants
│   │   ├── formatters.ts         # Date, number formatters
│   │   ├── validators.ts         # Validation helpers
│   │   ├── helpers.ts            # Utility functions
│   │   ├── storage.ts            # LocalStorage helpers
│   │   └── export.ts             # PDF/Excel export helpers
│   │
│   ├── lib/
│   │   ├── utils.ts              # shadcn/ui utils
│   │   └── cn.ts                 # Class name merger
│   │
│   ├── router/
│   │   ├── index.tsx             # Router configuration
│   │   ├── ProtectedRoute.tsx    # Auth guard
│   │   ├── RoleRoute.tsx         # Role-based guard
│   │   └── routes.ts             # Route definitions
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
│
├── .env.example
├── .eslintrc.cjs
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
├── package.json
└── README.md
```

---

## 3. Page Routes & Access Control

### 3.1 Route Definitions

```typescript
// router/routes.ts

export const routes = {
  // Public Routes
  login: '/login',
  unauthorized: '/unauthorized',
  
  // Dashboard Routes
  dashboard: '/',
  adminDashboard: '/admin/dashboard',
  ketuaDashboard: '/ketua/dashboard',
  sdmDashboard: '/sdm/dashboard',
  bendaharaDashboard: '/bendahara/dashboard',
  kepalaKamarDashboard: '/kepala-kamar/dashboard',
  anggotaDashboard: '/anggota/dashboard',
  
  // User Management Routes
  users: '/users',
  userDetail: '/users/:id',
  userCreate: '/users/create',
  userEdit: '/users/:id/edit',
  userPoints: '/users/:id/points',
  
  // Division Routes
  divisions: '/divisions',
  divisionCreate: '/divisions/create',
  divisionEdit: '/divisions/:id/edit',
  
  // Platform Routes
  platforms: '/platforms',
  platformCreate: '/platforms/create',
  platformEdit: '/platforms/:id/edit',
  
  // Room Routes
  rooms: '/rooms',
  roomDetail: '/rooms/:id',
  
  // Task Routes
  tasks: '/tasks',
  taskDetail: '/tasks/:id',
  taskCreate: '/tasks/create',
  taskEdit: '/tasks/:id/edit',
  taskApproval: '/tasks/:id/approval',
  
  // Point Routes
  pointLogs: '/points/logs',
  leaderboard: '/points/leaderboard',
  pointAdjust: '/points/adjust',
  
  // Monitoring Routes
  monitoring: '/monitoring',
  monitoringCreate: '/monitoring/create',
  monitoringReport: '/monitoring/report',
  
  // Discipline Routes
  disiplinReports: '/disiplin',
  disiplinCreate: '/disiplin/create',
  spHistory: '/disiplin/sp-history',
  
  // Asset Routes
  assets: '/assets',
  assetDetail: '/assets/:id',
  assetCreate: '/assets/create',
  assetEdit: '/assets/:id/edit',
  
  // Loan Routes
  loans: '/loans',
  loanDetail: '/loans/:id',
  loanCreate: '/loans/create',
  loanApproval: '/loans/:id/approval',
  
  // Financial Routes
  financials: '/financials',
  financialCreate: '/financials/create',
  financialReport: '/financials/report',
  
  // Document Routes
  documents: '/documents',
  documentCreate: '/documents/create',
  
  // Permit Routes
  permits: '/permits',
  permitDetail: '/permits/:id',
  permitCreate: '/permits/create',
  permitApproval: '/permits/:id/approval',
  
  // Report Routes
  reports: '/reports',
  reportPreview: '/reports/preview',
  
  // Error Routes
  notFound: '/404',
  serverError: '/500',
};
```

### 3.2 Role-Based Access Matrix

| Route | Admin | Ketua 1 | Ketua 2 | Sekretaris | Bendahara | SDM | Bagian Alat | Bagian Keamanan | Kepala Kamar | Anggota |
|-------|-------|---------|---------|------------|-----------|-----|-------------|-----------------|--------------|---------|
| `/dashboard` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/users` | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ |
| `/divisions` | ✓ | R | R | R | R | R | R | R | R | R |
| `/platforms` | ✓ | R | R | R | R | R | R | R | R | R |
| `/rooms` | ✓ | R | R | R | R | R | R | R | R | R |
| `/tasks` | ✓ | ✓ | ✓ | R | R | R | R | R | R | ✓ |
| `/tasks/approval` | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `/points/logs` | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ |
| `/points/adjust` | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ |
| `/leaderboard` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/monitoring` | ✓ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✓ | ✗ |
| `/disiplin` | ✓ | R | R | ✗ | ✗ | ✓ | ✗ | ✗ | ✓ | ✗ |
| `/assets` | ✓ | R | R | R | R | R | ✓ | R | R | R |
| `/loans` | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✓ |
| `/loans/approval` | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | ✗ | ✗ |
| `/financials` | ✓ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `/documents` | ✓ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| `/permits` | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✓ |
| `/permits/approval` | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ |
| `/reports` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ |

Legend: ✓ = Full Access, R = Read Only, ✗ = No Access

---

## 4. Component Architecture

### 4.1 Layout Components

```mermaid
flowchart TB
    subgraph MainLayout
        Header[Header Component]
        Sidebar[Sidebar Component]
        Content[Content Area]
        Footer[Footer Component]
    end
    
    Header --> UserMenu[User Menu Dropdown]
    Header --> NotificationBell[Notification Bell]
    Header --> SearchBar[Global Search]
    
    Sidebar --> NavMenu[Navigation Menu]
    Sidebar --> RoleBasedNav[Role-Based Nav Items]
    
    Content --> Breadcrumb[Breadcrumb]
    Content --> PageContent[Page Content]
```

### 4.2 Sidebar Navigation Structure

```typescript
// types/navigation.types.ts

interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string | number;
  children?: NavItem[];
  permission?: string;
  roles?: UserRole[];
}

const navigationItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'User Management',
    href: '/users',
    icon: Users,
    roles: ['Admin', 'SDM'],
  },
  {
    title: 'Multimedia',
    icon: Video,
    children: [
      { title: 'Divisions', href: '/divisions', icon: Building },
      { title: 'Platforms', href: '/platforms', icon: Monitor },
      { title: 'Tasks', href: '/tasks', icon: ClipboardList },
      { title: 'Points', href: '/points/logs', icon: Star },
      { title: 'Leaderboard', href: '/leaderboard', icon: Trophy },
    ],
  },
  {
    title: 'Pondok',
    icon: Home,
    children: [
      { title: 'Rooms', href: '/rooms', icon: DoorOpen },
      { title: 'Monitoring', href: '/monitoring', icon: Eye },
      { title: 'Discipline', href: '/disiplin', icon: AlertTriangle },
    ],
  },
  {
    title: 'Logistics',
    icon: Package,
    children: [
      { title: 'Assets', href: '/assets', icon: Box },
      { title: 'Loans', href: '/loans', icon: ArrowLeftRight },
    ],
  },
  {
    title: 'Administration',
    icon: FileText,
    children: [
      { title: 'Financials', href: '/financials', icon: Wallet },
      { title: 'Documents', href: '/documents', icon: FileBox },
      { title: 'Permits', href: '/permits', icon: Moon },
    ],
  },
  {
    title: 'Reports',
    href: '/reports',
    icon: FileBarChart,
  },
];
```

### 4.3 Common Components Design

#### DataTable Component

```typescript
// components/common/DataTable.tsx

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  pagination?: {
    pageIndex: number;
    pageSize: number;
    total: number;
  };
  onPaginationChange?: (pagination: PaginationState) => void;
  loading?: boolean;
  onRowClick?: (row: TData) => void;
  selectable?: boolean;
  onSelectionChange?: (selected: TData[]) => void;
  actions?: React.ReactNode;
  filterable?: boolean;
  exportable?: boolean;
  exportOptions?: ExportOptions;
}
```

#### PermissionGuard Component

```typescript
// components/common/PermissionGuard.tsx

interface PermissionGuardProps {
  permission?: string;
  roles?: UserRole[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

// Usage Example:
<PermissionGuard permission="can_approve_task">
  <Button onClick={handleApprove}>Approve Task</Button>
</PermissionGuard>

<PermissionGuard roles={['Admin', 'SDM']}>
  <UserManagementModule />
</PermissionGuard>
```

#### StatusBadge Component

```typescript
// components/common/StatusBadge.tsx

type StatusType = 
  | 'task_status'
  | 'loan_status'
  | 'permit_status'
  | 'user_status'
  | 'grade'
  | 'sp_status'
  | 'violation_type';

interface StatusBadgeProps {
  type: StatusType;
  value: string | number;
  size?: 'sm' | 'md' | 'lg';
}

// Status color mapping
const statusColors = {
  task_status: {
    pending: 'bg-yellow-100 text-yellow-800',
    approved_division: 'bg-blue-100 text-blue-800',
    approved_platform: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  },
  grade: {
    A: 'bg-emerald-500 text-white',
    B: 'bg-blue-500 text-white',
    C: 'bg-yellow-500 text-white',
    D: 'bg-orange-500 text-white',
    E: 'bg-gray-500 text-white',
  },
  // ... other status mappings
};
```

---

## 5. State Management

### 5.1 Zustand Stores

#### Auth Store

```typescript
// stores/authStore.ts

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
  setUser: (user: User) => void;
  hasPermission: (permission: string) => boolean;
  hasRole: (roles: UserRole[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      
      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const response = await authApi.login(credentials);
          set({
            user: response.user,
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
      
      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },
      
      hasPermission: (permission) => {
        const { user } = get();
        return user?.permissions?.[permission] === true;
      },
      
      hasRole: (roles) => {
        const { user } = get();
        return roles.includes(user?.roleName as UserRole);
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
```

### 5.2 React Query Configuration

```typescript
// api/queryClient.ts

import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Query Keys
export const queryKeys = {
  // Auth
  auth: ['auth'] as const,
  currentUser: () => [...queryKeys.auth, 'me'] as const,
  
  // Users
  users: ['users'] as const,
  userList: (filters: UserFilters) => [...queryKeys.users, 'list', filters] as const,
  userDetail: (id: number) => [...queryKeys.users, 'detail', id] as const,
  
  // Tasks
  tasks: ['tasks'] as const,
  taskList: (filters: TaskFilters) => [...queryKeys.tasks, 'list', filters] as const,
  taskDetail: (id: number) => [...queryKeys.tasks, 'detail', id] as const,
  
  // Dashboard
  dashboard: ['dashboard'] as const,
  dashboardStats: (role: string) => [...queryKeys.dashboard, role] as const,
  
  // ... other query keys
};
```

---

## 6. API Integration Layer

### 6.1 Axios Configuration

```typescript
// api/index.ts

import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        await useAuthStore.getState().refreshToken();
        return api(originalRequest);
      } catch (refreshError) {
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    if (error.response?.status === 403) {
      toast.error('Access denied. Insufficient permissions.');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    } else if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    }
    
    return Promise.reject(error);
  }
);

export default api;
```

### 6.2 API Service Example

```typescript
// api/task.api.ts

import api from './index';
import { Task, TaskFilters, TaskCreateInput, TaskUpdateInput, PaginatedResponse } from '@/types';

export const taskApi = {
  // Get all tasks with filters
  getTasks: async (filters?: TaskFilters): Promise<PaginatedResponse<Task>> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, String(value));
        }
      });
    }
    return api.get(`/tasks?${params.toString()}`);
  },
  
  // Get task by ID
  getTask: async (id: number): Promise<Task> => {
    return api.get(`/tasks/${id}`);
  },
  
  // Create task
  createTask: async (data: TaskCreateInput): Promise<Task> => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value instanceof File) {
        formData.append(key, value);
      } else if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });
    return api.post('/tasks', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  
  // Update task
  updateTask: async (id: number, data: TaskUpdateInput): Promise<Task> => {
    return api.put(`/tasks/${id}`, data);
  },
  
  // Delete task
  deleteTask: async (id: number): Promise<void> => {
    return api.delete(`/tasks/${id}`);
  },
  
  // Approve by division
  approveByDivision: async (id: number): Promise<Task> => {
    return api.post(`/tasks/${id}/approve-division`);
  },
  
  // Approve by platform
  approveByPlatform: async (id: number): Promise<Task> => {
    return api.post(`/tasks/${id}/approve-platform`);
  },
  
  // Reject task
  rejectTask: async (id: number, reason: string): Promise<Task> => {
    return api.post(`/tasks/${id}/reject`, { rejectionNote: reason });
  },
};
```

---

## 7. Dashboard Designs

### 7.1 Admin Dashboard

```mermaid
flowchart TB
    subgraph AdminDashboard
        Header[Dashboard Header with Date Range Filter]
        
        subgraph StatsRow[Statistics Row]
            Stat1[Total Users Card]
            Stat2[Active Tasks Card]
            Stat3[Total Points Card]
            Stat4[Active Permits Card]
        end
        
        subgraph ChartsRow[Charts Row]
            Chart1[Grade Distribution Pie Chart]
            Chart2[Task Status Bar Chart]
            Chart3[Monthly Trends Line Chart]
        end
        
        subgraph TablesRow[Tables Row]
            Table1[Recent Tasks Table]
            Table2[Top Performers Table]
        end
    end
```

### 7.2 Anggota Dashboard

```mermaid
flowchart TB
    subgraph AnggotaDashboard
        subgraph ProfileSection[Profile Section]
            Avatar[User Avatar]
            Grade[Current Grade Badge]
            Points[Total Points]
            Division[Division Name]
            Platform[Platform Name]
        end
        
        subgraph ProgressSection[Progress Section]
            NextGrade[Next Grade Progress Bar]
            PointsNeeded[Points Needed Counter]
        end
        
        subgraph QuickActions[Quick Actions]
            SubmitTask[Submit Task Button]
            RequestLoan[Request Loan Button]
            RequestPermit[Request Permit Button]
        end
        
        subgraph RecentActivity[Recent Activity]
            RecentTasks[Recent Tasks List]
            PointHistory[Point History Chart]
            ActiveLoans[Active Loans Cards]
        end
    end
```

### 7.3 Dashboard Components

#### StatCard Component

```typescript
// components/cards/StatCard.tsx

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
  onClick?: () => void;
}

// Example usage:
<StatCard
  title="Total Users"
  value={150}
  icon={Users}
  trend={{ value: 12, isPositive: true }}
  color="blue"
/>
```

#### Grade Progress Component

```typescript
// components/common/GradeProgress.tsx

interface GradeProgressProps {
  currentGrade: MemberGrade;
  totalPoints: number;
  showNextGrade?: boolean;
}

// Visual representation:
// [E] ---- [D] ---- [C] ---- [B] ---- [A]
//                    ^ Current (C)
//                    |=======>| Points to B
```

---

## 8. Form Handling

### 8.1 Form Validation with Zod

```typescript
// types/validations/task.validation.ts

import { z } from 'zod';

export const taskCreateSchema = z.object({
  title: z.string()
    .min(5, 'Title must be at least 5 characters')
    .max(100, 'Title must not exceed 100 characters'),
  description: z.string()
    .max(500, 'Description must not exceed 500 characters')
    .optional(),
  divisionId: z.number({
    required_error: 'Division is required',
  }).int().positive(),
  platformId: z.number().int().positive().optional(),
  file: z.custom<File>()
    .refine((file) => file.size <= 10 * 1024 * 1024, 'File size must be less than 10MB')
    .refine(
      (file) => ['image/jpeg', 'image/png', 'video/mp4', 'application/pdf'].includes(file.type),
      'Invalid file type'
    )
    .optional(),
});

export type TaskCreateInput = z.infer<typeof taskCreateSchema>;
```

### 8.2 Form Component Example

```typescript
// components/forms/TaskForm.tsx

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { taskCreateSchema, TaskCreateInput } from '@/types/validations/task.validation';
import { taskApi } from '@/api/task.api';
import { divisionApi } from '@/api/division.api';
import { platformApi } from '@/api/platform.api';

export function TaskForm({ onSuccess }: { onSuccess?: () => void }) {
  const { data: divisions } = useQuery({
    queryKey: ['divisions'],
    queryFn: divisionApi.getDivisions,
  });
  
  const { data: platforms } = useQuery({
    queryKey: ['platforms'],
    queryFn: platformApi.getPlatforms,
  });
  
  const form = useForm<TaskCreateInput>({
    resolver: zodResolver(taskCreateSchema),
    defaultValues: {
      title: '',
      description: '',
    },
  });
  
  const createMutation = useMutation({
    mutationFn: taskApi.createTask,
    onSuccess: () => {
      toast.success('Task submitted successfully');
      onSuccess?.();
    },
  });
  
  const onSubmit = (data: TaskCreateInput) => {
    createMutation.mutate(data);
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Task Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter task title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="divisionId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Division</FormLabel>
              <Select onValueChange={(v) => field.onChange(Number(v))} value={String(field.value)}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select division" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {divisions?.map((div) => (
                    <SelectItem key={div.id} value={String(div.id)}>
                      {div.divisionName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {/* More form fields... */}
        
        <Button type="submit" loading={createMutation.isPending}>
          Submit Task
        </Button>
      </form>
    </Form>
  );
}
```

---

## 9. Export & Report Features

### 9.1 Export Button Component

```typescript
// components/common/ExportButton.tsx

interface ExportButtonProps {
  onExport: (format: 'pdf' | 'excel') => Promise<Blob>;
  filename: string;
  formats?: ('pdf' | 'excel')[];
}

export function ExportButton({ onExport, filename, formats = ['pdf', 'excel'] }: ExportButtonProps) {
  const [loading, setLoading] = useState<'pdf' | 'excel' | null>(null);
  
  const handleExport = async (format: 'pdf' | 'excel') => {
    setLoading(format);
    try {
      const blob = await onExport(format);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${filename}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success(`Report exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Failed to export report');
    } finally {
      setLoading(null);
    }
  };
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" loading={!!loading}>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {formats.includes('pdf') && (
          <DropdownMenuItem onClick={() => handleExport('pdf')} disabled={loading === 'pdf'}>
            <FileText className="mr-2 h-4 w-4" />
            Export as PDF
          </DropdownMenuItem>
        )}
        {formats.includes('excel') && (
          <DropdownMenuItem onClick={() => handleExport('excel')} disabled={loading === 'excel'}>
            <Table className="mr-2 h-4 w-4" />
            Export as Excel
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

### 9.2 Report Preview Modal

```typescript
// components/reports/ReportPreviewModal.tsx

interface ReportPreviewModalProps {
  open: boolean;
  onClose: () => void;
  reportType: ReportType;
  filters?: Record<string, any>;
}

export function ReportPreviewModal({ open, onClose, reportType, filters }: ReportPreviewModalProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const { data, isLoading } = useQuery({
    queryKey: ['report-preview', reportType, filters],
    queryFn: () => reportApi.getPreview(reportType, filters),
    enabled: open,
  });
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Report Preview</DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-auto">
          {isLoading ? (
            <LoadingSpinner />
          ) : (
            <Document file={previewUrl}>
              <Page pageNumber={1} />
            </Document>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <ExportButton
            onExport={(format) => reportApi.export(reportType, format, filters)}
            filename={`${reportType}-${new Date().toISOString().split('T')[0]}`}
          />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

---

## 10. Notification System

### 10.1 Notification Types

```typescript
// types/notification.types.ts

interface Notification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  read: boolean;
  createdAt: string;
}

type NotificationType =
  | 'task_approved'
  | 'task_rejected'
  | 'loan_approved'
  | 'loan_rejected'
  | 'permit_approved'
  | 'permit_rejected'
  | 'permit_late_return'
  | 'grade_upgraded'
  | 'grade_downgraded'
  | 'sp_issued'
  | 'new_task_pending'
  | 'new_loan_request'
  | 'new_permit_request';
```

### 10.2 Notification Bell Component

```typescript
// components/layout/NotificationBell.tsx

export function NotificationBell() {
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationApi.getNotifications,
    refetchInterval: 30000, // Poll every 30 seconds
  });
  
  const unreadCount = notifications?.filter((n) => !n.read).length || 0;
  
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-semibold">Notifications</h4>
          <Button variant="ghost" size="sm">Mark all read</Button>
        </div>
        <ScrollArea className="h-[300px]">
          {notifications?.map((notification) => (
            <NotificationCard key={notification.id} notification={notification} />
          ))}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
```

---

## 11. Responsive Design

### 11.1 Breakpoints

```typescript
// tailwind.config.js

module.exports = {
  theme: {
    screens: {
      'xs': '475px',   // Extra small phones
      'sm': '640px',   // Small tablets
      'md': '768px',   // Tablets
      'lg': '1024px',  // Laptops
      'xl': '1280px',  // Desktops
      '2xl': '1536px', // Large screens
    },
  },
};
```

### 11.2 Mobile-First Approach

- Sidebar collapses to drawer on mobile
- Tables convert to cards on small screens
- Form fields stack vertically on mobile
- Dashboard cards reflow to single column
- Touch-friendly button sizes (min 44px tap target)

### 11.3 Responsive Layout Components

#### Mobile Sidebar Drawer

```typescript
// components/layout/MobileSidebar.tsx

import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { useState } from 'react';

export function MobileSidebar() {
  const [open, setOpen] = useState(false);
  
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 w-72">
        <Sidebar onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
```

#### Responsive Header

```typescript
// components/layout/Header.tsx

export function Header() {
  const isMobile = useMediaQuery('(max-width: 768px)');
  
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="flex h-16 items-center px-4 md:px-6">
        {/* Mobile menu button */}
        <MobileSidebar />
        
        {/* Logo - hidden on mobile */}
        <Link to="/" className="hidden md:flex items-center gap-2 mr-6">
          <Logo />
          <span className="font-semibold">ERP Multimedia</span>
        </Link>
        
        {/* Search bar - full width on mobile */}
        <div className="flex-1 md:max-w-md mx-4 md:mx-0">
          <GlobalSearch />
        </div>
        
        {/* Right side actions */}
        <div className="flex items-center gap-2">
          <NotificationBell />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
```

### 11.4 Responsive Data Tables

#### Mobile Card View for Tables

```typescript
// components/common/ResponsiveTable.tsx

interface ResponsiveTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  mobileCardRender: (item: TData) => React.ReactNode;
  onRowClick?: (item: TData) => void;
}

export function ResponsiveTable<TData>({ 
  columns, 
  data, 
  mobileCardRender,
  onRowClick 
}: ResponsiveTableProps<TData>) {
  const isMobile = useMediaQuery('(max-width: 768px)');
  
  if (isMobile) {
    return (
      <div className="space-y-3 p-4">
        {data.map((item, index) => (
          <Card 
            key={index} 
            className="p-4 cursor-pointer hover:bg-accent"
            onClick={() => onRowClick?.(item)}
          >
            {mobileCardRender(item)}
          </Card>
        ))}
      </div>
    );
  }
  
  return <DataTable columns={columns} data={data} onRowClick={onRowClick} />;
}

// Usage Example:
<ResponsiveTable
  columns={taskColumns}
  data={tasks}
  mobileCardRender={(task) => (
    <div className="space-y-2">
      <div className="flex justify-between items-start">
        <h3 className="font-medium">{task.title}</h3>
        <StatusBadge type="task_status" value={task.status} />
      </div>
      <p className="text-sm text-muted-foreground">{task.description}</p>
      <div className="flex justify-between text-sm">
        <span>{task.division}</span>
        <span>{formatDate(task.createdAt)}</span>
      </div>
    </div>
  )}
/>
```

### 11.5 Responsive Form Layouts

```typescript
// components/forms/ResponsiveFormLayout.tsx

// Two-column form on desktop, single column on mobile
export function FormGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {children}
    </div>
  );
}

// Form with responsive actions
export function FormActions({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3 pt-6">
      {children}
    </div>
  );
}

// Usage:
<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)}>
    <FormGrid>
      <FormField name="firstName" ... />
      <FormField name="lastName" ... />
      <FormField name="email" ... />
      <FormField name="phone" ... />
    </FormGrid>
    
    <FormActions>
      <Button variant="outline" type="button">Cancel</Button>
      <Button type="submit">Submit</Button>
    </FormActions>
  </form>
</Form>
```

### 11.6 Responsive Dashboard Layout

```typescript
// pages/dashboard/DashboardLayout.tsx

export function DashboardLayout() {
  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Stats row - 2 cols on mobile, 4 on desktop */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={150} icon={Users} />
        <StatCard title="Active Tasks" value={23} icon={ClipboardList} />
        <StatCard title="Total Points" value={4500} icon={Star} />
        <StatCard title="Active Permits" value={5} icon={Moon} />
      </div>
      
      {/* Charts row - stack on mobile, 2 cols on tablet+ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-4 md:p-6">
          <h3 className="text-lg font-semibold mb-4">Grade Distribution</h3>
          <GradeDistributionChart />
        </Card>
        <Card className="p-4 md:p-6">
          <h3 className="text-lg font-semibold mb-4">Task Trends</h3>
          <TaskTrendChart />
        </Card>
      </div>
      
      {/* Tables - full width, scrollable on mobile */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Recent Tasks</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <RecentTasksTable />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Top Performers</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <TopPerformersTable />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
```

### 11.7 Responsive Charts

```typescript
// components/charts/ResponsiveChart.tsx

import { ResponsiveContainer } from 'recharts';

interface ResponsiveChartProps {
  children: React.ReactNode;
  aspect?: number; // Aspect ratio for desktop
  mobileHeight?: number;
}

export function ResponsiveChart({ 
  children, 
  aspect = 2,
  mobileHeight = 250 
}: ResponsiveChartProps) {
  const isMobile = useMediaQuery('(max-width: 768px)');
  
  return (
    <ResponsiveContainer 
      width="100%" 
      height={isMobile ? mobileHeight : undefined}
      aspect={isMobile ? undefined : aspect}
    >
      {children}
    </ResponsiveContainer>
  );
}

// Usage:
<ResponsiveChart aspect={3} mobileHeight={200}>
  <LineChart data={data}>
    <XAxis dataKey="date" />
    <YAxis />
    <Line type="monotone" dataKey="value" />
  </LineChart>
</ResponsiveChart>
```

### 11.8 Touch-Friendly Components

```typescript
// components/common/TouchFriendlyButton.tsx

// Button with minimum touch target size
export function TouchButton({ 
  children, 
  className, 
  ...props 
}: ButtonProps) {
  return (
    <Button 
      className={cn('min-h-[44px] min-w-[44px]', className)} 
      {...props}
    >
      {children}
    </Button>
  );
}

// Touch-friendly checkbox/radio
export function TouchCheckbox({ ...props }) {
  return (
    <Checkbox 
      className="h-6 w-6 rounded-md" // Larger touch target
      {...props} 
    />
  );
}

// Swipeable card actions for mobile
export function SwipeableCard({ 
  children, 
  onEdit, 
  onDelete 
}: SwipeableCardProps) {
  const isMobile = useMediaQuery('(max-width: 768px)');
  
  if (!isMobile) {
    return (
      <Card>
        {children}
        <CardFooter>
          <Button variant="ghost" size="sm" onClick={onEdit}>Edit</Button>
          <Button variant="ghost" size="sm" onClick={onDelete}>Delete</Button>
        </CardFooter>
      </Card>
    );
  }
  
  return (
    <div className="relative overflow-hidden">
      {/* Background actions revealed on swipe */}
      <div className="absolute inset-y-0 right-0 flex">
        <button 
          className="bg-blue-500 text-white px-4 flex items-center"
          onClick={onEdit}
        >
          <Edit className="h-5 w-5" />
        </button>
        <button 
          className="bg-red-500 text-white px-4 flex items-center"
          onClick={onDelete}
        >
          <Trash className="h-5 w-5" />
        </button>
      </div>
      
      {/* Swipeable content */}
      <Card className="relative z-10">
        {children}
      </Card>
    </div>
  );
}
```

### 11.9 Responsive Navigation Patterns

```typescript
// components/layout/BottomNavigation.tsx

// Bottom tab navigation for mobile (common pattern in mobile apps)
const bottomNavItems = [
  { icon: Home, label: 'Home', href: '/' },
  { icon: ClipboardList, label: 'Tasks', href: '/tasks' },
  { icon: Plus, label: 'Create', href: '/tasks/create', isAction: true },
  { icon: Bell, label: 'Alerts', href: '/notifications' },
  { icon: User, label: 'Profile', href: '/profile' },
];

export function BottomNavigation() {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const location = useLocation();
  
  if (!isMobile) return null;
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background">
      <div className="flex justify-around items-center h-16">
        {bottomNavItems.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className={cn(
              'flex flex-col items-center justify-center w-full h-full',
              item.isAction && 'text-primary',
              location.pathname === item.href && 'text-primary'
            )}
          >
            {item.isAction ? (
              <div className="bg-primary text-primary-foreground rounded-full p-3 -mt-6">
                <item.icon className="h-6 w-6" />
              </div>
            ) : (
              <item.icon className="h-5 w-5" />
            )}
            <span className="text-xs mt-1">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
```

### 11.10 Responsive Modal & Dialog

```typescript
// components/common/ResponsiveDialog.tsx

export function ResponsiveDialog({ 
  open, 
  onClose, 
  title, 
  children 
}: ResponsiveDialogProps) {
  const isMobile = useMediaQuery('(max-width: 768px)');
  
  if (isMobile) {
    // Use bottom sheet on mobile
    return (
      <Sheet open={open} onOpenChange={onClose}>
        <SheetContent side="bottom" className="h-[85vh] rounded-t-xl">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
          </SheetHeader>
          <div className="mt-4 overflow-y-auto">
            {children}
          </div>
        </SheetContent>
      </Sheet>
    );
  }
  
  // Use centered dialog on desktop
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
```

### 11.11 Responsive Utilities

```typescript
// hooks/useMediaQuery.ts

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  
  useEffect(() => {
    const media = window.matchMedia(query);
    setMatches(media.matches);
    
    const listener = (e: MediaQueryListEvent) => setMatches(e.matches);
    media.addEventListener('change', listener);
    
    return () => media.removeEventListener('change', listener);
  }, [query]);
  
  return matches;
}

// Predefined breakpoint hooks
export function useIsMobile() {
  return useMediaQuery('(max-width: 768px)');
}

export function useIsTablet() {
  return useMediaQuery('(min-width: 769px) and (max-width: 1024px)');
}

export function useIsDesktop() {
  return useMediaQuery('(min-width: 1025px)');
}

// utils/responsive.ts

export const breakpoints = {
  xs: 475,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export function getResponsiveValue<T>(
  values: Partial<Record<keyof typeof breakpoints, T>>,
  screenWidth: number
): T | undefined {
  const sortedBreakpoints = Object.entries(breakpoints)
    .sort(([, a], [, b]) => b - a);
  
  for (const [name, width] of sortedBreakpoints) {
    if (screenWidth >= width && values[name as keyof typeof breakpoints]) {
      return values[name as keyof typeof breakpoints];
    }
  }
  
  return values.xs;
}
```

### 11.12 Mobile-Specific Features

```typescript
// Pull-to-refresh functionality
export function usePullToRefresh(onRefresh: () => Promise<void>) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startY = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const handleTouchStart = (e: TouchEvent) => {
    startY.current = e.touches[0].clientY;
  };
  
  const handleTouchMove = (e: TouchEvent) => {
    const container = containerRef.current;
    if (!container || container.scrollTop > 0) return;
    
    const currentY = e.touches[0].clientY;
    const diff = currentY - startY.current;
    
    if (diff > 80 && !isRefreshing) {
      setIsRefreshing(true);
    }
  };
  
  const handleTouchEnd = async () => {
    if (isRefreshing) {
      await onRefresh();
      setIsRefreshing(false);
    }
  };
  
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    container.addEventListener('touchstart', handleTouchStart);
    container.addEventListener('touchmove', handleTouchMove);
    container.addEventListener('touchend', handleTouchEnd);
    
    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isRefreshing, onRefresh]);
  
  return { containerRef, isRefreshing };
}

// Haptic feedback for actions
export function useHapticFeedback() {
  const isSupported = 'vibrate' in navigator;
  
  const light = () => {
    if (isSupported) navigator.vibrate(10);
  };
  
  const medium = () => {
    if (isSupported) navigator.vibrate(20);
  };
  
  const heavy = () => {
    if (isSupported) navigator.vibrate([30, 10, 30]);
  };
  
  return { light, medium, heavy, isSupported };
}
```

### 11.13 Responsive Design Testing Checklist

| Feature | Mobile (<768px) | Tablet (768-1024px) | Desktop (>1024px) |
|---------|-----------------|---------------------|-------------------|
| Sidebar | Drawer | Collapsible | Fixed |
| Navigation | Bottom tabs | Sidebar | Sidebar |
| Tables | Card view | Scrollable table | Full table |
| Forms | Single column | 2 columns | 2-3 columns |
| Charts | Stacked, smaller | 2 columns | 2-3 columns |
| Modals | Bottom sheet | Centered dialog | Centered dialog |
| Buttons | Full width | Auto width | Auto width |
| Touch targets | Min 44px | Min 44px | Standard |
| Font sizes | Smaller base | Medium | Standard |
| Padding/Margins | Reduced | Medium | Standard |

---

## 12. Dark Mode Support

### 12.1 Theme Configuration

```typescript
// tailwind.config.js

module.exports = {
  darkMode: 'class', // Use class-based dark mode
  theme: {
    extend: {
      colors: {
        // Custom color palette for both modes
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
    },
  },
};
```

### 12.2 CSS Variables for Theme

```css
/* src/index.css */

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }
 
  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 224.3 76.3% 48%;
  }
}
```

### 12.3 Theme Store with Zustand

```typescript
// stores/themeStore.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: 'light' | 'dark';
}

const getSystemTheme = (): 'light' | 'dark' => {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      resolvedTheme: getSystemTheme(),
      
      setTheme: (theme) => {
        const resolvedTheme = theme === 'system' ? getSystemTheme() : theme;
        
        // Update DOM
        const root = document.documentElement;
        root.classList.remove('light', 'dark');
        root.classList.add(resolvedTheme);
        
        // Update meta theme-color
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
          metaThemeColor.setAttribute(
            'content',
            resolvedTheme === 'dark' ? '#0a0a0a' : '#ffffff'
          );
        }
        
        set({ theme, resolvedTheme });
      },
    }),
    {
      name: 'theme-storage',
      onRehydrateStorage: () => (state) => {
        if (state) {
          const resolvedTheme = state.theme === 'system' 
            ? getSystemTheme() 
            : state.theme;
          document.documentElement.classList.add(resolvedTheme);
        }
      },
    }
  )
);

// Initialize theme on app load
export const initializeTheme = () => {
  const { theme, setTheme } = useThemeStore.getState();
  setTheme(theme);
  
  // Listen for system theme changes
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
  mediaQuery.addEventListener('change', (e) => {
    const currentTheme = useThemeStore.getState().theme;
    if (currentTheme === 'system') {
      useThemeStore.getState().setTheme('system');
    }
  });
};
```

### 12.4 Theme Toggle Component

```typescript
// components/common/ThemeToggle.tsx

import { Moon, Sun, Monitor } from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function ThemeToggle() {
  const { theme, setTheme } = useThemeStore();
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme('light')}>
          <Sun className="mr-2 h-4 w-4" />
          Light
          {theme === 'light' && <span className="ml-auto">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}>
          <Moon className="mr-2 h-4 w-4" />
          Dark
          {theme === 'dark' && <span className="ml-auto">✓</span>}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('system')}>
          <Monitor className="mr-2 h-4 w-4" />
          System
          {theme === 'system' && <span className="ml-auto">✓</span>}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Simple toggle button version
export function ThemeToggleSimple() {
  const { resolvedTheme, setTheme } = useThemeStore();
  
  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };
  
  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme}>
      {resolvedTheme === 'dark' ? (
        <Sun className="h-5 w-5" />
      ) : (
        <Moon className="h-5 w-5" />
      )}
    </Button>
  );
}
```

### 12.5 Dark Mode Aware Charts

```typescript
// components/charts/DarkModeAwareChart.tsx

import { useThemeStore } from '@/stores/themeStore';

const chartColors = {
  light: {
    primary: '#3b82f6',
    secondary: '#64748b',
    success: '#22c55e',
    warning: '#f59e0b',
    danger: '#ef4444',
    grid: '#e5e7eb',
    text: '#374151',
  },
  dark: {
    primary: '#60a5fa',
    secondary: '#94a3b8',
    success: '#4ade80',
    warning: '#fbbf24',
    danger: '#f87171',
    grid: '#374151',
    text: '#d1d5db',
  },
};

export function useChartColors() {
  const { resolvedTheme } = useThemeStore();
  return chartColors[resolvedTheme];
}

// Usage in chart components
export function TaskTrendChart({ data }: { data: ChartData[] }) {
  const colors = useChartColors();
  
  return (
    <ResponsiveContainer>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} />
        <XAxis dataKey="date" stroke={colors.text} />
        <YAxis stroke={colors.text} />
        <Tooltip
          contentStyle={{
            backgroundColor: colors === chartColors.dark ? '#1f2937' : '#ffffff',
            border: 'none',
            borderRadius: '8px',
          }}
        />
        <Line 
          type="monotone" 
          dataKey="value" 
          stroke={colors.primary} 
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
```

### 12.6 Dark Mode for DataTables

```typescript
// components/common/DataTable.tsx

// Table styles that adapt to dark mode
const tableStyles = {
  root: 'rounded-md border',
  header: 'bg-muted/50',
  row: 'hover:bg-muted/50 transition-colors',
  cell: 'p-4 align-middle',
};

// The Tailwind classes automatically adapt to dark mode
// because we use CSS variables for colors

export function DataTable<TData>({ columns, data }: DataTableProps<TData>) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

### 12.7 Dark Mode Logo & Images

```typescript
// components/common/Logo.tsx

export function Logo({ className }: { className?: string }) {
  const { resolvedTheme } = useThemeStore();
  
  return (
    <div className={className}>
      {resolvedTheme === 'dark' ? (
        <img src="/logo-white.svg" alt="Logo" className="h-8" />
      ) : (
        <img src="/logo-dark.svg" alt="Logo" className="h-8" />
      )}
    </div>
  );
}

// Or using CSS for automatic switching
export function LogoCSS({ className }: { className?: string }) {
  return (
    <div className={className}>
      <img 
        src="/logo-dark.svg" 
        alt="Logo" 
        className="h-8 block dark:hidden" 
      />
      <img 
        src="/logo-white.svg" 
        alt="Logo" 
        className="h-8 hidden dark:block" 
      />
    </div>
  );
}
```

### 12.8 Dark Mode Form Inputs

```typescript
// components/ui/input.tsx

// Input component with dark mode support
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2',
          'text-sm ring-offset-background file:border-0 file:bg-transparent',
          'file:text-sm file:font-medium placeholder:text-muted-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          'focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          // Dark mode specific adjustments
          'dark:border-input dark:bg-background dark:text-foreground',
          'dark:placeholder:text-muted-foreground',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
```

### 12.9 Dark Mode Status Badges

```typescript
// components/common/StatusBadge.tsx

const statusVariants = {
  task_status: {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    approved_division: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    approved_platform: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  },
  grade: {
    A: 'bg-emerald-500 text-white dark:bg-emerald-600',
    B: 'bg-blue-500 text-white dark:bg-blue-600',
    C: 'bg-yellow-500 text-white dark:bg-yellow-600',
    D: 'bg-orange-500 text-white dark:bg-orange-600',
    E: 'bg-gray-500 text-white dark:bg-gray-600',
  },
  loan_status: {
    requested: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    borrowed: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    returned: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  },
};

export function StatusBadge({ type, value }: StatusBadgeProps) {
  const variant = statusVariants[type]?.[value as keyof typeof statusVariants[typeof type]] || '';
  
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', variant)}>
      {formatStatus(value)}
    </span>
  );
}
```

### 12.10 Dark Mode Loading States

```typescript
// components/common/LoadingSpinner.tsx

export function LoadingSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };
  
  return (
    <svg
      className={cn('animate-spin text-primary', sizeClasses[size])}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

// Skeleton loader with dark mode
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-muted',
        'dark:bg-muted/50',
        className
      )}
    />
  );
}
```

### 12.11 Dark Mode Sidebar

```typescript
// components/layout/Sidebar.tsx

export function Sidebar() {
  return (
    <aside className={cn(
      'flex flex-col h-full',
      'bg-background border-r',
      'dark:bg-background dark:border-border'
    )}>
      {/* Logo */}
      <div className="p-4 border-b dark:border-border">
        <Logo />
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors',
              'hover:bg-accent hover:text-accent-foreground',
              'dark:hover:bg-accent/50',
              isActive && 'bg-accent text-accent-foreground'
            )}
          >
            <item.icon className="h-5 w-5" />
            <span>{item.title}</span>
          </NavLink>
        ))}
      </nav>
      
      {/* Footer with theme toggle */}
      <div className="p-4 border-t dark:border-border">
        <div className="flex items-center justify-between">
          <UserMenu />
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
```

### 12.12 Dark Mode Color Palette Reference

| Element | Light Mode | Dark Mode |
|---------|------------|-----------|
| Background | #ffffff | #0a0a0a |
| Foreground | #0a0a0a | #fafafa |
| Card | #ffffff | #1a1a1a |
| Card Foreground | #0a0a0a | #fafafa |
| Primary | #3b82f6 | #60a5fa |
| Secondary | #f1f5f9 | #1e293b |
| Muted | #f1f5f9 | #1e293b |
| Border | #e5e7eb | #374151 |
| Input | #e5e7eb | #374151 |
| Ring | #3b82f6 | #60a5fa |
| Destructive | #ef4444 | #dc2626 |
| Success | #22c55e | #16a34a |
| Warning | #f59e0b | #d97706 |

### 12.13 Dark Mode Implementation Checklist

- [ ] Configure Tailwind CSS with `darkMode: 'class'`
- [ ] Define CSS variables for light and dark themes
- [ ] Create theme store with Zustand
- [ ] Build theme toggle component
- [ ] Update all chart components for dark mode
- [ ] Add dark mode variants to status badges
- [ ] Test all form inputs in dark mode
- [ ] Verify logo/image switching
- [ ] Test loading states and skeletons
- [ ] Verify sidebar and navigation colors
- [ ] Test modals and dialogs in dark mode
- [ ] Verify table styles in dark mode
- [ ] Add meta theme-color tag support
- [ ] Test system preference detection

---

## 13. Implementation Roadmap

### Phase 1: Project Setup
- [ ] Initialize Vite + React + TypeScript project
- [ ] Configure Tailwind CSS and shadcn/ui
- [ ] Setup project structure
- [ ] Configure ESLint and Prettier
- [ ] Setup path aliases

### Phase 2: Core Infrastructure
- [ ] Implement Axios instance with interceptors
- [ ] Setup React Query configuration
- [ ] Create Zustand auth store
- [ ] Implement protected routes
- [ ] Create layout components (Sidebar, Header)

### Phase 3: Authentication Module
- [ ] Build login page
- [ ] Implement JWT token management
- [ ] Create change password page
- [ ] Build unauthorized page

### Phase 4: Dashboard Module
- [ ] Create dashboard layout
- [ ] Build stat cards components
- [ ] Implement chart components
- [ ] Create role-specific dashboards
- [ ] Build analytics visualizations

### Phase 5: User Management Module
- [ ] Build user list page with DataTable
- [ ] Create user detail page
- [ ] Implement user form (create/edit)
- [ ] Build user points page

### Phase 6: Multimedia Module
- [ ] Build division management pages
- [ ] Create platform management pages
- [ ] Implement task submission system
- [ ] Build task approval workflow
- [ ] Create point management pages
- [ ] Build leaderboard page

### Phase 7: Pondok Module
- [ ] Build room management pages
- [ ] Create daily monitoring system
- [ ] Implement discipline reporting
- [ ] Build SP history page

### Phase 8: Logistics Module
- [ ] Build asset management pages
- [ ] Create loan request system
- [ ] Implement loan approval workflow

### Phase 9: Administration Module
- [ ] Build financial logging pages
- [ ] Create document management
- [ ] Implement night permit system
- [ ] Build permit approval workflow

### Phase 10: Report Module
- [ ] Create report export page
- [ ] Build PDF preview modal
- [ ] Implement export functionality

### Phase 11: Polish & Testing
- [ ] Add loading states and skeletons
- [ ] Implement error boundaries
- [ ] Add form validations
- [ ] Write unit tests
- [ ] Write integration tests
- [ ] Performance optimization

---

## 14. Environment Configuration

```env
# .env.example

# API Configuration
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=ERP Multimedia
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_NOTIFICATIONS=true
VITE_ENABLE_DARK_MODE=true

# File Upload
VITE_MAX_FILE_SIZE=10485760
VITE_ALLOWED_FILE_TYPES=image/jpeg,image/png,video/mp4,application/pdf
```

---

## 15. Dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "@tanstack/react-query": "^5.8.0",
    "@tanstack/react-table": "^8.10.0",
    "zustand": "^4.4.0",
    "axios": "^1.6.0",
    "react-hook-form": "^7.48.0",
    "@hookform/resolvers": "^3.3.0",
    "zod": "^3.22.0",
    "recharts": "^2.10.0",
    "date-fns": "^2.30.0",
    "lucide-react": "^0.294.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0",
    "sonner": "^1.2.0",
    "react-pdf": "^7.5.0",
    "xlsx": "^0.18.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "eslint": "^8.54.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "prettier": "^3.1.0",
    "vitest": "^1.0.0",
    "@testing-library/react": "^14.1.0"
  }
}
```

---

## 16. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Browser
        REACT[React Application]
        STORES[Zustand Stores]
        CACHE[React Query Cache]
    end
    
    subgraph Components
        PAGES[Page Components]
        COMMON[Common Components]
        FORMS[Form Components]
        CHARTS[Chart Components]
    end
    
    subgraph Services
        API[API Layer]
        AUTH[Auth Service]
        EXPORT[Export Service]
    end
    
    subgraph Backend
        EXPRESS[Express.js API]
        POSTGRES[(PostgreSQL)]
    end
    
    REACT --> PAGES
    PAGES --> COMMON
    PAGES --> FORMS
    PAGES --> CHARTS
    
    PAGES --> STORES
    PAGES --> CACHE
    
    STORES --> AUTH
    CACHE --> API
    
    API --> EXPRESS
    AUTH --> EXPRESS
    EXPORT --> EXPRESS
    
    EXPRESS --> POSTGRES
```

---

## 17. Error Handling & Loading States

### 17.1 Error Handling Architecture

```mermaid
flowchart TB
    subgraph ErrorSources[Error Sources]
        API[API Errors]
        Form[Form Validation Errors]
        Auth[Authentication Errors]
        Network[Network Errors]
        Runtime[Runtime Errors]
    end
    
    subgraph ErrorHandlers[Error Handlers]
        Interceptor[Axios Interceptor]
        ErrorBoundary[Error Boundary]
        FormHandler[Form Error Handler]
        QueryError[React Query Error]
    end
    
    subgraph UserFeedback[User Feedback]
        Toast[Toast Notifications]
        Inline[Inline Error Messages]
        Page[Error Pages]
        Modal[Error Modal]
    end
    
    API --> Interceptor --> Toast
    Form --> FormHandler --> Inline
    Auth --> Interceptor --> Page
    Network --> Interceptor --> Toast
    Runtime --> ErrorBoundary --> Page
```

### 17.2 Global Error Boundary

```typescript
// components/common/ErrorBoundary.tsx

import { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Log to error reporting service
    // logErrorToService(error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center">
          <AlertTriangle className="h-16 w-16 text-destructive mb-4" />
          <h2 className="text-2xl font-semibold mb-2">Something went wrong</h2>
          <p className="text-muted-foreground mb-6 max-w-md">
            An unexpected error occurred. Please try again or contact support if the problem persists.
          </p>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => window.location.reload()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh Page
            </Button>
            <Button onClick={this.handleRetry}>
              Try Again
            </Button>
          </div>
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <pre className="mt-6 p-4 bg-muted rounded-lg text-left text-sm overflow-auto max-w-full">
              {this.state.error.toString()}
            </pre>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

// Usage in App.tsx
export function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AppRoutes />
      </Router>
    </ErrorBoundary>
  );
}
```

### 17.3 API Error Handling

```typescript
// api/errors.ts

export class ApiError extends Error {
  constructor(
    public status: number,
    public message: string,
    public code?: string,
    public details?: Record<string, any>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class NetworkError extends Error {
  constructor(message: string = 'Network error. Please check your connection.') {
    super(message);
    this.name = 'NetworkError';
  }
}

export class AuthenticationError extends ApiError {
  constructor(message: string = 'Authentication required') {
    super(401, message, 'AUTH_REQUIRED');
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends ApiError {
  constructor(message: string = 'Access denied') {
    super(403, message, 'ACCESS_DENIED');
    this.name = 'AuthorizationError';
  }
}

export class ValidationError extends ApiError {
  constructor(message: string, details?: Record<string, any>) {
    super(422, message, 'VALIDATION_ERROR', details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends ApiError {
  constructor(message: string = 'Resource not found') {
    super(404, message, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

// Error parser
export function parseApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message;
    const code = error.response?.data?.code;
    const details = error.response?.data?.details;
    
    if (status === 401) {
      return new AuthenticationError(message);
    }
    if (status === 403) {
      return new AuthorizationError(message);
    }
    if (status === 404) {
      return new NotFoundError(message);
    }
    if (status === 422) {
      return new ValidationError(message, details);
    }
    if (!error.response) {
      return new NetworkError();
    }
    
    return new ApiError(status || 500, message, code, details);
  }
  
  if (error instanceof Error) {
    return new ApiError(500, error.message);
  }
  
  return new ApiError(500, 'An unexpected error occurred');
}
```

### 17.4 Axios Error Interceptor

```typescript
// api/index.ts

import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';
import { parseApiError, AuthenticationError, NetworkError } from './errors';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 30000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
}> = [];

const processQueue = (error: unknown) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(null);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    
    // Handle 401 - Token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => api(originalRequest))
          .catch((err) => Promise.reject(err));
      }
      
      originalRequest._retry = true;
      isRefreshing = true;
      
      try {
        await useAuthStore.getState().refreshToken();
        processQueue(null);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    
    // Parse and display error
    const apiError = parseApiError(error);
    
    // Don't show toast for certain errors (handled elsewhere)
    const silentEndpoints = ['/auth/me', '/auth/refresh'];
    const isSilent = silentEndpoints.some((endpoint) => 
      originalRequest.url?.includes(endpoint)
    );
    
    if (!isSilent) {
      // Handle specific error types
      if (apiError instanceof NetworkError) {
        toast.error('Connection Error', {
          description: 'Please check your internet connection and try again.',
          action: {
            label: 'Retry',
            onClick: () => api(originalRequest),
          },
        });
      } else if (apiError instanceof AuthenticationError) {
        // Already handled by refresh token logic
      } else if (apiError instanceof AuthorizationError) {
        toast.error('Access Denied', {
          description: apiError.message,
        });
      } else {
        toast.error('Error', {
          description: apiError.message,
        });
      }
    }
    
    return Promise.reject(apiError);
  }
);

export default api;
```

### 17.5 React Query Error Handling

```typescript
// api/queryClient.ts

import { QueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 10 * 60 * 1000,
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors
        if (error instanceof AxiosError) {
          const status = error.response?.status;
          if (status && status >= 400 && status < 500) {
            return false;
          }
        }
        return failureCount < 3;
      },
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    mutations: {
      retry: false,
    },
  },
});

// Query error hook
export function useQueryError() {
  return useQueryClient().getQueryCache().config.onError;
}

// Global mutation error handler
export function handleMutationError(error: unknown, variables: unknown, context: unknown) {
  console.error('Mutation error:', error);
  
  // Error is already handled by axios interceptor
  // But we can add additional handling here if needed
}
```

### 17.6 Form Error Handling

```typescript
// components/forms/FormErrorHandler.tsx

import { useFormContext } from 'react-hook-form';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

// Hook for handling server-side validation errors
export function useServerErrors() {
  const form = useFormContext();
  
  const setServerErrors = (errors: Record<string, string[]>) => {
    Object.entries(errors).forEach(([field, messages]) => {
      form.setError(field, {
        type: 'server',
        message: messages[0], // First error message
      });
    });
  };
  
  return { setServerErrors };
}

// Form error summary component
export function FormErrorSummary() {
  const {
    formState: { errors },
  } = useFormContext();
  
  const errorCount = Object.keys(errors).length;
  
  if (errorCount === 0) return null;
  
  return (
    <Alert variant="destructive" className="mb-4">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription>
        Please fix {errorCount} {errorCount === 1 ? 'error' : 'errors'} in the form.
      </AlertDescription>
    </Alert>
  );
}

// Field error component
export function FieldError({ name }: { name: string }) {
  const {
    formState: { errors },
  } = useFormContext();
  
  const error = errors[name];
  
  if (!error) return null;
  
  return (
    <p className="text-sm font-medium text-destructive mt-1">
      {error.message as string}
    </p>
  );
}

// Usage in form
export function UserForm() {
  const form = useForm({
    resolver: zodResolver(userSchema),
  });
  
  const mutation = useMutation({
    mutationFn: userApi.createUser,
    onError: (error) => {
      if (error instanceof ValidationError && error.details) {
        // Set server validation errors
        Object.entries(error.details).forEach(([field, messages]) => {
          form.setError(field, {
            type: 'server',
            message: Array.isArray(messages) ? messages[0] : messages,
          });
        });
      }
    },
  });
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))}>
        <FormErrorSummary />
        {/* Form fields */}
      </form>
    </Form>
  );
}
```

### 17.7 Loading States

#### Loading Spinner Component

```typescript
// components/common/LoadingSpinner.tsx

import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-8 w-8',
  lg: 'h-12 w-12',
  xl: 'h-16 w-16',
};

export function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  return (
    <svg
      className={cn('animate-spin text-primary', sizeClasses[size], className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
```

#### Skeleton Components

```typescript
// components/common/Skeleton.tsx

import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-muted',
        className
      )}
    />
  );
}

// Card skeleton
export function CardSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-6">
      <div className="space-y-4">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </div>
  );
}

// Table skeleton
export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="rounded-md border">
      <div className="border-b bg-muted/50 p-4">
        <div className="flex gap-4">
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton key={i} className="h-4 flex-1" />
          ))}
        </div>
      </div>
      <div className="divide-y">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="p-4">
            <div className="flex gap-4">
              {Array.from({ length: columns }).map((_, colIndex) => (
                <Skeleton key={colIndex} className="h-4 flex-1" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// List skeleton
export function ListSkeleton({ items = 5 }: { items?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

// Stat card skeleton
export function StatCardSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-5 rounded-full" />
      </div>
      <Skeleton className="h-8 w-16 mt-4" />
      <Skeleton className="h-3 w-32 mt-2" />
    </div>
  );
}

// Dashboard skeleton
export function DashboardSkeleton() {
  return (
    <div className="space-y-6 p-6">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
      
      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CardSkeleton />
        <CardSkeleton />
      </div>
      
      {/* Tables row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <TableSkeleton />
        <TableSkeleton />
      </div>
    </div>
  );
}
```

#### Page Loading States

```typescript
// components/common/PageLoading.tsx

export function PageLoading({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
      <LoadingSpinner size="lg" />
      <p className="mt-4 text-muted-foreground">{message}</p>
    </div>
  );
}

// Full page loading
export function FullPageLoading() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background">
      <div className="text-center">
        <LoadingSpinner size="xl" />
        <p className="mt-4 text-lg text-muted-foreground">Loading application...</p>
      </div>
    </div>
  );
}

// Inline loading
export function InlineLoading({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <LoadingSpinner size="sm" />
      <span className="text-sm text-muted-foreground">Loading...</span>
    </div>
  );
}
```

### 17.8 Query Loading States

```typescript
// hooks/useQueryState.ts

import { useQuery, UseQueryResult } from '@tanstack/react-query';

interface QueryStateOptions<T> {
  queryKey: unknown[];
  queryFn: () => Promise<T>;
  loadingComponent?: React.ReactNode;
  errorComponent?: React.ReactNode;
}

export function useQueryState<T>({
  queryKey,
  queryFn,
  loadingComponent,
  errorComponent,
}: QueryStateOptions<T>) {
  const query = useQuery({ queryKey, queryFn });
  
  return {
    ...query,
    isLoading: query.isLoading,
    isError: query.isError,
    isSuccess: query.isSuccess,
    render: (renderFn: (data: T) => React.ReactNode) => {
      if (query.isLoading) {
        return loadingComponent || <PageLoading />;
      }
      
      if (query.isError) {
        return errorComponent || <QueryError error={query.error} />;
      }
      
      if (query.isSuccess) {
        return renderFn(query.data);
      }
      
      return null;
    },
  };
}

// Query error component
export function QueryError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const apiError = parseApiError(error);
  
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] p-8 text-center">
      <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
      <h3 className="text-lg font-semibold mb-2">Failed to load data</h3>
      <p className="text-muted-foreground mb-4">{apiError.message}</p>
      {onRetry && (
        <Button onClick={onRetry}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Try Again
        </Button>
      )}
    </div>
  );
}

// Usage
export function UserListPage() {
  const { render, refetch } = useQueryState({
    queryKey: ['users'],
    queryFn: userApi.getUsers,
  });
  
  return (
    <div>
      <PageHeader title="Users" />
      {render((users) => (
        <UserTable users={users} />
      ))}
    </div>
  );
}
```

### 17.9 Mutation Loading States

```typescript
// components/common/MutationButton.tsx

import { Button, ButtonProps } from '@/components/ui/button';
import { LoadingSpinner } from './LoadingSpinner';

interface MutationButtonProps extends ButtonProps {
  mutation: {
    isPending: boolean;
  };
  loadingText?: string;
}

export function MutationButton({
  mutation,
  loadingText = 'Saving...',
  children,
  disabled,
  ...props
}: MutationButtonProps) {
  return (
    <Button disabled={mutation.isPending || disabled} {...props}>
      {mutation.isPending ? (
        <>
          <LoadingSpinner size="sm" className="mr-2" />
          {loadingText}
        </>
      ) : (
        children
      )}
    </Button>
  );
}

// Usage
export function CreateUserForm() {
  const mutation = useMutation({
    mutationFn: userApi.createUser,
    onSuccess: () => {
      toast.success('User created successfully');
    },
  });
  
  return (
    <form onSubmit={form.handleSubmit((data) => mutation.mutate(data))}>
      {/* Form fields */}
      <MutationButton mutation={mutation} loadingText="Creating...">
        Create User
      </MutationButton>
    </form>
  );
}
```

### 17.10 Empty States

```typescript
// components/common/EmptyState.tsx

import { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] p-8 text-center">
      {Icon && (
        <div className="rounded-full bg-muted p-4 mb-4">
          <Icon className="h-8 w-8 text-muted-foreground" />
        </div>
      )}
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      {description && (
        <p className="text-muted-foreground mb-4 max-w-md">{description}</p>
      )}
      {action && (
        <Button onClick={action.onClick}>{action.label}</Button>
      )}
    </div>
  );
}

// Predefined empty states
export function NoDataState({ onAdd }: { onAdd?: () => void }) {
  return (
    <EmptyState
      icon={Database}
      title="No data found"
      description="There are no records to display."
      action={onAdd ? { label: 'Add New', onClick: onAdd } : undefined}
    />
  );
}

export function NoSearchResultsState({ query }: { query: string }) {
  return (
    <EmptyState
      icon={Search}
      title="No results found"
      description={`No results found for "${query}". Try a different search term.`}
    />
  );
}

export function NoPermissionState() {
  return (
    <EmptyState
      icon={Lock}
      title="Access restricted"
      description="You don't have permission to view this content."
    />
  );
}
```

### 17.11 Toast Notifications

```typescript
// components/common/ToastProvider.tsx

import { Toaster, toast } from 'sonner';
import { CheckCircle, XCircle, AlertTriangle, Info } from 'lucide-react';

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        classNames: {
          toast: 'group-[.toaster]:pr-8',
          error: 'group-[.toaster]:bg-destructive group-[.toaster]:text-destructive-foreground',
          success: 'group-[.toaster]:bg-green-600 group-[.toaster]:text-white',
          warning: 'group-[.toaster]:bg-yellow-500 group-[.toaster]:text-white',
          info: 'group-[.toaster]:bg-blue-500 group-[.toaster]:text-white',
        },
      }}
      icons={{
        success: <CheckCircle className="h-4 w-4" />,
        error: <XCircle className="h-4 w-4" />,
        warning: <AlertTriangle className="h-4 w-4" />,
        info: <Info className="h-4 w-4" />,
      }}
    />
  );
}

// Toast helper functions
export const showToast = {
  success: (title: string, description?: string) => {
    toast.success(title, { description });
  },
  
  error: (title: string, description?: string) => {
    toast.error(title, { description });
  },
  
  warning: (title: string, description?: string) => {
    toast.warning(title, { description });
  },
  
  info: (title: string, description?: string) => {
    toast.info(title, { description });
  },
  
  promise: <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string;
      error: string;
    }
  ) => {
    return toast.promise(promise, messages);
  },
  
  loading: (title: string) => {
    return toast.loading(title);
  },
  
  dismiss: (toastId?: string | number) => {
    toast.dismiss(toastId);
  },
};

// Usage examples
// showToast.success('User created', 'The user has been added successfully.');
// showToast.error('Failed to save', 'Please try again later.');
// showToast.promise(saveData(), {
//   loading: 'Saving...',
//   success: 'Saved successfully!',
//   error: 'Failed to save.',
// });
```

### 17.12 Offline Detection

```typescript
// hooks/useOnlineStatus.ts

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success('Back online', {
        description: 'Your internet connection has been restored.',
      });
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      toast.error('You are offline', {
        description: 'Please check your internet connection.',
        duration: Infinity, // Keep visible until back online
      });
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  
  return isOnline;
}

// Offline banner component
export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  
  if (isOnline) return null;
  
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-destructive text-destructive-foreground p-2 text-center text-sm">
      <span className="flex items-center justify-center gap-2">
        <WifiOff className="h-4 w-4" />
        You are currently offline. Some features may not be available.
      </span>
    </div>
  );
}
```

### 17.13 Error Pages

```typescript
// pages/errors/NotFoundPage.tsx

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-muted-foreground/20">404</h1>
        <h2 className="text-2xl font-semibold mt-4">Page Not Found</h2>
        <p className="text-muted-foreground mt-2 mb-6">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Button asChild>
          <Link to="/">Go Home</Link>
        </Button>
      </div>
    </div>
  );
}

// pages/errors/ServerErrorPage.tsx

export function ServerErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <ServerCrash className="h-24 w-24 text-destructive mx-auto mb-6" />
        <h1 className="text-4xl font-bold">Server Error</h1>
        <p className="text-muted-foreground mt-2 mb-6">
          Something went wrong on our end. Please try again later.
        </p>
        <div className="flex gap-4 justify-center">
          <Button variant="outline" onClick={() => window.location.reload()}>
            Refresh Page
          </Button>
          <Button asChild>
            <Link to="/">Go Home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

// pages/errors/UnauthorizedPage.tsx

export function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="text-center">
        <Lock className="h-24 w-24 text-muted-foreground mx-auto mb-6" />
        <h1 className="text-4xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground mt-2 mb-6">
          You don't have permission to access this page.
        </p>
        <Button asChild>
          <Link to="/">Go Home</Link>
        </Button>
      </div>
    </div>
  );
}
```

### 17.14 Error Handling Checklist

- [ ] Implement global ErrorBoundary component
- [ ] Create custom error classes (ApiError, NetworkError, etc.)
- [ ] Configure Axios error interceptor
- [ ] Setup React Query error handling
- [ ] Build form error handling with server validation
- [ ] Create loading spinner components
- [ ] Build skeleton components for all major UI elements
- [ ] Implement page loading states
- [ ] Create query loading state hook
- [ ] Build mutation button with loading state
- [ ] Design empty state components
- [ ] Configure toast notification system
- [ ] Implement offline detection
- [ ] Create error pages (404, 500, 403)
- [ ] Test all error scenarios

---

## 18. Progressive Web App (PWA) Support

### 18.1 PWA Configuration

```typescript
// vite.config.ts

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'mask-icon.svg'],
      manifest: {
        name: 'ERP Multimedia',
        short_name: 'ERP',
        description: 'Multimedia & Organization ERP System',
        theme_color: '#3b82f6',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\./i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24, // 24 hours
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'image-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
            },
          },
        ],
      },
    }),
  ],
});
```

### 18.2 Service Worker Registration

```typescript
// src/main.tsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(
      (registration) => {
        console.log('SW registered:', registration);
      },
      (error) => {
        console.log('SW registration failed:', error);
      }
    );
  });
}

// PWA update notification
import { registerSW } from 'virtual:pwa-register';

const updateSW = registerSW({
  onNeedRefresh() {
    if (confirm('New content available. Reload?')) {
      updateSW(true);
    }
  },
  onOfflineReady() {
    console.log('App ready to work offline');
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### 18.3 PWA Manifest

```json
// public/manifest.json

{
  "name": "ERP Multimedia",
  "short_name": "ERP",
  "description": "Multimedia & Organization ERP System for managing tasks, assets, permits, and more",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#3b82f6",
  "orientation": "portrait-primary",
  "icons": [
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable any"
    }
  ],
  "screenshots": [
    {
      "src": "/screenshots/dashboard.png",
      "sizes": "1280x720",
      "type": "image/png",
      "form_factor": "wide",
      "label": "Dashboard View"
    },
    {
      "src": "/screenshots/mobile.png",
      "sizes": "750x1334",
      "type": "image/png",
      "form_factor": "narrow",
      "label": "Mobile View"
    }
  ],
  "shortcuts": [
    {
      "name": "Submit Task",
      "short_name": "Task",
      "description": "Submit a new task",
      "url": "/tasks/create",
      "icons": [{ "src": "/icons/task-icon.png", "sizes": "96x96" }]
    },
    {
      "name": "Request Permit",
      "short_name": "Permit",
      "description": "Request a night permit",
      "url": "/permits/create",
      "icons": [{ "src": "/icons/permit-icon.png", "sizes": "96x96" }]
    },
    {
      "name": "View Tasks",
      "short_name": "Tasks",
      "description": "View all tasks",
      "url": "/tasks",
      "icons": [{ "src": "/icons/tasks-icon.png", "sizes": "96x96" }]
    }
  ],
  "categories": ["productivity", "business"],
  "lang": "id",
  "dir": "ltr"
}
```

### 18.4 Offline Storage with IndexedDB

```typescript
// lib/offlineStorage.ts

import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface ERPDatabase extends DBSchema {
  tasks: {
    key: number;
    value: {
      id: number;
      title: string;
      description: string;
      status: string;
      syncStatus: 'synced' | 'pending' | 'failed';
      localId?: string;
      createdAt: Date;
      updatedAt: Date;
    };
    indexes: { 'by-status': string; 'by-sync': string };
  };
  permits: {
    key: number;
    value: {
      id: number;
      reason: string;
      destination: string;
      status: string;
      syncStatus: 'synced' | 'pending' | 'failed';
      localId?: string;
      createdAt: Date;
    };
    indexes: { 'by-status': string };
  };
  syncQueue: {
    key: string;
    value: {
      id: string;
      action: 'create' | 'update' | 'delete';
      entity: string;
      data: any;
      timestamp: number;
      retries: number;
    };
  };
}

const DB_NAME = 'erp-offline-db';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<ERPDatabase> | null = null;

export async function getDB(): Promise<IDBPDatabase<ERPDatabase>> {
  if (dbInstance) return dbInstance;
  
  dbInstance = await openDB<ERPDatabase>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Tasks store
      if (!db.objectStoreNames.contains('tasks')) {
        const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
        taskStore.createIndex('by-status', 'status');
        taskStore.createIndex('by-sync', 'syncStatus');
      }
      
      // Permits store
      if (!db.objectStoreNames.contains('permits')) {
        const permitStore = db.createObjectStore('permits', { keyPath: 'id' });
        permitStore.createIndex('by-status', 'status');
      }
      
      // Sync queue store
      if (!db.objectStoreNames.contains('syncQueue')) {
        db.createObjectStore('syncQueue', { keyPath: 'id' });
      }
    },
  });
  
  return dbInstance;
}

// Offline task operations
export const offlineTaskStorage = {
  async save(task: any) {
    const db = await getDB();
    return db.put('tasks', {
      ...task,
      syncStatus: 'pending',
      localId: `local-${Date.now()}`,
      updatedAt: new Date(),
    });
  },
  
  async getAll() {
    const db = await getDB();
    return db.getAll('tasks');
  },
  
  async getPending() {
    const db = await getDB();
    return db.getAllFromIndex('tasks', 'by-sync', 'pending');
  },
  
  async markSynced(id: number) {
    const db = await getDB();
    const task = await db.get('tasks', id);
    if (task) {
      task.syncStatus = 'synced';
      return db.put('tasks', task);
    }
  },
  
  async delete(id: number) {
    const db = await getDB();
    return db.delete('tasks', id);
  },
};

// Sync queue operations
export const syncQueue = {
  async add(action: 'create' | 'update' | 'delete', entity: string, data: any) {
    const db = await getDB();
    const item = {
      id: `${entity}-${Date.now()}`,
      action,
      entity,
      data,
      timestamp: Date.now(),
      retries: 0,
    };
    return db.put('syncQueue', item);
  },
  
  async getAll() {
    const db = await getDB();
    return db.getAll('syncQueue');
  },
  
  async remove(id: string) {
    const db = await getDB();
    return db.delete('syncQueue', id);
  },
  
  async incrementRetry(id: string) {
    const db = await getDB();
    const item = await db.get('syncQueue', id);
    if (item) {
      item.retries += 1;
      return db.put('syncQueue', item);
    }
  },
};
```

### 18.5 Background Sync

```typescript
// lib/backgroundSync.ts

import { syncQueue, offlineTaskStorage } from './offlineStorage';
import api from '@/api';

export function setupBackgroundSync() {
  // Listen for online event to trigger sync
  window.addEventListener('online', () => {
    syncPendingData();
  });
  
  // Register for background sync if supported
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    navigator.serviceWorker.ready.then((registration) => {
      return registration.sync.register('sync-pending-data');
    });
  }
}

export async function syncPendingData() {
  const pendingItems = await syncQueue.getAll();
  
  for (const item of pendingItems) {
    try {
      switch (item.entity) {
        case 'task':
          await syncTask(item);
          break;
        case 'permit':
          await syncPermit(item);
          break;
        // Add other entities as needed
      }
      
      await syncQueue.remove(item.id);
      showToast.success('Data synced', `Your ${item.entity} has been synced.`);
    } catch (error) {
      console.error('Sync failed:', error);
      
      if (item.retries < 3) {
        await syncQueue.incrementRetry(item.id);
      } else {
        // Mark as failed after 3 retries
        console.error('Max retries reached for:', item.id);
      }
    }
  }
}

async function syncTask(item: any) {
  switch (item.action) {
    case 'create':
      const created = await api.post('/tasks', item.data);
      await offlineTaskStorage.markSynced(created.id);
      break;
    case 'update':
      await api.put(`/tasks/${item.data.id}`, item.data);
      await offlineTaskStorage.markSynced(item.data.id);
      break;
    case 'delete':
      await api.delete(`/tasks/${item.data.id}`);
      await offlineTaskStorage.delete(item.data.id);
      break;
  }
}

async function syncPermit(item: any) {
  // Similar implementation for permits
}
```

### 18.6 Offline Form Submission

```typescript
// hooks/useOfflineMutation.ts

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { syncQueue, offlineTaskStorage } from '@/lib/offlineStorage';
import { useOnlineStatus } from './useOnlineStatus';

interface OfflineMutationOptions<T> {
  mutationFn: (data: T) => Promise<any>;
  entity: string;
  onSuccess?: (data: any) => void;
  onError?: (error: any) => void;
}

export function useOfflineMutation<T>({
  mutationFn,
  entity,
  onSuccess,
  onError,
}: OfflineMutationOptions<T>) {
  const isOnline = useOnlineStatus();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: T) => {
      if (isOnline) {
        // Online: submit directly
        return mutationFn(data);
      } else {
        // Offline: save to local storage
        const localId = `local-${Date.now()}`;
        
        // Save to IndexedDB
        await syncQueue.add('create', entity, data);
        
        // Return local data
        return { ...data, id: localId, syncStatus: 'pending' };
      }
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: [entity] });
      onSuccess?.(data);
    },
    onError,
  });
}

// Usage example
export function useCreateTask() {
  return useOfflineMutation({
    mutationFn: (data: TaskInput) => taskApi.createTask(data),
    entity: 'task',
    onSuccess: () => {
      toast.success(isOnline ? 'Task created' : 'Task saved offline');
    },
  });
}
```

### 18.7 Push Notifications

```typescript
// lib/pushNotifications.ts

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.log('Notifications not supported');
    return false;
  }
  
  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

export async function subscribeToPushNotifications() {
  if (!('serviceWorker' in navigator)) return;
  
  const registration = await navigator.serviceWorker.ready;
  
  // Check if already subscribed
  let subscription = await registration.pushManager.getSubscription();
  
  if (!subscription) {
    // Create new subscription
    const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
    
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    });
  }
  
  // Send subscription to server
  await api.post('/notifications/subscribe', {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: subscription.toJSON().keys?.p256dh,
      auth: subscription.toJSON().keys?.auth,
    },
  });
  
  return subscription;
}

export async function unsubscribeFromPushNotifications() {
  if (!('serviceWorker' in navigator)) return;
  
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  
  if (subscription) {
    await subscription.unsubscribe();
    await api.post('/notifications/unsubscribe');
  }
}

// Helper function
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  
  return outputArray;
}

// Handle incoming push notifications
export function setupPushNotificationHandler() {
  if (!('serviceWorker' in navigator)) return;
  
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data.type === 'NOTIFICATION_CLICKED') {
      // Handle notification click
      const { url, data } = event.data;
      window.location.href = url;
    }
  });
}
```

### 18.8 Install Prompt Component

```typescript
// components/common/InstallPrompt.tsx

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  
  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      return;
    }
    
    // Listen for install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      
      // Show prompt after a delay (don't immediately pester user)
      setTimeout(() => {
        // Check if user has dismissed before
        const dismissed = localStorage.getItem('pwa-install-dismissed');
        if (!dismissed) {
          setShowPrompt(true);
        }
      }, 30000); // 30 seconds delay
    };
    
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    
    // Listen for successful install
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    });
    
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);
  
  const handleInstall = async () => {
    if (!deferredPrompt) return;
    
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    
    setShowPrompt(false);
    setDeferredPrompt(null);
  };
  
  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-install-dismissed', 'true');
  };
  
  if (isInstalled || !showPrompt) return null;
  
  return (
    <Card className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 shadow-lg">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="bg-primary/10 p-2 rounded-lg">
              <Download className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">Install App</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Install ERP Multimedia for quick access and offline features.
            </p>
            <div className="flex gap-2 mt-3">
              <Button size="sm" onClick={handleInstall}>
                Install
              </Button>
              <Button size="sm" variant="ghost" onClick={handleDismiss}>
                Not now
              </Button>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="flex-shrink-0 h-6 w-6"
            onClick={handleDismiss}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Manual install button for settings page
export function InstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  
  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      return;
    }
    
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);
  
  const handleInstall = async () => {
    if (!deferredPrompt) return;
    
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    
    setDeferredPrompt(null);
  };
  
  if (isInstalled) {
    return (
      <Button disabled className="w-full">
        <Download className="mr-2 h-4 w-4" />
        App Installed
      </Button>
    );
  }
  
  if (!deferredPrompt) {
    return null;
  }
  
  return (
    <Button onClick={handleInstall} className="w-full">
      <Download className="mr-2 h-4 w-4" />
      Install App
    </Button>
  );
}
```

### 18.9 Update Notification Component

```typescript
// components/common/UpdateNotification.tsx

import { useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RefreshCw, X } from 'lucide-react';

export function UpdateNotification() {
  const [show, setShow] = useState(true);
  
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered:', r);
    },
    onRegisterError(error) {
      console.log('SW registration error:', error);
    },
  });
  
  if (!needRefresh || !show) return null;
  
  return (
    <Alert className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50">
      <RefreshCw className="h-4 w-4" />
      <AlertDescription className="flex items-center justify-between">
        <span>New version available!</span>
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={() => updateServiceWorker(true)}
          >
            Update
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShow(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}
```

### 18.10 Offline Indicator

```typescript
// components/common/OfflineIndicator.tsx

import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  
  if (isOnline) return null;
  
  return (
    <div className="fixed top-0 left-0 right-0 z-[100] bg-yellow-500 text-yellow-950 py-1 px-4 text-center text-sm font-medium">
      <span className="flex items-center justify-center gap-2">
        <WifiOff className="h-4 w-4" />
        You are offline. Some features may be limited.
      </span>
    </div>
  );
}

// Wrapper component that adds padding when offline
export function OfflineAwareLayout({ children }: { children: React.ReactNode }) {
  const isOnline = useOnlineStatus();
  
  return (
    <div className={cn(!isOnline && 'pt-8')}>
      <OfflineIndicator />
      {children}
    </div>
  );
}
```

### 18.11 PWA Features in App

```typescript
// App.tsx

import { useEffect } from 'react';
import { InstallPrompt, UpdateNotification } from '@/components/common';
import { OfflineIndicator } from '@/components/common/OfflineIndicator';
import { setupBackgroundSync, setupPushNotificationHandler } from '@/lib/pwa';

export function App() {
  useEffect(() => {
    // Setup PWA features
    setupBackgroundSync();
    setupPushNotificationHandler();
  }, []);
  
  return (
    <>
      <OfflineIndicator />
      <Router>
        <AppRoutes />
      </Router>
      <InstallPrompt />
      <UpdateNotification />
      <Toaster />
    </>
  );
}
```

### 18.12 PWA Dependencies

```json
// Add to package.json

{
  "dependencies": {
    "idb": "^8.0.0",
    "workbox-window": "^7.0.0"
  },
  "devDependencies": {
    "vite-plugin-pwa": "^0.17.0",
    "@vite-pwa/assets-generator": "^0.2.0",
    "workbox-cli": "^7.0.0"
  }
}
```

### 18.13 PWA Environment Variables

```env
# .env.example

# PWA Configuration
VITE_VAPID_PUBLIC_KEY=your-vapid-public-key
VITE_ENABLE_PWA=true
VITE_ENABLE_PUSH_NOTIFICATIONS=true
```

### 18.14 PWA Implementation Checklist

- [ ] Install vite-plugin-pwa and configure in vite.config.ts
- [ ] Create PWA manifest with icons and shortcuts
- [ ] Setup service worker registration in main.tsx
- [ ] Implement IndexedDB for offline storage
- [ ] Create background sync functionality
- [ ] Build offline form submission hook
- [ ] Setup push notification subscription
- [ ] Create install prompt component
- [ ] Build update notification component
- [ ] Add offline indicator
- [ ] Generate PWA icons (72x72 to 512x512)
- [ ] Create app screenshots for manifest
- [ ] Test offline functionality
- [ ] Test install prompt on mobile
- [ ] Test push notifications
- [ ] Verify background sync works
- [ ] Test on various devices and browsers

---

## Next Steps

1. Review and approve this frontend plan
2. Switch to Code mode to begin implementation
3. Start with Phase 1: Project Setup
