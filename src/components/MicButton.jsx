export default function MicButton({ isListening, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label={isListening ? 'หยุดการฟัง' : 'เริ่มการฟังเสียง'}
      className={`flex items-center justify-center w-20 h-20 rounded-full text-white text-3xl font-bold transition-all duration-200 
        ${isListening 
          ? 'bg-red-500 hover:bg-red-600 animate-pulse shadow-lg shadow-red-300' 
          : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-300'
        } 
        focus:outline-none focus:ring-4 focus:ring-blue-400`}
    >
      {isListening ? '⏹️' : '🎤'}
    </button>
  );
}