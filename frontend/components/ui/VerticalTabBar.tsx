import React from 'react';
import { Href, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { SectionRail } from './SectionRail';
import { useNavigation, SidebarOption } from '@/contexts/NavigationContext';

/**
 * @file VerticalTabBar.tsx
 * @description The current tab's sections (and the global Analytics /
 * Settings): picks the options from the navigation context and handles a
 * selection; `SectionRail` draws them. Hidden in focus mode.
 */

export function VerticalTabBar() {
  const router = useRouter();
  const { currentSidebarOption, setCurrentSidebarOption, getSidebarOptions, getCurrentConfig, focusMode } =
    useNavigation();

  const config = getCurrentConfig();
  const sidebarOptions = getSidebarOptions();

  // Select the first item when nothing is selected yet.
  React.useEffect(() => {
    if (!currentSidebarOption && sidebarOptions.length > 0) {
      const firstOption = sidebarOptions.find((opt) => opt.id !== 'separator');
      if (firstOption) setCurrentSidebarOption(firstOption.id);
    }
  }, [currentSidebarOption, sidebarOptions, setCurrentSidebarOption]);

  if (!config || focusMode) return null;

  const isGlobal = (option: SidebarOption) => config.globalOptions.some((go) => go.id === option.id);
  const options = sidebarOptions.filter((option) => option.id !== 'separator');

  const select = (option: SidebarOption) => {
    if (process.env.EXPO_OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentSidebarOption(option.id);
    // Global options (Analytics, Settings) are routes of their own.
    if (isGlobal(option)) router.push(option.route as Href);
  };

  return (
    <SectionRail
      options={options}
      current={currentSidebarOption}
      tabKey={config.mode}
      onSelect={select}
      isGlobal={isGlobal}
    />
  );
}
