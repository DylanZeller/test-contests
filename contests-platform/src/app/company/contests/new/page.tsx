'use client';

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Trophy, Calendar, Users, Target, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../../../convex/_generated/api';
import { useRouter } from 'next/navigation';

export default function NewContestPage() {
  const { user } = useCurrentUser();
  const router = useRouter();
  
  const myCompany = useQuery(
    api.companies.getCompanyById,
    user?.companyId ? { companyId: user.companyId } : "skip"
  );
  const createContest = useMutation(api.contests.createContest);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    contestType: 'Baseball Home Run Contest',
    startDate: '',
    endDate: '',
    maxPlayers: 5,
    pointsPerHomerun: 1,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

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

    if (startDate < Date.now()) {
      setError('Start date cannot be in the past');
      setIsSubmitting(false);
      return;
    }

    const timeDiff = endDate - startDate;
    const daysDiff = timeDiff / (1000 * 3600 * 24);
    
    if (daysDiff < 1) {
      setError('Contest must be at least 1 day long');
      setIsSubmitting(false);
      return;
    }

    if (daysDiff > 30) {
      setError('Contest cannot be longer than 30 days');
      setIsSubmitting(false);
      return;
    }

    if (!user?.companyId || !user?._id) {
      setError('User information is missing');
      setIsSubmitting(false);
      return;
    }

    try {
      const contestId = await createContest({
        companyId: user.companyId,
        name: formData.name.trim(),
        description: formData.description.trim(),
        contestType: formData.contestType,
        startDate,
        endDate,
        maxPlayers: formData.maxPlayers,
        scoringRules: {
          pointsPerHomerun: formData.pointsPerHomerun,
        },
        createdBy: user._id,
      });

      router.push(`/company/contests/${contestId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create contest');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate default dates (start tomorrow, end in 2 weeks)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const twoWeeksFromTomorrow = new Date();
  twoWeeksFromTomorrow.setDate(twoWeeksFromTomorrow.getDate() + 15);

  const defaultStartDate = formData.startDate || tomorrow.toISOString().slice(0, 16);
  const defaultEndDate = formData.endDate || twoWeeksFromTomorrow.toISOString().slice(0, 16);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/company/contests">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Contests
            </Button>
          </Link>
        </div>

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
            <h1 className="text-3xl font-bold text-gray-900">Create New Contest</h1>
            <p className="text-gray-600">Set up a baseball home run contest for your company</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Contest Information
              </CardTitle>
              <CardDescription>
                Basic details about your contest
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
                <p className="text-sm text-gray-500">
                  A catchy name for your contest that participants will see
                </p>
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
                <p className="text-sm text-gray-500">
                  Explain what the contest is about and motivate participants to join
                </p>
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
                    <SelectItem value="Baseball Home Run Contest">Baseball Home Run Contest</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-gray-500">
                  More contest types will be available in future updates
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
                When will your contest run?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date & Time</Label>
                  <Input
                    id="startDate"
                    type="datetime-local"
                    value={formData.startDate || defaultStartDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    disabled={isSubmitting}
                    min={new Date().toISOString().slice(0, 16)}
                  />
                  <p className="text-sm text-gray-500">
                    When participants can start earning points
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date & Time</Label>
                  <Input
                    id="endDate"
                    type="datetime-local"
                    value={formData.endDate || defaultEndDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    disabled={isSubmitting}
                    min={formData.startDate || defaultStartDate}
                  />
                  <p className="text-sm text-gray-500">
                    When the contest ends and final scores are calculated
                  </p>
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
                Configure how your contest works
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
                  <p className="text-sm text-gray-500">
                    How many players each participant can select
                  </p>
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
                  <p className="text-sm text-gray-500">
                    Points awarded for each home run hit by selected players
                  </p>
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
              disabled={isSubmitting || !formData.name.trim() || !formData.description.trim()}
              className="flex-1"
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
              onClick={() => router.push('/company/contests')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}