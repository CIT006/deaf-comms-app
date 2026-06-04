import { useState, useEffect } from 'react';

// Dictionary แบบ Hardcode (ไม่ต้อง import จากไฟล์ JSON)
const SIGN_DICTIONARY = {
  'สวัสดี': 'https://cdn.jsdelivr.net/gh/CIT006/flutter-api@main/vido/sign_hello.mp4',
  'ขอบคุณ': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  'ช่วยด้วย': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  'ขอโทษ': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
  'ใช่': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  'ไม่': 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
};

export default function SignPlayer({ word, autoPlay = false }) {
  const [videoSrc, setVideoSrc] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [debugInfo, setDebugInfo] = useState('');

  useEffect(() => {
    console.log('🔍 [SignPlayer] Received word:', word);
    console.log('📚 [SignPlayer] Dictionary:', SIGN_DICTIONARY);
    
    if (!word || word.trim() === '') {
      setVideoSrc(null);
      setError(null);
      setDebugInfo('ไม่มีคำศัพท์');
      return;
    }

    const loadSignVideo = async () => {
      setIsLoading(true);
      setError(null);
      setDebugInfo(`กำลังค้นหา: "${word}"`);
      
      try {
        const videoUrl = SIGN_DICTIONARY[word];
        console.log('🎬 [SignPlayer] Video URL:', videoUrl);
        setDebugInfo(`พบวิดีโอ: ${videoUrl || 'ไม่พบ'}`);

        if (videoUrl) {
          // ทดสอบว่า URL ใช้งานได้
          setVideoSrc(videoUrl);
          setError(null);
        } else {
          setError(`ไม่พบวิดีโอสำหรับคำว่า "${word}"`);
          setVideoSrc(null);
        }
      } catch (err) {
        console.error('❌ [SignPlayer] Error:', err);
        setError(`เกิดข้อผิดพลาด: ${err.message}`);
        setVideoSrc(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadSignVideo();
  }, [word]);

  // Debug: แสดง console log ทุกครั้งที่ render
  console.log('🎨 [SignPlayer] Render:', { word, videoSrc, isLoading, error });

  // สถานะ 1: ไม่มีคำ
  if (!word || word.trim() === '') {
    return (
      <div className="w-full h-64 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-400">
        <div className="text-center p-6">
          <p className="text-6xl mb-3">🎤</p>
          <p className="text-gray-500 text-lg font-medium">รอคำศัพท์...</p>
          <p className="text-gray-400 text-sm mt-2">พูดอะไรสักอย่างเพื่อเริ่ม</p>
        </div>
      </div>
    );
  }

  // สถานะ 2: กำลังโหลด
  if (isLoading) {
    return (
      <div className="w-full h-64 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-xl flex items-center justify-center border-2 border-blue-300">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-3"></div>
          <p className="text-blue-600 font-semibold">กำลังโหลดวิดีโอ...</p>
          <p className="text-blue-400 text-sm mt-2">{debugInfo}</p>
        </div>
      </div>
    );
  }

  // สถานะ 3: มี Error
  if (error) {
    return (
      <div className="w-full h-auto bg-gradient-to-br from-red-50 to-orange-100 rounded-xl p-6 border-2 border-red-300">
        <div className="text-center">
          <p className="text-6xl mb-3">😕</p>
          <p className="text-red-700 font-bold text-lg mb-2">เกิดข้อผิดพลาด</p>
          <div className="bg-white bg-opacity-70 rounded-lg p-4 mb-3 text-left">
            <p className="text-red-600 text-sm mb-1"><strong>คำ:</strong> "{word}"</p>
            <p className="text-red-600 text-sm mb-1"><strong>ข้อความ:</strong> {error}</p>
            <p className="text-red-500 text-xs"><strong>Debug:</strong> {debugInfo}</p>
          </div>
          <p className="text-red-500 text-xs">
            💡 เปิด Console (F12) เพื่อดูรายละเอียดเพิ่มเติม
          </p>
        </div>
      </div>
    );
  }

  // สถานะ 4: ไม่มีวิดีโอ (แต่ไม่มี error)
  if (!videoSrc) {
    return (
      <div className="w-full h-64 bg-gradient-to-br from-yellow-50 to-orange-100 rounded-xl flex items-center justify-center border-2 border-yellow-300 p-6">
        <div className="text-center">
          <p className="text-6xl mb-3">🙌</p>
          <p className="text-yellow-800 font-bold text-lg mb-2">
            ยังไม่มีวิดีโอสำหรับคำนี้
          </p>
          <div className="bg-white bg-opacity-70 rounded-lg p-3 mb-3">
            <p className="text-yellow-700 text-sm">
              <strong>คำที่พูด:</strong> "{word}"
            </p>
            <p className="text-yellow-600 text-xs mt-2">
              คำที่มีวิดีโอ: {Object.keys(SIGN_DICTIONARY).join(', ')}
            </p>
          </div>
          <p className="text-yellow-600 text-xs">
            💡 ลองพูด: "สวัสดี", "ขอบคุณ", "ช่วยด้วย"
          </p>
        </div>
      </div>
    );
  }

  // สถานะ 5: แสดงวิดีโอ
  return (
    <div className="w-full bg-white rounded-xl overflow-hidden shadow-lg border-2 border-green-300">
      <div className="bg-gradient-to-r from-green-500 to-teal-600 px-4 py-3">
        <p className="text-white font-bold text-center text-lg">
          ✅ ภาษามือ: "{word}"
        </p>
      </div>
      <video
        key={videoSrc}
        controls
        autoPlay={autoPlay}
        className="w-full aspect-video bg-black"
        aria-label={`วิดีโอภาษามือคำว่า ${word}`}
        onPlay={() => console.log('▶️ [Video] Playing')}
        onError={(e) => console.error('❌ [Video] Error:', e)}
      >
        <source src={videoSrc} type="video/mp4" />
        เบราว์เซอร์ของคุณไม่รองรับการเล่นวิดีโอ
      </video>
      <div className="bg-green-50 px-4 py-2 text-center border-t border-green-200">
        <p className="text-green-700 text-xs font-mono">
          📹 {videoSrc.substring(0, 60)}...
        </p>
      </div>
    </div>
  );
}