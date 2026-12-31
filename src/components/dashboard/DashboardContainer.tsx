import React, { useState } from 'react';
import { LayoutDashboard, Target, Plus, FileSpreadsheet, Menu } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { Header } from '../common/Header';
import { Sidebar } from '../common/Sidebar';
import { AdminDashboard } from './AdminDashboard';
import { SalesDashboard } from './SalesDashboard';
import { TargetModule } from '../modules/TargetModule';
import { MorningPlanModule } from '../modules/MorningPlanModule';
import { EveningReportModule } from '../modules/EveningReportModule';
import { GPSTrackingModule } from '../modules/GPSTrackingModule';
import { CustomersModule } from '../modules/CustomersModule';
import { ReportsModule } from '../modules/ReportsModule';
import { AnalyticsModule } from '../modules/AnalyticsModule';
import { UserProfileModule } from '../modules/UserProfileModule';
import { SettingsModule } from '../modules/SettingsModule';
import { ReferencesModule } from '../modules/ReferencesModule';
import { SalesAutoTracker } from './SalesAutoTracker';

export type NavigationTab =
  | 'dashboard'
  | 'target'
  | 'morning_plan'
  | 'evening_report'
  | 'gps_tracking'
  | 'customers'
  | 'references'
  | 'reports'
  | 'analytics'
  | 'settings'
  | 'profile';

const shortcuts = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'target', label: 'Target', icon: Target },
  { id: 'morning_plan', label: 'Follow up', icon: Plus },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
] as const;

export const DashboardContainer: React.FC = () => {
  const { authState } = useAuth();
  const [currentTab, setCurrentTab] = useState<NavigationTab>('dashboard');
  const [showNewPlan, setShowNewPlan] = useState(false);
  const [isOpenMobileSidebar, setIsOpenMobileSidebar] = useState(false);

  const role = authState.user?.role;

  if (role === 'Sales') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-sky-500 selection:text-white relative">
         <SalesAutoTracker />
         {showNewPlan && <main><MorningPlanModule showModal setShowModal={setShowNewPlan} /></main>}
         <button className="fixed bottom-5 right-4 z-20 flex items-center gap-2 rounded-full bg-indigo-600 text-white text-sm font-semibold px-4 py-3 shadow-lg"
           onClick={() => setShowNewPlan(true)}><Plus size={18}/>Morning Follow up</button>
      </div>
    );
  }

  const renderActiveModule = () => {
    switch (currentTab) {
      case 'dashboard':
        return role === 'Admin' ? (
          <AdminDashboard onNavigate={setCurrentTab} />
        ) : (
          <SalesDashboard onNavigate={setCurrentTab} />
        );
      case 'target':
        return <TargetModule />;
      case 'morning_plan':
        return <MorningPlanModule showModal={showNewPlan} setShowModal={setShowNewPlan} />;
      case 'evening_report':
        return <EveningReportModule />;
      case 'gps_tracking':
        return <GPSTrackingModule />;
      case 'customers':
        return <CustomersModule />;
      case 'reports':
        return <ReportsModule />;
      case 'analytics':
        return <AnalyticsModule />;
      case 'settings':
        return <SettingsModule />;
      case 'profile':
        return <UserProfileModule />;
      case 'references':
        return <ReferencesModule />;
      default:
        return role === 'Admin' ? (
          <AdminDashboard onNavigate={setCurrentTab} />
        ) : (
          <SalesDashboard onNavigate={setCurrentTab} />
        );
    }
  };

  return (
    <div className="h-[100dvh] overflow-hidden bg-slate-950 text-slate-100 flex flex-col lg:flex-row selection:bg-sky-500 selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        isOpenMobile={isOpenMobileSidebar}
        closeMobile={() => setIsOpenMobileSidebar(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        <Header
          currentTab={currentTab}
          onTabChange={setCurrentTab}
          toggleSidebarMobile={() => setIsOpenMobileSidebar(!isOpenMobileSidebar)}
        />

        <div key={currentTab} className="flex-1 min-h-0 overflow-y-auto relative">
          <main className="w-full p-3 sm:p-4 md:py-6 lg:pt-8 pb-12">
            {renderActiveModule()}
          </main>
        </div>

        <nav aria-label="Quick navigation" className="lg:hidden grid grid-cols-5 shrink-0 bg-slate-900 border-t border-slate-800 pb-[env(safe-area-inset-bottom)]">
          {shortcuts.map(({ id, label, icon: Icon }) => (
            <button key={id} aria-current={currentTab === id ? 'page' : undefined}
              aria-label={id === 'morning_plan' ? 'Add Morning Follow up' : undefined}
              onClick={() => {
                setCurrentTab(id);
                if (id === 'morning_plan') setShowNewPlan(true);
              }}
              className="flex flex-col items-center gap-1 py-2 text-[11px] font-semibold text-slate-400 aria-current:bg-indigo-500/10 aria-current:text-indigo-400">
              <Icon size={20} className={id === 'morning_plan' ? 'rounded-full bg-indigo-600 text-white p-0.5 scale-125' : undefined} />
              {label}
            </button>
          ))}
          <button onClick={() => setIsOpenMobileSidebar(true)} aria-expanded={isOpenMobileSidebar}
            className="flex flex-col items-center gap-1 py-2 text-[11px] font-semibold text-slate-400">
            <Menu size={20} />
            More
          </button>
        </nav>

        <footer className="hidden lg:block w-full shrink-0 border-t border-slate-200 dark:border-slate-800/60 bg-white/80 dark:bg-slate-900/90 backdrop-blur-md py-3 z-10">
          <div className="max-w-7xl mx-auto px-4 flex justify-center items-center overflow-hidden">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ 
                opacity: 1, 
                y: 0 
              }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex items-center gap-2"
            >
              <motion.div
                animate={{ 
                  opacity: [0.5, 1, 0.5],
                  y: [0, -2, 0],
                  textShadow: [
                    "0px 0px 0px rgba(79,70,229,0)",
                    "0px 0px 12px rgba(79,70,229,0.6)",
                    "0px 0px 0px rgba(79,70,229,0)"
                  ]
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="flex items-center gap-2 font-mono text-xs sm:text-sm tracking-[0.15em] font-extrabold text-indigo-600 dark:text-indigo-400"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600 dark:bg-indigo-500"></span>
                </span>
                <span>DEVELOPED BY DEEPAK SAHU</span>
                <span className="text-indigo-400 font-bold ml-1">|</span>
              </motion.div>
            </motion.div>
          </div>
        </footer>
      </div>
    </div>
  );
};


