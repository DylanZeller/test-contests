'use client';

import React from 'react';
import { SignInButton } from "@clerk/nextjs";
import { Button } from '@/components/ui/button';
import { Trophy } from 'lucide-react';

export default function Home() {
  // Middleware handles redirect to dashboard if authenticated
  // This page only shows for unauthenticated users
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-lg border mx-4">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 bg-blue-600 rounded-lg flex items-center justify-center">
              <Trophy className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Contests Platform
          </h1>
          <p className="text-gray-600">
            Create and participate in sports contests with your company
          </p>
        </div>
        
        <div className="space-y-4">
          <p className="text-center text-gray-600">
            Sign in to access the contests platform
          </p>
          
          <div className="flex justify-center">
            <SignInButton mode="modal">
              <Button size="lg" className="w-full">
                Sign In
              </Button>
            </SignInButton>
          </div>
          
          <div className="text-center">
            <p className="text-xs text-gray-500">
              New user? Your account will be created automatically
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
