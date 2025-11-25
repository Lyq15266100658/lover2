import React from 'react';
import { Tab } from '../types';

interface TabBarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const TabBar: React.FC<TabBarProps> = ({ activeTab, onTabChange }) => {
  const getTabClass = (tab: Tab) => 
    `flex flex-col items-center justify-center w-full h-full space-y-1 ${
      activeTab === tab ? 'text-ios-pink' : 'text-gray-400'
    }`;

  return (
    <div className="absolute bottom-0 left-0 right-0 h-[83px] bg-white/90 backdrop-blur-xl border-t border-gray-200 pb-5 z-50 transition-all">
      <div className="flex justify-around items-center h-full px-2">
        <button onClick={() => onTabChange(Tab.HOME)} className={getTabClass(Tab.HOME)}>
          <i className={`fas fa-heart text-xl ${activeTab === Tab.HOME ? 'animate-pulse' : ''}`}></i>
          <span className="text-[10px] font-medium">Love</span>
        </button>
        <button onClick={() => onTabChange(Tab.JOURNAL)} className={getTabClass(Tab.JOURNAL)}>
          <i className="fas fa-book-open text-xl"></i>
          <span className="text-[10px] font-medium">Diary</span>
        </button>
        <button onClick={() => onTabChange(Tab.GALLERY)} className={getTabClass(Tab.GALLERY)}>
          <i className="fas fa-images text-xl"></i>
          <span className="text-[10px] font-medium">Gallery</span>
        </button>
      </div>
    </div>
  );
};

export default TabBar;