import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiMapPin, FiStar, FiShare, FiGrid, FiArrowLeft, FiArrowRight, FiX, FiEdit, FiTrash2 } from 'react-icons/fi';
import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { useInView } from '../hooks/useInView';
import { useAuth } from '../context/AuthContext';
import { ALL_AMENITIES } from '../constants/amenities';

function AnimatedPrice({ target, isReady }: { target: number, isReady: boolean }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!isReady) return;
    let start = 0;
    const duration = 800; // ms
    const increment = target / (duration / 16);

    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setValue(target);
        clearInterval(timer);
      } else {
        setValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [target, isReady]);

  return <span>{value}</span>;
}

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(new Date(Date.now() + 86400000 * 3));
  const [clickEffect, setClickEffect] = useState(false);
  const [guests, setGuests] = useState(1);
  const [rooms, setRooms] = useState(1);
  const [ref, inView] = useInView();
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActiveImageIndex((prev) => (prev + 1) % (listing?.images?.length || 1));
      } else if (e.key === 'ArrowLeft') {
        setActiveImageIndex((prev) => (prev - 1 + (listing?.images?.length || 1)) % (listing?.images?.length || 1));
      } else if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, listing?.images?.length]);

  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const renderDetailStars = (rating: number) => {
    const stars = [];
    const roundedRating = Math.round(rating * 2) / 2;
    for (let i = 1; i <= 5; i++) {
      if (i <= roundedRating) {
        stars.push(<FaStar key={i} className="text-[#FFB100] w-3.5 h-3.5" />);
      } else if (i - 0.5 === roundedRating) {
        stars.push(<FaStarHalfAlt key={i} className="text-[#FFB100] w-3.5 h-3.5" />);
      } else {
        stars.push(<FaRegStar key={i} className="text-gray-300 w-3.5 h-3.5" />);
      }
    }
    return stars;
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmittingReview(true);

    try {
      const response = await axios.post(`http://localhost:8080/api/listings/${id}/reviews`, {
        comment: newComment,
        rating: newRating,
      });

      // Update listing reviews and rating state
      setListing((prev: any) => ({
        ...prev,
        reviews: [...(prev.reviews || []), response.data.review],
        rating: response.data.rating,
      }));

      setNewComment('');
      setNewRating(5);
      alert('Review submitted successfully!');
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!window.confirm('Are you sure you want to delete your review?')) return;

    try {
      const response = await axios.delete(`http://localhost:8080/api/listings/${id}/reviews/${reviewId}`);

      // Update listing reviews and rating state
      setListing((prev: any) => ({
        ...prev,
        reviews: (prev.reviews || []).filter((r: any) => r._id !== reviewId),
        rating: response.data.rating,
      }));

      alert('Review deleted successfully!');
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error || 'Failed to delete review');
    }
  };

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/api/listings/${id}`, { timeout: 10000 });
        setListing(response.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching listing detail:", err);
        setError("Failed to fetch listing detail. Please ensure the backend server is running and database is connected.");
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  if (loading) return <div className="p-20 text-center text-2xl font-body">Loading...</div>;
  if (error) {
    return (
      <div className="p-20 text-center font-body">
        <div className="text-red-500 text-xl mb-4">{error}</div>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-[var(--primary-coral)] text-white rounded-full hover:bg-[var(--primary-orange)] transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }
  if (!listing) return <div className="p-20 text-center text-2xl font-body">Listing not found</div>;

  const days = startDate && endDate ? Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24)) : 0;
  const total = days * listing.price * rooms;
  const cleaningFee = 50;
  const serviceFee = Math.round(total * 0.1);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const scriptId = "razorpay-checkout-sdk";
      if (document.getElementById(scriptId)) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleReserve = async (e: React.MouseEvent) => {
    setClickEffect(true);
    setTimeout(() => setClickEffect(false), 600);

    if (!user) {
      navigate('/login');
      return;
    }

    if (guests > rooms * 4) {
      alert(`A maximum of 4 people can stay in one room. For ${guests} guests, you must book at least ${Math.ceil(guests / 4)} rooms.`);
      return;
    }

    try {
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        alert("Failed to load Razorpay SDK. Please check your network connection.");
        return;
      }

      const totalPrice = total + cleaningFee + serviceFee;

      // 1. Create order on backend
      const orderRes = await axios.post('http://localhost:8080/api/bookings/order', {
        amount: totalPrice
      });

      const { id: order_id, amount, currency } = orderRes.data;

      // 2. Open Razorpay Modal
      const options = {
        key: (import.meta as any).env.VITE_RAZORPAY_KEY_ID || 'rzp_test_T3wKdkx9yfIOWN',
        amount: amount,
        currency: currency,
        name: "StayVerse Stay Booking",
        description: `Booking for ${listing.title}`,
        order_id: order_id,
        handler: async function (response: any) {
          try {
            // 3. Verify signature on backend
            await axios.post('http://localhost:8080/api/bookings/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              listingId: listing._id,
              startDate: startDate,
              endDate: endDate,
              totalPrice,
              guests,
              rooms
            });
            navigate('/bookings', { state: { bookingSuccess: true } });
          } catch (err: any) {
            console.error("Verification failed:", err);
            alert(err.response?.data?.error || "Payment verification failed");
          }
        },
        prefill: {
          name: user.username,
          email: user.email,
          contact: "9876543210"
        },
        theme: {
          color: "#FF6B6B",
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error || 'Failed to initiate booking payment');
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this listing?")) {
      try {
        await axios.delete(`http://localhost:8080/api/listings/${id}`);
        navigate('/');
      } catch (err) {
        console.error(err);
        alert("Failed to delete listing");
      }
    }
  };

  // Build displayed amenities: match listing.amenities labels to icon definitions
  const displayAmenities = ALL_AMENITIES.filter(a =>
    (listing.amenities || []).includes(a.label)
  );

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 page-transition-wrapper">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-[var(--text-body)] hover:text-[var(--primary-coral)] transition-colors font-ui font-semibold text-sm mb-6 anim-fadeUp group"
      >
        <FiArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        Back to Listings
      </button>

      <h1 className="text-4xl font-display italic font-bold mb-3 text-[var(--text-dark)] anim-fadeUp">{listing.title}</h1>
      <div className="flex flex-wrap items-center justify-between mb-8 anim-fadeUp delay-2">
        <div className="flex items-center gap-4 text-sm text-[var(--text-body)] font-medium font-body">
          <div className="flex items-center gap-1 group cursor-pointer hover:text-[var(--primary-coral)] transition-colors">
            <FaStar className="text-[#FFB100] group-hover:animate-spin" />
            <span>{listing.rating?.toFixed(1) || '4.5'}</span>
            <span className="underline ml-1">{(listing.reviews || []).length} {(listing.reviews || []).length === 1 ? 'review' : 'reviews'}</span>
          </div>
          <span className="flex items-center gap-1 text-[var(--secondary-teal)]"><FiMapPin className="animate-[wiggle_2s_infinite]" /> {listing.location}, {listing.country}</span>
        </div>
        <div className="flex gap-4 font-ui text-xs mt-4 md:mt-0">
          {user && (listing.owner?._id === user.id || listing.owner === user.id) && (
            <>
              <button onClick={() => navigate(`/listings/${id}/edit`)} className="flex items-center gap-2 hover:bg-gray-100 px-4 py-2 rounded-full transition-all hover:scale-105 active:scale-95 text-blue-600">
                <FiEdit /> EDIT
              </button>
              <button onClick={handleDelete} className="flex items-center gap-2 hover:bg-gray-100 px-4 py-2 rounded-full transition-all hover:scale-105 active:scale-95 text-red-600">
                <FiTrash2 /> DELETE
              </button>
            </>
          )}
          <button className="flex items-center gap-2 hover:bg-gray-100 px-4 py-2 rounded-full transition-all hover:scale-105 active:scale-95">
            <FiShare /> SHARE
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-2xl overflow-hidden mb-12 h-[50vh]">
        <div
          onClick={() => {
            setActiveImageIndex(0);
            setIsLightboxOpen(true);
          }}
          className="h-full w-full overflow-hidden cursor-pointer"
        >
          <img src={listing.images?.[0] || listing.image} alt="Hero" className="w-full h-full object-cover anim-fadeIn transition-transform duration-500 hover:scale-[1.03]" />
        </div>
        <div className="hidden md:grid grid-cols-2 grid-rows-2 gap-3 h-full relative">
          {[1, 2, 3, 4].map((i) => {
            const imgUrl = listing.images?.[i] || `https://picsum.photos/seed/${listing._id}${i}/400/300`;
            return (
              <div
                key={i}
                onClick={() => {
                  setActiveImageIndex(i);
                  setIsLightboxOpen(true);
                }}
                className={`overflow-hidden anim-slideInLeft delay-${i} relative group border-2 border-transparent hover:border-[var(--primary-coral)] transition-all rounded-lg cursor-pointer`}
              >
                <img src={imgUrl} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
            );
          })}
          <button
            onClick={() => {
              setActiveImageIndex(0);
              setIsLightboxOpen(true);
            }}
            className="absolute bottom-4 right-4 bg-white border border-gray-900 border-solid text-gray-900 px-4 py-2 rounded-lg font-ui text-xs font-bold flex items-center gap-2 transition-colors hover:bg-[var(--primary-coral)] hover:text-white hover:border-transparent group cursor-pointer"
          >
            <FiGrid className="group-hover:animate-spin" /> SHOW ALL PHOTOS
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-16 relative">
        <div className="flex-1">
          <div className="flex justify-between items-center border-b border-gray-200 pb-8 mb-8 anim-slideInLeft delay-3">
            <div>
              <h2 className="text-2xl font-display font-bold mb-2 text-[var(--text-dark)]">Entire home hosted by {listing.owner?.username || (listing.owner ? 'Host' : 'Alex')}</h2>
              <p className="text-[var(--text-body)] font-body text-sm">
                {listing.guests || 4} guests • {listing.bedrooms || 2} bedrooms • {listing.beds || 2} beds • {listing.bathrooms || 1} bath{listing.bathrooms !== 1 ? 's' : ''}
              </p>
            </div>
            <img
              src={listing.owner ? `https://ui-avatars.com/api/?name=${listing.owner.username || 'Host'}&background=FF6B6B&color=fff&size=150` : `https://i.pravatar.cc/150?u=${listing._id}`}
              alt="Host"
              className="w-16 h-16 rounded-full border-2 border-white shadow-md hover:scale-110 transition-transform cursor-pointer"
            />
          </div>

          <div className="py-2 mb-10 anim-fadeUp delay-4">
            <p className="text-[var(--text-body)] font-body leading-relaxed text-lg">{listing.description}</p>
          </div>

          <div className="border-t border-gray-200 py-8 mb-8" ref={ref}>
            <h3 className="text-2xl font-display font-bold mb-8 text-[var(--text-dark)]">What this place offers</h3>
            {displayAmenities.length > 0 ? (
              <div className="grid grid-cols-2 gap-6">
                {displayAmenities.map((amenity, idx) => {
                  const Icon = amenity.icon;
                  return (
                    <div key={idx} className={`flex items-center gap-4 text-[var(--text-body)] font-body font-medium transition-all duration-300 hover:text-[var(--primary-coral)] hover:scale-105 cursor-default ${inView ? `anim-scaleIn delay-${idx + 1}` : ''}`}>
                      <Icon size={28} className="text-[#1A1A2E]" /> {amenity.label}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[var(--text-body)] font-body text-sm italic">No amenities listed for this property.</p>
            )}
          </div>

          {/* Reviews Section */}
          <div className="border-t border-gray-200 py-8 mb-8">
            <div className="flex items-center gap-3 mb-6">
              <h3 className="text-2xl font-display font-bold text-[var(--text-dark)]">Reviews</h3>
              <div className="flex items-center gap-1.5 text-sm font-semibold bg-gray-50 px-3 py-1 rounded-full border border-gray-100 shadow-sm">
                <FaStar className="text-[#FFB100] w-4 h-4" />
                <span>{listing.rating ? listing.rating.toFixed(1) : '4.5'}</span>
                <span className="text-gray-400">•</span>
                <span className="text-[var(--text-body)] font-medium">{(listing.reviews || []).length} {(listing.reviews || []).length === 1 ? 'review' : 'reviews'}</span>
              </div>
            </div>

            {/* List of Reviews */}
            {(listing.reviews || []).length === 0 ? (
              <p className="text-gray-500 font-body italic mb-8">No reviews yet. Be the first to share your experience!</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                {(listing.reviews || []).map((review: any) => (
                  <div key={review._id} className="border border-gray-100 rounded-2xl p-5 bg-white shadow-sm hover:shadow-md transition-all duration-300 relative group flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <img
                          src={`https://ui-avatars.com/api/?name=${review.author?.username || 'Guest'}&background=FF6B6B&color=fff&size=100`}
                          alt={review.author?.username || 'Guest'}
                          className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                        />
                        <div>
                          <h4 className="font-semibold text-sm text-[var(--text-dark)]">{review.author?.username || 'Guest'}</h4>
                          <span className="text-xs text-gray-400 font-body">
                            {new Date(review.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-0.5 mb-2.5">
                        {renderDetailStars(review.rating)}
                      </div>

                      <p className="text-sm text-[var(--text-body)] font-body leading-relaxed line-clamp-4">{review.comment}</p>
                    </div>

                    {user && review.author && (review.author._id === user.id || review.author === user.id) && (
                      <button
                        onClick={() => handleDeleteReview(review._id)}
                        className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors p-1.5 hover:bg-red-50 rounded-full cursor-pointer"
                        title="Delete Review"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Add Review Form */}
            {user ? (
              <form onSubmit={handleSubmitReview} className="bg-gray-50 border border-gray-100 rounded-2xl p-6 shadow-sm">
                <h4 className="text-lg font-display font-bold text-[var(--text-dark)] mb-4">Leave a Review</h4>

                <div className="mb-4">
                  <label className="block text-xs font-ui font-bold uppercase text-gray-500 mb-2">Rating</label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        className="text-2xl transition-transform duration-200 hover:scale-125 focus:outline-none cursor-pointer"
                      >
                        {(hoverRating !== null ? star <= hoverRating : star <= newRating) ? (
                          <FaStar className="text-[#FFB100] w-7 h-7" />
                        ) : (
                          <FaRegStar className="text-gray-300 w-7 h-7" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <label htmlFor="comment" className="block text-xs font-ui font-bold uppercase text-gray-500 mb-2">Review Comment</label>
                  <textarea
                    id="comment"
                    rows={4}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Tell us about your experience, location, host hospitality, cleanliness..."
                    className="w-full p-4 border border-gray-200 rounded-xl focus:border-[var(--primary-coral)] focus:ring-1 focus:ring-[var(--primary-coral)] outline-none font-body text-sm bg-white transition-all shadow-inner resize-none"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview || !newComment.trim()}
                  className="btn-primary px-6 py-2.5 rounded-full font-ui font-semibold hover:scale-105 active:scale-95 transition-transform flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 text-center shadow-sm">
                <p className="text-[var(--text-body)] font-body text-sm">
                  Please{' '}
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="text-[var(--primary-coral)] font-semibold hover:underline cursor-pointer"
                  >
                    log in
                  </button>{' '}
                  to leave a review for this listing.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="w-full lg:w-[420px] anim-slideInRight delay-4">
          <div className="card p-6 sticky top-28 border border-gray-100 shadow-2xl rounded-2xl">
            <div className="flex justify-between items-center mb-6">
              <div className="text-2xl text-[var(--text-dark)] font-body">
                <span className="font-bold text-3xl">
                  ₹
                  <AnimatedPrice target={listing.price} isReady={true} />
                </span>
                <span className="text-base text-[var(--text-body)] font-normal"> / night</span>
              </div>
            </div>

            <div className="border border-gray-300 rounded-xl mb-4 overflow-hidden focus-within:border-[var(--primary-coral)] focus-within:ring-1 focus-within:ring-[var(--primary-coral)] transition-all">
              <div className="flex border-b border-gray-300">
                <div className="p-3 flex-1 border-r border-gray-300 hover:bg-gray-50 transition-colors">
                  <label className="block text-[10px] font-ui font-bold uppercase mb-1">Check-in</label>
                  <DatePicker
                    selected={startDate}
                    onChange={setStartDate}
                    className="w-full outline-none text-sm font-body bg-transparent"
                    selectsStart
                    startDate={startDate}
                    endDate={endDate}
                  />
                </div>
                <div className="p-3 flex-1 hover:bg-gray-50 transition-colors">
                  <label className="block text-[10px] font-ui font-bold uppercase mb-1">Checkout</label>
                  <DatePicker
                    selected={endDate}
                    onChange={setEndDate}
                    className="w-full outline-none text-sm font-body bg-transparent"
                    selectsEnd
                    startDate={startDate}
                    endDate={endDate}
                    minDate={startDate}
                  />
                </div>
              </div>
              <div className="p-3 border-b border-gray-300 hover:bg-gray-50 transition-colors">
                <label className="block text-[10px] font-ui font-bold uppercase mb-1">Total no. of Guests</label>
                <input
                  type="number"
                  min={1}
                  value={guests}
                  onChange={(e) => setGuests(Math.max(1, Number(e.target.value)))}
                  className="w-full outline-none text-sm font-body bg-transparent border-none p-0 focus:ring-0"
                  placeholder="Enter number of guests"
                  required
                />
              </div>
              <div className="p-3 hover:bg-gray-50 transition-colors">
                <label className="block text-[10px] font-ui font-bold uppercase mb-1">Room (max. 4 person in one Room can Live)</label>
                <select
                  value={rooms}
                  onChange={(e) => setRooms(Number(e.target.value))}
                  className="w-full outline-none text-sm font-body bg-transparent cursor-pointer"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((r) => (
                    <option key={r} value={r}>{r} {r === 1 ? 'room' : 'rooms'}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleReserve}
              className="w-full btn-primary py-4 text-lg font-ui font-bold mb-4 anim-pulseGlow relative overflow-hidden group hover:scale-[1.02] transition-transform"
            >
              {clickEffect && <div className="ripple-element" style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%) scale(0)', width: '200%', height: '200%' }} />}
              <span className="relative z-10">Reserve</span>
            </button>
            <p className="text-center text-sm font-body text-[var(--text-body)] mb-6">You won't be charged yet</p>

            <div className="space-y-4 font-body text-[15px]">
              <div className="flex justify-between text-[var(--text-dark)] hover:text-[var(--primary-coral)] transition-colors">
                <span className="underline decoration-dotted underline-offset-2">₹{listing.price} x {days} nights</span>
                <span>₹{total}</span>
              </div>
              <div className="flex justify-between text-[var(--text-dark)] hover:text-[var(--primary-coral)] transition-colors">
                <span className="underline decoration-dotted underline-offset-2">Cleaning fee</span>
                <span>₹{cleaningFee}</span>
              </div>
              <div className="flex justify-between text-[var(--text-dark)] hover:text-[var(--primary-coral)] transition-colors">
                <span className="underline decoration-dotted underline-offset-2">Service fee</span>
                <span>₹{serviceFee}</span>
              </div>
            </div>

            <div className="border-t border-gray-200 mt-6 pt-6 flex justify-between font-bold text-xl text-[var(--text-dark)] font-display italic">
              <span>Total before taxes</span>
              <span>₹{total + cleaningFee + serviceFee}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Carousel Modal */}
      {isLightboxOpen && listing?.images && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm flex flex-col justify-between p-4 md:p-8 animate-fadeIn">
          {/* Header */}
          <div className="flex justify-between items-center text-white z-10 w-full max-w-6xl mx-auto">
            <span className="font-ui font-semibold tracking-widest text-xs md:text-sm">
              {activeImageIndex + 1} / {listing.images.length}
            </span>
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
            >
              <FiX size={24} />
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex items-center justify-between relative max-w-6xl mx-auto w-full px-4 md:px-12">
            {/* Left Control */}
            <button
              onClick={() => setActiveImageIndex((prev) => (prev - 1 + listing.images.length) % listing.images.length)}
              className="absolute left-0 p-3 bg-white/10 hover:bg-white/20 hover:scale-110 rounded-full transition-all text-white cursor-pointer z-10"
            >
              <FiArrowLeft size={20} />
            </button>

            {/* Main Image */}
            <div className="w-full h-[60vh] md:h-[70vh] flex items-center justify-center overflow-hidden rounded-xl">
              <img
                src={listing.images[activeImageIndex]}
                alt={`Slide ${activeImageIndex}`}
                className="max-h-full max-w-full object-contain select-none transition-all duration-300 transform scale-100 shadow-2xl"
              />
            </div>

            {/* Right Control */}
            <button
              onClick={() => setActiveImageIndex((prev) => (prev + 1) % listing.images.length)}
              className="absolute right-0 p-3 bg-white/10 hover:bg-white/20 hover:scale-110 rounded-full transition-all text-white cursor-pointer z-10"
            >
              <FiArrowRight size={20} />
            </button>
          </div>

          {/* Bottom Thumbnail Strip */}
          <div className="flex justify-center gap-2 overflow-x-auto py-4 max-w-2xl mx-auto w-full scrollbar-none">
            {listing.images.map((img: string, idx: number) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`h-12 w-16 md:h-16 md:w-24 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${activeImageIndex === idx ? 'border-[var(--primary-coral)] scale-105 opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
                  }`}
              >
                <img src={img} className="w-full h-full object-cover" alt={`Thumb ${idx}`} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
