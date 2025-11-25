import React, { useState, useEffect } from 'react';
import TabBar from './components/TabBar';
import LoveCounter from './components/LoveCounter';
import JournalView from './components/JournalView';
import GalleryView from './components/GalleryView';
import { Tab, JournalEntry, UserSettings } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.HOME);
  
  // State for data
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [points, setPoints] = useState<number>(0);
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  
  // Updated settings for Da Qing and Qing Zhi
  const [settings] = useState<UserSettings>({
    startDate: '2023-11-19T00:00:00', 
    userName: '大庆',
    partnerName: '庆芝'
  });

  // Load from local storage on mount
  useEffect(() => {
    const savedEntries = localStorage.getItem('lovelog_entries');
    if (savedEntries) setEntries(JSON.parse(savedEntries));

    const savedImages = localStorage.getItem('lovelog_images');
    if (savedImages) setGalleryImages(JSON.parse(savedImages));

    const savedPoints = localStorage.getItem('lovelog_points');
    if (savedPoints) setPoints(parseInt(savedPoints, 10));

    const savedBg = localStorage.getItem('lovelog_bg_image');
    if (savedBg) setBackgroundImage(savedBg);
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('lovelog_entries', JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    if (galleryImages.length > 0) {
        try {
            localStorage.setItem('lovelog_images', JSON.stringify(galleryImages));
        } catch (e) {
            console.warn("Storage full or error", e);
        }
    }
  }, [galleryImages]);

  useEffect(() => {
      localStorage.setItem('lovelog_points', points.toString());
  }, [points]);

  useEffect(() => {
      if (backgroundImage) {
        localStorage.setItem('lovelog_bg_image', backgroundImage);
      }
  }, [backgroundImage]);

  const handleAddEntry = (entry: JournalEntry) => {
    setEntries(prev => [...prev, entry]);
    setActiveTab(Tab.JOURNAL); 
    
    // Daily Check-in Logic
    const todayStr = new Date().toDateString(); // e.g. "Mon Nov 19 2023"
    const lastCheckIn = localStorage.getItem('lovelog_last_checkin');

    if (lastCheckIn !== todayStr) {
        // First post of the day
        setPoints(prev => prev + 1);
        localStorage.setItem('lovelog_last_checkin', todayStr);
        // We will show an alert in the JournalView or let the UI update handle it
        setTimeout(() => alert("🎉 每日打卡成功！积分 +1"), 500);
    }
  };

  const handleAddImage = (base64: string) => {
      setGalleryImages(prev => [base64, ...prev]);
  };

  const handleSetBackground = (base64: string) => {
      setBackgroundImage(base64);
      alert("✅ 已成功设置为背景壁纸！");
  };

  const handleRedeem = (cost: number, itemName: string) => {
      if (points >= cost) {
          setPoints(prev => prev - cost);
          return true; // Success
      } else {
          return false; // Not enough points
      }
  };

  const renderContent = () => {
    switch (activeTab) {
      case Tab.HOME:
        return <LoveCounter settings={settings} points={points} onRedeem={handleRedeem} />;
      case Tab.JOURNAL:
        return <JournalView entries={entries} addEntry={handleAddEntry} />;
      case Tab.GALLERY:
        return (
            <GalleryView 
                images={galleryImages} 
                onAddImage={handleAddImage} 
                onSetBackground={handleSetBackground}
            />
        );
      default:
        return <LoveCounter settings={settings} points={points} onRedeem={handleRedeem} />;
    }
  };

  return (
    // Responsive Layout Container
    <div className="min-h-screen font-sans bg-[#F2F2F7] sm:bg-gray-200 sm:flex sm:justify-center sm:items-center">
      <div className="
        w-full h-[100dvh] bg-[#F2F2F7] relative overflow-hidden flex flex-col
        sm:max-w-md sm:h-[850px] sm:rounded-[40px] sm:shadow-2xl sm:border-[8px] sm:border-gray-900
      ">
        
        {/* iOS Dynamic Island - Only visible in Desktop Simulation Mode */}
        <div className="hidden sm:block absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-7 bg-black rounded-b-2xl z-50"></div>

        {/* Dynamic Background Layer */}
        {backgroundImage && (
            <div 
                className="absolute inset-0 bg-cover bg-center z-0 transition-all duration-500"
                style={{ backgroundImage: `url(${backgroundImage})` }}
            ></div>
        )}

        {/* Glassmorphism Overlay (Adaptive Opacity) */}
        {/* If there is a background image, we add a white/85 backdrop. If not, just transparent (parent bg applies) */}
        <div className={`absolute inset-0 z-0 ${backgroundImage ? 'bg-white/85 backdrop-blur-md' : ''}`}></div>

        {/* Content Area - Flex grow to fill available space minus TabBar */}
        <main className="flex-1 overflow-y-auto no-scrollbar pb-24 relative z-10">
             {/* Status Bar Spacer (Transparent so BG shows through) */}
            <div className="h-12 w-full sticky top-0 z-30 shrink-0"></div>
            {renderContent()}
        </main>

        <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
      </div>
    </div>
  );
};

export default App;