// import { useState, useEffect, useRef } from 'react';
// import { Link } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
// import { Mail, Lock, ArrowRight, Sparkles, Eye, EyeOff, Loader2 } from 'lucide-react';

// const containerVariants = {
//   hidden: { opacity: 0 },
//   visible: { 
//     opacity: 1,
//     transition: { staggerChildren: 0.09, delayChildren: 0.15 } 
//   }
// };

// const fieldVariants = {
//   hidden: { opacity: 0, y: 40, filter: 'blur(8px)' },
//   visible: {
//     opacity: 1, 
//     y: 0, 
//     filter: 'blur(0px)',
//     transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
//   }
// };

// const shakeVariants = {
//   hidden: { opacity: 0, y: -20, scale: 0.95 },
//   visible: {
//     opacity: 1, y: 0, scale: 1,
//     x: [0, -12, 12, -8, 8, -4, 4, 0],
//     transition: { x: { duration: 0.6 }, default: { duration: 0.4 } }
//   },
//   exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
// };

// export default function LoginPage() {
//   const { login } = useAuth();
//   const [form, setForm] = useState({ email: '', password: '' });
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [showPw, setShowPw] = useState(false);
//   const [focusedField, setFocusedField] = useState(null);
//   const [ripples, setRipples] = useState([]);

//   // Ambient pointer-reactive background
//   const bgX = useMotionValue(0);
//   const bgY = useMotionValue(0);
//   const bgXSpring = useSpring(bgX, { stiffness: 50, damping: 20 });
//   const bgYSpring = useSpring(bgY, { stiffness: 50, damping: 20 });
//   const bgXInverse = useTransform(bgXSpring, v => -v * 0.5);
//   const bgYSlow = useTransform(bgXSpring, v => v * 0.3);

//   useEffect(() => {
//     const handler = (e) => {
//       bgX.set((e.clientX / window.innerWidth - 0.5) * 80);
//       bgY.set((e.clientY / window.innerHeight - 0.5) * 80);
//     };
//     window.addEventListener('mousemove', handler);
//     return () => window.removeEventListener('mousemove', handler);
//   }, [bgX, bgY]);

//   // 3D Card Tilt + Glow
//   const cardRef = useRef(null);
//   const rotateX = useSpring(0, { stiffness: 180, damping: 25 });
//   const rotateY = useSpring(0, { stiffness: 180, damping: 25 });
//   const glowX = useMotionValue(50);
//   const glowY = useMotionValue(50);
//   const glowBackground = useTransform(
//     [glowX, glowY],
//     ([gx, gy]) => `radial-gradient(circle at ${gx}% ${gy}%, rgba(167, 139, 250, 0.25), transparent 70%)`
//   );

//   const handleCardMove = (e) => {
//     if (!cardRef.current) return;
//     const rect = cardRef.current.getBoundingClientRect();
//     const px = (e.clientX - rect.left) / rect.width;
//     const py = (e.clientY - rect.top) / rect.height;
    
//     rotateY.set((px - 0.5) * 12);
//     rotateX.set(-(py - 0.5) * 12);
//     glowX.set(px * 100);
//     glowY.set(py * 100);
//   };

//   const handleCardLeave = () => {
//     rotateX.set(0);
//     rotateY.set(0);
//   };

//   const spawnRipple = (e) => {
//     const rect = e.currentTarget.getBoundingClientRect();
//     const id = Date.now();
//     setRipples(r => [...r, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
//     setTimeout(() => setRipples(r => r.filter(rp => rp.id !== id)), 700);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError('');
//     setLoading(true);
//     try {
//       await login(form.email, form.password);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Login failed');
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-zinc-950 relative flex items-center justify-center p-4 md:p-6 overflow-hidden">
//       {/* Background Grid */}
//       <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] bg-[length:50px_50px]" />

//       {/* Animated Gradient Overlay */}
//       <motion.div
//         animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
//         transition={{ duration: 25, repeat: Infinity }}
//         className="absolute inset-0 bg-gradient-to-br from-violet-600/30 via-fuchsia-500/25 to-cyan-500/30"
//       />

//       {/* Parallax Orbs */}
//       <motion.div style={{ x: bgXSpring, y: bgYSpring }} className="absolute -top-32 -left-32 w-[28rem] h-[28rem] bg-violet-500/30 rounded-full blur-[110px]" />
//       <motion.div style={{ x: bgXInverse, y: bgYSpring }} className="absolute -bottom-40 -right-20 w-[32rem] h-[32rem] bg-cyan-500/25 rounded-full blur-[130px]" />
//       <motion.div style={{ x: bgYSlow, y: bgXSpring }} className="absolute top-1/3 right-1/4 w-80 h-80 bg-fuchsia-500/20 rounded-full blur-[100px]" />

//       <motion.div
//         initial={{ opacity: 0, y: 60 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.9, ease: 'easeOut' }}
//         className="w-full max-w-md relative z-10"
//         style={{ perspective: 1400 }}
//       >
//         <motion.div
//           ref={cardRef}
//           onMouseMove={handleCardMove}
//           onMouseLeave={handleCardLeave}
//           style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
//           className="glass-panel rounded-3xl p-8 md:p-12 shadow-2xl border border-white/10 relative overflow-hidden"
//         >
//           {/* Dynamic Glow Layer */}
//           <motion.div
//             className="pointer-events-none absolute inset-0 opacity-30"
//             style={{ background: glowBackground }}
//           />

//           <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10">
            
//             {/* Logo */}
//             <motion.div variants={fieldVariants} className="flex justify-center mb-8 md:mb-10">
//               <div className="relative flex items-center gap-4">
//                 <motion.div
//                   animate={{ y: [0, -8, 0], rotate: [0, -12, 12, 0] }}
//                   transition={{ duration: 5.5, repeat: Infinity }}
//                   className="w-20 h-20 bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 rounded-3xl flex items-center justify-center text-6xl shadow-2xl"
//                 >
//                   💬
//                 </motion.div>
                
//                 <motion.div
//                   animate={{ rotate: 360 }}
//                   transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
//                   className="absolute -top-3 -right-3"
//                 >
//                   <Sparkles className="text-yellow-400" size={38} />
//                 </motion.div>

//                 <div className="text-4xl md:text-5xl font-bold tracking-tighter">ChatFlow</div>
//               </div>
//             </motion.div>

//             <motion.h1 variants={fieldVariants} className="text-4xl md:text-5xl font-semibold tracking-tighter text-center mb-3">
//               Welcome back
//             </motion.h1>
//             <motion.p variants={fieldVariants} className="text-zinc-400 text-center mb-10 text-base md:text-lg">
//               Sign in to continue your conversations
//             </motion.p>

//             <AnimatePresence mode="wait">
//               {error && (
//                 <motion.div
//                   key={error}
//                   variants={shakeVariants}
//                   initial="hidden"
//                   animate="visible"
//                   exit="exit"
//                   className="mb-8 bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-2xl text-center text-sm"
//                 >
//                   {error}
//                 </motion.div>
//               )}
//             </AnimatePresence>

//             <form onSubmit={handleSubmit} className="space-y-7">
//               {[
//                 { key: 'email', icon: Mail, ph: 'you@example.com', label: 'Email', type: 'email' },
//                 { key: 'password', icon: Lock, ph: '••••••••', label: 'Password', type: showPw ? 'text' : 'password', toggle: true }
//               ].map((f) => (
//                 <motion.div key={f.key} variants={fieldVariants}>
//                   <label className="text-sm text-zinc-400 mb-2 block font-medium">{f.label}</label>
//                   <div className="relative group">
//                     <motion.div
//                       animate={{
//                         color: focusedField === f.key ? '#a78bfa' : '#71717a',
//                         scale: focusedField === f.key ? 1.15 : 1
//                       }}
//                       className="absolute left-4 top-4"
//                     >
//                       <f.icon size={22} />
//                     </motion.div>

//                     <input
//                       type={f.type}
//                       placeholder={f.ph}
//                       value={form[f.key]}
//                       onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
//                       onFocus={() => setFocusedField(f.key)}
//                       onBlur={() => setFocusedField(null)}
//                       className="glass-input pl-12 w-full py-4 text-lg rounded-2xl"
//                       style={{ paddingRight: f.toggle ? '3.5rem' : undefined }}
//                       required
//                     />

//                     {f.toggle && (
//                       <motion.button
//                         type="button"
//                         onClick={() => setShowPw(v => !v)}
//                         whileHover={{ scale: 1.2 }}
//                         whileTap={{ scale: 0.9 }}
//                         className="absolute right-4 top-4 text-zinc-400 hover:text-violet-300"
//                       >
//                         <AnimatePresence mode="wait">
//                           {showPw ? <EyeOff size={22} /> : <Eye size={22} />}
//                         </AnimatePresence>
//                       </motion.button>
//                     )}

//                     <motion.div
//                       className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400"
//                       initial={{ scaleX: 0 }}
//                       animate={{ scaleX: focusedField === f.key ? 1 : 0 }}
//                       transition={{ duration: 0.4, ease: "easeOut" }}
//                     />
//                   </div>
//                 </motion.div>
//               ))}

//               <motion.button
//                 onMouseDown={spawnRipple}
//                 whileHover={{ scale: 1.04 }}
//                 whileTap={{ scale: 0.96 }}
//                 type="submit"
//                 disabled={loading}
//                 className="w-full mt-6 bg-white hover:bg-white/95 text-black font-semibold py-5 rounded-2xl text-xl flex items-center justify-center gap-3 relative overflow-hidden shadow-xl disabled:opacity-75"
//               >
//                 {ripples.map(r => (
//                   <motion.span
//                     key={r.id}
//                     initial={{ scale: 0, opacity: 0.6 }}
//                     animate={{ scale: 8, opacity: 0 }}
//                     transition={{ duration: 0.7 }}
//                     className="absolute bg-violet-400/30 rounded-full pointer-events-none"
//                     style={{ left: r.x - 10, top: r.y - 10, width: 20, height: 20 }}
//                   />
//                 ))}

//                 <AnimatePresence mode="wait">
//                   {loading ? (
//                     <motion.span className="flex items-center gap-3">
//                       <Loader2 className="animate-spin" size={24} />
//                       Signing you in...
//                     </motion.span>
//                   ) : (
//                     <motion.span className="flex items-center gap-3">
//                       Sign In
//                       <motion.span animate={{ x: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
//                         <ArrowRight size={26} />
//                       </motion.span>
//                     </motion.span>
//                   )}
//                 </AnimatePresence>
//               </motion.button>
//             </form>

//             <motion.p variants={fieldVariants} className="text-center text-zinc-400 mt-10 text-sm md:text-base">
//               New to ChatFlow?{' '}
//               <Link to="/register" className="text-violet-400 hover:text-violet-300 font-medium">
//                 Create account
//               </Link>
//             </motion.p>
//           </motion.div>
//         </motion.div>
//       </motion.div>
//     </div>
//   );
// }