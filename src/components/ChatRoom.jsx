import { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNotificationSettings } from '../context/NotificationContext';

export default function ChatRoom({ user, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [receiverId, setReceiverId] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState('Not subscribed');
  const messagesEndRef = useRef(null);

  // ✅ Notification Hook (เพิ่มจาก Part 2)
  const { notify, requestNotifPermission, settings } = useNotificationSettings();

  console.log('🔍 ChatRoom render:', { user: user?.email, receiverId, messagesCount: messages.length });

  // โหลดรายชื่อผู้ใช้
  useEffect(() => {
    console.log('📥 Loading users...');
    loadUsers();
  }, []);

  // ✅ ขอสิทธิ์ Notification ครั้งแรกที่ login (เพิ่มจาก Part 2)
  useEffect(() => {
    if (user && settings?.permission === 'default') {
      const timer = setTimeout(() => {
        requestNotifPermission();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [user, settings?.permission, requestNotifPermission]);

  // โหลดข้อความเมื่อเลือกคู่สนทนา
  useEffect(() => {
    if (receiverId) {
      console.log('📥 Loading messages for receiver:', receiverId);
      loadMessages();

      // ตั้งค่า Realtime Subscription
      const channel = supabase
        .channel(`messages:${user.id}:${receiverId}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `sender_id=eq.${user.id}`,
          },
          (payload) => {
            console.log('📨 Realtime insert (self):', payload);
            setMessages((prev) => {
              const exists = prev.some((m) => m.id === payload.new.id);
              if (exists) {
                console.log('⚠️ Message already exists, skipping');
                return prev;
              }
              const newMessages = [...prev, payload.new];
              console.log('✅ Added self message, total:', newMessages.length);
              return newMessages;
            });
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `receiver_id=eq.${user.id}`,
          },
          (payload) => {
            console.log(' Realtime insert (from others):', payload);
            setMessages((prev) => {
              const exists = prev.some((m) => m.id === payload.new.id);
              if (exists) {
                console.log('⚠️ Message already exists, skipping');
                return prev;
              }
              const newMessages = [...prev, payload.new];
              console.log('✅ Added other message, total:', newMessages.length);
              return newMessages;
            });

            // ✅ แจ้งเตือนเมื่อได้รับข้อความจากคนอื่น (เพิ่มจาก Part 2)
            const sender = users.find((u) => u.id === payload.new.sender_id);
            const senderName =
              sender?.full_name || sender?.email?.split('@')[0] || 'ใครสักคน';
            notify(
              `💬 ${senderName} ส่งข้อความเข้า`,
              payload.new.text_content.substring(0, 100)
            );
          }
        )
        .subscribe((status) => {
          console.log('📡 Subscription status:', status);
          setSubscriptionStatus(status);
        });

      return () => {
        console.log('🧹 Cleaning up subscription');
        supabase.removeChannel(channel);
      };
    }
  }, [receiverId, user.id]);

  // Auto-scroll to bottom
  useEffect(() => {
    console.log(' Auto-scroll, messages count:', messages.length);
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadUsers = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, avatar_url')
      .neq('id', user.id);

    if (error) {
      console.error('❌ Error loading users:', error);
    } else {
      console.log('✅ Loaded users:', data?.length);
      setUsers(data || []);
    }
  };

  const loadMessages = async () => {
    console.log(' Loading messages from DB...');
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${user.id})`
      )
      .order('created_at', { ascending: true });

    if (error) {
      console.error('❌ Error loading messages:', error);
    } else {
      console.log('✅ Loaded messages from DB:', data?.length);
      setMessages(data || []);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !receiverId) {
      console.log('⚠️ Cannot send: no message or no receiver');
      return;
    }

    console.log(' Sending message:', newMessage);
    setLoading(true);

    try {
      // ✅ Optimistic Update - เพิ่มทันที
      const tempId = 'temp-' + Date.now();
      const tempMessage = {
        id: tempId,
        sender_id: user.id,
        receiver_id: receiverId,
        text_content: newMessage.trim(),
        sign_video_url: null,
        created_at: new Date().toISOString(),
      };

      console.log('⚡ Adding optimistic message:', tempMessage);
      setMessages((prev) => {
        const updated = [...prev, tempMessage];
        console.log('✅ Optimistic update done, total:', updated.length);
        return updated;
      });

      const messageText = newMessage;
      setNewMessage('');

      // ส่งข้อมูลจริงไป Supabase
      console.log('📡 Inserting to Supabase...');
      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: user.id,
          receiver_id: receiverId,
          text_content: messageText,
        })
        .select();

      if (error) {
        console.error('❌ Error inserting message:', error);
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        throw error;
      }

      console.log('✅ Message inserted successfully:', data);

      if (data && data[0]) {
        setMessages((prev) =>
          prev.map((m) => (m.id === tempId ? data[0] : m))
        );
      }
    } catch (err) {
      console.error('💥 Error in sendMessage:', err);
      alert('เกิดข้อผิดพลาดในการส่งข้อความ: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onLogout();
  };

  const selectedUser = users.find((u) => u.id === receiverId);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-t-2xl shadow-lg p-4 flex justify-between items-center border-b">
          <div>
            <h1 className="text-2xl font-bold text-gray-800"> ห้องแชท</h1>
            <p className="text-sm text-gray-600">คุณ: {user.email}</p>
            <p className="text-xs text-gray-400">Realtime: {subscriptionStatus}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
            aria-label="ออกจากระบบ"
          >
            🚪 ออกจากระบบ
          </button>
        </div>

        <div
          className="flex bg-white rounded-b-2xl shadow-lg overflow-hidden"
          style={{ height: 'calc(100vh - 200px)' }}
        >
          {/* Sidebar - รายชื่อผู้ใช้ */}
          <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <h2 className="font-semibold text-gray-700">
                👥 ผู้ใช้ทั้งหมด ({users.length})
              </h2>
            </div>
            <div className="divide-y divide-gray-200">
              {users.map((u) => (
                <button
                  key={u.id}
                  onClick={() => {
                    console.log('👤 Selected user:', u.email);
                    setReceiverId(u.id);
                  }}
                  className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                    receiverId === u.id
                      ? 'bg-blue-50 border-l-4 border-blue-500'
                      : ''
                  }`}
                  aria-label={`สนทนากับ ${u.email}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                      {(u.full_name || u.email)[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">
                        {u.full_name || u.email.split('@')[0]}
                      </p>
                      <p className="text-sm text-gray-500">{u.email}</p>
                    </div>
                  </div>
                </button>
              ))}
              {users.length === 0 && (
                <div className="p-4 text-center text-gray-500">
                  <p>ไม่มีผู้ใช้คนอื่นในระบบ</p>
                  <p className="text-sm">เชิญเพื่อนมาใช้งานด้วยกัน!</p>
                </div>
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="w-2/3 flex flex-col">
            {receiverId ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                  <h2 className="font-semibold text-gray-800">
                     กำลังสนทนากับ: {selectedUser?.full_name || selectedUser?.email}
                  </h2>
                  <p className="text-xs text-gray-500">
                    ข้อความทั้งหมด: {messages.length}
                  </p>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                  {messages.length === 0 ? (
                    <div className="text-center text-gray-400 mt-10">
                      <p>ยังไม่มีข้อความ</p>
                      <p className="text-sm">เริ่มสนทนาได้เลย!</p>
                    </div>
                  ) : (
                    messages.map((msg, index) => {
                      const isMe = msg.sender_id === user.id;
                      const isTemp = msg.id?.startsWith('temp-');

                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                          style={isTemp ? { opacity: 0.6 } : {}}
                        >
                          <div
                            className={`max-w-[70%] p-3 rounded-lg ${
                              isMe
                                ? 'bg-blue-600 text-white rounded-br-none'
                                : 'bg-white text-gray-800 shadow rounded-bl-none'
                            }`}
                          >
                            <p className="text-sm">{msg.text_content}</p>
                            <p
                              className={`text-xs mt-1 ${
                                isMe ? 'text-blue-200' : 'text-gray-400'
                              }`}
                            >
                              {new Date(msg.created_at).toLocaleTimeString(
                                'th-TH',
                                { hour: '2-digit', minute: '2-digit' }
                              )}
                              {isTemp && ' (กำลังส่ง...)'}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Form */}
                <form onSubmit={sendMessage} className="p-4 border-t border-gray-200 bg-white">
                  <div className="flex gap-2">
                    <label htmlFor="message-input" className="sr-only">
                      พิมพ์ข้อความ
                    </label>
                    <input
                      id="message-input"
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="พิมพ์ข้อความ..."
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={loading}
                      aria-label="ช่องพิมพ์ข้อความ"
                    />
                    <button
                      type="submit"
                      disabled={loading || !newMessage.trim()}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
                      aria-label="ส่งข้อความ"
                    >
                      {loading ? '⏳ กำลังส่ง...' : ' ส่ง'}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center bg-gray-50">
                <div className="text-center text-gray-500">
                  <p className="text-6xl mb-4">💬</p>
                  <p className="text-xl font-medium">เลือกผู้ใช้เพื่อเริ่มสนทนา</p>
                  <p className="text-sm mt-2">คลิกที่ชื่อผู้ใช้ด้านซ้าย</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}