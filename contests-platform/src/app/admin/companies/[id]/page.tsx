'use client';

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Building, Calendar, Globe, Palette, Users, Trophy, Settings } from 'lucide-react';
import Link from 'next/link';
import { useQuery } from 'convex/react';
import { api } from '../../../../../convex/_generated/api';
import { Id } from '../../../../../convex/_generated/dataModel';

interface CompanyDetailPageProps {
  params: {
    id: string;
  };
}

export default function CompanyDetailPage({ params }: CompanyDetailPageProps) {
  const { user } = useCurrentUser();
  const companyId = params.id as Id<'companies'>;
  
  const company = useQuery(api.companies.getCompanyById, { companyId });
  const companyContests = useQuery(api.contests.getContestsByCompany, { companyId });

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

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const contestStats = companyContests ? {
    total: companyContests.length,
    active: companyContests.filter(c => c.status === 'active').length,
    draft: companyContests.filter(c => c.status === 'draft').length,
    completed: companyContests.filter(c => c.status === 'completed').length,
  } : { total: 0, active: 0, draft: 0, completed: 0 };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/companies">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Companies
              </Button>
            </Link>
          </div>
          <div className="flex gap-2">
            <Link href={`/admin/companies/${company._id}/edit`}>
              <Button variant="outline">
                <Settings className="mr-2 h-4 w-4" />
                Edit Company
              </Button>
            </Link>
          </div>
        </div>

        {/* Company Header */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-6">
              <div 
                className="w-20 h-20 rounded-xl flex items-center justify-center text-white text-2xl font-bold flex-shrink-0"
                style={{ backgroundColor: company.primaryColor }}
              >
                {company.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{company.name}</h1>
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    company.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {company.isActive ? 'Active' : 'Inactive'}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-gray-600">
                  <div className="flex items-center gap-1">
                    <Globe className="h-4 w-4" />
                    <code className="text-sm">/{company.slug}</code>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm">Created {formatDate(company.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Contests</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{contestStats.total}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Contests</CardTitle>
              <Trophy className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{contestStats.active}</div>
              <p className="text-xs text-muted-foreground">Currently running</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Draft Contests</CardTitle>
              <Trophy className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{contestStats.draft}</div>
              <p className="text-xs text-muted-foreground">Not yet started</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <Trophy className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{contestStats.completed}</div>
              <p className="text-xs text-muted-foreground">Finished contests</p>
            </CardContent>
          </Card>
        </div>

        {/* Company Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Company Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500">Company Name</p>
                <p className="text-lg text-gray-900">{company.name}</p>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-500">URL Slug</p>
                <div className="flex items-center gap-2">
                  <code className="text-sm bg-gray-100 px-2 py-1 rounded">/{company.slug}</code>
                  <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                    Copy URL
                  </Button>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Primary Color</p>
                <div className="flex items-center gap-3">
                  <div 
                    className="w-8 h-8 rounded-lg border"
                    style={{ backgroundColor: company.primaryColor }}
                  />
                  <code className="text-sm font-mono">{company.primaryColor}</code>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Status</p>
                <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  company.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {company.isActive ? 'Active' : 'Inactive'}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Created</p>
                <p className="text-sm text-gray-900">{formatDate(company.createdAt)}</p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-500">Last Updated</p>
                <p className="text-sm text-gray-900">{formatDate(company.updatedAt)}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Recent Contests
              </CardTitle>
              <CardDescription>Latest contests created by this company</CardDescription>
            </CardHeader>
            <CardContent>
              {companyContests && companyContests.length > 0 ? (
                <div className="space-y-3">
                  {companyContests.slice(0, 5).reverse().map((contest) => (
                    <div key={contest._id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                      <div>
                        <p className="font-medium text-gray-900">{contest.name}</p>
                        <p className="text-xs text-gray-500">
                          {formatDate(contest.createdAt)}
                        </p>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        contest.status === 'active' ? 'bg-green-100 text-green-800' :
                        contest.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                        contest.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {contest.status}
                      </div>
                    </div>
                  ))}
                  {companyContests.length > 5 && (
                    <div className="text-center pt-2">
                      <Button variant="ghost" size="sm">
                        View all {companyContests.length} contests
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Trophy className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No contests created yet</p>
                  <p className="text-sm">This company hasn't created any contests</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative actions for this company</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Link href={`/admin/companies/${company._id}/edit`}>
                <Button variant="outline" className="w-full justify-start">
                  <Settings className="mr-2 h-4 w-4" />
                  Edit Company
                </Button>
              </Link>
              
              <Link href={`/admin/companies/${company._id}/users`}>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="mr-2 h-4 w-4" />
                  Manage Users
                </Button>
              </Link>
              
              <Link href={`/admin/companies/${company._id}/contests`}>
                <Button variant="outline" className="w-full justify-start">
                  <Trophy className="mr-2 h-4 w-4" />
                  Manage Contests
                </Button>
              </Link>
              
              <Button variant="outline" className="w-full justify-start">
                <Palette className="mr-2 h-4 w-4" />
                Branding Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}