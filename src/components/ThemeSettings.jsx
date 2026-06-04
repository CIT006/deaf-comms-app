import { useTheme } from '../context/ThemeContext';
import { useNotificationSettings } from '../context/NotificationContext';

// ✅ แยกเป็น component ย่อย เพื่อใช้ hook ได้ถูกต้อง
function TestNotificationButton() {
  const { notify, settings } = useNotificationSettings();
  
  const handleTest = () => {
    if (settings.permission !== 'granted') {
      alert('กรุณาอนุญาตการแจ้งเตือนจากเบราว์เซอร์ก่อน');
      return;
    }
    notify(' ทดสอบ!', 'นี่คือข้อความทดสอบการแจ้งเตือน');
  };

  return (
    <button
      onClick={handleTest}
      className="w-full mt-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
      aria-label="ทดสอบการแจ้งเตือน"
    >
      🔊 ทดสอบการแจ้งเตือน
    </button>
  );
}

export default function ThemeSettings() {
  const { highContrast, setHighContrast, fontSize, setFontSize } = useTheme();
  const { settings, updateSettings, requestNotifPermission } = useNotificationSettings();

  const fontSizes = [
    { value: 'small', label: 'เล็ก' },
    { value: 'medium', label: 'ปกติ' },
    { value: 'large', label: 'ใหญ่' },
    { value: 'xlarge', label: 'ใหญ่มาก' },
  ];

  return (
    <div className="space-y-4">
      {/* Accessibility Settings */}
      <div className="bg-white rounded-xl shadow-lg p-4 border-2 border-gray-200">
        <h3 className="text-lg font-bold text-gray-800 mb-3">♿ การตั้งค่าการเข้าถึง</h3>
        
        {/* High Contrast */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b">
          <div className="flex-1">
            <label htmlFor="high-contrast" className="font-medium text-gray-700 cursor-pointer">
              โหมดคอนทราสต์สูง
            </label>
            <p className="text-xs text-gray-500">เหมาะสำหรับผู้ที่มีปัญหาการมองเห็น</p>
          </div>
          <button
            id="high-contrast"
            role="switch"
            aria-checked={highContrast}
            onClick={() => setHighContrast(!highContrast)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              highContrast ? 'bg-blue-600' : 'bg-gray-300'
            }`}
            aria-label="เปิด/ปิดโหมดคอนทราสต์สูง"
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              highContrast ? 'translate-x-6' : 'translate-x-1'
            }`} />
          </button>
        </div>

        {/* Font Size */}
        <div>
          <label className="font-medium text-gray-700 mb-2 block">ขนาดตัวอักษร</label>
          <div className="grid grid-cols-4 gap-2">
            {fontSizes.map((size) => (
              <button
                key={size.value}
                onClick={() => setFontSize(size.value)}
                className={`py-2 px-2 rounded-lg text-sm font-medium transition-all ${
                  fontSize === size.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                aria-pressed={fontSize === size.value}
              >
                {size.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="bg-white rounded-xl shadow-lg p-4 border-2 border-gray-200">
        <h3 className="text-lg font-bold text-gray-800 mb-3">🔔 การตั้งค่าการแจ้งเตือน</h3>
        
        {/* Notification Permission Button */}
        {settings.permission !== 'granted' && (
          <button
            onClick={requestNotifPermission}
            className="w-full mb-3 py-2 px-3 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition-colors"
          >
            🔐 อนุญาตการแจ้งเตือนจากเบราว์เซอร์
          </button>
        )}
        {settings.permission === 'denied' && (
          <div className="mb-3 p-2 bg-red-50 border-l-4 border-red-500 rounded text-xs text-red-700">
            ⚠️ คุณได้ปิดการแจ้งเตือน กรุณาเปิดในการตั้งค่าเบราว์เซอร์
          </div>
        )}

        {/* Enable/Disable All */}
        <div className="flex items-center justify-between mb-3 pb-3 border-b">
          <div className="flex-1">
            <label className="font-medium text-gray-700">เปิดการแจ้งเตือน</label>
            <p className="text-xs text-gray-500">แจ้งเตือนเมื่อมีข้อความเข้า</p>
          </div>
          <button
            role="switch"
            aria-checked={settings.enabled}
            onClick={() => updateSettings({ enabled: !settings.enabled })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settings.enabled ? 'bg-blue-600' : 'bg-gray-300'
            }`}
            aria-label="เปิด/ปิดการแจ้งเตือน"
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              settings.enabled ? 'translate-x-6' : 'translate-x-1'
            }`} />
          </button>
        </div>

        {/* Sound */}
        <div className="flex items-center justify-between mb-3 pb-3 border-b">
          <div className="flex-1">
            <label className="font-medium text-gray-700">เสียงแจ้งเตือน</label>
            <p className="text-xs text-gray-500">เล่นเสียงเมื่อได้รับข้อความ</p>
          </div>
          <button
            role="switch"
            aria-checked={settings.sound}
            onClick={() => updateSettings({ sound: !settings.sound })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settings.sound ? 'bg-green-600' : 'bg-gray-300'
            }`}
            aria-label="เปิด/ปิดเสียงแจ้งเตือน"
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              settings.sound ? 'translate-x-6' : 'translate-x-1'
            }`} />
          </button>
        </div>

        {/* Vibrate */}
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <label className="font-medium text-gray-700">การสั่น</label>
            <p className="text-xs text-gray-500">สั่นเมื่อใช้บนมือถือ</p>
          </div>
          <button
            role="switch"
            aria-checked={settings.vibrate}
            onClick={() => updateSettings({ vibrate: !settings.vibrate })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              settings.vibrate ? 'bg-purple-600' : 'bg-gray-300'
            }`}
            aria-label="เปิด/ปิดการสั่น"
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              settings.vibrate ? 'translate-x-6' : 'translate-x-1'
            }`} />
          </button>
        </div>

        {/* Test Button */}
        <TestNotificationButton />
      </div>
    </div>
  );
}