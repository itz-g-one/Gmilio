import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DataTable } from '@/components/admin/DataTable';
import { ExportButton } from '@/components/admin/ExportButton';
import { format } from 'date-fns';

interface Signup {
  id: string;
  email: string;
  created_at: string;
}

const AdminSignups = () => {
  const [signups, setSignups] = useState<Signup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSignups = async () => {
      try {
        const { data, error } = await supabase
          .from('beta_signups')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setSignups(data ?? []);
      } catch (error) {
        console.error('Error fetching signups:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSignups();
  }, []);

  const columns = [
    {
      key: 'email' as keyof Signup,
      header: 'Email',
      sortable: true,
    },
    {
      key: 'created_at' as keyof Signup,
      header: 'Signed Up',
      sortable: true,
      render: (value: Signup[keyof Signup]) =>
        format(new Date(value as string), 'MMM d, yyyy h:mm a'),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Beta Signups</h1>
        <ExportButton
          data={signups}
          filename="beta-signups"
          disabled={loading}
        />
      </div>

      <DataTable
        data={signups}
        columns={columns}
        searchKey="email"
        searchPlaceholder="Search by email..."
        loading={loading}
      />
    </div>
  );
};

export default AdminSignups;
