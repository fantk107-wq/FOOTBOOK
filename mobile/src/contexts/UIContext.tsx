import React, { createContext, useContext, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

interface UIContextType {
  sidebarOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;
  sidebarAnim: Animated.Value;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const sidebarAnim = useRef(new Animated.Value(1)).current;

  const animate = (toValue: number) => {
    Animated.timing(sidebarAnim, {
      toValue,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // requis pour animer la largeur
    }).start();
  };

  const openSidebar = () => {
    setSidebarOpen(true);
    animate(1);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
    animate(0);
  };

  const toggleSidebar = () => {
    if (sidebarOpen) closeSidebar();
    else openSidebar();
  };

  return (
    <UIContext.Provider
      value={{ sidebarOpen, openSidebar, closeSidebar, toggleSidebar, sidebarAnim }}
    >
      {children}
    </UIContext.Provider>
  );
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
}