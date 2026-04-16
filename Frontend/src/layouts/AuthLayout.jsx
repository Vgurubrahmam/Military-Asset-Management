import React from 'react';
import { cn } from '@/utils/cn';

export const AuthLayout = ({ children, className }) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/50">
      <div className={cn('w-full max-w-md px-4 py-8', className)}>
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <span className="text-xl font-bold">M</span>
          </div>
          <h1 className="text-2xl font-bold">Military Asset Management</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage military assets across multiple bases
          </p>
        </div>
        <div className="rounded-lg border bg-background p-6 shadow-sm">
          {children}
        </div>
      </div>
    </div>
  );
};
