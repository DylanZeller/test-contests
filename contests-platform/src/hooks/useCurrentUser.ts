'use client';

import { useUser } from '@clerk/nextjs';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useEffect } from 'react';

export function useCurrentUser() {
  const { user: clerkUser, isSignedIn } = useUser();
  const upsertUser = useMutation(api.users.upsertUser);
  
  const convexUser = useQuery(
    api.users.getCurrentUser,
    isSignedIn && clerkUser?.id 
      ? { clerkId: clerkUser.id }
      : "skip"
  );

  // Upsert user data when Clerk user is available
  useEffect(() => {
    if (isSignedIn && clerkUser) {
      const name = clerkUser.fullName || 
                   `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() ||
                   clerkUser.emailAddresses[0]?.emailAddress || 'User';
      
      const email = clerkUser.emailAddresses[0]?.emailAddress || '';
      
      if (name && email) {
        upsertUser({
          clerkId: clerkUser.id,
          email,
          name,
        }).catch(console.error);
      }
    }
  }, [isSignedIn, clerkUser, upsertUser]);

  return {
    user: convexUser,
    isLoading: convexUser === undefined && isSignedIn,
    isSignedIn,
  };
}