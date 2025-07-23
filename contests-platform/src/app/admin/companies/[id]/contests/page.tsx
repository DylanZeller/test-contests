'use client';

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Search, MoreHorizontal, Users, Calendar, Play, Copy, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../../../convex/_generated/api';
import { Id } from '../../../../../../convex/_generated/dataModel';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';

interface CompanyContestsAdminPageProps {
  params: {
    id: string;
  };
}

export default function CompanyContestsAdminPage({ params }: CompanyContestsAdminPageProps) {
  const { user } = useCurrentUser();
  const companyId = params.id as Id<'companies'>;
  const [searchQuery, setSearchQuery] = useState('');

  const company = useQuery(api.companies.getCompanyById, { companyId });
  const contests = useQuery(api.contests.getContestsByCompany, { companyId });
  const contestStats = useQuery(api.contests.getCompanyContestStats, { companyId });
  const startContest = useMutation(api.contests.startContest);
  const cancelContest = useMutation(api.contests.cancelContest);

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

  const filteredContests = contests?.filter(contest =>
    contest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contest.description.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleStartContest = async (contestId: string) => {
    if (!confirm('Are you sure you want to start this contest? Once started, it cannot be edited.')) {
      return;
    }

    try {
      await startContest({ contestId: contestId as any });
    } catch (err) {
      console.error('Failed to start contest:', err);
    }
  };

  const handleCancelContest = async (contestId: string) => {
    if (!confirm('Are you sure you want to cancel this contest? This action cannot be undone.')) {
      return;
    }

    try {
      await cancelContest({ contestId: contestId as any });
    } catch (err) {
      console.error('Failed to cancel contest:', err);
    }
  };

  const copyInvitationCode = async (invitationCode: string) => {
    try {
      await navigator.clipboard.writeText(invitationCode);
    } catch (err) {
      console.error('Failed to copy invitation code:', err);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href={`/admin/companies/${companyId}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Company
            </Button>
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div 
              className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: company.primaryColor }}
            >
              {company.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Contests for {company.name}</h1>
              <p className="text-gray-600">Platform admin view of all contests</p>
            </div>
          </div>
          <Link href={`/admin/companies/${companyId}/contests/new`}>
            <Button>
              <Trophy className="mr-2 h-4 w-4" />
              Create Contest
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Contests</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{contestStats?.totalContests || 0}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Contests</CardTitle>
              <Play className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{contestStats?.activeContests || 0}</div>
              <p className="text-xs text-muted-foreground">Currently running</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Draft Contests</CardTitle>
              <Calendar className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{contestStats?.draftContests || 0}</div>
              <p className="text-xs text-muted-foreground">Ready to launch</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <Trophy className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{contestStats?.completedContests || 0}</div>
              <p className="text-xs text-muted-foreground">Finished contests</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>All Contests</CardTitle>
                <CardDescription>
                  {contests?.length || 0} contests created by {company.name}
                </CardDescription>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search contests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {filteredContests.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Contest</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead>End Date</TableHead>
                      <TableHead>Participants</TableHead>
                      <TableHead>Invitation Code</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredContests.map((contest) => (
                      <TableRow key={contest._id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-900">{contest.name}</p>
                            <p className="text-sm text-gray-500 line-clamp-1">{contest.description}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Trophy className="h-4 w-4 text-gray-400" />
                            <span className="text-sm">{contest.contestType}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(contest.status)}`}>
                            {contest.status}
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-500">
                          {formatDate(contest.startDate)}
                        </TableCell>
                        <TableCell className="text-gray-500">
                          {formatDate(contest.endDate)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-gray-400" />
                            <span className="text-sm">0</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                              {contest.invitationCode}
                            </code>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyInvitationCode(contest.invitationCode)}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/contests/${contest._id}`}>
                                  View Details
                                </Link>
                              </DropdownMenuItem>
                              {contest.status === 'draft' && (
                                <>
                                  <DropdownMenuItem asChild>
                                    <Link href={`/admin/contests/${contest._id}/edit`}>
                                      Edit Contest
                                    </Link>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStartContest(contest._id)}>
                                    <Play className="mr-2 h-4 w-4" />
                                    Start Contest
                                  </DropdownMenuItem>
                                </>
                              )}
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/contests/${contest._id}/participants`}>
                                  <Users className="mr-2 h-4 w-4" />
                                  View Participants
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => copyInvitationCode(contest.invitationCode)}>
                                <Copy className="mr-2 h-4 w-4" />
                                Copy Invite Code
                              </DropdownMenuItem>
                              {contest.status === 'draft' && (
                                <DropdownMenuItem 
                                  className="text-red-600"
                                  onClick={() => handleCancelContest(contest._id)}
                                >
                                  Cancel Contest
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12">
                {searchQuery ? (
                  <div>
                    <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No contests found</h3>
                    <p className="text-gray-500">Try adjusting your search query</p>
                  </div>
                ) : (
                  <div>
                    <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No contests yet</h3>
                    <p className="text-gray-500 mb-4">This company hasn't created any contests yet</p>
                    <Link href={`/admin/companies/${companyId}/contests/new`}>
                      <Button>
                        <Trophy className="mr-2 h-4 w-4" />
                        Create Contest
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Company Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Company Management</CardTitle>
            <CardDescription>Administrative actions for this company</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Link href={`/admin/companies/${companyId}/edit`}>
                <Button variant="outline" className="w-full justify-start">
                  Edit Company
                </Button>
              </Link>
              
              <Link href={`/admin/companies/${companyId}/users`}>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="mr-2 h-4 w-4" />
                  Company Users
                </Button>
              </Link>
              
              <Link href={`/admin/companies/${companyId}`}>
                <Button variant="outline" className="w-full justify-start">
                  Company Overview
                </Button>
              </Link>
              
              <Button variant="outline" className="w-full justify-start">
                Export Contest Data
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}