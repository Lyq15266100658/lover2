import React, { useRef } from 'react';

interface GalleryViewProps {
    images: string[];
    onAddImage: (base64: string) => void;
    onSetBackground: (base64: string) => void;
}

const GalleryView: React.FC<GalleryViewProps> = ({ images, onAddImage, onSetBackground }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Refs for long press logic
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const base64String = reader.result as string;
              onAddImage(base64String);
          };
          reader.readAsDataURL(file);
      }
  };

  // Long Press Handlers
  const startPress = (img: string) => {
      // Clear any existing timer just in case
      if (timerRef.current) clearTimeout(timerRef.current);

      timerRef.current = setTimeout(() => {
          // Trigger the action
          if (window.confirm("🖼️ 想要将这张照片设为背景壁纸吗？")) {
              onSetBackground(img);
          }
      }, 600); // 600ms
  };

  const endPress = () => {
      if (timerRef.current) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
      }
  };

  return (
    <div className="px-4 min-h-full pb-4">
      <div className="flex justify-between items-center mb-6 pt-4">
        <h1 className="text-3xl font-bold text-gray-900">Gallery</h1>
        <button 
            onClick={() => fileInputRef.current?.click()}
            className="text-ios-blue font-medium text-lg"
        >
            Add
        </button>
        <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileChange}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
         {/* Placeholder demo images if empty */}
         {images.length === 0 && (
             <>
                <div className="aspect-square rounded-xl overflow-hidden shadow-sm">
                    <img src="https://picsum.photos/400/400?random=1" className="w-full h-full object-cover" alt="Memory" />
                </div>
                <div className="aspect-square rounded-xl overflow-hidden shadow-sm">
                    <img src="https://picsum.photos/400/400?random=2" className="w-full h-full object-cover" alt="Memory" />
                </div>
                <div className="aspect-square rounded-xl overflow-hidden shadow-sm">
                    <img src="https://picsum.photos/400/600?random=3" className="w-full h-full object-cover" alt="Memory" />
                </div>
             </>
         )}
         
         {images.map((img, idx) => (
             <div 
                key={idx} 
                className="aspect-square rounded-xl overflow-hidden shadow-sm fade-in relative group transition-transform active:scale-95 select-none"
                style={{ WebkitTouchCallout: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}
                onMouseDown={() => startPress(img)}
                onMouseUp={endPress}
                onMouseLeave={endPress}
                onTouchStart={() => startPress(img)}
                onTouchEnd={endPress}
                onTouchCancel={endPress}
                onTouchMove={endPress} // Cancel if user scrolls
                onContextMenu={(e) => e.preventDefault()} // Block iOS menu
             >
                 <img src={img} className="w-full h-full object-cover pointer-events-none" alt={`Gallery ${idx}`} />
                 {/* Hint Overlay */}
                 <div className="absolute inset-0 bg-black/10 opacity-0 group-active:opacity-100 transition-opacity pointer-events-none"></div>
             </div>
         ))}
      </div>
      
      {images.length === 0 && (
        <p className="text-center text-gray-400 text-sm mt-8">Upload photos to create your shared album.</p>
      )}
      <p className="text-center text-gray-300 text-[10px] mt-8 mb-4">
          Tip: 长按图片可设置为背景壁纸 ✨
      </p>
    </div>
  );
};

export default GalleryView;