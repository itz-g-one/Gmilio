import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { StatCard } from '@/components/admin/StatCard';
import { Users, MessageSquare, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { format } from 'date-fns';

interface RecentActivity {
  type: 'signup' | 'suggestion';
  email?: string;
  date: string;
  preview?: string;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    signups: 0,
    suggestions: 0,
    totalUsage: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch counts
        const [signupsRes, suggestionsRes, usageRes] = await Promise.all([
          supabase.from('beta_signups').select('*', { count: 'exact', head: true }),
          supabase.from('suggestions').select('*', { count: 'exact', head: true }),
          supabase.from('email_usage').select('usage_count'),
        ]);

        const totalUsage = usageRes.data?.reduce((sum, row) => sum + row.usage_count, 0) ?? 0;

        setStats({
          signups: signupsRes.count ?? 0,
          suggestions: suggestionsRes.count ?? 0,
          totalUsage,
        });

        // Fetch recent activity
        const [recentSignups, recentSuggestions] = await Promise.all([
          supabase
            .from('beta_signups')
            .select('email, created_at')
            .order('created_at', { ascending: false })
            .limit(5),
          supabase
            .from('suggestions')
            .select('email, suggestion, created_at')
            .order('created_at', { ascending: false })
            .limit(5),
        ]);

        const activities: RecentActivity[] = [
          ...(recentSignups.data?.map((s) => ({
            type: 'signup' as const,
            email: s.email,
            date: s.created_at,
          })) ?? []),
          ...(recentSuggestions.data?.map((s) => ({
            type: 'suggestion' as const,
            email: s.email ?? undefined,
            date: s.created_at,
            preview: s.suggestion.substring(0, 50) + (s.suggestion.length > 50 ? '...' : ''),
          })) ?? []),
        ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);

        setRecentActivity(activities);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Total Beta Signups"
          value={stats.signups}
          icon={Users}
          loading={loading}
          description="Total email signups"
        />
        <StatCard
          title="Total Suggestions"
          value={stats.suggestions}
          icon={MessageSquare}
          loading={loading}
          description="User feedback received"
        />
        <StatCard
          title="Total Email Generations"
          value={stats.totalUsage}
          icon={BarChart3}
          loading={loading}
          description="Across all users"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 animate-pulse bg-muted rounded" />
              ))}
            </div>
          ) : recentActivity.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No recent activity</p>
          ) : (
            <div className="space-y-2">
              {recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {activity.type === 'signup' ? (
                      <Users className="h-4 w-4 text-primary" />
                    ) : (
                      <MessageSquare className="h-4 w-4 text-primary" />
                    )}
                    <div>
                      <p className="text-sm font-medium">
                        {activity.type === 'signup' ? 'New Signup' : 'New Suggestion'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {activity.email ?? 'Anonymous'}
                        {activity.preview && ` - "${activity.preview}"`}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(activity.date), 'MMM d, h:mm a')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
