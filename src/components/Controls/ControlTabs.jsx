import React from 'react';
import { useSchedule } from '../../context/ScheduleContext';

export default function ControlTabs() {
  const { activeTab, setActiveTab, totalSubjectCount } = useSchedule();

  const tabs = [
    { id: 'manual', label: 'Manual', fullLabel: 'Manual Entry', icon: 'fa-solid fa-pen-nib' },
    { id: 'import', label: 'Import', fullLabel: 'Smart Import', icon: 'fa-solid fa-bolt' },
    { id: 'themes', label: 'Studio', fullLabel: 'Wallpaper Studio', icon: 'fa-solid fa-wand-magic-sparkles' },
    { id: 'manage', label: `Manage (${totalSubjectCount})`, fullLabel: `Manage (${totalSubjectCount})`, icon: 'fa-solid fa-list-check' },
  ];

  return (
    <nav className="lg-segmented overflow-x-auto" aria-label="Editor sections">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            className={`nav-tab-pill ${isActive ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <i className={`${tab.icon} text-[11px] ${isActive ? 'lg-text-accent' : ''}`}></i>
            <span className="hidden sm:inline">{tab.fullLabel}</span>
            <span className="sm:hidden">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
