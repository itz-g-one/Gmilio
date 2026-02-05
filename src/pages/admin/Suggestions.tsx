import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { DataTable } from '@/components/admin/DataTable';
import { ExportButton } from '@/components/admin/ExportButton';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';

interface Suggestion {
  id: string;
  suggestion: string;
  email: string | null;
  source: string | null;
  created_at: string;
}

const AdminSuggestions = () => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const { data, error } = await supabase
          .from('suggestions')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setSuggestions(data ?? []);
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, []);

  const columns = [
    {
      key: 'suggestion' as keyof Suggestion,
      header: 'Suggestion',
      render: (value: Suggestion[keyof Suggestion]) => (
        <div className="max-w-md truncate" title={value as string}>
          {value as string}
        </div>
      ),
    },
    {
      key: 'email' as keyof Suggestion,
      header: 'Email',
      sortable: true,
      render: (value: Suggestion[keyof Suggestion]) => (value as string) || 'Anonymous',
    },
    {
      key: 'source' as keyof Suggestion,
      header: 'Source',
      sortable: true,
      render: (value: Suggestion[keyof Suggestion]) => (
        <Badge variant="outline">{(value as string) || 'general'}</Badge>
      ),
    },
    {
      key: 'created_at' as keyof Suggestion,
      header: 'Date',
      sortable: true,
      render: (value: Suggestion[keyof Suggestion]) =>
        format(new Date(value as string), 'MMM d, yyyy h:mm a'),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Suggestions</h1>
        <ExportButton
          data={suggestions}
          filename="suggestions"
          disabled={loading}
        />
      </div>

      <DataTable
        data={suggestions}
        columns={columns}
        searchKey="suggestion"
        searchPlaceholder="Search suggestions..."
        loading={loading}
      />
    </div>
  );
};

export default AdminSuggestions;
