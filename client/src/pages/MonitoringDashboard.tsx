
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  DollarSign,
  Server,
  Zap,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Monitor,
  Database,
  Cpu,
  MemoryStick,
  Gauge,
  Eye,
  Settings,
  Download
} from "lucide-react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, BarChart, Bar } from 'recharts';

interface DashboardData {
  timestamp: string;
  environment: string;
  overview: {
    status: string;
    total_services: number;
    healthy_services: number;
    total_errors_24h: number;
    total_interactions_24h: number;
    average_response_time: number;
    uptime: number;
  };
  health: {
    services: {
      [key: string]: {
        status: string;
        uptime: number;
        response_time: number;
        last_check: string;
      };
    };
    last_check: string;
    alerts: number;
  };
  performance: {
    models: {
      [key: string]: {
        avgLatency: number;
        avgSuccessRate: number;
        errorRate: number;
        benchmarkCount: number;
      };
    };
    trends: any;
    benchmarks_run: number;
  };
  errors: {
    total_24h: number;
    by_severity: {
      low: number;
      medium: number;
      high: number;
      critical: number;
    };
    by_category: any;
    top_errors: any[];
  };
  analytics: {
    interactions: number;
    unique_users: number;
    total_cost: number;
    model_usage: {
      [key: string]: { count: number; cost: number };
    };
  };
  system: {
    memory_usage: {
      rss: number;
      heapTotal: number;
      heapUsed: number;
      external: number;
    };
    uptime: number;
    version: string;
    platform: string;
    node_env: string;
  };
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1'];

export default function MonitoringDashboard() {
  const [refreshing, setRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState("24h");

  // Fetch dashboard data
  const { data: dashboardData, isLoading, refetch, error } = useQuery<DashboardData>({
    queryKey: ["/api/monitoring/dashboard"],
    refetchInterval: 30000, // Auto-refresh every 30 seconds
  });

  // Fetch health data
  const { data: healthData } = useQuery({
    queryKey: ["/api/monitoring/health"],
    refetchInterval: 30000,
  });

  // Fetch performance metrics
  const { data: performanceData } = useQuery({
    queryKey: ["/api/monitoring/performance", { hours: timeRange.replace('h', '') }],
    refetchInterval: 60000,
  });

  // Fetch error analytics
  const { data: errorData } = useQuery({
    queryKey: ["/api/monitoring/errors", { timeRange }],
    refetchInterval: 60000,
  });

  // Fetch cost analytics
  const { data: costData } = useQuery({
    queryKey: ["/api/monitoring/costs", { timeRange: "30d" }],
    refetchInterval: 300000, // 5 minutes
  });

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleManualHealthCheck = async () => {
    try {
      await fetch('/api/monitoring/health/check', { method: 'POST' });
      await refetch();
    } catch (error) {
      console.error('Manual health check failed:', error);
    }
  };

  const formatBytes = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${minutes}m`;
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'degraded': return 'text-yellow-600 bg-yellow-100';
      case 'unhealthy': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription>
            Failed to load monitoring data. Please check your connection and try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const data = dashboardData;
  if (!data) return null;

  // Prepare chart data
  const serviceHealthData = Object.entries(data.health.services).map(([name, service]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    uptime: service.uptime,
    response_time: service.response_time,
    status: service.status,
  }));

  const modelUsageData = Object.entries(data.analytics.model_usage).map(([model, usage]) => ({
    name: model.charAt(0).toUpperCase() + model.slice(1),
    value: usage.count,
    cost: usage.cost,
  }));

  const errorSeverityData = Object.entries(data.errors.by_severity).map(([severity, count]) => ({
    name: severity.charAt(0).toUpperCase() + severity.slice(1),
    value: count,
  }));

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Monitor className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold">System Monitoring Dashboard</h1>
        </div>
        <div className="flex items-center gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1h">Last Hour</SelectItem>
              <SelectItem value="24h">Last 24h</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleRefresh} disabled={refreshing} variant="outline">
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleManualHealthCheck} variant="outline">
            <Activity className="h-4 w-4 mr-2" />
            Health Check
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <Alert className={data.overview.status === 'healthy' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
        {data.overview.status === 'healthy' ? (
          <CheckCircle className="h-4 w-4 text-green-600" />
        ) : (
          <AlertTriangle className="h-4 w-4 text-red-600" />
        )}
        <AlertDescription>
          <strong>System Status: {data.overview.status.toUpperCase()}</strong> - 
          {data.overview.healthy_services}/{data.overview.total_services} services healthy • 
          Uptime: {formatUptime(data.overview.uptime)} • 
          Last updated: {new Date(data.timestamp).toLocaleTimeString()}
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="health">Health</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="errors">Errors</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Services</CardTitle>
                <Server className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.overview.total_services}</div>
                <p className="text-xs text-muted-foreground">
                  {data.overview.healthy_services} healthy
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.overview.average_response_time}ms</div>
                <p className="text-xs text-muted-foreground">
                  Across all services
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">24h Interactions</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.overview.total_interactions_24h}</div>
                <p className="text-xs text-muted-foreground">
                  API calls processed
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">24h Errors</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.overview.total_errors_24h}</div>
                <p className="text-xs text-muted-foreground">
                  Error incidents
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Service Health Overview */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Service Health Status</CardTitle>
                <CardDescription>Real-time status of all AI services</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {serviceHealthData.map((service) => (
                  <div key={service.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge className={getStatusColor(service.status)}>
                        {service.status}
                      </Badge>
                      <span className="font-medium">{service.name}</span>
                    </div>
                    <div className="text-right text-sm">
                      <div>{service.uptime}% uptime</div>
                      <div className="text-muted-foreground">{service.response_time}ms</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Model Usage Distribution</CardTitle>
                <CardDescription>Usage breakdown by AI model</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={modelUsageData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {modelUsageData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="health" className="space-y-6">
          {/* Health Metrics */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gauge className="h-5 w-5" />
                  Service Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(data.performance.models).map(([model, metrics]) => (
                  <div key={model} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium capitalize">{model}</span>
                      <Badge variant="outline">{metrics.avgSuccessRate}% success</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-sm text-muted-foreground">
                      <div>Latency: {metrics.avgLatency}ms</div>
                      <div>Error Rate: {metrics.errorRate}%</div>
                      <div>Benchmarks: {metrics.benchmarkCount}</div>
                    </div>
                    <Progress value={metrics.avgSuccessRate} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Response Time Comparison</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={serviceHealthData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value}ms`, 'Response Time']} />
                    <Bar dataKey="response_time" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          {/* Performance Analytics */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Performance Benchmarks</CardTitle>
                <CardDescription>Model performance comparison</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(data.performance.models).map(([model, metrics]) => (
                    <div key={model} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium capitalize">{model}</h4>
                        <Badge className={metrics.avgSuccessRate > 99 ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}>
                          {metrics.avgSuccessRate}% success
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Average Latency</div>
                          <div className="font-medium">{metrics.avgLatency}ms</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Error Rate</div>
                          <div className="font-medium">{metrics.errorRate}%</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Uptime Distribution</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={serviceHealthData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[95, 100]} />
                    <Tooltip formatter={(value) => [`${value}%`, 'Uptime']} />
                    <Bar dataKey="uptime" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="errors" className="space-y-6">
          {/* Error Analytics */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Error Distribution by Severity</CardTitle>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={errorSeverityData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                    >
                      {errorSeverityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Error Summary</CardTitle>
                <CardDescription>24-hour error breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">{data.errors.total_24h}</div>
                    <p className="text-sm text-muted-foreground">Total errors in 24h</p>
                  </div>
                  <div className="space-y-2">
                    {Object.entries(data.errors.by_severity).map(([severity, count]) => {
                      const getBadgeVariant = () => {
                        if (count === 0) return 'outline';
                        if (severity === 'critical' || severity === 'high') return 'destructive';
                        return 'secondary';
                      };
                      
                      return (
                        <div key={severity} className="flex items-center justify-between">
                          <span className="capitalize">{severity}</span>
                          <Badge variant={getBadgeVariant()}>
                            {count}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Usage Analytics */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Interactions</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.analytics.interactions}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Unique Users</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.analytics.unique_users}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${data.analytics.total_cost.toFixed(4)}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cost per Interaction</CardTitle>
                <TrendingDown className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${data.analytics.interactions > 0 ? (data.analytics.total_cost / data.analytics.interactions).toFixed(6) : '0.000000'}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Model Usage & Cost Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(data.analytics.model_usage).map(([model, usage]) => (
                  <div key={model} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium capitalize flex items-center gap-2">
                        {model === 'deepseek' && <Zap className="h-4 w-4 text-orange-600" />}
                        {model === 'openai' && <Server className="h-4 w-4 text-blue-600" />}
                        {model}
                      </h4>
                      <Badge variant="outline">${usage.cost.toFixed(4)}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Interactions</div>
                        <div className="font-medium">{usage.count}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Avg Cost</div>
                        <div className="font-medium">${usage.count > 0 ? (usage.cost / usage.count).toFixed(6) : '0.000000'}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-6">
          {/* System Metrics */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
                <MemoryStick className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatBytes(data.system.memory_usage.heapUsed)}</div>
                <p className="text-xs text-muted-foreground">
                  of {formatBytes(data.system.memory_usage.heapTotal)} allocated
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatUptime(data.system.uptime)}</div>
                <p className="text-xs text-muted-foreground">
                  Since last restart
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Node Version</CardTitle>
                <Cpu className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{data.system.version}</div>
                <p className="text-xs text-muted-foreground">
                  {data.system.platform}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Environment</CardTitle>
                <Settings className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold capitalize">{data.system.node_env}</div>
                <p className="text-xs text-muted-foreground">
                  Runtime environment
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Memory Usage Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Heap Used</span>
                    <span>{formatBytes(data.system.memory_usage.heapUsed)}</span>
                  </div>
                  <Progress 
                    value={(data.system.memory_usage.heapUsed / data.system.memory_usage.heapTotal) * 100} 
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>RSS (Resident Set Size)</span>
                    <span>{formatBytes(data.system.memory_usage.rss)}</span>
                  </div>
                  <Progress 
                    value={(data.system.memory_usage.rss / (data.system.memory_usage.rss * 1.5)) * 100} 
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>External</span>
                    <span>{formatBytes(data.system.memory_usage.external)}</span>
                  </div>
                  <Progress 
                    value={(data.system.memory_usage.external / data.system.memory_usage.rss) * 100} 
                    className="h-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
