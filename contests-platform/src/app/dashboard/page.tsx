'use client';

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Users, Plus, Activity, Building } from 'lucide-react';
import Link from 'next/link';
import { useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';

export default function DashboardPage() {
  const { user } = useCurrentUser();
  
  // Get platform stats for Platform Admin
  const companyStats = useQuery(api.companies.getCompanyStats);
  const contestStats = useQuery(api.contests.getContestStats);
  const userStats = useQuery(api.contests.getUserStats);
  const companies = useQuery(api.companies.getAllCompanies);
  
  // Get company-specific stats for Company Admin
  const myCompany = useQuery(
    api.companies.getCompanyById,
    user?.companyId ? { companyId: user.companyId } : "skip"
  );
  const myCompanyContestStats = useQuery(
    api.contests.getCompanyContestStats,
    user?.companyId ? { companyId: user.companyId } : "skip"
  );
  const myCompanyUserStats = useQuery(
    api.users.getCompanyUserStats,
    user?.companyId ? { companyId: user.companyId } : "skip"
  );
  const myCompanyContests = useQuery(
    api.contests.getContestsByCompany,
    user?.companyId ? { companyId: user.companyId } : "skip"
  );

  const getDashboardContent = () => {
    if (user?.role === 'platform_admin') {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Platform Admin Dashboard</h1>
            <p className="text-gray-600">Manage companies, users, and oversee all contests</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Companies</CardTitle>
                <Building className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{companyStats?.totalCompanies || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {companyStats?.activeCompanies || 0} active
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userStats?.totalUsers || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {userStats?.activeUsers || 0} active
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Contests</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{contestStats?.activeContests || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {contestStats?.totalContests || 0} total
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Platform Activity</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(companyStats?.totalCompanies || 0) > 0 ? 'Active' : 'Starting'}
                </div>
                <p className="text-xs text-muted-foreground">
                  {(companyStats?.totalCompanies || 0) === 0 ? 'Create first company' : 'Companies using platform'}
                </p>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common administrative tasks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link href="/admin/companies/new">
                  <Button className="w-full justify-start">
                    <Plus className="mr-2 h-4 w-4" />
                    Create New Company
                  </Button>
                </Link>
                <Link href="/admin/companies">
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="mr-2 h-4 w-4" />
                    Manage Companies
                  </Button>
                </Link>
                <Link href="/admin/users">
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="mr-2 h-4 w-4" />
                    Manage Users
                  </Button>
                </Link>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Recent Companies</CardTitle>
                <CardDescription>Latest companies added to the platform</CardDescription>
              </CardHeader>
              <CardContent>
                {companies && companies.length > 0 ? (
                  <div className="space-y-3">
                    {companies.slice(0, 5).reverse().map((company) => (
                      <div key={company._id} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Building className="h-4 w-4 text-gray-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{company.name}</p>
                            <p className="text-xs text-gray-500">/{company.slug}</p>
                          </div>
                        </div>
                        <div className={`px-2 py-1 rounded-full text-xs ${
                          company.isActive 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {company.isActive ? 'Active' : 'Inactive'}
                        </div>
                      </div>
                    ))}
                    {companies.length > 5 && (
                      <div className="text-center pt-2">
                        <Link href="/admin/companies">
                          <Button variant="ghost" size="sm">
                            View all {companies.length} companies
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <Building className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No companies yet</p>
                    <p className="text-sm">Create your first company to get started</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    if (user?.role === 'company_admin') {
      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Company Dashboard</h1>
              <p className="text-gray-600">
                Manage contests and users for {myCompany?.name || 'your company'}
              </p>
            </div>
            {myCompany && (
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: myCompany.primaryColor }}
              >
                {myCompany.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">My Contests</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{myCompanyContestStats?.totalContests || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {myCompanyContestStats?.activeContests || 0} active
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Company Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{myCompanyUserStats?.totalUsers || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {myCompanyUserStats?.participants || 0} participants
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Draft Contests</CardTitle>
                <Activity className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">{myCompanyContestStats?.draftContests || 0}</div>
                <p className="text-xs text-muted-foreground">Ready to launch</p>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Manage your contests and company</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link href="/company/contests/new">
                  <Button className="w-full justify-start">
                    <Plus className="mr-2 h-4 w-4" />
                    Create New Contest
                  </Button>
                </Link>
                <Link href="/company/contests">
                  <Button variant="outline" className="w-full justify-start">
                    <Trophy className="mr-2 h-4 w-4" />
                    Manage Contests
                  </Button>
                </Link>
                <Link href="/company/users">
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="mr-2 h-4 w-4" />
                    Company Users
                  </Button>
                </Link>
                <Link href="/company/settings">
                  <Button variant="outline" className="w-full justify-start">
                    <Building className="mr-2 h-4 w-4" />
                    Company Settings
                  </Button>
                </Link>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Recent Contests</CardTitle>
                <CardDescription>Latest contest activity</CardDescription>
              </CardHeader>
              <CardContent>
                {myCompanyContests && myCompanyContests.length > 0 ? (
                  <div className="space-y-3">
                    {myCompanyContests.slice(0, 5).reverse().map((contest) => (
                      <div key={contest._id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{contest.name}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(contest.createdAt).toLocaleDateString()}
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
                    {myCompanyContests.length > 5 && (
                      <div className="text-center pt-2">
                        <Link href="/company/contests">
                          <Button variant="ghost" size="sm">
                            View all {myCompanyContests.length} contests
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <Trophy className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No contests created yet</p>
                    <p className="text-sm">Create your first contest to get started</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      );
    }

    // Participant dashboard
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-gray-600">Track your contests and performance</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Contests</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">No active contests</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Points</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">Join a contest to start scoring</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Best Rank</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">-</div>
              <p className="text-xs text-muted-foreground">Not ranked yet</p>
            </CardContent>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Join a Contest</CardTitle>
              <CardDescription>Enter an invitation code to join</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center text-gray-500 py-4">
                <Trophy className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No invitations available</p>
                <p className="text-sm">Ask your company admin for an invitation code</p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>My Contests</CardTitle>
              <CardDescription>Your contest participation history</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center text-gray-500 py-8">
                <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No contests joined yet</p>
                <p className="text-sm">Join your first contest to see it here</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  return (
    <AppLayout>
      {getDashboardContent()}
    </AppLayout>
  );
}