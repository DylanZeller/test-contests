'use client';

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Plus, Search, MoreHorizontal, Users, Calendar, Play, Pause, Copy } from 'lucide-react';
import Link from 'next/link';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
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

export default function CompanyContestsPage() {
  const { user } = useCurrentUser();
  const [searchQuery, setSearchQuery] = useState('');

  const myCompany = useQuery(
    api.companies.getCompanyById,
    user?.companyId ? { companyId: user.companyId } : "skip"
  );
  const contests = useQuery(
    api.contests.getContestsByCompany,
    user?.companyId ? { companyId: user.companyId } : "skip"
  );
  const startContest = useMutation(api.contests.startContest);
  const cancelContest = useMutation(api.contests.cancelContest);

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

  const contestStats = contests ? {
    total: contests.length,
    active: contests.filter(c => c.status === 'active').length,
    draft: contests.filter(c => c.status === 'draft').length,
    completed: contests.filter(c => c.status === 'completed').length,
  } : { total: 0, active: 0, draft: 0, completed: 0 };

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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            {myCompany && (
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: myCompany.primaryColor }}
              >
                {myCompany.name.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Contests</h1>
              <p className="text-gray-600">Manage contests for {myCompany?.name || 'your company'}</p>
            </div>
          </div>
          <Link href="/company/contests/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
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
              <div className="text-2xl font-bold">{contestStats.total}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Contests</CardTitle>
              <Play className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{contestStats.active}</div>
              <p className="text-xs text-muted-foreground">Currently running</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Draft Contests</CardTitle>
              <Pause className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{contestStats.draft}</div>
              <p className="text-xs text-muted-foreground">Ready to launch</p>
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

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>All Contests</CardTitle>
                <CardDescription>
                  {contests?.length || 0} contests created by your company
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
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/company/contests/${contest._id}`}>
                                  View Details
                                </Link>
                              </DropdownMenuItem>
                              {contest.status === 'draft' && (
                                <>
                                  <DropdownMenuItem asChild>
                                    <Link href={`/company/contests/${contest._id}/edit`}>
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
                                <Link href={`/company/contests/${contest._id}/participants`}>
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
                    <p className="text-gray-500 mb-4">Create your first contest to get started</p>
                    <Link href="/company/contests/new">
                      <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Create Contest
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}