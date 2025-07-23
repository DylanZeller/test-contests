'use client';

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, AlertTriangle } from 'lucide-react';
import { useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { useUser } from '@clerk/nextjs';

export default function AdminSetupPage() {
  const { user: convexUser } = useCurrentUser();
  const { user: clerkUser } = useUser();
  const makePlatformAdmin = useMutation(api.users.makePlatformAdmin);

  const handleMakePlatformAdmin = async () => {
    if (!clerkUser?.id) return;
    
    try {
      await makePlatformAdmin({ clerkId: clerkUser.id });
      window.location.reload(); // Refresh to update user role
    } catch (error) {
      console.error('Failed to make user platform admin:', error);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Platform Setup</h1>
          <p className="text-gray-600">Configure your platform admin access</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Admin Access Setup
            </CardTitle>
            <CardDescription>
              Grant yourself platform administrator privileges to manage the contests platform
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-yellow-800">Development Setup Only</h3>
                  <p className="text-sm text-yellow-700 mt-1">
                    This setup page should only be used during development. In production, 
                    platform admin roles should be assigned through secure processes.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700">Current Role:</p>
                <p className="text-lg capitalize text-gray-900">
                  {convexUser?.role?.replace('_', ' ') || 'Loading...'}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700">User Email:</p>
                <p className="text-lg text-gray-900">
                  {clerkUser?.emailAddresses[0]?.emailAddress || 'Loading...'}
                </p>
              </div>
            </div>

            {convexUser?.role !== 'platform_admin' ? (
              <div className="pt-4">
                <Button 
                  onClick={handleMakePlatformAdmin}
                  className="w-full"
                  size="lg"
                >
                  <Shield className="mr-2 h-4 w-4" />
                  Grant Platform Admin Access
                </Button>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  This will give you full administrative privileges over the platform
                </p>
              </div>
            ) : (
              <div className="pt-4 text-center">
                <div className="inline-flex items-center px-4 py-2 bg-green-100 text-green-800 rounded-lg">
                  <Shield className="mr-2 h-4 w-4" />
                  You already have Platform Admin access
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  You can now access all administrative features
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {convexUser?.role === 'platform_admin' && (
          <Card>
            <CardHeader>
              <CardTitle>Next Steps</CardTitle>
              <CardDescription>Now that you have admin access, here's what you can do</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-3">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Create Companies</p>
                    <p className="text-sm text-gray-600">Add companies that will host contests</p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <a href="/admin/companies/new">Create</a>
                  </Button>
                </div>
                
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">Manage Users</p>
                    <p className="text-sm text-gray-600">View and manage all platform users</p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <a href="/admin/users">Manage</a>
                  </Button>
                </div>
                
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">View Dashboard</p>
                    <p className="text-sm text-gray-600">Access your admin dashboard</p>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <a href="/dashboard">Dashboard</a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}