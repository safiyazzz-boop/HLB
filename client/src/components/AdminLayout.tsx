import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  CreditCard,
  Clock,
  BarChart3,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  UserCog,
  Key,
  User,
  FileBarChart,
  FileText,
} from 'lucide-react';
import { Button } from './ui/button';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentPage: string;
}

export function AdminLayout({ children, currentPage }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const { user, isLoading, isAdmin } = useAdminAuth();
  const logoutMutation = trpc.adminAuth.logout.useMutation();
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // Fermer le menu profil quand on clique ailleurs
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Afficher un écran de chargement pendant la vérification
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Vérification des accès...</p>
        </div>
      </div>
    );
  }

  // Ne pas afficher le contenu si l'utilisateur n'est pas admin
  if (!isAdmin) {
    return null;
  }

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
    { id: 'masterclass', label: 'Masterclass', icon: BookOpen, href: '/admin/masterclass' },
    { id: 'ebooks', label: 'Ebooks', icon: BookOpen, href: '/admin/ebooks' },
    { id: 'prospects', label: 'Prospects/Clients', icon: Users, href: '/admin/prospects' },
    { id: 'documents', label: 'Documents', icon: FileText, href: '/admin/documents' },
    { id: 'payments', label: 'Paiements', icon: CreditCard, href: '/admin/payments' },
    { id: 'reminders', label: 'Rappels', icon: Clock, href: '/admin/reminders' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, href: '/admin/analytics' },
    { id: 'reporting', label: 'Reporting', icon: FileBarChart, href: '/admin/reporting' },
    { id: 'notifications', label: 'Notifications', icon: Bell, href: '/admin/notifications' },
    { id: 'accounts', label: 'Comptes Admin', icon: UserCog, href: '/admin/accounts' },
    { id: 'settings', label: 'Paramètres', icon: Settings, href: '/admin/settings' },
  ];

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    setLocation('/admin/login');
  };

  const handleChangePassword = () => {
    setProfileMenuOpen(false);
    setLocation('/admin/change-password');
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-slate-900 text-white transition-all duration-300 flex flex-col`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center justify-between">
            {sidebarOpen && <h1 className="text-xl font-bold">HLB Admin</h1>}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1 hover:bg-slate-800 rounded"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setLocation(item.href)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <Icon size={20} />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* User Profile & Logout */}
        <div className="border-t border-slate-700 p-4">
          {sidebarOpen && (
            <div className="mb-4 p-3 bg-slate-800 rounded-lg">
              <p className="text-sm text-slate-300">Connecté en tant que</p>
              <p className="text-white font-semibold truncate">{user?.email || 'Admin'}</p>
            </div>
          )}
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full flex items-center gap-2 justify-center"
          >
            <LogOut size={18} />
            {sidebarOpen && 'Déconnexion'}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">
            {menuItems.find((m) => m.id === currentPage)?.label || 'Dashboard'}
          </h2>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-slate-100 rounded-lg relative">
              <Bell size={20} className="text-slate-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            
            {/* Menu Profil */}
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold hover:bg-blue-600 transition-colors cursor-pointer"
              >
                {user?.email?.charAt(0).toUpperCase()}
              </button>
              
              {/* Menu déroulant */}
              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-slate-200 py-2 z-50">
                  {/* Info utilisateur */}
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900">{user?.name || 'Admin'}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                  
                  {/* Options du menu */}
                  <div className="py-1">
                    <button
                      onClick={handleChangePassword}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      <Key size={16} />
                      Changer de mot de passe
                    </button>
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut size={16} />
                      Se déconnecter
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto bg-slate-50 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
