'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Building, Palette, Loader2, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../../../convex/_generated/api';
import { Id } from '../../../../../../convex/_generated/dataModel';
import { useRouter } from 'next/navigation';

interface EditCompanyPageProps {
  params: {
    id: string;
  };
}

export default function EditCompanyPage({ params }: EditCompanyPageProps) {
  const { user } = useCurrentUser();
  const router = useRouter();
  const companyId = params.id as Id<'companies'>;
  
  const company = useQuery(api.companies.getCompanyById, { companyId });
  const updateCompany = useMutation(api.companies.updateCompany);
  const deactivateCompany = useMutation(api.companies.deactivateCompany);
  
  const [formData, setFormData] = useState({
    name: '',
    primaryColor: '#3b82f6',
    isActive: true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [error, setError] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  // Redirect if not platform admin
  if (user?.role !== 'platform_admin') {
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
    if (company) {
      const newFormData = {
        name: company.name,
        primaryColor: company.primaryColor || '#3b82f6',
        isActive: company.isActive,
      };
      setFormData(newFormData);
    }
  }, [company]);

  // Check for changes
  useEffect(() => {
    if (company) {
      const hasChanges = 
        formData.name !== company.name ||
        formData.primaryColor !== (company.primaryColor || '#3b82f6') ||
        formData.isActive !== company.isActive;
      setHasChanges(hasChanges);
    }
  }, [formData, company]);

  if (company === undefined) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center min-h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </AppLayout>
    );
  }

  if (company === null) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Company Not Found</h1>
          <p className="text-gray-600 mb-4">The company you're looking for doesn't exist.</p>
          <Link href="/admin/companies">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Companies
            </Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    // Validation
    if (!formData.name.trim()) {
      setError('Company name is required');
      setIsSubmitting(false);
      return;
    }

    try {
      await updateCompany({
        companyId,
        name: formData.name.trim(),
        primaryColor: formData.primaryColor,
        isActive: formData.isActive,
      });

      router.push(`/admin/companies/${companyId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update company');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivate = async () => {
    if (!confirm('Are you sure you want to deactivate this company? This will prevent them from creating new contests.')) {
      return;
    }

    setIsDeactivating(true);
    try {
      await deactivateCompany({ companyId });
      router.push('/admin/companies');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to deactivate company');
    } finally {
      setIsDeactivating(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href={`/admin/companies/${companyId}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Company
            </Button>
          </Link>
        </div>

        <div>
          <h1 className="text-3xl font-bold text-gray-900">Edit Company</h1>
          <p className="text-gray-600">Update company information and settings</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Company Information
              </CardTitle>
              <CardDescription>
                Basic information about the company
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
                  The display name for the company
                </p>
              </div>

              <div className="space-y-2">
                <Label>Company Slug</Label>
                <div className="flex items-center">
                  <span className="text-gray-500 text-sm mr-2">contestsplatform.com/</span>
                  <div className="px-3 py-2 bg-gray-50 border rounded-md text-gray-700 text-base">
                    {company.slug}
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
                  This color will be used for the company's contest pages and branding
                </p>
              </div>

              <div className="space-y-2">
                <Label>Company Status</Label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={() => setFormData(prev => ({ ...prev, isActive: true }))}
                      disabled={isSubmitting}
                      className="text-green-600"
                    />
                    <span className="text-sm">Active</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="isActive"
                      checked={!formData.isActive}
                      onChange={() => setFormData(prev => ({ ...prev, isActive: false }))}
                      disabled={isSubmitting}
                      className="text-red-600"
                    />
                    <span className="text-sm">Inactive</span>
                  </label>
                </div>
                <p className="text-sm text-gray-500">
                  Inactive companies cannot create new contests or access the platform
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
                      <div className="flex items-center gap-2">
                        <p className="text-sm text-gray-500">
                          /{company.slug}
                        </p>
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                          formData.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {formData.isActive ? 'Active' : 'Inactive'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={isSubmitting || !hasChanges || !formData.name.trim()}
                  className="flex-1"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Building className="mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => router.push(`/admin/companies/${companyId}`)}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>

        {/* Danger Zone */}
        {company.isActive && (
          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="h-5 w-5" />
                Danger Zone
              </CardTitle>
              <CardDescription>
                Irreversible and destructive actions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Deactivate Company</p>
                  <p className="text-sm text-gray-600">
                    This will prevent the company from accessing the platform and creating contests.
                  </p>
                </div>
                <Button
                  variant="destructive"
                  onClick={handleDeactivate}
                  disabled={isDeactivating || isSubmitting}
                >
                  {isDeactivating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Deactivating...
                    </>
                  ) : (
                    'Deactivate'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}