import React, { useEffect, useState } from 'react';
import { UserSettings } from '../types';
import { generateLoveNote } from '../services/geminiService';

interface LoveCounterProps {
  settings: UserSettings;
  points: number;
  onRedeem: (cost: number, item: string) => boolean;
}

const LoveCounter: React.FC<LoveCounterProps> = ({ settings, points, onRedeem }) => {
  const [days, setDays] = useState(0);
  const [nextMilestone, setNextMilestone] = useState(0);
  const [loveNote, setLoveNote] = useState<string>("");
  const [loadingNote, setLoadingNote] = useState(false);

  useEffect(() => {
    const start = new Date(settings.startDate).getTime();
    const now = new Date().getTime();
    const diff = now - start;
    const daysCount = Math.floor(diff / (1000 * 60 * 60 * 24));
    setDays(daysCount);

    // Calculate next 100-day milestone
    const nextTarget = (Math.floor(daysCount / 100) + 1) * 100;
    setNextMilestone(nextTarget - daysCount);
    
    // Initial sweet note
    setLoveNote("点击下方按钮，生成今日份甜蜜✨");
  }, [settings.startDate]);

  const handleGetLoveNote = async () => {
      setLoadingNote(true);
      const note = await generateLoveNote(`${settings.userName}和${settings.partnerName}`);
      setLoveNote(note);
      setLoadingNote(false);
  };

  const coupons = [
      { icon: '💆', label: '按摩券', cost: 5, color: 'bg-purple-100 text-purple-600' },
      { icon: '🍽️', label: '大餐券', cost: 10, color: 'bg-orange-100 text-orange-600' },
      { icon: '🥺', label: '原谅券', cost: 20, color: 'bg-green-100 text-green-600' },
      { icon: '🎬', label: '电影券', cost: 20, color: 'bg-blue-100 text-blue-600' },
  ];

  const handleUseCoupon = (label: string, cost: number) => {
      if (onRedeem(cost, label)) {
          alert(`🎉 兑换成功！\n请截图发给${settings.partnerName}使用一张【${label}】！`);
      } else {
          alert(`⚠️ 积分不足！\n还差 ${cost - points} 积分。\n快去写日记打卡吧！(每日+1分)`);
      }
  };

  return (
    <div className="flex flex-col items-center p-6 space-y-8 fade-in pt-10">
      
      {/* Main Counter */}
      <div className="relative group cursor-pointer" onClick={handleGetLoveNote}>
        <div className="absolute -inset-2 bg-gradient-to-r from-pink-400 to-red-400 rounded-full blur opacity-30 group-hover:opacity-60 transition duration-1000"></div>
        <div className="relative w-56 h-56 bg-white rounded-full flex items-center justify-center shadow-2xl border-[6px] border-white">
             <div className="flex flex-col items-center">
                <i className="fas fa-heart text-5xl text-ios-pink mb-3 animate-pulse"></i>
                <span className="text-5xl font-bold text-gray-800 tracking-tighter">{days}</span>
                <span className="text-sm text-gray-400 font-medium uppercase tracking-widest mt-1">天</span>
             </div>
        </div>
        {/* Milestone Badge */}
        <div className="absolute bottom-0 right-0 bg-white shadow-lg rounded-full px-3 py-1 text-xs font-bold text-ios-pink border border-pink-100 transform translate-x-2">
            下个纪念日: {nextMilestone}天后
        </div>
      </div>
      
      {/* Names & Info */}
      <div className="text-center space-y-1">
        <h2 className="text-3xl font-bold text-gray-800 tracking-tight">
            {settings.userName} <span className="text-ios-pink text-2xl">&</span> {settings.partnerName}
        </h2>
        <p className="text-gray-400 text-xs font-medium uppercase tracking-wide">
            Since {new Date(settings.startDate).toLocaleDateString()}
        </p>
      </div>

      {/* Points Display */}
      <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl p-4 w-full shadow-lg text-white flex justify-between items-center transform hover:scale-[1.02] transition-transform">
          <div className="flex flex-col">
              <span className="text-xs font-bold opacity-80 uppercase tracking-wider">恋爱积分</span>
              <span className="text-3xl font-bold">{points} <span className="text-lg font-normal">pts</span></span>
          </div>
          <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <i className="fas fa-coins text-xl"></i>
          </div>
      </div>

      {/* AI Love Note Card */}
      <div className="w-full bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-ios border border-white/50 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-ios-pink"></div>
          <p className="text-gray-600 italic text-sm leading-relaxed min-h-[40px] flex items-center justify-center">
             "{loveNote}"
          </p>
          <button 
            onClick={handleGetLoveNote} 
            disabled={loadingNote}
            className="mt-3 text-xs font-bold text-ios-pink flex items-center justify-center mx-auto space-x-1"
          >
             {loadingNote ? <i className="fas fa-spinner animate-spin"></i> : <i className="fas fa-magic"></i>}
             <span>生成AI情话</span>
          </button>
      </div>

      {/* Love Coupons Section */}
      <div className="w-full pb-8">
          <h3 className="text-gray-800 font-bold mb-3 pl-1 flex items-center">
              <i className="fas fa-ticket-alt text-ios-pink mr-2"></i> 兑换商城
          </h3>
          <div className="grid grid-cols-2 gap-3">
              {coupons.map((coupon, idx) => {
                  const canAfford = points >= coupon.cost;
                  return (
                    <button 
                        key={idx}
                        onClick={() => handleUseCoupon(coupon.label, coupon.cost)}
                        className={`p-3 rounded-xl shadow-sm border flex flex-col items-start justify-between h-24 relative overflow-hidden transition-all active:scale-95
                            ${canAfford ? 'bg-white border-gray-100' : 'bg-gray-50 border-gray-200 opacity-70 grayscale'}
                        `}
                    >
                        <div className="flex items-center space-x-2 w-full">
                             <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${coupon.color}`}>
                                {coupon.icon}
                            </div>
                            <span className="font-bold text-gray-700 text-sm">{coupon.label}</span>
                        </div>
                        <div className="mt-2 w-full flex justify-between items-end">
                            <span className={`text-xs font-bold px-2 py-1 rounded-md ${canAfford ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-200 text-gray-500'}`}>
                                {coupon.cost} 积分
                            </span>
                            {!canAfford && <i className="fas fa-lock text-gray-300 text-sm"></i>}
                        </div>
                    </button>
                  )
              })}
          </div>
          <p className="text-center text-gray-400 text-[10px] mt-4">
              每日写日记打卡可获得 1 积分 ✨
          </p>
      </div>

    </div>
  );
};

export default LoveCounter;