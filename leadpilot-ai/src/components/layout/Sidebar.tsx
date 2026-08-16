import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCRM } from '../../context/CRMContext';
import { LeadPilotLogo } from '../brand/LeadPilotLogo';
import {
  LayoutDashboard,
  Users,
  KanbanSquare,
  Building2,
  CalendarClock,
  CheckSquare,
  Sparkles,
  Bot,
  BarChart3,
  MessageSquareText,
  ShieldAlert,
  Settings,
  HelpCircle,
  LogOut,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose
}) => {
  const { user, isSuperAdmin, logout, loginAsDemo } = useAuth();
  const { openTour } = useCRM();
  const location = useLocation();

  const navSections = [
    {
      title: 'Sales Execution',
      items: [
        { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        { label: 'Leads Directory', path: '/leads', icon: Users },
        { label: 'Pipeline Board', path: '/pipeline', icon: KanbanSquare },
        { label: 'Accounts / Companies', path: '/companies', icon: Building2 },
        { label: 'Follow-up Reminders', path: '/followups', icon: CalendarClock },
        { label: 'Tasks', path: '/tasks', icon: CheckSquare }
      ]
    },
    {
      title: 'AI & Intelligence',
      items: [
        { label: 'AI Insights Console', path: '/ai-insights', icon: Sparkles, badge: '5 New' },
        { label: 'AI Sales Assistant', path: '/ai-assistant', icon: Bot, highlight: true },
        { label: 'Communications Hub', path: '/communications', icon: MessageSquareText },
        { label: 'Revenue Analytics', path: '/analytics', icon: BarChart3 }
      ]
    },
    {
      title: 'Administration',
      items: [
        ...(isSuperAdmin
          ? [{ label: 'Audit Logs & Team', path: '/admin', icon: ShieldAlert }]
          : []),
        { label: 'Settings', path: '/settings', icon: Settings },
        { label: 'Product Website', path: '/welcome', icon: Sparkles }
      ]
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col bg-slate-900 border-r border-slate-800 transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-64'
        } ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          <NavLink
            to="/dashboard"
            className="flex items-center overflow-hidden group"
            onClick={onMobileClose}
          >
            <LeadPilotLogo
              size="sm"
              showText={!collapsed}
              variant="dark"
              subtitle="Enterprise Sales"
            />
          </NavLink>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
          {navSections.map((section, idx) => (
            <div key={idx} className="space-y-1">
              {!collapsed && (
                <div className="px-3 py-1 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {section.title}
                </div>
              )}
              {section.items.map(item => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onMobileClose}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all group relative ${
                      isActive
                        ? 'bg-indigo-500/10 text-indigo-400'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {isActive ? (
                      <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
                    ) : (
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors text-slate-400 group-hover:text-slate-200 ${
                          item.highlight ? 'text-violet-400' : ''
                        }`}
                      />
                    )}
                    {!collapsed && (
                      <div className="flex items-center justify-between flex-1 truncate">
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}

                    {collapsed && (
                      <div className="absolute left-full ml-2 px-2.5 py-1 bg-slate-800 text-white text-xs rounded-md shadow-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 border border-slate-700">
                        {item.label}
                      </div>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>

        {/* Demo Role Switcher Quick Pill */}
        {!collapsed && (
          <div className="p-3 mx-3 mb-2 rounded-lg bg-slate-800/70 border border-slate-700/80 text-[11px]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-slate-400 text-[10px] uppercase">Account Role</span>
              <span className="text-[10px] text-indigo-400 font-bold capitalize">
                {user?.role.replace('_', ' ')}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <button
                onClick={() => loginAsDemo('admin')}
                className={`py-1 px-1.5 rounded text-[10px] font-bold transition-all ${
                  user?.role === 'super_admin'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                Admin
              </button>
              <button
                onClick={() => loginAsDemo('manager')}
                className={`py-1 px-1.5 rounded text-[10px] font-bold transition-all ${
                  user?.role === 'sales_manager'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                Manager
              </button>
              <button
                onClick={() => loginAsDemo('sales')}
                className={`py-1 px-1.5 rounded text-[10px] font-bold transition-all ${
                  user?.role === 'sales_rep'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                Rep
              </button>
            </div>
          </div>
        )}

        {/* Footer Profile & Tour */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          {!collapsed && (
            <button
              onClick={openTour}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              <span>Interactive Tour</span>
            </button>
          )}

          <div className="flex items-center gap-3 p-2 bg-slate-800/50 rounded-lg border border-slate-700/50">
            <NavLink
              to="/profile"
              onClick={onMobileClose}
              className="flex items-center gap-2.5 overflow-hidden group flex-1"
            >
              <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                {user?.name
                  ? user.name
                      .split(' ')
                      .map(n => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                  : 'AD'}
              </div>
              {!collapsed && (
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-xs font-semibold text-white truncate group-hover:text-indigo-300">
                    {user?.name || 'Admin User'}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {user?.role === 'super_admin' ? 'Enterprise Admin' : user?.title || 'Pro Plan'}
                  </p>
                </div>
              )}
            </NavLink>

            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
