'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Trophy, Calendar, Users, Target, Loader2, Save, Settings, Building, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../../../convex/_generated/api';
import { Id } from '../../../../../../convex/_generated/dataModel';
import { useRouter } from 'next/navigation';

interface AdminEditContestPageProps {
  params: {
    id: string;
  };
}

export default function AdminEditContestPage({ params }: AdminEditContestPageProps) {
  const { user } = useCurrentUser();
  const router = useRouter();
  const contestId = params.id as Id<'contests'>;
  
  const contest = useQuery(api.contests.getContestById, { contestId });
  const company = useQuery(
    api.companies.getCompanyById,
    contest?.companyId ? { companyId: contest.companyId } : "skip"
  );
  const updateContest = useMutation(api.contests.updateContest);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    maxPlayers: 5,
    pointsPerHomerun: 1,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  // Initialize form data when contest loads
  useEffect(() => {
    if (contest) {
      const newFormData = {
        name: contest.name,
        description: contest.description,
        startDate: new Date(contest.startDate).toISOString().slice(0, 16),
        endDate: new Date(contest.endDate).toISOString().slice(0, 16),
        maxPlayers: contest.maxPlayers,
        pointsPerHomerun: contest.scoringRules.pointsPerHomerun,
      };
      setFormData(newFormData);
    }
  }, [contest]);

  // Check for changes
  useEffect(() => {
    if (contest) {
      const hasChanges = 
        formData.name !== contest.name ||
        formData.description !== contest.description ||
        formData.startDate !== new Date(contest.startDate).toISOString().slice(0, 16) ||
        formData.endDate !== new Date(contest.endDate).toISOString().slice(0, 16) ||
        formData.maxPlayers !== contest.maxPlayers ||
        formData.pointsPerHomerun !== contest.scoringRules.pointsPerHomerun;
      setHasChanges(hasChanges);
    }
  }, [formData, contest]);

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

  // Check if contest can be edited (only drafts can be edited)
  if (contest.status !== 'draft') {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Cannot Edit Contest</h1>
          <p className="text-gray-600 mb-4">Only draft contests can be edited.</p>
          <Link href={`/admin/contests/${contestId}`}>
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Contest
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
      setError('Contest name is required');
      setIsSubmitting(false);
      return;
    }

    if (!formData.description.trim()) {
      setError('Contest description is required');
      setIsSubmitting(false);
      return;
    }

    if (!formData.startDate) {
      setError('Start date is required');
      setIsSubmitting(false);
      return;
    }

    if (!formData.endDate) {
      setError('End date is required');
      setIsSubmitting(false);
      return;
    }

    const startDate = new Date(formData.startDate).getTime();
    const endDate = new Date(formData.endDate).getTime();

    if (startDate >= endDate) {
      setError('End date must be after start date');
      setIsSubmitting(false);
      return;
    }

    // Allow platform admin to create contests in the past (for data migration/correction)
    const timeDiff = endDate - startDate;
    const daysDiff = timeDiff / (1000 * 3600 * 24);
    
    if (daysDiff < 1) {
      setError('Contest must be at least 1 day long');
      setIsSubmitting(false);
      return;
    }

    if (daysDiff > 365) {
      setError('Contest cannot be longer than 365 days');
      setIsSubmitting(false);
      return;
    }

    try {
      await updateContest({
        contestId,
        name: formData.name.trim(),
        description: formData.description.trim(),
        startDate,
        endDate,
        maxPlayers: formData.maxPlayers,
        scoringRules: {
          pointsPerHomerun: formData.pointsPerHomerun,
        },
      });

      router.push(`/admin/contests/${contestId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update contest');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href={`/admin/contests/${contestId}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Contest
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {company && (
            <div 
              className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
              style={{ backgroundColor: company.primaryColor }}
            >
              {company.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Contest (Admin)</h1>
            <p className="text-gray-600">Platform admin view - editing contest for {company?.name || 'loading...'}</p>
          </div>
        </div>

        {/* Admin Notice */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <Settings className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="font-medium text-blue-900">Platform Admin Edit Mode</p>
                <p className="text-sm text-blue-700">
                  You are editing a contest belonging to {company?.name || 'the company'} as a platform administrator.
                  All changes will be logged for audit purposes.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Contest Company Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Company Information
              </CardTitle>
              <CardDescription>
                This contest belongs to the following company
              </CardDescription>
            </CardHeader>
            <CardContent>
              {company && (
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <div 
                    className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: company.primaryColor }}
                  >
                    {company.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{company.name}</p>
                    <p className="text-sm text-gray-500">/{company.slug}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Contest Information
              </CardTitle>
              <CardDescription>
                Basic details about the contest
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Contest Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. Q1 Home Run Challenge"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  disabled={isSubmitting}
                  className="text-base"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the contest, prizes, and any special rules..."
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  disabled={isSubmitting}
                  rows={4}
                  className="text-base"
                />
              </div>

              <div className="space-y-2">
                <Label>Contest Type</Label>
                <div className="px-3 py-2 bg-gray-50 border rounded-md text-gray-700 text-base">
                  {contest.contestType}
                </div>
                <p className="text-sm text-gray-500">
                  Contest type cannot be changed after creation
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Schedule */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Contest Schedule
              </CardTitle>
              <CardDescription>
                When will the contest run?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date & Time</Label>
                  <Input
                    id="startDate"
                    type="datetime-local"
                    value={formData.startDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    disabled={isSubmitting}
                  />
                  <p className="text-xs text-amber-600 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    Platform admins can set dates in the past for data correction
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date & Time</Label>
                  <Input
                    id="endDate"
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    disabled={isSubmitting}
                    min={formData.startDate}
                  />
                </div>
              </div>

              {formData.startDate && formData.endDate && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-blue-800">
                    <Calendar className="h-4 w-4" />
                    <p className="font-medium">Contest Duration</p>
                  </div>
                  <p className="text-blue-700 text-sm mt-1">
                    {Math.ceil((new Date(formData.endDate).getTime() - new Date(formData.startDate).getTime()) / (1000 * 3600 * 24))} days
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Rules */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Contest Rules
              </CardTitle>
              <CardDescription>
                Configure how the contest works
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="maxPlayers">Players per Team</Label>
                  <Select
                    value={formData.maxPlayers.toString()}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, maxPlayers: parseInt(value) }))}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3">3 Players</SelectItem>
                      <SelectItem value="5">5 Players</SelectItem>
                      <SelectItem value="7">7 Players</SelectItem>
                      <SelectItem value="10">10 Players</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pointsPerHomerun">Points per Home Run</Label>
                  <Select
                    value={formData.pointsPerHomerun.toString()}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, pointsPerHomerun: parseInt(value) }))}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Point</SelectItem>
                      <SelectItem value="2">2 Points</SelectItem>
                      <SelectItem value="3">3 Points</SelectItem>
                      <SelectItem value="5">5 Points</SelectItem>
                      <SelectItem value="10">10 Points</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Rules Preview */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Contest Rules Summary</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Each participant selects {formData.maxPlayers} MLB players for their team
                  </li>
                  <li className="flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Each home run hit by a selected player earns {formData.pointsPerHomerun} point{formData.pointsPerHomerun !== 1 ? 's' : ''}
                  </li>
                  <li className="flex items-center gap-2">
                    <Trophy className="h-4 w-4" />
                    Winner is determined by total points at the end of the contest
                  </li>
                  <li className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Contest is private - participants need an invitation code to join
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Invitation Code */}
          <Card>
            <CardHeader>
              <CardTitle>Invitation Details</CardTitle>
              <CardDescription>
                These details are automatically generated and cannot be changed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Invitation Code</Label>
                <div className="px-3 py-2 bg-gray-50 border rounded-md font-mono text-lg font-bold tracking-wider text-gray-700 mt-1">
                  {contest.invitationCode}
                </div>
              </div>
            </CardContent>
          </Card>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={isSubmitting || !hasChanges || !formData.name.trim() || !formData.description.trim()}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => router.push(`/admin/contests/${contestId}`)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}