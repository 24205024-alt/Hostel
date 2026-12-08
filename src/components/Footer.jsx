import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Shield } from 'lucide-react';
import { PROPERTY_INFO } from '../data/mockData';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#E7E5E4] bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white">
              <Shield className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-extrabold text-slate-900">
              Haven<span className="text-teal-600">Stay</span>
            </span>
          </div>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
            Hospitality-grade co-living and boutique hostel spaces designed for
            remote builders, students, and modern travelers. Built for comfort,
            community, and effortless digital stays.
          </p>
          <div className="mt-4 flex flex-col gap-1.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-teal-600" />
              {PROPERTY_INFO.address}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-teal-600" />
              +91 80 4123 8890 · 24/7 Concierge Desk
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-teal-600" />
              hello@havenstay.in
            </span>
          </div>
        </div>

        <div>
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-900">
            Guest Experience
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <Link to="/" className="transition hover:text-teal-700">
                Property Overview
              </Link>
            </li>
            <li>
              <Link to="/rooms" className="transition hover:text-teal-700">
                Rooms & Live Bed Map
              </Link>
            </li>
            <li>
              <Link to="/book" className="transition hover:text-teal-700">
                Booking & Check-In
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-900">
            Resident & Operations
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <Link to="/my-stay" className="transition hover:text-teal-700">
                Resident Portal / My Stay
              </Link>
            </li>
            <li>
              <Link to="/admin" className="transition hover:text-teal-700">
                Warden Admin Dashboard
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E7E5E4] bg-stone-50/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span>© 2026 HavenStay Hospitality Pvt. Ltd. All rights reserved.</span>
          <span>Crafted for seamless co-living operations</span>
        </div>
      </div>
    </footer>
  );
}
