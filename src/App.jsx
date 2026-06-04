import { useState, useEffect } from 'react';
import { supabase } from './lib/supabaseClient';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';
import Login from './components/Login';
import ChatRoom from './components/ChatRoom';
import SettingsPanel from './components/SettingsPanel';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [envError, setEnvError] = useState(false);

  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    if (!url || !key || url.includes('your-') || key.includes('your-')) {
      setEnvError(true);
      setLoading(false);
      return;
    }

    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user || null);
      } catch (err) {
        console.error('Auth check error:', err);
      } finally {
        setLoading(false);
      }
    };
    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_, session) => setUser(session?.user || null)
    );

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-blue-50" lang="th">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-3"></div>
          <p className="text-gray-600">กำลังเชื่อมต่อ...</p>
        </div>
      </div>
    );
  }

  if (envError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 p-4" lang="th">
        <div className="bg-white p-6 rounded-xl shadow-lg max-w-lg w-full">
          <h2 className="text-2xl font-bold text-red-600 mb-3">⚠️ ไม่พบการตั้งค่า Supabase</h2>
          <p className="text-gray-700 mb-4">
            กรุณาสร้างไฟล์ <code>.env</code> ที่โฟลเดอร์หลักแล้วใส่ค่าจริงจาก Supabase Dashboard
          </p>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <NotificationProvider>
        <a href="#main-content" className="skip-link">
          ข้ามไปที่เนื้อหาหลัก
        </a>
        
        {!user ? (
          <Login onLoginSuccess={setUser} />
        ) : (
          <>
            <SettingsPanel user={user} onLogout={() => setUser(null)} />
            <div id="main-content">
              <ChatRoom user={user} onLogout={() => setUser(null)} />
            </div>
          </>
        )}
      </NotificationProvider>
    </ThemeProvider>
  );
}