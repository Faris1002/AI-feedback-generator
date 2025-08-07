import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/components/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { BarChart3, FileText, Plus, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface DashboardStats {
  totalFeedback: number;
  avgSentiment: number;
  topIssues: Array<{ name: string; count: number }>;
  recentAnalyses: number;
}

const Dashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    } else if (user) {
      loadDashboardStats();
    }
  }, [user, loading, navigate]);

  const loadDashboardStats = async () => {
    try {
      setLoadingStats(true);

      // Get total feedback count
      const { count: totalFeedback } = await supabase
        .from('feedback')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user?.id);

      // Get recent analyses with sentiment data
      const { data: analyses } = await supabase
        .from('feedback_analyses')
        .select(`
          sentiment_score,
          sentiment_label,
          issue_tags,
          created_at,
          feedback!inner(user_id)
        `)
        .eq('feedback.user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(50);

      // Calculate average sentiment
      const avgSentiment = analyses?.length 
        ? analyses.reduce((sum, a) => sum + (a.sentiment_score || 0), 0) / analyses.length
        : 0;

      // Get top issues
      const allTags = analyses?.flatMap(a => a.issue_tags || []) || [];
      const tagCounts = allTags.reduce((acc, tag) => {
        acc[tag] = (acc[tag] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const topIssues = Object.entries(tagCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([name, count]) => ({ name, count }));

      setStats({
        totalFeedback: totalFeedback || 0,
        avgSentiment,
        topIssues,
        recentAnalyses: analyses?.length || 0
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const sentimentColor = (score: number) => {
    if (score > 0.2) return 'text-success';
    if (score < -0.2) return 'text-destructive';
    return 'text-warning';
  };

  const sentimentData = [
    { name: 'Positive', value: stats?.recentAnalyses ? Math.round((stats.avgSentiment + 1) * 50) : 0 },
    { name: 'Neutral', value: 20 },
    { name: 'Negative', value: stats?.recentAnalyses ? Math.round((1 - stats.avgSentiment) * 30) : 0 },
  ];

  const COLORS = ['hsl(var(--success))', 'hsl(var(--warning))', 'hsl(var(--destructive))'];

  if (loading || loadingStats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your feedback analysis</p>
        </div>
        <Button onClick={() => navigate('/analyze')} className="shadow-primary">
          <Plus className="mr-2 h-4 w-4" />
          Analyze New Feedback
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Feedback</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalFeedback || 0}</div>
            <p className="text-xs text-muted-foreground">
              Pieces of feedback analyzed
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Sentiment</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${sentimentColor(stats?.avgSentiment || 0)}`}>
              {stats?.avgSentiment ? (stats.avgSentiment > 0 ? '+' : '') + stats.avgSentiment.toFixed(2) : '0.00'}
            </div>
            <p className="text-xs text-muted-foreground">
              Overall customer sentiment
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Analyses</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.recentAnalyses || 0}</div>
            <p className="text-xs text-muted-foreground">
              In the last 50 entries
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Issue</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.topIssues?.[0]?.name || 'None'}
            </div>
            <p className="text-xs text-muted-foreground">
              Most common complaint
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Top Issues</CardTitle>
            <CardDescription>Most frequently mentioned problems</CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.topIssues && stats.topIssues.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.topIssues}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(var(--primary))" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available. Analyze some feedback to see insights!
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Sentiment Distribution</CardTitle>
            <CardDescription>Breakdown of customer sentiment</CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.recentAnalyses ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={sentimentData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {sentimentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No data available. Analyze some feedback to see insights!
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks to get you started</CardDescription>
        </CardHeader>
        <CardContent className="flex gap-4">
          <Button onClick={() => navigate('/analyze')} variant="hero">
            <FileText className="mr-2 h-4 w-4" />
            Analyze Feedback
          </Button>
          <Button onClick={() => navigate('/saved')} variant="outline">
            <BarChart3 className="mr-2 h-4 w-4" />
            View Saved Analyses
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;