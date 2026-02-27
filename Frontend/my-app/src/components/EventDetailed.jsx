import React, { useEffect, useMemo } from "react";
import { fetchUserProfile } from "../redux/slices/AuthSlice";
import { useDispatch, useSelector } from "react-redux";

// Helper to format date only
function fmtDate(value) {
  if (!value) return "TBD";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "TBD";
  return d.toLocaleDateString(undefined, { dateStyle: 'long' });
}

// Helper for time only (since your data has separate start_time/end_time strings)
function formatTime(timeStr) {
  if (!timeStr) return "TBD";
  // If it's just "HH:mm:ss", we convert to a readable format
  const [hours, minutes] = timeStr.split(':');
  const date = new Date();
  date.setHours(parseInt(hours), parseInt(minutes));
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

export default function EventDetailed({ event, onBack, onRegister }) {
  const dispatch = useDispatch();
  const { upcomingEvents } = useSelector((state) => state?.event);
  const [organizationName, setOrganizationName] = React.useState("");

  const isRegistered = useMemo(() => {
    return upcomingEvents?.some((e) => e.id === event.id) || false;
  }, [event.id, upcomingEvents]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!event?.organization_id) return;
      try {
        const response = await dispatch(fetchUserProfile(event.organization_id));
        const profile = response?.payload?.user;
        setOrganizationName(profile?.name || "");
      } catch (err) {
        console.error("Failed to fetch organization profile:", err);
      }
    };
    fetchProfile();
  }, [dispatch, event?.organization_id]);

  // 1. Updated Location Logic for your object {area, city}
  const locationStr = event.location 
    ? `${event.location.area}, ${event.location.city}`
    : "Online / TBA";

  const capacityPercentage = event.capacity
    ? Math.min(((event.registeredCount || 0) / event.capacity) * 100, 100)
    : 0;

  return (
    <div className="min-h-screen pb-12">
      {/* Hero Section with Banner Image */}
      <div className="relative bg-gray-900 rounded-3xl shadow-2xl border border-gray-700/60 overflow-hidden mb-8 min-h-[400px] flex flex-col justify-end">
        {/* Background Banner */}
        <div className="absolute inset-0">
          <img 
            src={event.media?.banner || "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=1920"} 
            className="w-full h-full object-cover opacity-40"
            alt="Event Banner"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>
        </div>

        <div className="relative p-8 w-full">
          <div className="flex items-center justify-between gap-4 mb-6">
            <button
              type="button"
              className="group flex items-center gap-2 text-sm font-medium text-white bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 hover:bg-black/60 transition-all"
              onClick={onBack}
            >
              <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>
            
            <div className="flex items-center gap-3">
              <span className="bg-white/10 backdrop-blur-md text-white px-4 py-2 rounded-xl border border-white/20 text-sm font-bold uppercase tracking-widest">
                {event.status}
              </span>
              {isRegistered ? (
                <div className="bg-emerald-500/20 backdrop-blur-md text-emerald-400 border border-emerald-500/30 px-6 py-2 rounded-xl font-bold">
                  ✓ Registered
                </div>
              ) : (
                <button
                  onClick={() => onRegister?.(event)}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-8 py-2 rounded-xl font-bold shadow-lg hover:scale-105 transition-transform"
                >
                  Register Now
                </button>
              )}
            </div>
          </div>

          <h1 className="text-5xl font-extrabold text-white mb-4 drop-shadow-md">
            {event.event_name}
          </h1>

          <div className="flex flex-wrap items-center gap-6">
             <div className="flex items-center gap-2 bg-black/30 px-3 py-1.5 rounded-lg border border-white/5">
                <span className="text-purple-400 font-bold">Date:</span>
                <span className="text-white">{fmtDate(event.scheduled_date)}</span>
             </div>
             <div className="flex items-center gap-2 bg-black/30 px-3 py-1.5 rounded-lg border border-white/5">
                <span className="text-indigo-400 font-bold">Location:</span>
                <span className="text-white">{locationStr}</span>
             </div>
             <div className="flex items-center gap-2 bg-black/30 px-3 py-1.5 rounded-lg border border-white/5">
                <span className="text-emerald-400 font-bold">Points:</span>
                <span className="text-white">{event.points} pts</span>
             </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Detailed Info */}
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-3xl border border-gray-700/50 p-8">
            <h2 className="text-2xl font-bold text-white mb-6">About this Event</h2>
            <p className="text-gray-300 leading-relaxed text-lg mb-8">
              {event.description}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-900/50 rounded-2xl border border-gray-700/30">
                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Time Window</p>
                <p className="text-white">{formatTime(event.start_time)} — {formatTime(event.end_time)}</p>
              </div>
              <div className="p-4 bg-gray-900/50 rounded-2xl border border-gray-700/30">
                <p className="text-xs text-gray-500 font-bold uppercase mb-1">Organizer</p>
                <p className="text-white">{organizationName || "Smart City Pune"}</p>
              </div>
            </div>
          </div>

          {/* Tags */}
          {event.tags && (
            <div className="flex flex-wrap gap-3">
              {event.tags.map(tag => (
                <span key={tag} className="bg-purple-900/30 text-purple-300 border border-purple-700/30 px-4 py-1 rounded-full text-sm font-medium">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 rounded-3xl border border-purple-500/20 p-6">
            <h3 className="text-white font-bold mb-4">Registration Status</h3>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Available Slots</span>
                <span className="text-white">{event.capacity - (event.registeredCount || 0)}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-indigo-500 h-3 rounded-full transition-all"
                  style={{ width: `${capacityPercentage}%` }}
                ></div>
              </div>
              <p className="text-center text-xs text-gray-500">{event.registeredCount || 0} of {event.capacity} spots filled</p>
            </div>
          </div>

          <div className="bg-gray-800/50 rounded-3xl border border-gray-700/50 p-6">
             <h3 className="text-white font-bold mb-4">Rewards</h3>
             <div className="flex items-center gap-4 p-4 bg-yellow-500/10 rounded-2xl border border-yellow-500/20">
                <div className="text-3xl">🏆</div>
                <div>
                   <p className="text-white font-bold">{event.points} Points</p>
                   <p className="text-xs text-yellow-500/70">Completion Bonus</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}