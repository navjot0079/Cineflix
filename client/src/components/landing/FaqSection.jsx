import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';

const FAQ_ITEMS = [
  {
    q: 'What is this movie recommendation platform?',
    a: 'CineFlix AI is a personalized movie and TV show discovery platform powered by real TMDB catalog data and our hybrid AI recommendation engine, helping you find films and series tailored to your taste.',
  },
  {
    q: 'How does the recommendation system work?',
    a: 'Our recommendation engine combines content-based genre similarity, your watch history, your personal ratings, collaborative filtering across users with similar tastes, and current popularity trends to curate your Gems for You feed.',
  },
  {
    q: 'Can I create a personalized watchlist?',
    a: 'Yes! Once signed in, you can add or remove any movie or TV series to My List with one click from any card, hero banner, or details modal.',
  },
  {
    q: 'Can I watch trailers?',
    a: 'Yes. Featured titles automatically play official YouTube trailers in the hero banner, and you can also open the trailer player directly from movie cards and detail pages.',
  },
  {
    q: 'Is the platform free?',
    a: 'Yes, CineFlix AI is completely free to sign up and explore personalized movie and TV show recommendations.',
  },
  {
    q: 'How do I create an account?',
    a: 'Enter your email address in the Get Started bar at the top of the page (or click Sign In), pick a password, optionally customize your avatar, and select your favorite genres.',
  },
  {
    q: 'Can I change my language preferences?',
    a: 'Yes. You can switch your preferred display language from the header or footer selector, and explore titles by language under Browse by Languages after signing in.',
  },
  {
    q: 'How can I delete my account?',
    a: 'You can manage your profile details, password, and account preferences anytime from Account Settings in your profile menu.',
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-8 md:px-10 py-10">
      <h2 className="text-xl sm:text-2xl font-bold text-white mb-5">
        Frequently Asked Questions
      </h2>

      <div className="space-y-2">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.q} className="overflow-hidden">
              <button
                type="button"
                onClick={() => toggle(idx)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-4 bg-[#2d2d2d] hover:bg-[#414141] transition-colors px-5 sm:px-6 py-4 sm:py-5 text-left cursor-pointer"
              >
                <span className="text-base sm:text-xl font-normal text-white">
                  {item.q}
                </span>
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-white flex-shrink-0"
                >
                  <FiPlus size={26} />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    className="overflow-hidden bg-[#2d2d2d] border-t border-black"
                  >
                    <div className="px-5 sm:px-6 py-5 text-sm sm:text-lg text-neutral-200 leading-relaxed">
                      {item.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
