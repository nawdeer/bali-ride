import React from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import BookingWidget from '../components/BookingWidget';
import Features from '../components/Features';
import Testimonials from '../components/Testimonials';
import HowItWorks from "../components/HowItWorks"; 
import CTA from "../components/CTA";
import Footer from '../components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0a0a0a] transition-colors duration-300">
      <Navbar />
      <Hero />
      <BookingWidget />
      <Features />
      <HowItWorks />
      <CTA />
      <Testimonials />
      <Footer />
    </div>
  );
}