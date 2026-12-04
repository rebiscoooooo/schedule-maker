import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  STORAGE_KEY,
  SETTINGS_KEY,
  CUSTOM_THEMES_KEY,
  USER_PRESETS_KEY,
  DAYS_OF_WEEK,
  CLOCK_SAFE_TOP,
  DEFAULT_SETTINGS,
  SECTION_DEFAULT_KEYS,
} from '../constants/config';
import { THEMES } from '../constants/themes';
import { hexToRgba } from '../utils/styleEngine';

const ScheduleContext = createContext(null);

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
}

export function parseTimeForSorting(timeStr) {
  if (!timeStr || timeStr === 'TBA') return 9999;
  const startTime = timeStr.split('-')[0].trim();
  const match = startTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM|A|P)?/i);
  if (!match) return 9999;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const ampm = match[3] ? match[3].toUpperCase() : null;
  if (ampm && ampm.startsWith('P') && hours < 12) hours += 12;
  if (ampm && ampm.startsWith('A') && hours === 12) hours = 0;
  if (!ampm && hours >= 1 && hours <= 6) {
    hours += 12;
  }
  return hours * 60 + mins;
}

const initialSchedule = DAYS_OF_WEEK.reduce((acc, day) => {
  acc[day] = [];
  return acc;
}, {});

function loadInitialSchedule() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const data = { ...initialSchedule };
      DAYS_OF_WEEK.forEach((day) => {
        if (Array.isArray(parsed[day])) {
          data[day] = parsed[day].filter(
            (item) =>
              !item.subject?.includes('DATA STRUCTURES') &&
              !item.subject?.includes('WEB SYSTEMS') &&
              !item.subject?.includes('APPLIED STATS') &&
              !item.subject?.includes('NETWORK ADMIN') &&
              !item.subject?.includes('INFO ASSURANCE') &&
              !item.subject?.includes('CAPSTONE 4101') &&
              !item.subject?.includes('DISCRETE MATH')
          );
        }
      });
      return data;
    }
  } catch (e) {
    console.warn('Error loading schedule from localStorage:', e);
  }
  return initialSchedule;
}

function loadInitialSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const merged = { ...DEFAULT_SETTINGS, ...parsed };
      // Backward compatibility: if user had customBg previously without bgMode, keep photo & overlay visible
      if (!parsed.bgMode && parsed.customBg) {
        merged.bgMode = 'photo';
        merged.bgOverlayEnabled = true;
      }
      // The header is now locked & centered: migrate any previously dragged position so it
      // can never overlap the lock-screen clock or sit off-center.
      merged.headerTopOffset = Math.max(CLOCK_SAFE_TOP, Number(merged.headerTopOffset) || 190);
      merged.headerOffsetX = 0;
      return merged;
    }
  } catch (e) {
    console.warn('Error loading settings from localStorage:', e);
  }
  return DEFAULT_SETTINGS;
}

function loadCustomThemes() {
  try {
    const saved = localStorage.getItem(CUSTOM_THEMES_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (e) {
    console.warn('Error loading custom themes:', e);
  }
  return [];
}

function loadUserPresets() {
  try {
    const saved = localStorage.getItem(USER_PRESETS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch (e) {
    console.warn('Error loading user presets:', e);
  }
  return [];
}

const MAX_HISTORY = 40;

export function ScheduleProvider({ children }) {
  const [scheduleData, setScheduleData] = useState(loadInitialSchedule);
  const [appSettings, setAppSettings] = useState(loadInitialSettings);
  const [customThemes, setCustomThemes] = useState(loadCustomThemes);
  const [userPresets, setUserPresets] = useState(loadUserPresets);

  const [editingClass, setEditingClass] = useState(null);
  const [activeTab, setActiveTab] = useState('manual');
  const [studioCategory, setStudioCategory] = useState('themes');
  const [toast, setToast] = useState({ message: '', type: 'info', visible: false });
  const [ocrModal, setOcrModal] = useState({ visible: false, progress: 0, status: '' });
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [patchNotesOpen, setPatchNotesOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    tone: 'danger',
    onConfirm: null,
  });

  // Undo / Redo History for appSettings
  const [pastHistory, setPastHistory] = useState([]);
  const [futureHistory, setFutureHistory] = useState([]);
  const lastHistoryPushRef = useRef(0);
  const toastTimerRef = useRef(null);

  // Sync scheduleData to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scheduleData));
    } catch (e) {
      console.warn('Could not save scheduleData to localStorage:', e);
    }
  }, [scheduleData]);

  // Sync customThemes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(customThemes));
    } catch (e) {
      console.warn('Could not save customThemes to localStorage:', e);
    }
  }, [customThemes]);

  // Sync userPresets to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(USER_PRESETS_KEY, JSON.stringify(userPresets));
    } catch (e) {
      console.warn('Could not save userPresets to localStorage:', e);
    }
  }, [userPresets]);

  // Sync appSettings to localStorage, appearance attribute, and CSS custom properties
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(appSettings));
    } catch (e) {
      // If customBg dataURL is too large for localStorage quota, save settings without customBg
      try {
        const { customBg: _omit, ...withoutPhoto } = appSettings;
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(withoutPhoto));
      } catch {
        console.warn('Could not persist settings to localStorage:', e);
      }
    }

    const root = document.documentElement;
    root.setAttribute('data-appearance', appSettings.appAppearance || 'dark');

    const opacity = (appSettings.cardOpacity ?? 72) / 100;
    const blur = appSettings.cardBlur ?? 24;
    const timeBadgeOpacity = (appSettings.timeBadgeOpacity ?? 65) / 100;

    root.style.setProperty('--card-opacity', opacity);
    root.style.setProperty('--card-blur', `${blur}px`);
    root.style.setProperty('--card-radius', `${appSettings.cardRadius ?? 18}px`);
    root.style.setProperty('--card-pad-x', `${appSettings.cardPaddingX ?? 14}px`);
    root.style.setProperty('--card-pad-y', `${appSettings.cardPaddingY ?? 10}px`);
    root.style.setProperty('--card-border-thickness', `${appSettings.cardBorderThickness ?? 1}px`);
    root.style.setProperty('--card-surface-brightness', `${appSettings.cardSurfaceBrightness ?? 100}%`);
    root.style.setProperty('--cards-width-pct', `${appSettings.cardsWidthPercent ?? 93}%`);
    root.style.setProperty('--day-title-color', appSettings.dayTitleColor || '#7d8fa6');
    root.style.setProperty('--subject-color', appSettings.subjectColor || '#ffffff');
    root.style.setProperty('--subject-font', appSettings.subjectFont || "'Plus Jakarta Sans', sans-serif");
    root.style.setProperty('--subject-font-size', `${appSettings.subjectFontSize ?? 10}px`);
    root.style.setProperty('--subject-font-weight', String(appSettings.subjectFontWeight ?? 700));
    root.style.setProperty('--subject-letter-spacing', `${appSettings.subjectLetterSpacing ?? 0.3}px`);
    root.style.setProperty('--time-color', appSettings.timeColor || '#cbd5e1');
    root.style.setProperty('--time-font', appSettings.timeFont || "'Plus Jakarta Sans', sans-serif");
    root.style.setProperty('--time-font-size', `${appSettings.timeFontSize ?? 9}px`);
    root.style.setProperty('--time-font-weight', String(appSettings.timeFontWeight ?? 600));
    root.style.setProperty(
      '--time-badge-bg',
      hexToRgba(appSettings.timeBadgeBg || '#040914', timeBadgeOpacity, [4, 9, 20])
    );
    root.style.setProperty('--room-color', appSettings.roomColor || '#64748b');
    root.style.setProperty('--room-font-size', `${appSettings.roomFontSize ?? 9}px`);
  }, [appSettings]);

  // Toast helper
  const showToast = useCallback((message, type = 'info') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type, visible: true });
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3600);
  }, []);

  const hideToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  // Confirmation Dialog helpers
  const requestConfirm = useCallback(
    ({ title, message, confirmLabel = 'Confirm', tone = 'danger', onConfirm }) => {
      setConfirmDialog({ open: true, title, message, confirmLabel, tone, onConfirm });
    },
    []
  );

  const closeConfirm = useCallback(() => {
    setConfirmDialog((prev) => ({ ...prev, open: false, onConfirm: null }));
  }, []);

  // Update Settings with intelligent coalesced Undo/Redo tracking
  const updateSettings = useCallback((partial, options = {}) => {
    const { skipHistory = false } = options;
    setAppSettings((prev) => {
      const next = typeof partial === 'function' ? { ...prev, ...partial(prev) } : { ...prev, ...partial };
      if (!skipHistory) {
        const now = Date.now();
        // Coalesce rapid slider updates within 450ms into a single undo snapshot
        if (now - lastHistoryPushRef.current > 450) {
          setPastHistory((h) => [...h.slice(-(MAX_HISTORY - 1)), prev]);
          setFutureHistory([]);
        }
        lastHistoryPushRef.current = now;
      }
      return next;
    });
  }, []);

  // Undo & Redo
  const undo = useCallback(() => {
    setPastHistory((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setAppSettings((current) => {
        setFutureHistory((future) => [current, ...future.slice(0, MAX_HISTORY - 1)]);
        return previous;
      });
      lastHistoryPushRef.current = 0;
      return past.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFutureHistory((future) => {
      if (future.length === 0) return future;
      const next = future[0];
      setAppSettings((current) => {
        setPastHistory((past) => [...past.slice(-(MAX_HISTORY - 1)), current]);
        return next;
      });
      lastHistoryPushRef.current = 0;
      return future.slice(1);
    });
  }, []);

  // Global keyboard shortcuts for Undo / Redo (when not typing inside text inputs)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  // Apply Built-In or Custom Theme
  const applyTheme = useCallback(
    (themeObj) => {
      if (!themeObj) return;
      updateSettings((prev) => {
        const keepPhoto = prev.bgMode === 'photo' && prev.customBg;
        const nextBgMode = keepPhoto ? 'photo' : 'theme';
        const presetUpdates = themeObj.preset ? { ...themeObj.preset } : {};
        return {
          ...presetUpdates,
          theme: themeObj.id,
          bgMode: nextBgMode,
          bgOverlayEnabled: keepPhoto ? prev.bgOverlayEnabled : false,
        };
      });
    },
    [updateSettings]
  );

  // Reset single key, section, or all customization settings
  const resetSetting = useCallback(
    (key) => {
      if (key in DEFAULT_SETTINGS) {
        updateSettings({ [key]: DEFAULT_SETTINGS[key] });
      }
    },
    [updateSettings]
  );

  const resetSection = useCallback(
    (sectionKey) => {
      const keys = SECTION_DEFAULT_KEYS[sectionKey];
      if (!keys) return;
      const partial = {};
      keys.forEach((k) => {
        partial[k] = DEFAULT_SETTINGS[k];
      });
      updateSettings(partial);
      showToast(`Reset ${sectionKey} settings to default.`, 'info');
    },
    [updateSettings, showToast]
  );

  const resetAllSettings = useCallback(() => {
    updateSettings((prev) => ({
      ...DEFAULT_SETTINGS,
      appAppearance: prev.appAppearance,
    }));
    showToast('All wallpaper customizations reset to defaults.', 'info');
  }, [updateSettings, showToast]);

  // Custom Theme CRUD
  const saveCustomTheme = useCallback(
    (themeData) => {
      const newTheme = {
        id: themeData.id || `custom-${generateId()}`,
        name: (themeData.name || 'My Custom Theme').trim(),
        subtitle: (themeData.subtitle || 'Custom Glass').trim(),
        category: 'custom',
        isCustom: true,
        bgCss: themeData.bgCss,
        style: { background: themeData.bgCss },
        titleClass: themeData.isLightTheme ? 'text-slate-900' : 'text-white',
        isLightTheme: Boolean(themeData.isLightTheme),
        preset: { ...themeData.preset },
      };

      setCustomThemes((prev) => {
        const exists = prev.some((t) => t.id === newTheme.id);
        return exists ? prev.map((t) => (t.id === newTheme.id ? newTheme : t)) : [newTheme, ...prev];
      });

      applyTheme(newTheme);
      showToast(`Theme "${newTheme.name}" saved and applied!`, 'success');
      return newTheme;
    },
    [applyTheme, showToast]
  );

  const duplicateTheme = useCallback(
    (sourceTheme) => {
      if (!sourceTheme) return;
      const bgCss = sourceTheme.bgCss || sourceTheme.style?.background || 'linear-gradient(145deg, #141f36, #020617)';
      const copy = {
        id: `custom-${generateId()}`,
        name: `${sourceTheme.name} Copy`,
        subtitle: sourceTheme.subtitle || 'Custom Glass',
        category: 'custom',
        isCustom: true,
        bgCss,
        style: { background: bgCss },
        titleClass: sourceTheme.titleClass || 'text-white',
        isLightTheme: Boolean(sourceTheme.isLightTheme),
        preset: { ...(sourceTheme.preset || {}) },
      };
      setCustomThemes((prev) => [copy, ...prev]);
      showToast(`Duplicated "${sourceTheme.name}" to Custom Themes.`, 'success');
      return copy;
    },
    [showToast]
  );

  const deleteCustomTheme = useCallback(
    (themeId) => {
      setCustomThemes((prev) => prev.filter((t) => t.id !== themeId));
      setAppSettings((prev) => (prev.theme === themeId ? { ...prev, theme: 'obsidian' } : prev));
      showToast('Custom theme deleted.', 'info');
    },
    [showToast]
  );

  const restoreDefaultThemes = useCallback(() => {
    setCustomThemes([]);
    const obsidian = THEMES.find((t) => t.id === 'obsidian');
    if (obsidian) applyTheme(obsidian);
    showToast('Restored default built-in themes.', 'info');
  }, [applyTheme, showToast]);

  // User Studio Presets CRUD
  const saveUserPreset = useCallback(
    (name) => {
      const cleanName = (name || '').trim() || `Preset ${userPresets.length + 1}`;
      const { customBg: _ignorePhoto, ...settingsSnapshot } = appSettings;
      const preset = {
        id: `preset-${generateId()}`,
        name: cleanName,
        createdAt: Date.now(),
        settings: settingsSnapshot,
      };
      setUserPresets((prev) => [preset, ...prev]);
      showToast(`Saved studio preset "${cleanName}".`, 'success');
      return preset;
    },
    [appSettings, userPresets.length, showToast]
  );

  const loadUserPreset = useCallback(
    (preset) => {
      if (!preset?.settings) return;
      updateSettings((prev) => ({
        ...preset.settings,
        appAppearance: prev.appAppearance,
        customBg: prev.customBg,
      }));
      showToast(`Loaded preset "${preset.name}".`, 'success');
    },
    [updateSettings, showToast]
  );

  const deleteUserPreset = useCallback(
    (presetId) => {
      setUserPresets((prev) => prev.filter((p) => p.id !== presetId));
      showToast('Preset deleted.', 'info');
    },
    [showToast]
  );

  // Custom Wallpaper Elements CRUD
  const addCustomElement = useCallback(
    (text = 'Stay Focused') => {
      const el = {
        id: `el-${generateId()}`,
        text: text.trim() || 'Custom Note',
        x: 50,
        y: 88,
        fontSize: 10.5,
        color: '#ffffff',
        bgOpacity: 36,
        pill: true,
        fontWeight: 600,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      };
      updateSettings((prev) => ({
        customElements: [...(prev.customElements || []), el],
      }));
      showToast('Added draggable text element to wallpaper.', 'success');
      return el;
    },
    [updateSettings, showToast]
  );

  const updateCustomElement = useCallback(
    (id, partial, options) => {
      updateSettings(
        (prev) => ({
          customElements: (prev.customElements || []).map((el) =>
            el.id === id ? { ...el, ...partial } : el
          ),
        }),
        options
      );
    },
    [updateSettings]
  );

  const deleteCustomElement = useCallback(
    (id) => {
      updateSettings((prev) => ({
        customElements: (prev.customElements || []).filter((el) => el.id !== id),
      }));
      showToast('Removed custom element.', 'info');
    },
    [updateSettings, showToast]
  );

  // Schedule CRUD (100% preserved)
  const addClass = useCallback(
    (day, time, subject, room) => {
      let success = false;
      setScheduleData((prev) => {
        const currentList = prev[day] || [];
        if (currentList.length >= 20) {
          showToast('Limit Reached: Max 20 subjects per day!', 'warning');
          return prev;
        }
        const newEntry = {
          id: generateId(),
          time: time || 'TBA',
          subject: subject || 'SUBJECT',
          room: room || 'TBA',
          sortValue: parseTimeForSorting(time),
        };
        const updatedList = [...currentList, newEntry].sort((a, b) => a.sortValue - b.sortValue);
        success = true;
        return { ...prev, [day]: updatedList };
      });
      return success;
    },
    [showToast]
  );

  const updateClass = useCallback(
    (origDay, origId, newDay, time, subject, room) => {
      setScheduleData((prev) => {
        const currentDayList = (prev[origDay] || []).filter((item) => item.id !== origId);
        const newEntry = {
          id: origId,
          time: time || 'TBA',
          subject: subject || 'SUBJECT',
          room: room || 'TBA',
          sortValue: parseTimeForSorting(time),
        };

        if (origDay === newDay) {
          const updated = [...currentDayList, newEntry].sort((a, b) => a.sortValue - b.sortValue);
          return { ...prev, [origDay]: updated };
        }
        const targetDayList = [...(prev[newDay] || []), newEntry].sort((a, b) => a.sortValue - b.sortValue);
        return {
          ...prev,
          [origDay]: currentDayList,
          [newDay]: targetDayList,
        };
      });
      setEditingClass(null);
      showToast('Subject updated successfully!', 'success');
    },
    [showToast]
  );

  const deleteClass = useCallback(
    (day, id) => {
      setScheduleData((prev) => ({
        ...prev,
        [day]: (prev[day] || []).filter((item) => item.id !== id),
      }));
      showToast('Subject removed from schedule.', 'info');
    },
    [showToast]
  );

  const clearAllClasses = useCallback(() => {
    setScheduleData(
      DAYS_OF_WEEK.reduce((acc, day) => {
        acc[day] = [];
        return acc;
      }, {})
    );
    setEditingClass(null);
    showToast('Schedule cleared.', 'info');
  }, [showToast]);

  const importClasses = useCallback(
    (classesArray, options = {}) => {
      const { replace = false } = options;
      if (!classesArray || classesArray.length === 0) return 0;

      // Build clean starting map (either fresh empty week or copy of current schedule)
      const baseData = replace
        ? DAYS_OF_WEEK.reduce((acc, day) => {
            acc[day] = [];
            return acc;
          }, {})
        : DAYS_OF_WEEK.reduce((acc, day) => {
            acc[day] = [...(scheduleData[day] || [])];
            return acc;
          }, {});

      let addedCount = 0;

      classesArray.forEach(({ day, time, subject, room }) => {
        if (!DAYS_OF_WEEK.includes(day)) return;
        const cleanTime = (time || 'TBA').trim();
        const cleanSubject = (subject || 'SUBJECT').trim();
        const cleanRoom = (room || 'TBA').trim();

        // Prevent exact duplicates on the same day
        const isDuplicate = baseData[day].some(
          (item) =>
            item.time.toLowerCase() === cleanTime.toLowerCase() &&
            item.subject.toLowerCase() === cleanSubject.toLowerCase() &&
            item.room.toLowerCase() === cleanRoom.toLowerCase()
        );
        if (isDuplicate) return;

        if (baseData[day].length < 20) {
          baseData[day].push({
            id: generateId(),
            time: cleanTime,
            subject: cleanSubject,
            room: cleanRoom,
            sortValue: parseTimeForSorting(cleanTime),
          });
          addedCount++;
        }
      });

      DAYS_OF_WEEK.forEach((day) => {
        baseData[day].sort((a, b) => a.sortValue - b.sortValue);
      });

      setScheduleData(baseData);
      if (replace) setEditingClass(null);
      return addedCount;
    },
    [scheduleData]
  );

  const loadSampleSchedule = useCallback(() => {
    const sample = [
      { day: 'MONDAY', time: '8:00 - 10:00', subject: 'CS 3101 ALGORITHMS', room: 'IT LEC 204' },
      { day: 'MONDAY', time: '1:00 - 3:00', subject: 'HCI 3202 UI DESIGN', room: 'MAC LAB 1' },
      { day: 'TUESDAY', time: '9:30 - 11:30', subject: 'MATH 2104 LINEAR ALG', room: 'RM 308' },
      { day: 'WEDNESDAY', time: '8:00 - 10:00', subject: 'CS 3101 ALGORITHMS', room: 'IT LEC 204' },
      { day: 'WEDNESDAY', time: '2:00 - 4:00', subject: 'SYS 3305 CLOUD ARCH', room: 'NET LAB 2' },
      { day: 'THURSDAY', time: '10:00 - 12:00', subject: 'ENG 2201 TECH WRITING', room: 'RM 215' },
      { day: 'FRIDAY', time: '1:00 - 3:00', subject: 'HCI 3202 STUDIO LAB', room: 'MAC LAB 1' },
    ];
    importClasses(sample);
    showToast('Sample schedule loaded so you can design immediately!', 'success');
  }, [importClasses, showToast]);

  const startEditing = useCallback(
    (day, id) => {
      const list = scheduleData[day] || [];
      const item = list.find((c) => c.id === id);
      if (item) {
        setEditingClass({ day, ...item });
        setActiveTab('manual');
      }
    },
    [scheduleData]
  );

  const cancelEditing = useCallback(() => {
    setEditingClass(null);
  }, []);

  const totalSubjectCount = useMemo(() => {
    return DAYS_OF_WEEK.reduce((acc, day) => acc + (scheduleData[day]?.length || 0), 0);
  }, [scheduleData]);

  const allThemes = useMemo(() => [...customThemes, ...THEMES], [customThemes]);

  const activeCustomTheme = useMemo(
    () => customThemes.find((t) => t.id === appSettings.theme) || null,
    [customThemes, appSettings.theme]
  );

  const value = {
    scheduleData,
    appSettings,
    customThemes,
    allThemes,
    activeCustomTheme,
    userPresets,
    editingClass,
    activeTab,
    studioCategory,
    toast,
    ocrModal,
    exportModalOpen,
    patchNotesOpen,
    confirmDialog,
    totalSubjectCount,
    canUndo: pastHistory.length > 0,
    canRedo: futureHistory.length > 0,
    showToast,
    hideToast,
    setOcrModal,
    setExportModalOpen,
    setPatchNotesOpen,
    requestConfirm,
    closeConfirm,
    updateSettings,
    undo,
    redo,
    applyTheme,
    resetSetting,
    resetSection,
    resetAllSettings,
    saveCustomTheme,
    duplicateTheme,
    deleteCustomTheme,
    restoreDefaultThemes,
    saveUserPreset,
    loadUserPreset,
    deleteUserPreset,
    addCustomElement,
    updateCustomElement,
    deleteCustomElement,
    addClass,
    updateClass,
    deleteClass,
    clearAllClasses,
    importClasses,
    loadSampleSchedule,
    startEditing,
    cancelEditing,
    setActiveTab,
    setStudioCategory,
  };

  return <ScheduleContext.Provider value={value}>{children}</ScheduleContext.Provider>;
}

export function useSchedule() {
  const context = useContext(ScheduleContext);
  if (!context) {
    throw new Error('useSchedule must be used within a ScheduleProvider');
  }
  return context;
}
