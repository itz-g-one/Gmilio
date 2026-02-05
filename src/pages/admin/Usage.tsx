import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DataTable } from '@/components/admin/DataTable';
import { ExportButton } from '@/components/admin/ExportButton';
import { StatCard } from '@/components/admin/StatCard';
import { format } from 'date-fns';
import { BarChart3, Users, TrendingUp } from 'lucide-react';

interface UsageRecord {
  id: string;
  client_id: string;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

const AdminUsage = () => {
  const [usage, setUsage] = useState<UsageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalGenerations: 0,
    avgPerUser: 0,
  });

  useEffect(() => {
    const fetchUsage = async () => {
      try {
        const { data, error } = await supabase
          .from('email_usage')
          .select('*')
          .order('usage_count', { ascending: false });

        if (error) throw error;

        const usageData = data ?? [];
        setUsage(usageData);

        const totalGenerations = usageData.reduce((sum, row) => sum + row.usage_count, 0);
        const totalUsers = usageData.length;

        setStats({
          totalUsers,
          totalGenerations,
          avgPerUser: totalUsers > 0 ? Math.round(totalGenerations / totalUsers * 10) / 10 : 0,
        });
      } catch (error) {
        console.error('Error fetching usage:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsage();
  }, []);

  const columns = [
    {
      key: 'client_id' as keyof UsageRecord,
      header: 'Client ID',
      render: (value: UsageRecord[keyof UsageRecord]) => (
        <code className="text-xs bg-muted px-2 py-1 rounded">
          {(value as string).substring(0, 12)}...
        </code>
      ),
    },
    {
      key: 'usage_count' as keyof UsageRecord,
      header: 'Generations',
      sortable: true,
    },
    {
      key: 'created_at' as keyof UsageRecord,
      header: 'First Used',
      sortable: true,
      render: (value: UsageRecord[keyof UsageRecord]) =>
        format(new Date(value as string), 'MMM d, yyyy'),
    },
    {
      key: 'updated_at' as keyof UsageRecord,
      header: 'Last Used',
      sortable: true,
      render: (value: UsageRecord[keyof UsageRecord]) =>
        format(new Date(value as string), 'MMM d, yyyy h:mm a'),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Usage Statistics</h1>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Unique Users"
          value={stats.totalUsers}
          icon={Users}
          loading={loading}
          description="Distinct clients"
        />
        <StatCard
          title="Total Generations"
          value={stats.totalGenerations}
          icon={BarChart3}
          loading={loading}
          description="Email replies generated"
        />
        <StatCard
          title="Avg per User"
          value={stats.avgPerUser}
          icon={TrendingUp}
          loading={loading}
          description="Generations per user"
        />
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Usage by Client</h2>
        <ExportButton
          data={usage}
          filename="email-usage"
          disabled={loading}
        />
      </div>

      <DataTable
        data={usage}
        columns={columns}
        searchKey="client_id"
        searchPlaceholder="Search by client ID..."
        loading={loading}
      />
    </div>
  );
};

export default AdminUsage;
