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
import { ArrowLeft, Trophy, Calendar, Users, Target, Loader2, Settings, Building, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../../../../convex/_generated/api';
import { Id } from '../../../../../../../convex/_generated/dataModel';
import { useRouter } from 'next/navigation';

interface AdminCreateContestPageProps {
  params: {
    id: string;
  };
}

export default function AdminCreateContestPage({ params }: AdminCreateContestPageProps) {
  const { user } = useCurrentUser();
  const router = useRouter();
  const companyId = params.id as Id<'companies'>;
  
  const company = useQuery(api.companies.getCompanyById, { companyId });
  const createContest = useMutation(api.contests.createContest);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    contestType: 'MLB Home Run Derby',
    startDate: '',
    endDate: '',
    maxPlayers: 5,
    pointsPerHomerun: 1,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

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
      const contestId = await createContest({
        companyId,
        name: formData.name.trim(),
        description: formData.description.trim(),
        contestType: formData.contestType,
        startDate,
        endDate,
        maxPlayers: formData.maxPlayers,
        scoringRules: {
          pointsPerHomerun: formData.pointsPerHomerun,
        },
        createdBy: user!._id as Id<'users'>,
      });

      router.push(`/admin/contests/${contestId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create contest');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href={`/admin/companies/${companyId}/contests`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Company Contests
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
            style={{ backgroundColor: company.primaryColor }}
          >
            {company.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Create Contest (Admin)</h1>
            <p className="text-gray-600">Creating contest for {company.name} as platform administrator</p>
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
                <p className="font-medium text-blue-900">Platform Admin Creation Mode</p>
                <p className="text-sm text-blue-700">
                  You are creating a contest for {company.name} as a platform administrator.
                  This action will be logged for audit purposes.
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
                Target Company
              </CardTitle>
              <CardDescription>
                This contest will be created for the following company
              </CardDescription>
            </CardHeader>
            <CardContent>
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
                <Label htmlFor="name">Contest Name *</Label>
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
                <Label htmlFor="description">Description *</Label>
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
                <Label htmlFor="contestType">Contest Type</Label>
                <Select
                  value={formData.contestType}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, contestType: value }))}
                  disabled={isSubmitting}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MLB Home Run Derby">MLB Home Run Derby</SelectItem>
                    <SelectItem value="MLB Fantasy">MLB Fantasy</SelectItem>
                    <SelectItem value="Custom Contest">Custom Contest</SelectItem>
                  </SelectContent>
                </Select>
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
                  <Label htmlFor="startDate">Start Date & Time *</Label>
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
                  <Label htmlFor="endDate">End Date & Time *</Label>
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

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={isSubmitting || !formData.name.trim() || !formData.description.trim() || !formData.startDate || !formData.endDate}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Contest...
                </>
              ) : (
                <>
                  <Trophy className="mr-2 h-4 w-4" />
                  Create Contest
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => router.push(`/admin/companies/${companyId}/contests`)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}