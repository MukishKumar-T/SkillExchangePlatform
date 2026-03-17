import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { Calendar as CalendarIcon, Clock, User, CheckCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import api from '../api';

const CalendarBooking = () => {
  const [date, setDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [isBooked, setIsBooked] = useState(false);
  const [requests, setRequests] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await api.get('/exchange/my');
        // Filter for accepted requests
        const accepted = [
           ...res.data.sent.filter(r => r.status === 'accepted'),
           ...res.data.received.filter(r => r.status === 'accepted')
        ];
        setRequests(accepted);
      } catch (error) {
        console.error("Error fetching accepted requests", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  // Dummy slots
  const availableSlots = [
    '10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'
  ];

  const handleBooking = async () => {
    if (selectedSlot && selectedSession) {
      try {
        // Construct standard JS Date parsing
        const timeParts = selectedSlot.match(/(\d+):(\d+) (AM|PM)/);
        if (timeParts) {
            let hours = parseInt(timeParts[1]);
            const minutes = parseInt(timeParts[2]);
            const ampm = timeParts[3];
            
            if (ampm === 'PM' && hours < 12) hours += 12;
            if (ampm === 'AM' && hours === 12) hours = 0;
            
            const scheduledDate = new Date(date);
            scheduledDate.setHours(hours, minutes, 0, 0);

            await api.put(`/exchange/${selectedSession._id}/schedule`, { scheduledAt: scheduledDate });
            
            // Update UI reflectively without refetch
            setRequests(prev => prev.map(req => {
               if (req._id === selectedSession._id) {
                 const updatedReq = { ...req, scheduledAt: scheduledDate };
                 setSelectedSession(updatedReq);
                 return updatedReq;
               }
               return req;
            }));
            
            setIsBooked(true);
            setTimeout(() => {
               setIsBooked(false);
               setSelectedSlot(null);
            }, 3000); 
        }
      } catch (error) {
         console.error("Error scheduling session", error);
         alert(error.response?.data?.message || 'Error scheduling session');
      }
    }
  };

  if (loading) return <div className="text-center py-20">Loading calendar...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-bold text-slate-900 flex items-center">
          <CalendarIcon className="mr-3 text-primary-600" size={32} />
          Schedule Session
        </h1>
        <p className="text-slate-500 mt-2 text-lg">Book a skill exchange session with your matched peer.</p>
      </div>

      {requests.length === 0 ? (
         <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
             <p className="text-slate-500 text-lg">You don't have any accepted sessions to schedule.</p>
         </div>
      ) : (
        <div className="bg-white p-6 rounded-2xl mb-8 border border-slate-200 shadow-sm">
           <label className="text-lg font-bold text-slate-900 mb-4 block">Select accepted request</label>
           <select 
             className="input w-full bg-slate-50 text-slate-700 font-medium" 
             value={selectedSession ? selectedSession._id : ''}
             onChange={(e) => setSelectedSession(requests.find(r => r._id === e.target.value))}
           >
              <option value="" disabled>-- Choose a session to schedule --</option>
              {requests.map((req) => {
                 const partner = req.requester._id === user._id ? req.receiver : req.requester;
                 return (
                   <option key={req._id} value={req._id}>
                     Session with {partner.name}
                   </option>
                 )
              })}
           </select>
        </div>
      )}

      {selectedSession && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center">
                <User className="mr-2 text-slate-500" size={20} /> Booking With
              </h2>
              {(() => {
                const partner = selectedSession.requester._id === user._id ? selectedSession.receiver : selectedSession.requester;
                const teaching = selectedSession.requester._id === user._id ? selectedSession.skillOffered : selectedSession.skillRequested;
                const learning = selectedSession.requester._id === user._id ? selectedSession.skillRequested : selectedSession.skillOffered;
                return (
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-xl uppercase">
                      {partner.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-900">{partner.name}</h3>
                      <p className="text-primary-600 font-medium text-sm">Teaching: {teaching.name}</p>
                      <p className="text-secondary-600 font-medium text-sm">Learning: {learning.name}</p>
                    </div>
                  </div>
                );
              })()}
              <div className="p-4 bg-orange-50 text-orange-800 rounded-xl text-sm leading-relaxed border border-orange-100">
                <strong>Note:</strong> Ensure you have the required software installed before the session begins. Sessions typical last for 1 hour.
              </div>
            </div>
          </div>

          <div className="col-span-1 lg:col-span-2 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
              {selectedSession.scheduledAt ? (
                <div className="col-span-1 md:col-span-2 flex flex-col items-center justify-center text-center py-8">
                   <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4 shadow-sm border border-emerald-200">
                     <CheckCircle size={32} />
                   </div>
                   <h2 className="text-2xl font-bold text-slate-900 mb-2">Session is Scheduled!</h2>
                   <p className="text-slate-600 text-lg font-medium">This exchange is booked for:</p>
                   <p className="text-primary-700 font-extrabold text-xl mt-2 bg-primary-50 px-6 py-3 rounded-lg border border-primary-100">
                     {new Date(selectedSession.scheduledAt).toLocaleString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                   </p>
                </div>
              ) : (
                <>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                      1. Select a Date
                    </h2>
                    <div className="calendar-container shadow-sm rounded-xl overflow-hidden border border-slate-100">
                      <Calendar
                        onChange={setDate}
                        value={date}
                        minDate={new Date()}
                        className="border-none w-full text-slate-700"
                      />
                    </div>
                  </div>

                  <div>
                    <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center">
                      2. Select a Time
                    </h2>
                    <div className="mb-4 p-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 font-medium flex items-center h-12">
                      <Clock className="mr-2 text-primary-500" size={18} />
                      {date.toDateString()}
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-8">
                      {availableSlots.map(slot => (
                        <button
                          key={slot}
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all border ${
                            selectedSlot === slot 
                              ? 'bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-500/20' 
                              : 'bg-white text-slate-700 border-slate-200 hover:border-primary-400 hover:bg-primary-50'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <button
                        onClick={handleBooking}
                        disabled={!selectedSlot || isBooked}
                        className={`w-full py-4 rounded-xl font-bold flex items-center justify-center transition-all ${
                          !selectedSlot 
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : isBooked 
                              ? 'bg-emerald-500 text-white shadow-lg' 
                              : 'bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-500/30 hover:translate-y-[-2px]'
                        }`}
                      >
                        {isBooked ? (
                           <><CheckCircle className="mr-2" size={20} /> Booking Confirmed!</>
                        ) : (
                          'Confirm Booking'
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarBooking;
