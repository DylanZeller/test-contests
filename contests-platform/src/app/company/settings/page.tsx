'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building, Palette, Loader2, Save } from 'lucide-react';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';

export default function CompanySettingsPage() {
  const { user } = useCurrentUser();
  
  const myCompany = useQuery(
    api.companies.getCompanyById,
    user?.companyId ? { companyId: user.companyId } : "skip"
  );
  const updateCompany = useMutation(api.companies.updateCompany);
  
  const [formData, setFormData] = useState({
    name: '',
    primaryColor: '#3b82f6',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  // Redirect if not company admin
  if (user?.role !== 'company_admin') {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </AppLayout>
    );
  }

  // Initialize form data when company loads
  useEffect(() => {
    if (myCompany) {
      const newFormData = {
        name: myCompany.name,
        primaryColor: myCompany.primaryColor || '#3b82f6',
      };
      setFormData(newFormData);
    }
  }, [myCompany]);

  // Check for changes
  useEffect(() => {
    if (myCompany) {
      const hasChanges = 
        formData.name !== myCompany.name ||
        formData.primaryColor !== (myCompany.primaryColor || '#3b82f6');
      setHasChanges(hasChanges);
    }
  }, [formData, myCompany]);

  if (myCompany === undefined) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center min-h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </AppLayout>
    );
  }

  if (myCompany === null) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Company Not Found</h1>
          <p className="text-gray-600">Your company information could not be found.</p>
        </div>
      </AppLayout>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');

    // Validation
    if (!formData.name.trim()) {
      setError('Company name is required');
      setIsSubmitting(false);
      return;
    }

    try {
      await updateCompany({
        companyId: myCompany._id,
        name: formData.name.trim(),
        primaryColor: formData.primaryColor,
      });

      setSuccess('Company settings updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update company settings');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
            style={{ backgroundColor: formData.primaryColor }}
          >
            {formData.name ? formData.name.charAt(0).toUpperCase() : myCompany.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Company Settings</h1>
            <p className="text-gray-600">Manage your company information and preferences</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Settings Form */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleSubmit}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    Company Information
                  </CardTitle>
                  <CardDescription>
                    Update your company's basic information and branding
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Company Name</Label>
                    <Input
                      id="name"
                      placeholder="e.g. Acme Corporation"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      disabled={isSubmitting}
                      className="text-base"
                    />
                    <p className="text-sm text-gray-500">
                      The display name for your company
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Company Slug</Label>
                    <div className="flex items-center">
                      <span className="text-gray-500 text-sm mr-2">contestsplatform.com/</span>
                      <div className="px-3 py-2 bg-gray-50 border rounded-md text-gray-700 text-base">
                        {myCompany.slug}
                      </div>
                    </div>
                    <p className="text-sm text-gray-500">
                      Company slug cannot be changed after creation
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="primaryColor" className="flex items-center gap-2">
                      <Palette className="h-4 w-4" />
                      Primary Color
                    </Label>
                    <div className="flex items-center gap-3">
                      <Input
                        id="primaryColor"
                        type="color"
                        value={formData.primaryColor}
                        onChange={(e) => setFormData(prev => ({ ...prev, primaryColor: e.target.value }))}
                        disabled={isSubmitting}
                        className="w-16 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        placeholder="#3b82f6"
                        value={formData.primaryColor}
                        onChange={(e) => setFormData(prev => ({ ...prev, primaryColor: e.target.value }))}
                        disabled={isSubmitting}
                        className="font-mono text-sm"
                      />
                    </div>
                    <p className="text-sm text-gray-500">
                      This color will be used for your company's contest pages and branding
                    </p>
                  </div>

                  {/* Preview */}
                  <div className="space-y-2">
                    <Label>Preview</Label>
                    <div className="border rounded-lg p-4 bg-gray-50">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
                          style={{ backgroundColor: formData.primaryColor }}
                        >
                          {formData.name ? formData.name.charAt(0).toUpperCase() : '?'}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">
                            {formData.name || 'Company Name'}
                          </p>
                          <p className="text-sm text-gray-500">
                            /{myCompany.slug}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <p className="text-red-700 text-sm">{error}</p>
                    </div>
                  )}

                  {success && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-green-700 text-sm">{success}</p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="submit"
                      disabled={isSubmitting || !hasChanges || !formData.name.trim()}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save Changes
                        </>
                      )}
                    </Button>
                    {hasChanges && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmitting}
                        onClick={() => {
                          setFormData({
                            name: myCompany.name,
                            primaryColor: myCompany.primaryColor || '#3b82f6',
                          });
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </form>
          </div>

          {/* Company Info Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Company Details</CardTitle>
                <CardDescription>Current company information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Status</p>
                  <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    myCompany.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {myCompany.isActive ? 'Active' : 'Inactive'}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">Created</p>
                  <p className="text-sm text-gray-900">{formatDate(myCompany.createdAt)}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">Last Updated</p>
                  <p className="text-sm text-gray-900">{formatDate(myCompany.updatedAt)}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common company management tasks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start" asChild>
                  <a href="/company/contests">
                    <Building className="mr-2 h-4 w-4" />
                    Manage Contests
                  </a>
                </Button>
                
                <Button variant="outline" className="w-full justify-start" asChild>
                  <a href="/company/users">
                    <Building className="mr-2 h-4 w-4" />
                    Manage Users
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}