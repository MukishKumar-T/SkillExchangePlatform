import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Users, Zap } from 'lucide-react';

const Landing = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] text-center">
      <div className="absolute top-0 right-0 -z-10 bg-primary-50 rounded-full blur-3xl w-72 h-72 opacity-50 transform translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 left-0 -z-10 bg-secondary-50 rounded-full blur-3xl w-72 h-72 opacity-50 transform -translate-x-1/2 translate-y-1/2"></div>
      
      <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight leading-tight">
        Exchange Skills, <br className="hidden md:block"/>
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-500">
          Empower Futures.
        </span>
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-slate-600">
        Barter your expertise for the skills you need. Join our peer-to-peer network to connect, collaborate, and grow together without spending a dime.
      </p>
      
      <div className="mt-10 flex flex-col sm:flex-row gap-4">
        <Link to="/register" className="btn-primary flex items-center justify-center space-x-2 px-8 py-4 text-lg shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50">
          <span>Get Started</span>
          <ArrowRight size={20} />
        </Link>
        <Link to="/login" className="btn-secondary flex items-center justify-center px-8 py-4 text-lg">
          Log In
        </Link>
      </div>

      <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
        <div className="glass p-6 rounded-2xl">
          <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center text-xl mb-4">
            <Users size={24} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Smart Matching</h3>
          <p className="text-slate-600">Our algorithm connects you with peers offering exactly the skills you're looking for.</p>
        </div>
        <div className="glass p-6 rounded-2xl">
          <div className="w-12 h-12 bg-secondary-100 text-secondary-600 rounded-xl flex items-center justify-center text-xl mb-4">
            <Zap size={24} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Seamless Exchange</h3>
          <p className="text-slate-600">Schedule sessions, manage requests, and converse with your match easily.</p>
        </div>
        <div className="glass p-6 rounded-2xl">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center text-xl mb-4">
            <Star size={24} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Verified Reviews</h3>
          <p className="text-slate-600">Build your profile's reputation after every successful skill exchange session.</p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
