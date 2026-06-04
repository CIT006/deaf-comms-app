import { createClient } from '@supabase/supabase-js';

// ดึงค่าจาก .env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// เช็คค่าก่อนสร้าง Client
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ ไม่พบค่า Supabase ในไฟล์ .env');
  console.error('กรุณาสร้างไฟล์ .env ที่ root folder และใส่ค่า:');
  console.error('VITE_SUPABASE_URL=your-url');
  console.error('VITE_SUPABASE_ANON_KEY=your-key');
}

// สร้าง Supabase Client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export default supabase;