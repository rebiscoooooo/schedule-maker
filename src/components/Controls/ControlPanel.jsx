import React from 'react';
import { useSchedule } from '../../context/ScheduleContext';
import ControlTabs from './ControlTabs';
import ManualEntryTab from './ManualEntryTab';
import SmartImportTab from './SmartImportTab';
import ThemesTab from './ThemesTab';
import ManageTab from './ManageTab';
import ExportBar from './ExportBar';

export default function ControlPanel() {
  const { activeTab } = useSchedule();

  return (
    <div className="lg-surface p-4 sm:p-6 space-y-5">
      <ControlTabs />

      <div className="min-h-[340px]">
        {activeTab === 'manual' && <ManualEntryTab />}
        {activeTab === 'import' && <SmartImportTab />}
        {activeTab === 'themes' && <ThemesTab />}
        {activeTab === 'manage' && <ManageTab />}
      </div>

      <ExportBar />
    </div>
  );
}
