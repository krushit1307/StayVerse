import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AiOutlineCompass } from 'react-icons/ai';
import { ArrowLeft } from 'lucide-react';
import axios from 'axios';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '', email: '', password: '', confirmPassword: ''
  });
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


  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setClickEffect(true);
    setLoading(true);
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      await axios.post('http://localhost:8080/api/auth/signup', formData);
      setStep(2);
      setCountdown(30);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to request OTP');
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
      const response = await axios.post('http://localhost:8080/api/auth/signup/verify', {
        email: formData.email,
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
          src="https://images.unsplash.com/photo-1517760444937-f6397edcbbcd?w=800&q=80"
          alt="Register scenic view"
          className="absolute inset-0 w-full h-full object-cover opacity-60 transition-transform duration-[20s] ease-out transform scale-100 group-hover:scale-125"
        />

        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-[#FF6B6B] rounded-full blur-[80px] opacity-40 anim-float" style={{ animationDuration: '6s' }} />
        <div className="absolute top-1/2 right-1/4 w-40 h-40 bg-[#0EA5E9] rounded-full blur-[80px] opacity-40 anim-float delay-2" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-1/4 left-1/3 w-36 h-36 bg-[#FF8E53] rounded-full blur-[80px] opacity-40 anim-float delay-5" style={{ animationDuration: '7s' }} />

        <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-8 rounded-2xl shadow-2xl anim-float delay-2 max-w-lg mb-20">
            <h1 className="text-4xl font-display font-bold text-white mb-4 leading-tight">
              "A journey of a thousand miles begins with a single step."
            </h1>
            <p className="text-white/80 font-body text-lg italic">— Lao Tzu</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center p-6 bg-[var(--bg-color)] py-12 relative">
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
            <h2 className="text-3xl font-display font-bold text-[var(--text-dark)] italic mb-2 opacity-0 anim-fadeUp delay-1">Create Account</h2>
            <p className="text-[var(--text-body)] font-body opacity-0 anim-fadeUp delay-2">Join StayVerse today</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-600 rounded-md text-sm text-center">
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleRequestOTP} className="space-y-4">
              <div className="floating-label-group opacity-0 anim-fadeUp delay-3">
                <input type="text" placeholder=" " value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} required />
                <label>Username</label>
              </div>

              <div className="floating-label-group opacity-0 anim-fadeUp delay-4">
                <input type="email" placeholder=" " value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                <label>Email address</label>
              </div>

              <div className="floating-label-group opacity-0 anim-fadeUp delay-5">
                <input type="password" placeholder=" " value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required />
                <label>Password</label>
              </div>

              <div className="floating-label-group opacity-0 anim-fadeUp delay-6">
                <input type="password" placeholder=" " value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} required />
                <label>Confirm Password</label>
              </div>

              <label className="flex items-start gap-3 mt-4 text-sm text-[var(--text-body)] pb-4 opacity-0 anim-fadeUp delay-7 font-body cursor-pointer">
                <div className="relative flex items-center mt-0.5">
                  <input type="checkbox" className="peer w-5 h-5 appearance-none border-2 border-gray-300 rounded hover:border-[var(--primary-coral)] checked:bg-[var(--primary-coral)] checked:border-transparent transition-all cursor-pointer" required />
                  <svg className="absolute w-4 h-4 text-white left-0.5 top-0.5 opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="leading-tight">I agree to the <a href="#" className="text-[var(--primary-coral)] hover:underline">Terms of Service</a> and <a href="#" className="text-[var(--primary-coral)] hover:underline">Privacy Policy</a></span>
              </label>

              <div className="opacity-0 anim-fadeUp delay-8">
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
                        Sending OTP...
                      </>
                    ) : 'Request OTP'}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <p className="text-center text-[var(--text-body)] mb-4">
                We've sent a 6-digit OTP to <b>{formData.email}</b>. It will expire in 5 minutes.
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
                    ) : 'Verify & Register'}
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
                  Back to Registration
                </button>
              </div>
            </form>
          )}


          <p className="mt-8 text-center text-sm font-body text-[var(--text-body)] opacity-0 anim-fadeUp delay-8" style={{ animationDelay: '0.9s' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[var(--primary-coral)] relative group inline-block">
              <span>Log in</span>
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[var(--primary-coral)] transition-all duration-300 group-hover:w-full"></span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
