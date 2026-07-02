// import { useState, useEffect, useRef, useCallback } from 'react';
// import { useAuth } from '../context/AuthContext';
// import { useSocket } from '../context/SocketContext';
// import axios from '../api/axios';
// import { motion, AnimatePresence } from 'framer-motion';
// import {
//   Send, Smile, Users, Plus, Search, Moon, Sun, LogOut,
//   Trash2, Heart, ThumbsUp, Laugh, Flame, Check
// } from 'lucide-react';

// /* ── constants ── */
// const EMOJIS = ['😀','😂','😍','🥰','😎','🤔','😮','😢','😡','🔥','❤️','👍','👎','👏','🎉','✅','💯','🚀','💬','⚡','🌟','😴','🤣','😅','🥳','😱','🙏','💪','👀','🤩','😏','🥺','😤','💀','🤦','🤷','👋','🤝','✨','💥'];

// /* ── helpers ── */
// const initials = (name = '') => name.slice(0, 2).toUpperCase();

// const fmtTime = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// const fmtDate = (d) => {
//   const date = new Date(d), today = new Date();
//   if (today.toDateString() === date.toDateString()) return 'Today';
//   const yest = new Date(today); yest.setDate(today.getDate() - 1);
//   if (yest.toDateString() === date.toDateString()) return 'Yesterday';
//   return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
// };

// const roomName = (room, uid) =>
//   room.type === 'private'
//     ? room.members?.find(m => m._id !== uid)?.username || 'DM'
//     : room.name;

// /* ── Reusable Animated Components ── */
// const AnimatedCard = ({ children, delay = 0, className = "" }) => (
//   <motion.div
//     layout
//     initial={{ opacity: 0, y: 20 }}
//     animate={{ opacity: 1, y: 0 }}
//     exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
//     transition={{ duration: 0.4, delay, layout: { type: 'spring', stiffness: 320, damping: 32 } }}
//     className={className}
//   >
//     {children}
//   </motion.div>
// );

// /* Radar-style pulse ring used for online presence dots */
// const PresencePing = ({ className = "" }) => (
//   <motion.span
//     className={`online-dot pointer-events-none ${className}`}
//     style={{ position: 'absolute' }}
//     animate={{ scale: [1, 2.2], opacity: [0.55, 0] }}
//     transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
//   />
// );

// function MsgSkeleton() {
//   return (
//     <div className="space-y-8 py-4">
//       {[70, 45, 85, 55].map((w, i) => (
//         <motion.div
//           key={i}
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           className={`flex ${i % 2 === 0 ? '' : 'justify-end'} gap-3`}
//         >
//           <div className="skeleton skeleton-avatar w-9 h-9 rounded-2xl" />
//           <div className="flex-1 space-y-2">
//             <div className="skeleton skeleton-line h-4 rounded-xl" style={{ width: `${w}%` }} />
//             <div className="skeleton skeleton-line h-4 rounded-xl" style={{ width: `${w * 0.65}%` }} />
//           </div>
//         </motion.div>
//       ))}
//     </div>
//   );
// }

// /* ── New Group Modal ── */
// function NewGroupModal({ users, onClose, onCreate }) {
//   const [name, setName] = useState('');
//   const [selected, setSelected] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const toggle = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

//   const handleCreate = async () => {
//     if (!name.trim() || !selected.length) return;
//     setLoading(true);
//     await onCreate(name.trim(), selected);
//     setLoading(false);
//     onClose();
//   };

//   return (
//     <AnimatePresence>
//       <motion.div
//         className="fixed inset-0 bg-black/70 backdrop-blur-xl z-50 flex items-center justify-center p-4"
//         initial={{ opacity: 0 }}
//         animate={{ opacity: 1 }}
//         exit={{ opacity: 0 }}
//         onClick={onClose}
//       >
//         <motion.div
//           className="modal glass-panel w-full max-w-md rounded-3xl overflow-hidden"
//           initial={{ scale: 0.9, opacity: 0, y: 20 }}
//           animate={{ scale: 1, opacity: 1, y: 0 }}
//           exit={{ scale: 0.9, opacity: 0, y: 20 }}
//           transition={{ type: 'spring', stiffness: 320, damping: 28 }}
//           drag="y"
//           dragConstraints={{ top: 0, bottom: 0 }}
//           dragElastic={{ top: 0, bottom: 0.5 }}
//           onDragEnd={(_, info) => {
//             if (info.offset.y > 120 || info.velocity.y > 600) onClose();
//           }}
//           onClick={e => e.stopPropagation()}
//         >
//           <div className="flex justify-center pt-3 pb-1 cursor-grab active:cursor-grabbing">
//             <div className="w-10 h-1.5 rounded-full bg-white/15" />
//           </div>

//           <div className="p-8 pt-3">
//             <div className="flex items-center gap-3 mb-6">
//               <motion.div
//                 animate={{ rotate: [0, -8, 8, 0] }}
//                 transition={{ duration: 4, repeat: Infinity }}
//                 className="w-12 h-12 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl flex items-center justify-center text-3xl"
//               >
//                 👥
//               </motion.div>
//               <div>
//                 <div className="text-2xl font-semibold">New Group</div>
//                 <p className="text-sm text-zinc-400">Create a space for your team</p>
//               </div>
//             </div>

//             <div className="space-y-6">
//               <div>
//                 <label className="text-sm font-medium mb-2 block text-zinc-400">Group Name</label>
//                 <input
//                   className="glass-input w-full"
//                   placeholder="Team Alpha"
//                   value={name}
//                   onChange={e => setName(e.target.value)}
//                   autoFocus
//                 />
//               </div>

//               <div>
//                 <label className="text-sm font-medium mb-3 block text-zinc-400">Add Members ({selected.length})</label>
//                 <div className="max-h-60 overflow-y-auto pr-2 space-y-1 custom-scrollbar">
//                   {users.map(u => (
//                     <motion.label
//                       key={u._id}
//                       whileTap={{ scale: 0.98 }}
//                       className="glass-item flex items-center gap-3 p-3 rounded-2xl cursor-pointer hover:bg-white/5 transition-colors group"
//                     >
//                       <input
//                         type="checkbox"
//                         checked={selected.includes(u._id)}
//                         onChange={() => toggle(u._id)}
//                         className="accent-violet-500"
//                       />
//                       <div className="avatar avatar-sm bg-gradient-to-br from-zinc-700 to-zinc-800 text-white font-semibold">{initials(u.username)}</div>
//                       <div className="flex-1">
//                         <div className="font-medium">{u.username}</div>
//                       </div>
//                       <AnimatePresence>
//                         {selected.includes(u._id) && (
//                           <motion.div
//                             initial={{ scale: 0, opacity: 0 }}
//                             animate={{ scale: 1, opacity: 1 }}
//                             exit={{ scale: 0, opacity: 0 }}
//                             transition={{ type: 'spring', stiffness: 400, damping: 20 }}
//                             className="text-violet-400"
//                           >
//                             <Check size={16} />
//                           </motion.div>
//                         )}
//                       </AnimatePresence>
//                     </motion.label>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>

//           <div className="border-t border-white/10 p-4 flex gap-3">
//             <button
//               onClick={onClose}
//               className="flex-1 py-3.5 rounded-2xl font-medium hover:bg-white/5 transition-colors"
//             >
//               Cancel
//             </button>
//             <motion.button
//               whileHover={{ scale: loading || !name.trim() || !selected.length ? 1 : 1.02 }}
//               whileTap={{ scale: loading || !name.trim() || !selected.length ? 1 : 0.98 }}
//               onClick={handleCreate}
//               disabled={loading || !name.trim() || !selected.length}
//               className="flex-1 py-3.5 bg-white text-black rounded-2xl font-semibold disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
//             >
//               <AnimatePresence mode="wait" initial={false}>
//                 {loading ? (
//                   <motion.span key="creating" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
//                     <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full inline-block" />
//                     Creating...
//                   </motion.span>
//                 ) : (
//                   <motion.span key="create" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
//                     Create Group
//                   </motion.span>
//                 )}
//               </AnimatePresence>
//             </motion.button>
//           </div>
//         </motion.div>
//       </motion.div>
//     </AnimatePresence>
//   );
// }

// /* ── Emoji Picker ── */
// function EmojiPicker({ onSelect, onClose }) {
//   return (
//     <motion.div
//       className="emoji-picker glass-panel absolute bottom-20 right-4 p-4 rounded-3xl shadow-2xl border border-white/10 z-50"
//       initial={{ scale: 0.8, opacity: 0, y: 10 }}
//       animate={{ scale: 1, opacity: 1, y: 0 }}
//       exit={{ scale: 0.8, opacity: 0, y: 10 }}
//       transition={{ type: 'spring', stiffness: 320, damping: 26 }}
//     >
//       <motion.div
//         className="emoji-grid grid grid-cols-7 gap-1.5"
//         initial="hidden"
//         animate="visible"
//         variants={{ visible: { transition: { staggerChildren: 0.012 } } }}
//       >
//         {EMOJIS.map(e => (
//           <motion.button
//             key={e}
//             variants={{ hidden: { opacity: 0, scale: 0.3 }, visible: { opacity: 1, scale: 1 } }}
//             whileHover={{ scale: 1.3, rotate: 12 }}
//             whileTap={{ scale: 0.9 }}
//             className="emoji-btn text-3xl p-2 hover:bg-white/10 rounded-2xl transition-all"
//             onClick={() => { onSelect(e); onClose(); }}
//           >
//             {e}
//           </motion.button>
//         ))}
//       </motion.div>
//     </motion.div>
//   );
// }

// /* ══════════════════════════════════════════════ MAIN CHAT PAGE ══ */
// export default function ChatPage() {
//   const { user, logout } = useAuth();
//   const { socket, onlineUsers } = useSocket();

//   const [rooms, setRooms] = useState([]);
//   const [users, setUsers] = useState([]);
//   const [activeRoom, setActiveRoom] = useState(null);
//   const [messages, setMessages] = useState([]);
//   const [text, setText] = useState('');
//   const [typingUsers, setTypingUsers] = useState({});
//   const [showUsers, setShowUsers] = useState(false);
//   const [showGroupModal, setShowGroupModal] = useState(false);
//   const [showEmojiPicker, setShowEmojiPicker] = useState(false);
//   const [search, setSearch] = useState('');
//   const [loadingMsgs, setLoadingMsgs] = useState(false);
//   const [unread, setUnread] = useState({});
//   const [showScrollBtn, setShowScrollBtn] = useState(false);
//   const [hasNewMessage, setHasNewMessage] = useState(false);
//   const [sending, setSending] = useState(false);
//   const [theme, setTheme] = useState('dark');
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   const bottomRef = useRef(null);
//   const containerRef = useRef(null);
//   const typingTimer = useRef(null);
//   const textareaRef = useRef(null);
//   const activeRoomRef = useRef(null);
//   activeRoomRef.current = activeRoom;
//   const showScrollBtnRef = useRef(false);
//   showScrollBtnRef.current = showScrollBtn;

//   /* Theme */
//   useEffect(() => {
//     document.documentElement.setAttribute('data-theme', theme);
//     if (theme === 'dark') {
//       document.documentElement.classList.add('dark');
//     } else {
//       document.documentElement.classList.remove('dark');
//     }
//   }, [theme]);

//   /* Notifications */
//   useEffect(() => {
//     if ('Notification' in window && Notification.permission === 'default') {
//       Notification.requestPermission();
//     }
//   }, []);

//   /* Initial data */
//   useEffect(() => {
//     axios.get('/rooms').then(r => setRooms(r.data)).catch(console.error);
//     axios.get('/auth/users').then(r => setUsers(r.data)).catch(console.error);
//   }, []);

//   /* Socket Events */
//   useEffect(() => {
//     if (!socket) return;

//     const handlers = {
//       new_message: (msg) => {
//         const currentRoom = activeRoomRef.current;
//         if (currentRoom?._id === msg.room) {
//           setMessages(prev => prev.some(m => m._id === msg._id) ? prev : [...prev, msg]);
//           socket.emit('mark_read', { roomId: msg.room });
//           if (showScrollBtnRef.current) setHasNewMessage(true);
//         } else {
//           setUnread(prev => ({ ...prev, [msg.room]: (prev[msg.room] || 0) + 1 }));
//           if (Notification.permission === 'granted' && document.hidden) {
//             new Notification(`New message from ${msg.sender?.username}`, {
//               body: msg.content.slice(0, 60),
//               icon: '/favicon.ico',
//             });
//           }
//         }
//         setRooms(prev =>
//           prev.map(r => r._id === msg.room
//             ? { ...r, lastMessage: msg, updatedAt: new Date() }
//             : r
//           ).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
//         );
//       },
//       message_deleted: ({ messageId }) => {
//         setMessages(prev => prev.map(m =>
//           m._id === messageId ? { ...m, deleted: true, content: 'This message was deleted' } : m
//         ));
//       },
//       message_reacted: ({ messageId, reactions }) => {
//         setMessages(prev => prev.map(m => m._id === messageId ? { ...m, reactions } : m));
//       },
//       user_typing: ({ userId, roomId }) => {
//         if (roomId !== activeRoomRef.current?._id) return;
//         const u = users.find(u => u._id === userId);
//         setTypingUsers(prev => ({ ...prev, [userId]: u?.username || 'Someone' }));
//       },
//       user_stop_typing: ({ userId }) => {
//         setTypingUsers(prev => { const n = { ...prev }; delete n[userId]; return n; });
//       }
//     };

//     Object.entries(handlers).forEach(([event, handler]) => socket.on(event, handler));

//     return () => {
//       Object.keys(handlers).forEach(event => socket.off(event));
//     };
//   }, [socket, users]);

//   /* Auto-scroll */
//   useEffect(() => {
//     if (containerRef.current) {
//       const el = containerRef.current;
//       const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 150;
//       if (isNearBottom) {
//         bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
//       }
//     }
//   }, [messages]);

//   const onScroll = () => {
//     const el = containerRef.current;
//     if (!el) return;
//     const isFar = el.scrollHeight - el.scrollTop - el.clientHeight > 280;
//     setShowScrollBtn(isFar);
//     if (!isFar) setHasNewMessage(false);
//   };

//   const scrollToBottom = () => {
//     bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
//     setShowScrollBtn(false);
//     setHasNewMessage(false);
//   };

//   /* Select Room */
//   const selectRoom = useCallback(async (room) => {
//     setActiveRoom(room);
//     setMessages([]);
//     setTypingUsers({});
//     setShowScrollBtn(false);
//     setHasNewMessage(false);
//     setSidebarOpen(false);
//     setLoadingMsgs(true);
//     setUnread(prev => { const n = { ...prev }; delete n[room._id]; return n; });

//     try {
//       const { data } = await axios.get(`/rooms/${room._id}/messages`);
//       setMessages(data);
//       socket?.emit('mark_read', { roomId: room._id });
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoadingMsgs(false);
//     }
//   }, [socket]);

//   /* Send Message */
//   const sendMsg = () => {
//     if (!text.trim() || !activeRoom || !socket) return;
//     socket.emit('send_message', {
//       roomId: activeRoom._id,
//       content: text.trim(),
//       type: 'text'
//     });
//     socket.emit('typing_stop', { roomId: activeRoom._id });
//     clearTimeout(typingTimer.current);
//     setText('');
//     setShowEmojiPicker(false);
//     setSending(true);
//     setTimeout(() => setSending(false), 380);
//     textareaRef.current?.focus();
//   };

//   const handleTyping = (e) => {
//     setText(e.target.value);
//     if (!socket || !activeRoom) return;
//     socket.emit('typing_start', { roomId: activeRoom._id });
//     clearTimeout(typingTimer.current);
//     typingTimer.current = setTimeout(() => {
//       socket.emit('typing_stop', { roomId: activeRoom._id });
//     }, 1400);
//   };

//   const handleKey = (e) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault();
//       sendMsg();
//     }
//   };

//   const deleteMsg = (msgId) => {
//     if (!socket || !activeRoom) return;
//     socket.emit('delete_message', { roomId: activeRoom._id, messageId: msgId });
//   };

//   const reactMsg = (msgId, emoji) => {
//     if (!socket || !activeRoom) return;
//     socket.emit('react_message', { roomId: activeRoom._id, messageId: msgId, emoji });
//   };

//   const openDM = async (u) => {
//     setShowUsers(false);
//     try {
//       const { data: room } = await axios.post('/rooms/dm', { userId: u._id });
//       if (!rooms.find(r => r._id === room._id)) {
//         setRooms(prev => [room, ...prev]);
//       }
//       selectRoom(room);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   const createGroup = async (name, memberIds) => {
//     try {
//       const { data: room } = await axios.post('/rooms', { name, members: memberIds });
//       socket?.emit('join_room', room._id);
//       setRooms(prev => [room, ...prev]);
//       selectRoom(room);
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   /* Group messages */
//   const grouped = messages.reduce((acc, msg) => {
//     const d = fmtDate(msg.createdAt);
//     if (!acc[d]) acc[d] = [];
//     acc[d].push(msg);
//     return acc;
//   }, {});

//   const typingList = Object.values(typingUsers);
//   const filteredRooms = rooms.filter(r =>
//     roomName(r, user._id).toLowerCase().includes(search.toLowerCase())
//   );

//   const dmPartner = activeRoom?.type === 'private'
//     ? activeRoom.members?.find(m => m._id !== user._id)
//     : null;
//   const dmOnline = dmPartner ? onlineUsers.has(dmPartner._id) : false;

//   return (
//     <div className="chat-layout min-h-screen bg-zinc-950 text-white overflow-hidden flex">
//       {/* Mobile drawer backdrop */}
//       <AnimatePresence>
//         {sidebarOpen && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             onClick={() => setSidebarOpen(false)}
//             className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
//           />
//         )}
//       </AnimatePresence>

//       {/* Sidebar */}
//       <aside className={`sidebar glass-panel border-r border-white/10 flex flex-col transition-all duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} fixed md:relative z-40 w-80 h-full`}>
//         {/* Header */}
//         <div className="p-6 border-b border-white/10 flex items-center justify-between">
//           <motion.div
//             className="flex items-center gap-3"
//             whileHover={{ scale: 1.02 }}
//           >
//             <motion.div
//               animate={{ y: [0, -3, 0] }}
//               transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
//               className="w-9 h-9 bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 rounded-2xl flex items-center justify-center text-2xl shadow-lg"
//             >
//               💬
//             </motion.div>
//             <div className="text-2xl font-semibold tracking-tighter">ChatFlow</div>
//           </motion.div>

//           <div className="flex items-center gap-2">
//             <motion.button
//               whileHover={{ scale: 1.1 }}
//               whileTap={{ scale: 0.95 }}
//               onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
//               className="icon-btn w-9 h-9 flex items-center justify-center overflow-hidden"
//             >
//               <AnimatePresence mode="wait" initial={false}>
//                 <motion.span
//                   key={theme}
//                   initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
//                   animate={{ rotate: 0, opacity: 1, scale: 1 }}
//                   exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
//                   transition={{ duration: 0.25 }}
//                   className="flex"
//                 >
//                   {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
//                 </motion.span>
//               </AnimatePresence>
//             </motion.button>

//             <motion.button
//               whileHover={{ scale: 1.1, rotate: 90 }}
//               whileTap={{ scale: 0.95 }}
//               onClick={() => setShowUsers(!showUsers)}
//               className="icon-btn w-9 h-9 flex items-center justify-center"
//               title="New DM"
//             >
//               <Plus size={20} />
//             </motion.button>

//             <motion.button
//               whileHover={{ scale: 1.1 }}
//               whileTap={{ scale: 0.95 }}
//               onClick={() => setShowGroupModal(true)}
//               className="icon-btn w-9 h-9 flex items-center justify-center"
//               title="New Group"
//             >
//               <Users size={20} />
//             </motion.button>
//           </div>
//         </div>

//         {/* Search */}
//         <div className="px-6 pt-6">
//           <div className="relative">
//             <Search className="absolute left-4 top-3.5 text-zinc-500" size={18} />
//             <input
//               className="glass-input pl-11"
//               placeholder="Search conversations..."
//               value={search}
//               onChange={e => setSearch(e.target.value)}
//             />
//           </div>
//         </div>

//         {/* Quick DMs */}
//         <AnimatePresence>
//           {showUsers && (
//             <motion.div
//               initial={{ height: 0, opacity: 0 }}
//               animate={{ height: 'auto', opacity: 1 }}
//               exit={{ height: 0, opacity: 0 }}
//               className="overflow-hidden border-b border-white/10"
//             >
//               <div className="px-6 py-4 text-xs uppercase tracking-widest text-zinc-500">Start new chat</div>
//               <div className="max-h-52 overflow-y-auto custom-scrollbar px-3">
//                 {users.map((u, idx) => (
//                   <motion.div
//                     key={u._id}
//                     initial={{ opacity: 0, x: -20 }}
//                     animate={{ opacity: 1, x: 0 }}
//                     transition={{ delay: idx * 0.03 }}
//                     whileHover={{ x: 4 }}
//                     onClick={() => openDM(u)}
//                     className="room-item flex items-center gap-3 px-4 py-3 rounded-2xl mx-2 hover:bg-white/5 cursor-pointer"
//                   >
//                     <div className="relative">
//                       <div className="avatar avatar-sm bg-zinc-800">{initials(u.username)}</div>
//                       {onlineUsers.has(u._id) && (
//                         <>
//                           <PresencePing className="absolute -bottom-0.5 -right-0.5" />
//                           <div className="online-dot absolute -bottom-0.5 -right-0.5" />
//                         </>
//                       )}
//                     </div>
//                     <div>
//                       <div className="font-medium">{u.username}</div>
//                       <div className="text-xs text-emerald-400">Available</div>
//                     </div>
//                   </motion.div>
//                 ))}
//               </div>
//             </motion.div>
//           )}
//         </AnimatePresence>

//         {/* Rooms */}
//         <div className="flex-1 overflow-y-auto custom-scrollbar px-3 pt-4">
//           <div className="px-4 mb-3 flex items-center justify-between text-xs uppercase tracking-widest text-zinc-500">
//             <span>Conversations</span>
//             <span className="text-violet-400 font-mono">{rooms.length}</span>
//           </div>

//           {filteredRooms.length === 0 ? (
//             <div className="text-center py-12 text-zinc-500 text-sm">No conversations found.<br />Start a new one above.</div>
//           ) : (
//             <AnimatePresence initial={false}>
//               {filteredRooms.map((room, index) => {
//                 const isPrivate = room.type === 'private';
//                 const other = isPrivate ? room.members?.find(m => m._id !== user._id) : null;
//                 const isOnline = other ? onlineUsers.has(other._id) : false;
//                 const badge = unread[room._id];

//                 return (
//                   <AnimatedCard key={room._id} delay={index * 0.02}>
//                     <motion.div
//                       onClick={() => selectRoom(room)}
//                       whileHover={{ x: 3 }}
//                       whileTap={{ scale: 0.98 }}
//                       className={`room-item group flex gap-3.5 p-4 mx-2 rounded-3xl cursor-pointer transition-colors duration-200 ${activeRoom?._id === room._id ? 'bg-white/10 shadow-inner' : 'hover:bg-white/5'}`}
//                     >
//                       <div className={`avatar avatar-sm flex-shrink-0 relative ${isPrivate ? '' : 'avatar-group'}`}>
//                         {isPrivate ? initials(other?.username) : '👥'}
//                         {isPrivate && isOnline && (
//                           <>
//                             <PresencePing />
//                             <div className="online-dot" />
//                           </>
//                         )}
//                       </div>

//                       <div className="flex-1 min-w-0 pt-0.5">
//                         <div className="font-semibold truncate">{roomName(room, user._id)}</div>
//                         <div className="text-sm text-zinc-400 line-clamp-1 mt-0.5">
//                           {room.lastMessage
//                             ? `${room.lastMessage.sender?.username === user.username ? 'You:' : ''} ${room.lastMessage.content}`.slice(0, 48)
//                             : 'No messages yet'}
//                         </div>
//                       </div>

//                       <AnimatePresence>
//                         {badge > 0 && (
//                           <motion.div
//                             key={badge}
//                             initial={{ scale: 0 }}
//                             animate={{ scale: [0, 1.3, 1] }}
//                             exit={{ scale: 0 }}
//                             transition={{ duration: 0.4, ease: 'easeOut' }}
//                             className="self-center bg-violet-500 text-white text-[10px] font-mono w-5 h-5 flex items-center justify-center rounded-full"
//                           >
//                             {badge > 9 ? '9+' : badge}
//                           </motion.div>
//                         )}
//                       </AnimatePresence>
//                     </motion.div>
//                   </AnimatedCard>
//                 );
//               })}
//             </AnimatePresence>
//           )}
//         </div>

//         {/* User Footer */}
//         <div className="p-4 border-t border-white/10 mt-auto">
//           <div className="glass-item flex items-center gap-3 p-3 rounded-2xl">
//             <div className="avatar avatar-sm bg-gradient-to-br from-violet-400 to-fuchsia-500 text-white font-bold shadow">
//               {initials(user.username)}
//             </div>
//             <div className="flex-1">
//               <div className="font-medium">{user.username}</div>
//               <div className="text-emerald-400 text-xs flex items-center gap-1.5">
//                 <motion.span
//                   animate={{ scale: [1, 1.3, 1], opacity: [1, 0.6, 1] }}
//                   transition={{ duration: 1.8, repeat: Infinity }}
//                   className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"
//                 />
//                 Online
//               </div>
//             </div>
//             <motion.button
//               whileHover={{ scale: 1.1, rotate: -8 }}
//               whileTap={{ scale: 0.9 }}
//               onClick={logout}
//               className="text-zinc-400 hover:text-red-400 transition-colors"
//             >
//               <LogOut size={18} />
//             </motion.button>
//           </div>
//         </div>
//       </aside>

//       {/* Main Chat Area */}
//       <main className="flex-1 flex flex-col h-screen relative">
//         {!activeRoom ? (
//           <div className="flex-1 flex items-center justify-center bg-[radial-gradient(#27272a_0.8px,transparent_1px)] bg-[length:20px_20px]">
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               transition={{ duration: 0.5 }}
//               className="text-center max-w-md px-6"
//             >
//               <div className="relative mx-auto w-28 h-28 mb-8">
//                 <motion.div
//                   className="absolute inset-0 rounded-3xl bg-gradient-to-br from-violet-500 to-cyan-400 blur-2xl"
//                   animate={{ scale: [1, 1.3, 1], opacity: [0.35, 0.65, 0.35] }}
//                   transition={{ duration: 3, repeat: Infinity }}
//                 />
//                 <motion.div
//                   animate={{ y: [0, -10, 0], rotate: [0, 8, -8, 0] }}
//                   transition={{ duration: 4, repeat: Infinity }}
//                   className="relative w-28 h-28 bg-gradient-to-br from-violet-500 to-cyan-400 rounded-3xl flex items-center justify-center text-7xl shadow-2xl"
//                 >
//                   💬
//                 </motion.div>
//               </div>
//               <h2 className="text-5xl font-semibold tracking-tighter mb-4">Welcome to ChatFlow</h2>
//               <p className="text-zinc-400">Select a conversation or start a new chat using the buttons in the sidebar</p>
//             </motion.div>
//           </div>
//         ) : (
//           <>
//             {/* Chat Header */}
//             <div className="glass-panel border-b border-white/10 px-6 py-5 flex items-center gap-4 z-30">
//               <button
//                 onClick={() => setSidebarOpen(true)}
//                 className="md:hidden icon-btn"
//               >
//                 ☰
//               </button>

//               <div className={`avatar avatar-sm flex-shrink-0 relative ${activeRoom.type === 'group' ? 'avatar-group' : ''}`}>
//                 {activeRoom.type === 'private'
//                   ? initials(roomName(activeRoom, user._id))
//                   : '👥'}
//                 {activeRoom.type === 'private' && dmOnline && (
//                   <>
//                     <PresencePing className="absolute -bottom-0.5 -right-0.5" />
//                     <div className="online-dot absolute -bottom-0.5 -right-0.5" />
//                   </>
//                 )}
//               </div>

//               <div className="flex-1">
//                 <div className="font-semibold text-lg tracking-tight">{roomName(activeRoom, user._id)}</div>
//                 <div className="text-sm text-emerald-400 flex items-center gap-1.5">
//                   {activeRoom.type === 'group' ? (
//                     `${activeRoom.members?.length || 0} members`
//                   ) : dmOnline ? (
//                     <span className="inline-flex items-center gap-1.5">
//                       <motion.span
//                         animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
//                         transition={{ duration: 1.6, repeat: Infinity }}
//                         className="w-2 h-2 rounded-full bg-emerald-400 inline-block"
//                       />
//                       Online now
//                     </span>
//                   ) : (
//                     <span className="text-zinc-500">Offline</span>
//                   )}
//                 </div>
//               </div>
//             </div>

//             {/* Messages Area */}
//             <div
//               ref={containerRef}
//               onScroll={onScroll}
//               className="flex-1 overflow-y-auto p-6 space-y-10 custom-scrollbar bg-zinc-950/70"
//             >
//               {loadingMsgs ? (
//                 <MsgSkeleton />
//               ) : (
//                 Object.entries(grouped).map(([date, msgs]) => (
//                   <div key={date}>
//                     <motion.div
//                       initial={{ opacity: 0, y: -8 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       className="date-separator mx-auto my-8 text-xs tracking-[2px] text-zinc-500 font-mono bg-zinc-900 px-6 py-1 w-fit rounded-full border border-white/5"
//                     >
//                       {date}
//                     </motion.div>

//                     {msgs.map((msg) => {
//                       const isOwn = msg.sender?._id === user._id || msg.sender === user._id;
//                       const isRead = msg.readBy?.some(id => id !== user._id);

//                       return (
//                         <motion.div
//                           key={msg._id}
//                           layout="position"
//                           initial={{ opacity: 0, y: 16, x: isOwn ? 28 : -28, scale: 0.94 }}
//                           animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
//                           transition={{ type: 'spring', stiffness: 380, damping: 30 }}
//                           className={`message-row flex ${isOwn ? 'justify-end' : ''} mb-7 group`}
//                         >
//                           {!isOwn && (
//                             <div className="avatar avatar-sm msg-avatar mr-3 mt-1">
//                               {initials(msg.sender?.username)}
//                             </div>
//                           )}

//                           <div className={`message-bubble-wrap max-w-[70%] ${isOwn ? 'items-end' : ''}`}>
//                             {!isOwn && <div className="message-sender text-xs text-zinc-400 mb-1">{msg.sender?.username}</div>}

//                             <motion.div
//                               layout
//                               className={`message-bubble px-5 py-3.5 rounded-3xl ${isOwn ? 'bg-violet-600 text-white' : 'glass-panel'} ${msg.deleted ? 'opacity-60' : ''}`}
//                               whileHover={{ scale: isOwn ? 1.01 : 1 }}
//                               transition={{ type: 'spring', stiffness: 400, damping: 26 }}
//                             >
//                               {msg.content}
//                             </motion.div>

//                             {/* Reactions */}
//                             {msg.reactions?.length > 0 && !msg.deleted && (
//                               <div className="reactions flex gap-1 mt-2 flex-wrap">
//                                 <AnimatePresence>
//                                   {msg.reactions.map(r => (
//                                     <motion.button
//                                       key={r.emoji}
//                                       layout
//                                       initial={{ scale: 0, opacity: 0 }}
//                                       animate={{ scale: 1, opacity: 1 }}
//                                       exit={{ scale: 0, opacity: 0 }}
//                                       whileHover={{ scale: 1.1 }}
//                                       whileTap={{ scale: 0.9 }}
//                                       transition={{ type: 'spring', stiffness: 420, damping: 22 }}
//                                       onClick={() => reactMsg(msg._id, r.emoji)}
//                                       className={`reaction-chip glass-panel text-sm px-3 py-1 rounded-2xl flex items-center gap-1 ${r.users.includes(user._id) ? 'ring-1 ring-violet-400' : ''}`}
//                                     >
//                                       {r.emoji} <span className="text-xs text-zinc-400">{r.users.length}</span>
//                                     </motion.button>
//                                   ))}
//                                 </AnimatePresence>
//                               </div>
//                             )}

//                             <div className="message-meta text-[10px] text-zinc-500 mt-1.5 flex items-center gap-2">
//                               {fmtTime(msg.createdAt)}
//                               {isOwn && (
//                                 <motion.span
//                                   key={isRead ? 'read' : 'sent'}
//                                   initial={{ opacity: 0, scale: 0.7 }}
//                                   animate={{ opacity: 1, scale: 1 }}
//                                   className={`read-tick ${isRead ? 'text-violet-400' : ''}`}
//                                 >
//                                   {isRead ? '✓✓' : '✓'}
//                                 </motion.span>
//                               )}
//                             </div>
//                           </div>

//                           {/* Hover actions */}
//                           {!msg.deleted && (
//                             <div className="msg-actions opacity-0 group-hover:opacity-100 transition-all flex flex-col gap-1 ml-2 mt-6">
//                               {['❤️', '👍', '😂', '🔥'].map(e => (
//                                 <motion.button
//                                   key={e}
//                                   whileHover={{ scale: 1.3 }}
//                                   whileTap={{ scale: 0.9 }}
//                                   onClick={() => reactMsg(msg._id, e)}
//                                   className="action-btn text-lg"
//                                 >
//                                   {e}
//                                 </motion.button>
//                               ))}
//                               {isOwn && (
//                                 <motion.button
//                                   whileHover={{ scale: 1.2, color: '#ef4444' }}
//                                   onClick={() => deleteMsg(msg._id)}
//                                   className="action-btn text-lg text-red-400"
//                                 >
//                                   <Trash2 size={16} />
//                                 </motion.button>
//                               )}
//                             </div>
//                           )}
//                         </motion.div>
//                       );
//                     })}
//                   </div>
//                 ))
//               )}

//               <AnimatePresence>
//                 {typingList.length > 0 && (
//                   <motion.div
//                     initial={{ opacity: 0, y: 10 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     exit={{ opacity: 0, y: 10 }}
//                     className="typing-indicator flex items-center gap-3 text-sm text-zinc-400"
//                   >
//                     <div className="typing-dots flex gap-1">
//                       {[0, 1, 2].map(i => (
//                         <motion.span
//                           key={i}
//                           className="dot w-2 h-2 rounded-full bg-zinc-400 inline-block"
//                           animate={{ y: [0, -6, 0] }}
//                           transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
//                         />
//                       ))}
//                     </div>
//                     <span>{typingList.join(', ')} typing...</span>
//                   </motion.div>
//                 )}
//               </AnimatePresence>

//               <div ref={bottomRef} />
//             </div>

//             {/* Scroll Button / New Message Pill */}
//             <AnimatePresence>
//               {showScrollBtn && (
//                 <motion.button
//                   initial={{ opacity: 0, y: 20, scale: 0.8 }}
//                   animate={{
//                     opacity: 1, y: 0, scale: 1,
//                     ...(hasNewMessage ? { y: [0, -6, 0] } : {})
//                   }}
//                   exit={{ opacity: 0, y: 20, scale: 0.8 }}
//                   transition={hasNewMessage ? { y: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' } } : { duration: 0.25 }}
//                   onClick={scrollToBottom}
//                   className={`scroll-btn fixed bottom-28 right-8 border border-white/10 shadow-xl z-30 flex items-center justify-center gap-2 ${
//                     hasNewMessage
//                       ? 'bg-violet-600 hover:bg-violet-500 px-4 h-10 rounded-full text-sm font-medium'
//                       : 'bg-zinc-800 hover:bg-zinc-700 w-10 h-10 rounded-2xl'
//                   }`}
//                 >
//                   {hasNewMessage ? <>New messages ↓</> : '↓'}
//                 </motion.button>
//               )}
//             </AnimatePresence>

//             {/* Message Input */}
//             <div className="p-6 border-t border-white/10 glass-panel z-30">
//               <div className="relative">
//                 <textarea
//                   ref={textareaRef}
//                   className="message-textarea glass-input min-h-[54px] resize-y max-h-36"
//                   placeholder={`Message ${roomName(activeRoom, user._id)}...`}
//                   value={text}
//                   onChange={handleTyping}
//                   onKeyDown={handleKey}
//                 />

//                 <div className="absolute bottom-4 right-4 flex items-center gap-2">
//                   <motion.button
//                     whileHover={{ scale: 1.1, rotate: 10 }}
//                     whileTap={{ scale: 0.95 }}
//                     onClick={() => setShowEmojiPicker(v => !v)}
//                     className="icon-btn p-2.5"
//                   >
//                     <Smile size={22} />
//                   </motion.button>

//                   <motion.button
//                     whileHover={{ scale: text.trim() ? 1.05 : 1 }}
//                     whileTap={{ scale: text.trim() ? 0.95 : 1 }}
//                     onClick={sendMsg}
//                     disabled={!text.trim()}
//                     className="send-btn bg-gradient-to-r from-violet-500 to-fuchsia-500 disabled:from-zinc-700 disabled:to-zinc-700 w-11 h-11 rounded-2xl flex items-center justify-center overflow-hidden"
//                   >
//                     <AnimatePresence mode="wait" initial={false}>
//                       {sending ? (
//                         <motion.span
//                           key="sent"
//                           initial={{ scale: 0, rotate: -90 }}
//                           animate={{ scale: 1, rotate: 0 }}
//                           exit={{ scale: 0 }}
//                           transition={{ type: 'spring', stiffness: 420, damping: 20 }}
//                         >
//                           <Check size={19} />
//                         </motion.span>
//                       ) : (
//                         <motion.span key="send" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
//                           <Send size={19} />
//                         </motion.span>
//                       )}
//                     </AnimatePresence>
//                   </motion.button>
//                 </div>
//               </div>

//               <AnimatePresence>
//                 {showEmojiPicker && (
//                   <EmojiPicker
//                     onSelect={(e) => setText(t => t + e)}
//                     onClose={() => setShowEmojiPicker(false)}
//                   />
//                 )}
//               </AnimatePresence>
//             </div>
//           </>
//         )}
//       </main>

//       {/* Group Modal */}
//       <AnimatePresence>
//         {showGroupModal && (
//           <NewGroupModal
//             users={users}
//             onClose={() => setShowGroupModal(false)}
//             onCreate={createGroup}
//           />
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }
