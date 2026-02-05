import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

interface ExportButtonProps<T extends object> {
  data: T[];
  filename: string;
  disabled?: boolean;
}

export function ExportButton<T extends object>({ data, filename, disabled }: ExportButtonProps<T>) {
  const handleExport = () => {
    if (data.length === 0) return;

    const headers = Object.keys(data[0] as object);
    const csvContent = [
      headers.join(','),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = (row as Record<string, unknown>)[header];
            const stringValue = value === null || value === undefined ? '' : String(value);
            if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
              return `"${stringValue.replace(/"/g, '""')}"`;
            }
            return stringValue;
          })
          .join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <Button onClick={handleExport} variant="outline" disabled={disabled || data.length === 0}>
      <Download className="mr-2 h-4 w-4" />
      Export CSV
    </Button>
  );
}
