import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Activity, 
  AlertTriangle, 
  BookOpen, 
  Settings, 
  Search, 
  Filter, 
  Download,
  Eye,
  UserCheck,
  Calendar,
  BarChart,
  PieChart,
  Globe,
  Heart,
  Headphones
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart as RechartsPie, Cell, BarChart as RechartsBar, Bar } from 'recharts';

interface AdminOverviewData {
  metrics: {
    totalUsers: number;
    totalChildren: number;
    activeSubscriptions: number;
    monthlyRevenue: number;
  };
  recentActivities: Array<{
    childName: string;
    activityTitle: string;
    completedAt: string;
    parentReflection: string;
  }>;
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    subscriptionStatus: string;
    createdAt: string;
  }>;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  subscriptionStatus: string;
  currentLocation: any;
  createdAt: string;
  updatedAt: string;
}

interface UserListResponse {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

interface RevenueAnalytics {
  totalRevenue: number;
  mrr: number;
  planDistribution: Array<{
    plan: string;
    count: number;
    revenue: number;
  }>;
  revenueTrends: Array<{
    date: string;
    revenue: number;
    count: number;
  }>;
}

interface UserAnalytics {
  totalUsers: number;
  newUsers: number;
  userGrowth: Array<{
    date: string;
    newUsers: number;
  }>;
  userRoles: Array<{
    role: string;
    count: number;
  }>;
  geographic: Array<{
    location: string;
    count: number;
  }>;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00'];

function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');
  const [userSearch, setUserSearch] = useState('');
  const [userRole, setUserRole] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [analyticsPeriod, setAnalyticsPeriod] = useState('30d');

  // Overview data query
  const { data: overviewData, isLoading: overviewLoading } = useQuery<AdminOverviewData>({
    queryKey: ['/api/admin/overview'],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  // Users data query
  const { data: usersData, isLoading: usersLoading } = useQuery<UserListResponse>({
    queryKey: ['/api/admin/users', userPage, userSearch, userRole],
    queryFn: () => apiRequest('GET', `/api/admin/users?page=${userPage}&search=${userSearch}&role=${userRole}`)
  });

  // Revenue analytics query
  const { data: revenueData, isLoading: revenueLoading } = useQuery<RevenueAnalytics>({
    queryKey: ['/api/admin/analytics/revenue', analyticsPeriod],
    queryFn: () => apiRequest('GET', `/api/admin/analytics/revenue?period=${analyticsPeriod}`)
  });

  // User analytics query
  const { data: userAnalyticsData, isLoading: userAnalyticsLoading } = useQuery<UserAnalytics>({
    queryKey: ['/api/admin/analytics/users', analyticsPeriod],
    queryFn: () => apiRequest('GET', `/api/admin/analytics/users?period=${analyticsPeriod}`)
  });

  // Health monitoring query
  const { data: healthData } = useQuery({
    queryKey: ['/api/admin/health'],
    refetchInterval: 60000 // Check health every minute
  });

  // Support issues query
  const { data: supportData } = useQuery({
    queryKey: ['/api/admin/support/recent-issues']
  });

  // Content management query
  const { data: contentData } = useQuery({
    queryKey: ['/api/admin/content/activities', 1]
  });

  // Update user role mutation
  const updateUserRoleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: string }) =>
      apiRequest('PATCH', `/api/admin/users/${userId}/role`, { role }),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "User role updated successfully"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update user role",
        variant: "destructive"
      });
    }
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Overview Tab
  const OverviewTab = () => (
    <div className="space-y-6" data-testid="admin-overview-tab">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="metric-total-users">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overviewData?.metrics.totalUsers || 0}</div>
          </CardContent>
        </Card>
        
        <Card data-testid="metric-total-children">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Children</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overviewData?.metrics.totalChildren || 0}</div>
          </CardContent>
        </Card>
        
        <Card data-testid="metric-active-subscriptions">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overviewData?.metrics.activeSubscriptions || 0}</div>
          </CardContent>
        </Card>
        
        <Card data-testid="metric-monthly-revenue">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(overviewData?.metrics.monthlyRevenue || 0)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Health Status */}
      {healthData && (
        <Card data-testid="health-status-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Platform Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className={`text-lg font-bold ${healthData.database ? 'text-green-600' : 'text-red-600'}`}>
                  {healthData.database ? '✅' : '❌'}
                </div>
                <div className="text-sm text-muted-foreground">Database</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">
                  {Math.round(healthData.uptime / 3600)}h
                </div>
                <div className="text-sm text-muted-foreground">Uptime</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-purple-600">
                  {Math.round(healthData.memory.used / 1024 / 1024)}MB
                </div>
                <div className="text-sm text-muted-foreground">Memory</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-orange-600">
                  {healthData.recentActivity}
                </div>
                <div className="text-sm text-muted-foreground">Recent Activities</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="recent-activities-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Recent Learning Activities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overviewData?.recentActivities.slice(0, 5).map((activity, index) => (
                <div key={index} className="flex justify-between items-start border-b pb-2">
                  <div>
                    <div className="font-medium">{activity.childName}</div>
                    <div className="text-sm text-muted-foreground">{activity.activityTitle}</div>
                    {activity.parentReflection && (
                      <div className="text-xs text-gray-600 mt-1 truncate max-w-xs">
                        "{activity.parentReflection}"
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatDate(activity.completedAt)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="recent-users-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Recent User Signups
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {overviewData?.recentUsers.slice(0, 5).map((user) => (
                <div key={user.id} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                  </div>
                  <div className="text-right">
                    <Badge 
                      variant={user.subscriptionStatus === 'active' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {user.subscriptionStatus || 'free'}
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-1">
                      {formatDate(user.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Users Tab
  const UsersTab = () => (
    <div className="space-y-6" data-testid="admin-users-tab">
      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            User Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <Input
                placeholder="Search users by name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                data-testid="input-user-search"
              />
            </div>
            <Select value={userRole} onValueChange={setUserRole}>
              <SelectTrigger className="w-40" data-testid="select-user-role">
                <SelectValue placeholder="All Roles" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Roles</SelectItem>
                <SelectItem value="parent">Parent</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card data-testid="users-list-card">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr className="text-left">
                  <th className="p-4 font-medium">User</th>
                  <th className="p-4 font-medium">Role</th>
                  <th className="p-4 font-medium">Subscription</th>
                  <th className="p-4 font-medium">Location</th>
                  <th className="p-4 font-medium">Joined</th>
                  <th className="p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersData?.users.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50" data-testid={`user-row-${user.id}`}>
                    <td className="p-4">
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-muted-foreground">{user.email}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <Badge 
                        variant={user.subscriptionStatus === 'active' ? 'default' : 'secondary'}
                      >
                        {user.subscriptionStatus || 'free'}
                      </Badge>
                    </td>
                    <td className="p-4 text-sm">
                      {user.currentLocation ? 
                        (typeof user.currentLocation === 'object' ? 
                          `${user.currentLocation.city || ''}, ${user.currentLocation.country || ''}` 
                          : user.currentLocation) 
                        : 'Unknown'}
                    </td>
                    <td className="p-4 text-sm">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          data-testid={`button-view-user-${user.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {user.role !== 'admin' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => updateUserRoleMutation.mutate({ userId: user.id, role: 'admin' })}
                            data-testid={`button-promote-user-${user.id}`}
                          >
                            Promote
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {usersData?.pagination && (
            <div className="p-4 border-t flex justify-between items-center">
              <div className="text-sm text-muted-foreground">
                Showing {((usersData.pagination.page - 1) * usersData.pagination.limit) + 1} to{' '}
                {Math.min(usersData.pagination.page * usersData.pagination.limit, usersData.pagination.total)} of{' '}
                {usersData.pagination.total} users
              </div>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  disabled={userPage <= 1}
                  onClick={() => setUserPage(p => p - 1)}
                  data-testid="button-prev-page"
                >
                  Previous
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  disabled={userPage >= usersData.pagination.pages}
                  onClick={() => setUserPage(p => p + 1)}
                  data-testid="button-next-page"
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  // Analytics Tab
  const AnalyticsTab = () => (
    <div className="space-y-6" data-testid="admin-analytics-tab">
      {/* Period Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart className="h-5 w-5" />
            Analytics Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={analyticsPeriod} onValueChange={setAnalyticsPeriod}>
            <SelectTrigger className="w-40" data-testid="select-analytics-period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Revenue Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="revenue-metrics-card">
          <CardHeader>
            <CardTitle>Revenue Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="text-2xl font-bold">{formatCurrency(revenueData?.mrr || 0)}</div>
                <div className="text-sm text-muted-foreground">Monthly Recurring Revenue</div>
              </div>
              <div>
                <div className="text-xl font-semibold">{formatCurrency(revenueData?.totalRevenue || 0)}</div>
                <div className="text-sm text-muted-foreground">Total Revenue ({analyticsPeriod})</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="plan-distribution-card">
          <CardHeader>
            <CardTitle>Plan Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {revenueData?.planDistribution && (
              <ResponsiveContainer width="100%" height={200}>
                <RechartsPie>
                  <RechartsPie
                    data={revenueData.planDistribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                    label={(entry) => entry.plan}
                  >
                    {revenueData.planDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </RechartsPie>
                  <Tooltip />
                </RechartsPie>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trends */}
      {revenueData?.revenueTrends && revenueData.revenueTrends.length > 0 && (
        <Card data-testid="revenue-trends-card">
          <CardHeader>
            <CardTitle>Revenue Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData.revenueTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#8884d8" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* User Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="user-growth-card">
          <CardHeader>
            <CardTitle>User Growth</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="text-2xl font-bold">{userAnalyticsData?.totalUsers || 0}</div>
                <div className="text-sm text-muted-foreground">Total Users</div>
              </div>
              <div>
                <div className="text-xl font-semibold text-green-600">+{userAnalyticsData?.newUsers || 0}</div>
                <div className="text-sm text-muted-foreground">New Users ({analyticsPeriod})</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="geographic-distribution-card">
          <CardHeader>
            <CardTitle>Geographic Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {userAnalyticsData?.geographic.slice(0, 5).map((location, index) => (
                <div key={index} className="flex justify-between">
                  <span className="text-sm">{location.location}</span>
                  <span className="text-sm font-medium">{location.count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // Support Tab
  const SupportTab = () => (
    <div className="space-y-6" data-testid="admin-support-tab">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Headphones className="h-5 w-5" />
            Customer Support Hub
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Customer support integration with Slack and support ticket system coming soon.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Users with Issues */}
      {supportData?.usersWithIssues && (
        <Card data-testid="users-with-issues-card">
          <CardHeader>
            <CardTitle>Users Requiring Attention</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {supportData.usersWithIssues.slice(0, 10).map((user: any) => (
                <div key={user.id} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                  </div>
                  <div className="text-right">
                    <Badge variant="destructive">
                      {user.subscriptionStatus}
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-1">
                      Last active: {formatDate(user.lastLogin)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  // Content Tab
  const ContentTab = () => (
    <div className="space-y-6" data-testid="admin-content-tab">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Content Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Comprehensive content management system with curriculum oversight coming soon.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Recent Activities Overview */}
      {contentData?.activities && (
        <Card data-testid="content-activities-card">
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {contentData.activities.slice(0, 10).map((activity: any) => (
                <div key={activity.id} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <div className="font-medium">{activity.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {activity.subject} • Age {activity.age} • {activity.destination}
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline">
                      {activity.duration}min
                    </Badge>
                    <div className="text-xs text-muted-foreground mt-1">
                      Level {activity.difficulty}/5
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100" data-testid="admin-dashboard">
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Comprehensive platform management and oversight
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6" data-testid="admin-tabs">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
            <TabsTrigger value="support" data-testid="tab-support">Support</TabsTrigger>
            <TabsTrigger value="content" data-testid="tab-content">Content</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {overviewLoading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
              </div>
            ) : (
              <OverviewTab />
            )}
          </TabsContent>

          <TabsContent value="users">
            {usersLoading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
              </div>
            ) : (
              <UsersTab />
            )}
          </TabsContent>

          <TabsContent value="analytics">
            {revenueLoading || userAnalyticsLoading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
              </div>
            ) : (
              <AnalyticsTab />
            )}
          </TabsContent>

          <TabsContent value="support">
            <SupportTab />
          </TabsContent>

          <TabsContent value="content">
            <ContentTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default AdminDashboard;