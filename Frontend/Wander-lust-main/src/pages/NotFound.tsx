import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { AiOutlineCompass } from 'react-icons/ai';

export default function NotFound() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center"
    >
      <AiOutlineCompass className="text-[120px] text-[var(--primary-coral)] mb-6 opacity-80" />
      <h1 className="text-4xl font-bold text-[var(--text-dark)] mb-4">Looks like you're lost.</h1>
      <p className="text-[var(--text-body)] max-w-md mx-auto mb-8 text-lg">
        We can't seem to find the page you're looking for. Let's get you back on the right path.
      </p>
      <Link to="/" className="btn-primary">
        Go Home
      </Link>
    </motion.div>
  );
}
