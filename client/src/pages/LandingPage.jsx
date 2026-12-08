import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiChevronRight } from 'react-icons/fi';
import { useLandingData } from '../hooks/useMovies';
import TrendingCarousel from '../components/landing/TrendingCarousel';
import MoreReasonsSection from '../components/landing/MoreReasonsSection';
import FaqSection from '../components/landing/FaqSection';
import landingCollage from '../assets/landing-collage.jpg';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function MembershipForm({ idPrefix = 'hero' }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Email is required.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    navigate(`/signup?email=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
      >
        <div className="flex-1">
          <label htmlFor={`${idPrefix}-email`} className="sr-only">
            Email address
          </label>
          <input
            id={`${idPrefix}-email`}
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            placeholder="Email address"
            className="w-full h-13 sm:h-14 px-4 bg-black/65 border border-white/35 focus:border-white rounded text-white text-base placeholder:text-neutral-400 outline-none backdrop-blur-sm transition-colors"
          />
        </div>
        <button
          type="submit"
          className="h-13 sm:h-14 px-6 sm:px-8 bg-[#E50914] hover:bg-[#f6121d] active:scale-[0.98] text-white font-bold text-lg sm:text-xl rounded inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer shadow-lg"
        >
          Get Started <FiChevronRight size={24} />
        </button>
      </form>
      {error && (
        <p className="text-xs sm:text-sm text-[#ff6b6b] mt-2 text-left">{error}</p>
      )}
    </div>
  );
}

export default function LandingPage() {
  const { data: landingData, isLoading } = useLandingData();
  const trending = landingData?.trending || [];

  return (
    <div className="bg-black min-h-screen text-white">
      {/* Pre-Login Hero Section with Collage Background */}
      <section className="relative min-h-[86vh] md:min-h-[92vh] flex items-center justify-center overflow-hidden pt-20 pb-24">
        {/* Collage Background Image */}
        <div className="absolute inset-0 overflow-hidden bg-black">
          <img
            src={landingCollage}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover scale-105 opacity-85"
            loading="eager"
          />

          {/* Balanced Gradient & Soft Center Vignette so collage stays vibrant while text stays crisp */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-black/55" />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.22) 60%, rgba(0,0,0,0.65) 100%)',
            }}
          />
        </div>

        {/* Centered Hero Content */}
        <div className="relative z-10 text-center max-w-3xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)]"
          >
            <h1 className="text-3xl sm:text-5xl md:text-[56px] font-black text-white leading-[1.1] tracking-tight mb-4">
              Unlimited movies, shows, and more
            </h1>
            <p className="text-base sm:text-xl font-medium text-neutral-100 mb-6">
              Discover movies and series selected for your taste.
            </p>
            <p className="text-sm sm:text-base text-neutral-200 mb-4">
              Ready to watch? Enter your email to create or restart your membership.
            </p>

            <MembershipForm idPrefix="hero" />

            <p className="text-xs sm:text-sm text-neutral-400 mt-4">
              Already have an account?{' '}
              <Link to="/login" className="text-white font-medium hover:underline">
                Sign In here
              </Link>
            </p>
          </motion.div>
        </div>

        {/* Netflix Curved Crimson Arch Divider at Bottom of Hero (matches Screenshot 3) */}
        <div className="absolute bottom-0 left-0 right-0 h-14 overflow-hidden pointer-events-none z-20">
          <div
            className="w-[140%] -ml-[20%] h-28 rounded-[50%_50%_0_0] border-t-4 border-[#E50914] bg-black shadow-[0_-12px_40px_rgba(37,99,235,0.28)]"
          />
        </div>
      </section>

      {/* Trending Now Ranked Carousel (matches Screenshot 4) */}
      <TrendingCarousel items={trending} isLoading={isLoading} />

      {/* More Reasons to Join (matches Screenshot 4) */}
      <MoreReasonsSection />

      {/* Frequently Asked Questions Accordion */}
      <FaqSection />

      {/* Bottom Membership CTA */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10 text-center">
        <p className="text-sm sm:text-base text-neutral-200 mb-4">
          Ready to watch? Enter your email to create or restart your membership.
        </p>
        <MembershipForm idPrefix="bottom" />
      </section>
    </div>
  );
}
