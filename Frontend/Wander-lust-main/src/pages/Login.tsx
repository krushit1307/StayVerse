import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AiOutlineCompass } from 'react-icons/ai';
import { ArrowLeft } from 'lucide-react';
import axios from 'axios';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [clickEffect, setClickEffect] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    const handleGoogleCredentialResponse = async (response: any) => {
      setLoading(true);
      setError('');
      try {
        const res = await axios.post('http://localhost:8080/api/auth/google', {
          credential: response.credential
        });
        login(res.data.user);
        navigate('/');
      } catch (err: any) {
        setError(err.response?.data?.error || 'Google Authentication failed');
      } finally {
        setLoading(false);
      }
    };

    const initializeGoogleSignIn = () => {
      if ((window as any).google) {
        (window as any).google.accounts.id.initialize({
          client_id: (import.meta as any).env.VITE_GOOGLE_CLIENT_ID || '1047124998791-n2o7rcn81p83f8gqfeqec5cpej60g661.apps.googleusercontent.com',
          callback: handleGoogleCredentialResponse,
        });

        (window as any).google.accounts.id.renderButton(
          document.getElementById('google-signin-btn'),
          { theme: 'outline', size: 'large', width: 340 }
        );
      }
    };

    const scriptId = 'google-gsi-client';
    let script = document.getElementById(scriptId) as HTMLScriptElement;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogleSignIn;
      document.head.appendChild(script);
    } else {
      initializeGoogleSignIn();
    }
  }, [login, navigate]);

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setClickEffect(true);
    setLoading(true);
    setError('');
    
    try {
      await axios.post('http://localhost:8080/api/auth/login', { email, password });
      setStep(2);
      setCountdown(30);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid credentials');
    } finally {
      setClickEffect(false);
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setClickEffect(true);
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:8080/api/auth/login/verify', {
        email,
        otp
      });
      login(response.data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid or expired OTP');
    } finally {
      setClickEffect(false);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex page-transition-wrapper">
      <div className="hidden md:flex flex-1 relative bg-black overflow-hidden group">
        <img 
          src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80" 
          alt="Login scenic view" 
          className="absolute inset-0 w-full h-full object-cover opacity-60 transition-transform duration-[20s] ease-out transform scale-100 group-hover:scale-125"
        />
        
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-[#FF6B6B] rounded-full blur-[80px] opacity-40 anim-float" style={{ animationDuration: '6s' }} />
        <div className="absolute top-1/2 right-1/4 w-40 h-40 bg-[#0EA5E9] rounded-full blur-[80px] opacity-40 anim-float delay-2" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-1/4 left-1/3 w-36 h-36 bg-[#FF8E53] rounded-full blur-[80px] opacity-40 anim-float delay-5" style={{ animationDuration: '7s' }} />

        <div className="absolute inset-0 flex flex-col items-center justify-center p-12">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl anim-float delay-2 max-w-lg mb-20 text-center">
            <h1 className="text-4xl font-display font-bold text-white mb-4 leading-tight">
              "To travel is to live."
            </h1>
            <p className="text-white/80 font-body text-lg italic">— Hans Christian Andersen</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center p-6 bg-[var(--bg-color)] relative">
        <button
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-soft border border-gray-100 text-[var(--text-dark)] hover:text-[var(--primary-coral)] hover:shadow-hover transition-all duration-300 group z-50 cursor-pointer opacity-0 anim-slideInLeft delay-1"
          title="Back to Home"
        >
          <ArrowLeft className="w-5 h-5 transition-transform duration-300 group-hover:-translate-x-1" />
        </button>
        <div className="w-full max-w-md bg-white p-8 md:p-12 rounded-[24px] shadow-soft border border-gray-100 opacity-0 anim-scaleIn">
          <div className="text-center mb-8">
            <AiOutlineCompass className="text-5xl text-[#FF6B6B] mx-auto mb-4 opacity-0 anim-fadeIn anim-rotateCompass" />
            <h2 className="text-3xl font-display font-bold text-[var(--text-dark)] italic mb-2 opacity-0 anim-fadeUp delay-1">Welcome back</h2>
            <p className="text-[var(--text-body)] font-body opacity-0 anim-fadeUp delay-2">Log in to book your next escape</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-600 rounded-md text-sm text-center">
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleRequestOTP} className="space-y-6">
              <div className="floating-label-group opacity-0 anim-fadeUp delay-3">
                <input 
                  type="email" 
                  placeholder=" " 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <label>Email address</label>
              </div>
              
              <div className="floating-label-group opacity-0 anim-fadeUp delay-4">
                <input 
                  type="password" 
                  placeholder=" " 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <label>Password</label>
              </div>

              <div className="flex justify-end opacity-0 anim-fadeUp delay-4 animate-delay-100" style={{ marginTop: "-8px", marginBottom: "16px" }}>
                <Link to="/forgot-password" className="text-sm font-semibold text-[var(--primary-coral)] hover:underline">
                  Forgot Password?
                </Link>
              </div>

              <div className="opacity-0 anim-fadeUp delay-5">
                <button 
                  type="submit" 
                  disabled={loading}
                  className={`w-full btn-primary py-4 text-lg font-ui font-bold relative overflow-hidden group hover:scale-[1.02] transition-all duration-300 ${!loading ? 'anim-pulseGlow' : 'opacity-80 cursor-wait'}`}
                >
                  {clickEffect && <div className="ripple-element" style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%) scale(0)', width: '200%', height: '200%' }} />}
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <AiOutlineCompass className="animate-spin text-xl" />
                        Logging in...
                      </>
                    ) : 'Log in'}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-6">
              <p className="text-center text-[var(--text-body)] mb-4">
                We've sent a 6-digit OTP to <b>{email}</b>. It will expire in 5 minutes.
              </p>
              
              <div className="floating-label-group opacity-0 anim-fadeUp delay-3">
                <input 
                  type="text" 
                  placeholder=" " 
                  value={otp} 
                  onChange={(e) => setOtp(e.target.value)} 
                  maxLength={6}
                  required 
                  className="text-center text-2xl tracking-[0.5em]"
                />
                <label>Enter 6-digit OTP</label>
              </div>

              <div className="opacity-0 anim-fadeUp delay-4">
                <button 
                  type="submit" 
                  disabled={loading || otp.length !== 6}
                  className={`w-full btn-primary py-4 text-lg font-ui font-bold relative overflow-hidden group hover:scale-[1.02] transition-all duration-300 ${(!loading && otp.length === 6) ? 'anim-pulseGlow' : 'opacity-80 cursor-wait'}`}
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <AiOutlineCompass className="animate-spin text-xl" />
                        Verifying...
                      </>
                    ) : 'Verify & Log in'}
                  </span>
                </button>
              </div>

              <div className="text-center mt-4 opacity-0 anim-fadeUp delay-5 flex flex-col items-center gap-2">
                 <button 
                   type="button" 
                   onClick={handleRequestOTP} 
                   disabled={countdown > 0 || loading}
                   className={`text-sm font-semibold ${countdown > 0 ? 'text-gray-400 cursor-not-allowed' : 'text-[var(--primary-coral)] hover:underline'}`}
                 >
                   {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
                 </button>
                 <button 
                   type="button" 
                   onClick={() => setStep(1)} 
                   className="text-sm text-gray-500 hover:underline"
                 >
                   Back to Login
                 </button>
              </div>
            </form>
          )}

          <div className="relative my-8 opacity-0 anim-fadeUp delay-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm font-ui">
              <span className="px-4 bg-white text-gray-500">OR CONTINUE WITH</span>
            </div>
          </div>

          <div id="google-signin-btn" className="w-full flex justify-center opacity-0 anim-fadeUp delay-7"></div>

          <p className="mt-8 text-center text-sm font-body text-[var(--text-body)] opacity-0 anim-fadeUp delay-8">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-[var(--primary-coral)] relative group inline-block">
              <span>Sign up</span>
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[var(--primary-coral)] transition-all duration-300 group-hover:w-full"></span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
