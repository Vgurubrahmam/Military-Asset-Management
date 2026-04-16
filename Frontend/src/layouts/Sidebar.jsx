import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/utils/cn';
import {
  Home,
  Package,
  ArrowRightLeft,
  Clipboard,
  ShoppingCart,
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();

  const navItems = [
    {
      icon: Home,
      label: 'Dashboard',
      href: '/dashboard',
      roles: ['Admin', 'Commander', 'Logistics'],
    },
    {
      icon: Package,
      label: 'Assets',
      href: '/assets',
      roles: ['Admin', 'Commander', 'Logistics'],
    },
    {
      icon: ArrowRightLeft,
      label: 'Transfers',
      href: '/transfers',
      roles: ['Admin', 'Commander', 'Logistics'],
    },
    {
      icon: Clipboard,
      label: 'Assignments',
      href: '/assignments',
      roles: ['Admin', 'Logistics'],
    },
    {
      icon: ShoppingCart,
      label: 'Purchases',
      href: '/purchases',
      roles: ['Admin', 'Commander', 'Logistics'],
    },
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <aside className="hidden w-64 border-r bg-background md:block">
      <nav className="space-y-1 p-4">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;

          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};
