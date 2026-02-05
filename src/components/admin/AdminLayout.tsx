import { Outlet } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AdminSidebar } from './AdminSidebar';
import { RequireAdmin } from '@/components/auth';

/**
 * AdminLayout Component
 * 
 * Protected layout wrapper for all admin pages.
 * Uses RequireAdmin for denial-by-default authorization.
 */
export const AdminLayout = () => {
  return (
    <RequireAdmin>
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <AdminSidebar />
          <main className="flex-1 flex flex-col">
            <header className="h-14 border-b flex items-center px-4 bg-background">
              <SidebarTrigger />
            </header>
            <div className="flex-1 p-6 overflow-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </SidebarProvider>
    </RequireAdmin>
  );
};

