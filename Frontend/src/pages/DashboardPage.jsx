import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  Users,
  Send,
  TrendingUp,
  AlertCircle,
  PlusCircle,
  ArrowRight,
} from 'lucide-react';
import assetService from '@/services/assetService';
import transferService from '@/services/transferService';
import assignmentService from '@/services/assignmentService';

export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalAssets: 0,
    activeTransfers: 0,
    activeAssignments: 0,
    lowStockAssets: 0,
  });
  const [recentTransfers, setRecentTransfers] = useState([]);
  const [recentAssignments, setRecentAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        setError('');

        // Fetch statistics
        const assetsResponse = await assetService.getAll({ limit: 1000 });
        const transfersResponse = await transferService.getAll({ limit: 5 });
        const assignmentsResponse = await assignmentService.getAll({ limit: 5 });

        const assets = assetsResponse.data || [];
        const transfers = transfersResponse.data || [];
        const assignments = assignmentsResponse.data || [];

        // Calculate stats
        const lowStockAssets = assets.filter((a) => a.quantity < 10).length;

        setStats({
          totalAssets: assets.length,
          activeTransfers: transfers.filter((t) => t.status === 'Pending').length,
          activeAssignments: assignments.filter((a) => a.status === 'Active')
            .length,
          lowStockAssets,
        });

        setRecentTransfers(transfers.slice(0, 5));
        setRecentAssignments(assignments.slice(0, 5));
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to load dashboard data');
        console.error('Dashboard data error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const statsCards = [
    {
      title: 'Total Assets',
      value: stats.totalAssets,
      icon: Package,
      color: 'bg-blue-100 dark:bg-blue-900',
      textColor: 'text-blue-600 dark:text-blue-400',
    },
    {
      title: 'Pending Transfers',
      value: stats.activeTransfers,
      icon: Send,
      color: 'bg-green-100 dark:bg-green-900',
      textColor: 'text-green-600 dark:text-green-400',
    },
    {
      title: 'Active Assignments',
      value: stats.activeAssignments,
      icon: Users,
      color: 'bg-purple-100 dark:bg-purple-900',
      textColor: 'text-purple-600 dark:text-purple-400',
    },
    {
      title: 'Low Stock Items',
      value: stats.lowStockAssets,
      icon: AlertCircle,
      color: 'bg-red-100 dark:bg-red-900',
      textColor: 'text-red-600 dark:text-red-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Welcome back, {user?.name}! You are logged in as {user?.role}
            {user?.base && ` at ${user.base}`}
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
          <div>
            <p className="font-medium">Error loading dashboard</p>
            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <div className={`rounded-lg ${stat.color} p-2`}>
                  <Icon className={`h-4 w-4 ${stat.textColor}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">
                  {stat.title.toLowerCase()}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions & Data Tabs */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => navigate('/assets')}
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Asset
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => navigate('/transfers')}
            >
              <Send className="mr-2 h-4 w-4" />
              Initiate Transfer
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => navigate('/assignments')}
            >
              <Users className="mr-2 h-4 w-4" />
              Create Assignment
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="transfers" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="transfers">Transfers</TabsTrigger>
                  <TabsTrigger value="assignments">Assignments</TabsTrigger>
                </TabsList>

                {/* Transfers Tab */}
                <TabsContent value="transfers" className="space-y-3 pt-4">
                  {recentTransfers.length > 0 ? (
                    recentTransfers.map((transfer) => (
                      <div
                        key={transfer._id}
                        className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-medium">Transfer #{transfer._id?.slice(-6)}</p>
                          <p className="text-sm text-muted-foreground">
                            {transfer.fromBase} <ArrowRight className="inline h-3 w-3" />{' '}
                            {transfer.toBase}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            transfer.status === 'Completed'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : transfer.status === 'Pending'
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          }`}
                        >
                          {transfer.status}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-sm text-muted-foreground py-6">
                      No recent transfers
                    </p>
                  )}
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate('/transfers')}
                  >
                    View All Transfers
                  </Button>
                </TabsContent>

                {/* Assignments Tab */}
                <TabsContent value="assignments" className="space-y-3 pt-4">
                  {recentAssignments.length > 0 ? (
                    recentAssignments.map((assignment) => (
                      <div
                        key={assignment._id}
                        className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-medium">
                            {assignment.assignedTo}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {assignment.assetName} x{assignment.quantity}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            assignment.status === 'Active'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                          }`}
                        >
                          {assignment.status}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-sm text-muted-foreground py-6">
                      No recent assignments
                    </p>
                  )}
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate('/assignments')}
                  >
                    View All Assignments
                  </Button>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
