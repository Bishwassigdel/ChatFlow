// import { useState, useEffect, useRef, useMemo } from 'react';
// import { Link } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';
// import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
// import { User, Mail, Lock, ArrowRight, Sparkles, Eye, EyeOff, Loader2, Check, X } from 'lucide-react';

// const containerVariants = {
//   hidden: { opacity: 0 },
//   visible: { 
//     opacity: 1,
//     transition: { staggerChildren: 0.1, delayChildren: 0.1 } 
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
//   exit: { opacity: 0, y: 10, scale: 0.95, transition: { duration: 0.2 } }
// };

// function scorePassword(pw) {
//   if (!pw) return 0;
//   let score = 0;
//   if (pw.length >= 6) score++;
//   if (pw.length >= 10) score++;
//   if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
//   if (/\d/.test(pw)) score++;
//   if (/[^A-Za-z0-9]/.test(pw)) score++;
//   return Math.min(score, 4);
// }

// const STRENGTH_META = [
//   { label: 'Too short', color: '#52525b' },
//   { label: 'Weak', color: '#ef4444' },
//   { label: 'Okay', color: '#f59e0b' },
//   { label: 'Good', color: '#22d3ee' },
//   { label: 'Strong', color: '#34d399' }
// ];

// export default function RegisterPage() {
//   const { register } = useAuth();
//   const [form, setForm] = useState({ username: '', email: '', password: '' });
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [showPw, setShowPw] = useState(false);
//   const [focusedField, setFocusedField] = useState(null);
//   const [ripples, setRipples] = useState([]);

//   const strength = useMemo(() => scorePassword(form.password), [form.password]);
//   const meta = STRENGTH_META[strength];

//   // Responsive pointer background
//   const bgX = useMotionValue(0);
//   const bgY = useMotionValue(0);
//   const bgXSpring = useSpring(bgX, { stiffness: 50, damping: 20 });
//   const bgYSpring = useSpring(bgY, { stiffness: 50, damping: 20 });
//   const bgXInverse = useTransform(bgXSpring, v => -v * 0.5);
//   const bgYInverse = useTransform(bgYSpring, v => -v * 0.5);

//   useEffect(() => {
//     const handler = (e) => {
//       bgX.set((e.clientX / window.innerWidth - 0.5) * 80);
//       bgY.set((e.clientY / window.innerHeight - 0.5) * 80);
//     };
//     window.addEventListener('mousemove', handler);
//     return () => window.removeEventListener('mousemove', handler);
//   }, [bgX, bgY]);

//   // 3D Card Tilt
//   const cardRef = useRef(null);
//   const rotateX = useSpring(0, { stiffness: 180, damping: 25 });
//   const rotateY = useSpring(0, { stiffness: 180, damping: 25 });

//   const handleCardMove = (e) => {
//     if (!cardRef.current) return;
//     const rect = cardRef.current.getBoundingClientRect();
//     const px = (e.clientX - rect.left) / rect.width;
//     const py = (e.clientY - rect.top) / rect.height;
//     rotateY.set((px - 0.5) * 12);
//     rotateX.set(-(py - 0.5) * 12);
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
//     if (form.password.length < 6) return setError('Password must be at least 6 characters');
//     setError('');
//     setLoading(true);
//     try {
//       await register(form.username, form.email, form.password);
//     } catch (err) {
//       setError(err.response?.data?.message || 'Registration failed');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fields = [
//     { key: 'username', icon: User, ph: 'bishwas', label: 'Username', type: 'text' },
//     { key: 'email', icon: Mail, ph: 'you@example.com', label: 'Email', type: 'email' },
//     { key: 'password', icon: Lock, ph: 'Create a strong password', label: 'Password', type: showPw ? 'text' : 'password', toggle: true }
//   ];

//   return (
//     <div className="min-h-screen bg-zinc-950 relative flex items-center justify-center p-4 md:p-6 overflow-hidden">
//       {/* Background Effects */}
//       <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] bg-[length:40px_40px]" />
      
//       <motion.div
//         animate={{ opacity: [0.4, 0.7, 0.4] }}
//         transition={{ duration: 18, repeat: Infinity }}
//         className="absolute inset-0 bg-gradient-to-br from-violet-600/30 via-fuchsia-500/25 to-cyan-500/30"
//       />

//       <motion.div style={{ x: bgXSpring, y: bgYSpring }} className="absolute top-10 -right-20 w-96 h-96 bg-fuchsia-500/30 rounded-full blur-[120px]" />
//       <motion.div style={{ x: bgXInverse, y: bgYInverse }} className="absolute bottom-10 -left-20 w-96 h-96 bg-violet-500/30 rounded-full blur-[130px]" />

//       <motion.div
//         initial={{ opacity: 0, scale: 0.92, y: 50 }}
//         animate={{ opacity: 1, scale: 1, y: 0 }}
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
//           <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10">
            
//             {/* Logo */}
//             <motion.div variants={fieldVariants} className="flex justify-center mb-8 md:mb-10">
//               <div className="flex items-center gap-4">
//                 <motion.div
//                   animate={{ rotate: [0, 20, -20, 0] }}
//                   transition={{ duration: 6, repeat: Infinity }}
//                   className="w-20 h-20 bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 rounded-3xl flex items-center justify-center text-6xl shadow-xl"
//                 >
//                   💬
//                 </motion.div>
//                 <Sparkles className="text-yellow-400" size={42} />
//                 <div className="text-4xl md:text-5xl font-bold tracking-tighter">ChatFlow</div>
//               </div>
//             </motion.div>

//             <motion.h1 variants={fieldVariants} className="text-4xl md:text-5xl font-semibold text-center mb-3 tracking-tight">
//               Create Account
//             </motion.h1>
//             <motion.p variants={fieldVariants} className="text-zinc-400 text-center mb-10 text-base md:text-lg">
//               Join the next generation of messaging
//             </motion.p>

//             <AnimatePresence mode="wait">
//               {error && (
//                 <motion.div
//                   key={error}
//                   variants={shakeVariants}
//                   initial="hidden"
//                   animate="visible"
//                   exit="exit"
//                   className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-2xl mb-8 text-center text-sm"
//                 >
//                   {error}
//                 </motion.div>
//               )}
//             </AnimatePresence>

//             <form onSubmit={handleSubmit} className="space-y-6 md:space-y-7">
//               {fields.map((f) => (
//                 <motion.div key={f.key} variants={fieldVariants}>
//                   <label className="text-sm text-zinc-400 mb-2 block font-medium">{f.label}</label>
//                   <div className="relative group">
//                     <motion.div
//                       animate={{ 
//                         color: focusedField === f.key ? '#a78bfa' : '#71717a',
//                         scale: focusedField === f.key ? 1.15 : 1 
//                       }}
//                       className="absolute left-4 top-4 transition-transform"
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
//                       className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-violet-400 to-fuchsia-400 rounded-full"
//                       initial={{ scaleX: 0 }}
//                       animate={{ scaleX: focusedField === f.key ? 1 : 0 }}
//                       transition={{ duration: 0.4 }}
//                     />
//                   </div>

//                   {/* Password Strength */}
//                   {f.key === 'password' && form.password.length > 0 && (
//                     <AnimatePresence>
//                       <motion.div
//                         initial={{ height: 0, opacity: 0 }}
//                         animate={{ height: 'auto', opacity: 1 }}
//                         className="mt-4"
//                       >
//                         <div className="flex gap-1.5">
//                           {[0,1,2,3].map(i => (
//                             <div key={i} className="h-1.5 flex-1 bg-white/10 rounded-full overflow-hidden">
//                               <motion.div
//                                 className="h-full rounded-full"
//                                 animate={{
//                                   scaleX: i < strength ? 1 : 0,
//                                   backgroundColor: meta.color
//                                 }}
//                                 transition={{ delay: i * 0.06 }}
//                               />
//                             </div>
//                           ))}
//                         </div>
//                         <motion.p 
//                           className="text-xs mt-2 flex items-center gap-1.5"
//                           style={{ color: meta.color }}
//                         >
//                           {strength >= 2 ? <Check size={14} /> : <X size={14} />}
//                           {meta.label}
//                         </motion.p>
//                       </motion.div>
//                     </AnimatePresence>
//                   )}
//                 </motion.div>
//               ))}

//               <motion.button
//                 onMouseDown={spawnRipple}
//                 whileHover={{ scale: 1.04 }}
//                 whileTap={{ scale: 0.96 }}
//                 type="submit"
//                 disabled={loading}
//                 className="w-full mt-6 bg-white hover:bg-white/95 text-black font-semibold py-5 rounded-2xl text-xl flex items-center justify-center gap-3 relative overflow-hidden disabled:opacity-75 transition-all"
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
//                       Creating Account...
//                     </motion.span>
//                   ) : (
//                     <motion.span className="flex items-center gap-3">
//                       Create Account
//                       <ArrowRight size={26} />
//                     </motion.span>
//                   )}
//                 </AnimatePresence>
//               </motion.button>
//             </form>

//             <motion.p variants={fieldVariants} className="text-center text-zinc-400 mt-10 text-sm md:text-base">
//               Already have an account?{' '}
//               <Link to="/login" className="text-violet-400 hover:text-violet-300 font-medium">Sign in</Link>
//             </motion.p>
//           </motion.div>
//         </motion.div>
//       </motion.div>
//     </div>
//   );
// }