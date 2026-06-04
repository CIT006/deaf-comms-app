import { useState } from 'react';
import ThemeSettings from './ThemeSettings';
import ErrorBoundary from './ErrorBoundary';

export default function SettingsPanel({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* ปุ่มเปิด Settings (มุมขวาบน) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 right-4 z-40 bg-white p-3 rounded-full shadow-lg hover:shadow-xl transition-shadow border-2 border-gray-200"
        aria-label="เปิดการตั้งค่า"
        aria-expanded={isOpen}
        title="การตั้งค่า"
      >
        ️
      </button>

      {/* Settings Panel (Slide in) */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          
          {/* Panel */}
          <div 
            className="fixed top-0 right-0 h-full w-full max-w-md bg-gray-50 shadow-2xl z-50 overflow-y-auto p-6"
            role="dialog"
            aria-modal="true"
            aria-label="การตั้งค่า"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">⚙️ ตั้งค่า</h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                aria-label="ปิดการตั้งค่า"
              >
                ✕
              </button>
            </div>

            {/* User Info */}
            <div className="bg-white rounded-xl p-4 mb-4 shadow border border-gray-200">
              <p className="text-sm text-gray-500 mb-1">ผู้ใช้ปัจจุบัน</p>
              <p className="font-semibold text-gray-800 break-all">{user.email}</p>
            </div>

            {/* Theme & Notification Settings */}
            <ThemeSettings />

            {/* Logout */}
            <button
              onClick={onLogout}
              className="w-full mt-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors"
            >
              🚪 ออกจากระบบ
            </button>

            {/* About */}
            <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
              <h4 className="font-semibold text-blue-800 mb-2">ℹ️ เกี่ยวกับแอป</h4>
              <p className="text-sm text-blue-700">
                Deaf Comms - ระบบสื่อสารสำหรับผู้บกพร่องทางการได้ยิน
                พัฒนาด้วย React + Supabase
              </p>
              <p className="text-xs text-blue-600 mt-2">
                Version 1.0.0 | Phase 4
              </p>
            </div>
          </div>
        </>
      )}
    </>
  );
}