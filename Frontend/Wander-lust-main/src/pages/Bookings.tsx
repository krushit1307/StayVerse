import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FiCalendar, FiUser, FiMail, FiMapPin, FiCompass, FiX } from 'react-icons/fi';

export default function Bookings() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'trips' | 'received'>('trips');
  const [trips, setTrips] = useState<any[]>([]);
  const [received, setReceived] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<any | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  useEffect(() => {
    if (location.state?.bookingSuccess) {
      setShowSuccessToast(true);
      const timer = setTimeout(() => setShowSuccessToast(false), 6000);
      
      // Clear location state history so reload doesn't trigger the toast again
      navigate(location.pathname, { replace: true, state: {} });
      
      return () => clearTimeout(timer);
    }
  }, [location, navigate]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchBookings = async () => {
      try {
        const response = await axios.get('http://localhost:8080/api/bookings');
        setTrips(response.data.trips || []);
        setReceived(response.data.received || []);
        setLoading(false);
      } catch (err: any) {
        console.error('Error fetching bookings:', err);
        setError(err.response?.data?.error || 'Failed to load bookings');
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user, navigate]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const calculateBreakdown = (booking: any) => {
    const price = booking.listing?.price || 0;
    const start = new Date(booking.startDate);
    const end = new Date(booking.endDate);
    const nights = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24)));
    const base = price * nights * (booking.rooms || 1);
    const cleaning = 50;
    const service = Math.round(base * 0.1);
    const currency = '₹';
    return { nights, base, cleaning, service, currency };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-color)]">
        <div className="text-center font-body text-xl">Loading your bookings...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-color)] p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-soft text-center border border-gray-100">
          <div className="text-red-500 text-xl font-bold mb-4">Error</div>
          <p className="text-[var(--text-body)] mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn-primary w-full py-3"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-12 py-12 page-transition-wrapper">
      <div className="mb-10 text-center md:text-left">
        <h1 className="text-4xl md:text-5xl font-display italic font-bold text-[var(--text-dark)] mb-3 anim-fadeUp">
          Manage Bookings
        </h1>
        <p className="text-[var(--text-body)] font-body anim-fadeUp delay-1">
          Review your upcoming adventures and hosting reservations.
        </p>
      </div>

      {showSuccessToast && (
        <div className="mb-8 p-5 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-3xl flex items-center justify-between anim-scaleIn font-body shadow-soft">
          <div className="flex items-center gap-3">
            <span className="text-2xl animate-bounce">🎉</span>
            <div>
              <span className="font-bold block text-emerald-900">Booking Confirmed & Secured!</span>
              <span className="text-xs text-emerald-700">Your payment has been successfully verified. Your trip receipt and hosting details are updated below.</span>
            </div>
          </div>
          <button 
            onClick={() => setShowSuccessToast(false)} 
            className="text-emerald-500 hover:text-emerald-800 p-2 hover:bg-emerald-100/50 rounded-full transition-colors cursor-pointer"
          >
            <FiX size={18} />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-8 font-ui text-sm font-bold tracking-wide anim-fadeUp delay-2">
        <button
          onClick={() => setActiveTab('trips')}
          className={`pb-4 px-6 relative cursor-pointer transition-colors ${activeTab === 'trips' ? 'text-[var(--primary-coral)]' : 'text-gray-400 hover:text-[var(--text-dark)]'}`}
        >
          My Trips ({trips.length})
          {activeTab === 'trips' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary-coral)]" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('received')}
          className={`pb-4 px-6 relative cursor-pointer transition-colors ${activeTab === 'received' ? 'text-[var(--primary-coral)]' : 'text-gray-400 hover:text-[var(--text-dark)]'}`}
        >
          Received Bookings ({received.length})
          {activeTab === 'received' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary-coral)]" />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="anim-fadeUp delay-3">
        {activeTab === 'trips' ? (
          trips.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-soft max-w-2xl mx-auto">
              <FiCompass className="text-5xl text-[var(--primary-coral)] mx-auto mb-4 animate-bounce" />
              <h3 className="text-2xl font-display italic font-bold mb-2 text-[var(--text-dark)]">No trips booked yet</h3>
              <p className="text-[var(--text-body)] font-body mb-6">Time to dust off your bags and start exploring beautiful destinations!</p>
              <button onClick={() => navigate('/')} className="btn-primary py-3 px-8 font-semibold">
                Explore Listings
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {trips.map((booking) => (
                <div 
                  key={booking._id} 
                  className="bg-white rounded-3xl border border-gray-100 shadow-soft p-6 flex flex-col md:flex-row gap-6 hover:shadow-hover transition-all duration-300 transform hover:-translate-y-1"
                >
                  <img 
                    src={booking.listing?.image} 
                    alt={booking.listing?.title} 
                    className="w-full md:w-60 h-40 object-cover rounded-2xl cursor-pointer"
                    onClick={() => navigate(`/listings/${booking.listing?._id}`)}
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between mb-2 gap-2">
                        <h3 
                          className="text-2xl font-display font-bold text-[var(--text-dark)] hover:text-[var(--primary-coral)] cursor-pointer transition-colors"
                          onClick={() => navigate(`/listings/${booking.listing?._id}`)}
                        >
                          {booking.listing?.title}
                        </h3>
                        <span className="px-4 py-1 text-xs font-ui font-semibold bg-emerald-50 text-emerald-600 rounded-full border border-emerald-100">
                          {booking.status.toUpperCase()}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-[var(--secondary-teal)] font-semibold mb-4">
                        <FiMapPin /> {booking.listing?.location}, {booking.listing?.country}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-gray-100 pt-4 font-body text-sm text-[var(--text-body)]">
                        <div className="flex items-center gap-3">
                          <FiCalendar className="text-[var(--text-dark)] text-lg" />
                          <div>
                            <span className="block text-xs text-gray-400 font-ui font-bold">DATES</span>
                            {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <FiUser className="text-[var(--text-dark)] text-lg" />
                          <div>
                            <span className="block text-xs text-gray-400 font-ui font-bold">HOST</span>
                            {booking.host?.username} ({booking.host?.email})
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <FiCompass className="text-[var(--text-dark)] text-lg" />
                          <div>
                            <span className="block text-xs text-gray-400 font-ui font-bold">DETAILS</span>
                            <div>{booking.guests || 1} {booking.guests === 1 ? 'Guest' : 'Guests'}</div>
                            <div>{booking.rooms || 1} {booking.rooms === 1 ? 'Room' : 'Rooms'}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 mt-4 pt-4 flex items-center justify-between">
                      <div className="flex items-center text-lg text-[var(--text-dark)] font-bold">
                        <span className="text-[var(--primary-coral)] text-xl font-bold mr-1">₹</span>
                        <span className="text-2xl font-display italic">{booking.totalPrice}</span>
                        <span className="text-xs text-[var(--text-body)] font-normal ml-1">total paid</span>
                      </div>
                      <button 
                        onClick={() => setSelectedBooking(booking)}
                        className="btn-outline py-2 px-4 text-xs font-ui font-semibold flex items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                      >
                        View full Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          received.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-soft max-w-2xl mx-auto">
              <FiCalendar className="text-5xl text-[var(--primary-coral)] mx-auto mb-4" />
              <h3 className="text-2xl font-display italic font-bold mb-2 text-[var(--text-dark)]">No reservations received</h3>
              <p className="text-[var(--text-body)] font-body mb-6">Listings owned by you haven't been booked by guests yet.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {received.map((booking) => (
                <div 
                  key={booking._id} 
                  className="bg-white rounded-3xl border border-gray-100 shadow-soft p-6 flex flex-col md:flex-row gap-6 hover:shadow-hover transition-all duration-300 transform hover:-translate-y-1"
                >
                  <img 
                    src={booking.listing?.image} 
                    alt={booking.listing?.title} 
                    className="w-full md:w-60 h-40 object-cover rounded-2xl cursor-pointer"
                    onClick={() => navigate(`/listings/${booking.listing?._id}`)}
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between mb-2 gap-2">
                        <h3 
                          className="text-2xl font-display font-bold text-[var(--text-dark)] hover:text-[var(--primary-coral)] cursor-pointer transition-colors"
                          onClick={() => navigate(`/listings/${booking.listing?._id}`)}
                        >
                          {booking.listing?.title}
                        </h3>
                        <span className="px-4 py-1 text-xs font-ui font-semibold bg-blue-50 text-blue-600 rounded-full border border-blue-100">
                          RECEIVED
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-[var(--secondary-teal)] font-semibold mb-4">
                        <FiMapPin /> {booking.listing?.location}, {booking.listing?.country}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-gray-100 pt-4 font-body text-sm text-[var(--text-body)]">
                        <div className="flex items-center gap-3">
                          <FiCalendar className="text-[var(--text-dark)] text-lg" />
                          <div>
                            <span className="block text-xs text-gray-400 font-ui font-bold">RESERVATION DATES</span>
                            {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <FiUser className="text-[var(--text-dark)] text-lg" />
                          <div>
                            <span className="block text-xs text-gray-400 font-ui font-bold">GUEST DETAILS</span>
                            <div className="flex items-center gap-1"><FiUser size={12} /> {booking.user?.username}</div>
                            <div className="flex items-center gap-1"><FiMail size={12} /> {booking.user?.email}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <FiCompass className="text-[var(--text-dark)] text-lg" />
                          <div>
                            <span className="block text-xs text-gray-400 font-ui font-bold">BOOKING DETAILS</span>
                            <div>{booking.guests || 1} {booking.guests === 1 ? 'Guest' : 'Guests'}</div>
                            <div>{booking.rooms || 1} {booking.rooms === 1 ? 'Room' : 'Rooms'}</div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 mt-4 pt-4 flex items-center justify-between">
                      <div className="flex items-center text-lg text-[var(--text-dark)] font-bold">
                        <span className="text-[var(--primary-coral)] text-xl font-bold mr-1">₹</span>
                        <span className="text-2xl font-display italic">{booking.totalPrice}</span>
                        <span className="text-xs text-[var(--text-body)] font-normal ml-1">total payout</span>
                      </div>
                      <button 
                        onClick={() => setSelectedBooking(booking)}
                        className="btn-outline py-2 px-4 text-xs font-ui font-semibold flex items-center gap-1 active:scale-95 transition-transform cursor-pointer"
                      >
                        View full Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>      {/* Modal for full details */}
      {selectedBooking && (() => {
        const { nights, base, cleaning, service, currency } = calculateBreakdown(selectedBooking);
        return (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl overflow-hidden border border-gray-100 anim-scaleIn flex flex-col max-h-[90vh]">
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                <h3 className="text-xl font-display font-bold text-[var(--text-dark)] italic">
                  Booking Receipt & Info
                </h3>
                <button 
                  onClick={() => setSelectedBooking(null)}
                  className="text-gray-400 hover:text-[var(--primary-coral)] text-2xl transition-colors cursor-pointer flex items-center justify-center w-8 h-8 rounded-full hover:bg-gray-100"
                >
                  <FiX size={18} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto font-body text-sm text-[var(--text-body)] flex flex-col md:flex-row gap-8">
                {/* Left Column (Stay Details) */}
                <div className="flex-1 space-y-6">
                  {/* Destination */}
                  <div>
                    <span className="block text-xs font-ui font-bold text-gray-400 mb-1">DESTINATION</span>
                    <div className="text-xl font-bold text-[var(--text-dark)]">{selectedBooking.listing?.title}</div>
                    <div className="text-xs text-[var(--secondary-teal)] font-semibold flex items-center gap-1 mt-0.5">
                      <FiMapPin /> {selectedBooking.listing?.location}, {selectedBooking.listing?.country}
                    </div>
                  </div>

                  {/* Stay Details */}
                  <div>
                    <span className="block text-xs font-ui font-bold text-gray-400 mb-2">STAY DETAILS</span>
                    <div className="grid grid-cols-2 gap-y-3 bg-gray-50 p-4 rounded-2xl text-[var(--text-dark)]">
                      <div>
                        <span className="block text-[10px] font-ui font-bold text-gray-400">CHECK-IN</span>
                        <span className="font-semibold">{formatDate(selectedBooking.startDate)}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-ui font-bold text-gray-400">CHECKOUT</span>
                        <span className="font-semibold">{formatDate(selectedBooking.endDate)}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-ui font-bold text-gray-400">TOTAL STAY</span>
                        <span className="font-semibold">{nights} {nights === 1 ? 'night' : 'nights'}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-ui font-bold text-gray-400">BOOKING FOR</span>
                        <span className="font-semibold text-xs sm:text-sm">
                          {selectedBooking.guests || 1} {selectedBooking.guests === 1 ? 'guest' : 'guests'} • {selectedBooking.rooms || 1} {selectedBooking.rooms === 1 ? 'room' : 'rooms'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Traveler & Host Info */}
                  <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
                    <div className="min-w-0">
                      <span className="block text-xs font-ui font-bold text-gray-400 mb-1">TRAVELER DETAILS</span>
                      <div className="font-semibold text-[var(--text-dark)] truncate">{selectedBooking.user?.username || user?.username}</div>
                      <div className="text-xs text-gray-500 truncate">{selectedBooking.user?.email || user?.email}</div>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-xs font-ui font-bold text-gray-400 mb-1">HOST DETAILS</span>
                      <div className="font-semibold text-[var(--text-dark)] truncate">{selectedBooking.host?.username}</div>
                      <div className="text-xs text-gray-500 truncate">{selectedBooking.host?.email}</div>
                    </div>
                  </div>
                </div>

                {/* Right Column (Receipt Card) */}
                <div className="w-full md:w-80 bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex flex-col justify-between">
                  <div>
                    <span className="block text-xs font-ui font-bold text-gray-400 mb-4">BILL BREAKDOWN</span>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Base Fare ({currency}{selectedBooking.listing?.price} x {nights} nights)</span>
                        <span className="font-semibold text-[var(--text-dark)]">{currency}{base}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Cleaning Fee</span>
                        <span className="font-semibold text-[var(--text-dark)]">{currency}{cleaning}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Service Fee</span>
                        <span className="font-semibold text-[var(--text-dark)]">{currency}{service}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 mt-6 pt-4">
                    <div className="flex justify-between items-baseline font-bold text-[var(--text-dark)]">
                      <span className="font-display italic text-lg">Grand Total</span>
                      <span className="text-2xl text-[var(--primary-coral)] font-display italic">{currency}{selectedBooking.totalPrice}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-gray-100 flex justify-end bg-gray-50">
                <button 
                  onClick={() => setSelectedBooking(null)}
                  className="btn-primary py-2 px-6 font-semibold"
                >
                  Close Receipt
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
