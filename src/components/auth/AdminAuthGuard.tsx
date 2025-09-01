import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { User } from '@supabase/supabase-js';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { validateAdminAccess } from '@/utils/adminAccess';

interface AdminAuthGuardProps {
  children: React.ReactNode;
}

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('AdminAuthGuard: Starting auth check');
    checkAuth();
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('AdminAuthGuard: Auth state changed', { event, session: !!session });
      
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setIsAdmin(false);
        setLoading(false);
        return;
      }
      
      if (session?.user) {
        setUser(session.user);
        await checkAdminAccess(session.user.id);
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAuth = async () => {
    try {
      console.log('AdminAuthGuard: Checking initial auth state');
      
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      console.log('AdminAuthGuard: Session check result', { session: !!session, error: sessionError });
      
      if (sessionError) {
        console.error('AdminAuthGuard: Session error:', sessionError);
        setUser(null);
        setIsAdmin(false);
        setLoading(false);
        return;
      }
      
      if (session?.user) {
        console.log('AdminAuthGuard: User found in session:', session.user.id);
        setUser(session.user);
        await checkAdminAccess(session.user.id);
      } else {
        console.log('AdminAuthGuard: No user in session');
        setUser(null);
        setIsAdmin(false);
      }
    } catch (error) {
      console.error('AdminAuthGuard: Auth check error:', error);
      setUser(null);
      setIsAdmin(false);
    } finally {
      setLoading(false);
    }
  };

  const checkAdminAccess = async (userId: string) => {
    try {
      console.log("AdminAuthGuard: Validating admin access for user:", userId);
      
      const result = await validateAdminAccess(userId);
      
      console.log("AdminAuthGuard: Admin validation result:", result);
      
      setIsAdmin(result.isAdmin);
      
      if (result.error) {
        console.error('AdminAuthGuard: Admin validation error:', result.error);
      }
    } catch (error) {
      console.error('AdminAuthGuard: Admin access check error:', error);
      setIsAdmin(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <LoadingSpinner />
          <p className="text-gray-600">Checking admin privileges...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    console.log("AdminAuthGuard: No user found, redirecting to admin login");
    return <Navigate to="/entrada-admin" replace />;
  }

  if (!isAdmin) {
    console.log("AdminAuthGuard: User is not admin, showing access denied");
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-4">You don't have admin privileges to access this panel.</p>
          <p className="text-sm text-gray-500">User ID: {user.id}</p>
          <p className="text-sm text-gray-500">Email: {user.email}</p>
          <button 
            onClick={() => window.location.href = '/entrada-admin'} 
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Admin Login
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}