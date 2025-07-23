'use client';

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Trophy, Calendar, Users, Target, Settings, Play, Copy, Link as LinkIcon, AlertTriangle, Building } from 'lucide-react';
import Link from 'next/link';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../../convex/_generated/api';
import { Id } from '../../../../../convex/_generated/dataModel';

interface AdminContestDetailPageProps {
  params: {
    id: string;
  };
}

export default function AdminContestDetailPage({ params }: AdminContestDetailPageProps) {
  const { user } = useCurrentUser();
  const contestId = params.id as Id<'contests'>;
  const [copied, setCopied] = useState(false);
  
  const contest = useQuery(api.contests.getContestById, { contestId });
  const company = useQuery(
    api.companies.getCompanyById,
    contest?.companyId ? { companyId: contest.companyId } : "skip"
  );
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

  if (contest === undefined) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center min-h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </AppLayout>
    );
  }

  if (contest === null) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Contest Not Found</h1>
          <p className="text-gray-600 mb-4">The contest you're looking for doesn't exist.</p>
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

  const copyInvitationCode = async () => {
    try {
      await navigator.clipboard.writeText(contest.invitationCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy invitation code:', err);
    }
  };

  const copyInvitationLink = async () => {
    const inviteLink = `${window.location.origin}/join/${contest.invitationCode}`;
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy invitation link:', err);
    }
  };

  const handleStartContest = async () => {
    if (!confirm('Are you sure you want to start this contest? Once started, it cannot be edited.')) {
      return;
    }

    try {
      await startContest({ contestId });
    } catch (err) {
      console.error('Failed to start contest:', err);
    }
  };

  const handleCancelContest = async () => {
    if (!confirm('Are you sure you want to cancel this contest? This action cannot be undone.')) {
      return;
    }

    try {
      await cancelContest({ contestId });
    } catch (err) {
      console.error('Failed to cancel contest:', err);
    }
  };

  const isUpcoming = contest.startDate > Date.now();
  const isActive = contest.status === 'active' && contest.startDate <= Date.now() && contest.endDate > Date.now();
  const isEnded = contest.endDate <= Date.now();

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/admin/companies/${contest.companyId}/contests`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Company Contests
              </Button>
            </Link>
          </div>
          <div className="flex gap-2">
            {contest.status === 'draft' && (
              <>
                <Link href={`/admin/contests/${contest._id}/edit`}>
                  <Button variant="outline">
                    <Settings className="mr-2 h-4 w-4" />
                    Edit Contest
                  </Button>
                </Link>
                <Button onClick={handleStartContest}>
                  <Play className="mr-2 h-4 w-4" />
                  Start Contest
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Contest Header */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-6">
                {company && (
                  <div 
                    className="w-16 h-16 rounded-xl flex items-center justify-center text-white text-xl font-bold flex-shrink-0"
                    style={{ backgroundColor: company.primaryColor }}
                  >
                    <Trophy className="h-8 w-8" />
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-3xl font-bold text-gray-900">{contest.name}</h1>
                    <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(contest.status)}`}>
                      {contest.status}
                    </div>
                  </div>
                  <p className="text-gray-600 mb-4">{contest.description}</p>
                  <div className="flex items-center gap-4 text-gray-600">
                    <div className="flex items-center gap-1">
                      <Building className="h-4 w-4" />
                      <span className="text-sm">{company?.name || 'Loading...'}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span className="text-sm">{formatDate(contest.startDate)} - {formatDate(contest.endDate)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span className="text-sm">{contest.maxPlayers} players per team</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Admin Notice */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <Settings className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="font-medium text-blue-900">Platform Admin View</p>
                <p className="text-sm text-blue-700">
                  You have full administrative access to this contest belonging to {company?.name || 'the company'}.
                  All actions you take will be logged for audit purposes.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contest Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Participants</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">Teams registered</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Points per HR</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{contest.scoringRules.pointsPerHomerun}</div>
              <p className="text-xs text-muted-foreground">Score multiplier</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Contest Type</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">⚾</div>
              <p className="text-xs text-muted-foreground">{contest.contestType}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isActive ? '🟢' : isUpcoming ? '🟡' : isEnded ? '🔴' : '⚪'}
              </div>
              <p className="text-xs text-muted-foreground">
                {isActive ? 'Live now' : isUpcoming ? 'Upcoming' : isEnded ? 'Ended' : 'Draft'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Invitation & Rules */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LinkIcon className="h-5 w-5" />
                Invitation Details
              </CardTitle>
              <CardDescription>Participants use these to join the contest</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Invitation Code</Label>
                <div className="flex items-center gap-2 mt-1">
                  <code className="flex-1 px-3 py-2 bg-gray-100 rounded-md font-mono text-lg font-bold tracking-wider">
                    {contest.invitationCode}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyInvitationCode}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-gray-500">Invitation Link</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    readOnly
                    value={`${typeof window !== 'undefined' ? window.location.origin : ''}/join/${contest.invitationCode}`}
                    className="font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyInvitationLink}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {copied && (
                <div className="text-sm text-green-600 bg-green-50 border border-green-200 rounded-md p-2">
                  Copied to clipboard!
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Contest Rules
              </CardTitle>
              <CardDescription>How this contest works</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <Users className="h-4 w-4 mt-0.5 text-gray-400" />
                  <span>Each participant selects {contest.maxPlayers} MLB players for their team</span>
                </li>
                <li className="flex items-start gap-2">
                  <Target className="h-4 w-4 mt-0.5 text-gray-400" />
                  <span>Each home run hit by a selected player earns {contest.scoringRules.pointsPerHomerun} point{contest.scoringRules.pointsPerHomerun !== 1 ? 's' : ''}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Trophy className="h-4 w-4 mt-0.5 text-gray-400" />
                  <span>Winner is determined by total points at the end of the contest</span>
                </li>
                <li className="flex items-start gap-2">
                  <Calendar className="h-4 w-4 mt-0.5 text-gray-400" />
                  <span>Contest runs from {formatDate(contest.startDate)} to {formatDate(contest.endDate)}</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Contest Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Admin Actions</CardTitle>
            <CardDescription>Administrative actions for this contest</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Link href={`/admin/contests/${contest._id}/participants`}>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="mr-2 h-4 w-4" />
                  View Participants
                </Button>
              </Link>
              
              {contest.status === 'active' && (
                <Link href={`/admin/contests/${contest._id}/leaderboard`}>
                  <Button variant="outline" className="w-full justify-start">
                    <Trophy className="mr-2 h-4 w-4" />
                    View Leaderboard
                  </Button>
                </Link>
              )}
              
              <Link href={`/admin/companies/${contest.companyId}`}>
                <Button variant="outline" className="w-full justify-start">
                  <Building className="mr-2 h-4 w-4" />
                  View Company
                </Button>
              </Link>
              
              <Button variant="outline" className="w-full justify-start">
                <Copy className="mr-2 h-4 w-4" />
                Export Data
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        {contest.status === 'draft' && (
          <Card className="border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-700">
                <AlertTriangle className="h-5 w-5" />
                Admin Actions
              </CardTitle>
              <CardDescription>
                Administrative actions that affect this contest
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-yellow-200 rounded-lg bg-yellow-50">
                  <div>
                    <p className="font-medium text-gray-900">Force Start Contest</p>
                    <p className="text-sm text-gray-600">
                      Start this contest immediately, bypassing normal company admin workflow.
                    </p>
                  </div>
                  <Button onClick={handleStartContest}>
                    <Play className="mr-2 h-4 w-4" />
                    Force Start
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">Cancel Contest</p>
                    <p className="text-sm text-gray-600">
                      Permanently cancel this contest and notify all participants.
                    </p>
                  </div>
                  <Button
                    variant="destructive"
                    onClick={handleCancelContest}
                  >
                    Cancel Contest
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