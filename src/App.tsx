/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { StoreDashboardData, TopicEvaluation, ActionPlanItem } from './types';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { TopicByAreaView } from './components/TopicByAreaView';
import { ActionPlanView } from './components/ActionPlanView';
import { ActionPlansOverview } from './components/ActionPlansOverview';
import { NavigationDrawer } from './components/NavigationDrawer';

export default function App() {
  const [currentView, setCurrentView] = useState<
    'login' | 'dashboard' | 'topics' | 'action-plan' | 'action-plans-overview'
  >('login');

  const [storeCode, setStoreCode] = useState<string>('11154');
  const [activeRound, setActiveRound] = useState<string>('1');
  const [dashboardData, setDashboardData] = useState<StoreDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [selectedTopic, setSelectedTopic] = useState<TopicEvaluation | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  // Fetch store dashboard data
  const loadStoreData = async (code: string, round: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/store/${encodeURIComponent(code)}?round=${encodeURIComponent(round)}`);
      const data = await res.json();
      if (data && data.store) {
        setDashboardData(data);
        if (data.availableRounds && !data.availableRounds.includes(round) && round !== 'All') {
          setActiveRound(data.availableRounds[0] || '1');
        }
      }
    } catch (err) {
      console.error('Error fetching store data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (storeCode && currentView !== 'login') {
      loadStoreData(storeCode, activeRound);
    }
  }, [storeCode, activeRound, currentView]);

  // Login action
  const handleLogin = (code: string) => {
    setStoreCode(code);
    setActiveRound('1');
    setCurrentView('dashboard');
    loadStoreData(code, '1');
  };

  // Switch round filter
  const handleSelectRound = (round: string) => {
    setActiveRound(round);
  };

  // Select Area from Dashboard
  const handleSelectArea = (areaName: string) => {
    setSelectedArea(areaName);
    setCurrentView('topics');
  };

  // Select Topic from Topic List
  const handleSelectTopic = (topic: TopicEvaluation) => {
    setSelectedTopic(topic);
    setCurrentView('action-plan');
  };

  // Save Action Plan
  const handleSaveActionPlan = async (planPayload: Partial<ActionPlanItem>) => {
    try {
      const res = await fetch('/api/action-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planPayload),
      });
      const data = await res.json();
      if (data.success) {
        // Refresh dashboard data to update topic state
        loadStoreData(storeCode, activeRound);
      }
    } catch (err) {
      console.error('Error saving action plan:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans antialiased text-slate-800 selection:bg-emerald-100 selection:text-[#006837]">
      {/* Navigation Drawer */}
      <NavigationDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        store={dashboardData?.store || null}
        onNavigate={(view) => setCurrentView(view)}
        onLogout={() => setCurrentView('login')}
      />

      {/* View Switcher */}
      {currentView === 'login' && <LoginView onLogin={handleLogin} />}

      {currentView === 'dashboard' && dashboardData && (
        <DashboardView
          data={dashboardData}
          activeRound={activeRound}
          onSelectRound={handleSelectRound}
          onSelectArea={handleSelectArea}
          onOpenMenu={() => setIsDrawerOpen(true)}
          onLogout={() => setCurrentView('login')}
        />
      )}

      {currentView === 'topics' && dashboardData && (
        <TopicByAreaView
          areaName={selectedArea}
          topics={dashboardData.topics}
          onSelectTopic={handleSelectTopic}
          onBackToDashboard={() => setCurrentView('dashboard')}
          onOpenMenu={() => setIsDrawerOpen(true)}
          onLogout={() => setCurrentView('login')}
        />
      )}

      {currentView === 'action-plan' && selectedTopic && (
        <ActionPlanView
          storeCode={storeCode}
          topic={selectedTopic}
          onBack={() => setCurrentView('action-plans-overview')}
          onSave={handleSaveActionPlan}
        />
      )}

      {currentView === 'action-plans-overview' && dashboardData && (
        <ActionPlansOverview
          topics={dashboardData.topics}
          storeCode={storeCode}
          storeName={dashboardData.store.nameTh}
          onSelectTopic={handleSelectTopic}
          onBackToDashboard={() => setCurrentView('dashboard')}
          onOpenMenu={() => setIsDrawerOpen(true)}
          onLogout={() => setCurrentView('login')}
        />
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center">
          <div className="bg-white px-6 py-4 rounded-2xl shadow-xl border border-emerald-100 flex items-center space-x-3">
            <div className="w-5 h-5 border-3 border-[#006837] border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-bold text-slate-800">กำลังโหลดข้อมูลสาขา...</span>
          </div>
        </div>
      )}
    </div>
  );
}
