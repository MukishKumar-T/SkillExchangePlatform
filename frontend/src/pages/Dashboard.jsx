import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Clock, Star, Users, ArrowRight } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [requests, setRequests] = useState({ sent: [], received: [] });
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [requestsRes, profileRes] = await Promise.all([
          api.get('/exchange/my'),
          api.get('/users/profile')
        ]);
        setRequests(requestsRes.data);
        setProfile(profileRes.data);
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="text-center py-20">Loading dashboard...</div>;

  const upcomingSessions = [
    ...requests.sent.filter(req => req.status === 'accepted'),
    ...requests.received.filter(req => req.status === 'accepted')
  ].slice(0, 3);

  const pendingRequests = requests.received.filter(req => req.status === 'pending').slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900">Welcome back, {user?.name || 'User'}!</h1>
        <Link to="/profile" className="btn-secondary">Edit Profile</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-2xl">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <Star size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Your Rating</p>
              <p className="text-2xl font-bold text-slate-900">{profile.rating ? profile.rating.toFixed(1) : 'New'} / 5.0</p>
            </div>
          </div>
        </div>
        <div className="glass p-6 rounded-2xl">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-emerald-100 text-emerald-600 rounded-lg">
              <Users size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Completed Exchanges</p>
              <p className="text-2xl font-bold text-slate-900">
                {requests.received.filter(r => r.status === 'completed').length + requests.sent.filter(r => r.status === 'completed').length}
              </p>
            </div>
          </div>
        </div>
        <div className="glass p-6 rounded-2xl">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Active Requests</p>
              <p className="text-2xl font-bold text-slate-900">{requests.sent.filter(r => r.status === 'pending').length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-900">Accepted Sessions</h2>
            <Link to="/calendar" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center">
              View Calendar <ArrowRight size={16} className="ml-1" />
            </Link>
          </div>
          {upcomingSessions.length > 0 ? (
            <div className="space-y-4">
              {upcomingSessions.map(session => {
                const partner = session.requester._id === user._id ? session.receiver : session.requester;
                return (
                  <div key={session._id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex justify-center items-center text-primary-700 font-bold uppercase">
                        {partner.name?.charAt(0) || '?'}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{partner.name}</p>
                        <p className="text-sm text-slate-500">{session.skillRequested.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-900">{session.scheduledAt ? new Date(session.scheduledAt).toLocaleDateString() : 'Unscheduled'}</p>
                      <button className="text-primary-600 hover:text-primary-700 text-xs font-semibold mt-1">Chat</button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-slate-500">No accepted sessions yet. Time to schedule some!</p>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-900">Recent Requests Received</h2>
            <Link to="/requests" className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center">
              View All <ArrowRight size={16} className="ml-1" />
            </Link>
          </div>
          {pendingRequests.length > 0 ? (
            <div className="flex flex-col space-y-4">
              {pendingRequests.map((req) => (
                <div key={req._id} className="p-4 border border-slate-100 rounded-lg flex justify-between items-center bg-orange-50/50">
                  <div>
                    <p className="font-semibold text-slate-900">{req.requester.name}</p>
                    <p className="text-sm text-slate-600">Wants: {req.skillRequested.name} | Offers: {req.skillOffered.name}</p>
                  </div>
                  <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">Pending</span>
                </div>
              ))}
            </div>
          ) : (
             <p className="text-slate-500">No pending requests received.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
