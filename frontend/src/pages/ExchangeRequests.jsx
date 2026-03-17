import React, { useState, useEffect } from 'react';
import { Check, X, Clock, MessageSquare } from 'lucide-react';
import api from '../api';

const ExchangeRequests = () => {
  const [activeTab, setActiveTab] = useState('received');
  const [requests, setRequests] = useState({ sent: [], received: [] });
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await api.get('/exchange/my');
      setRequests(res.data);
    } catch (error) {
      console.error("Error fetching requests", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (id, action) => {
    try {
      if (action === 'accept') {
        await api.put(`/exchange/${id}/accept`);
      } else {
        await api.put(`/exchange/${id}/reject`);
      }
      // Refresh list
      fetchRequests();
    } catch (error) {
      console.error(`Error trying to ${action} request`, error);
    }
  };

  if (loading) return <div className="text-center py-20">Loading your requests...</div>;

  const currentRequests = activeTab === 'received' ? requests.received : requests.sent;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-200 pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Exchange Requests</h1>
          <p className="text-slate-500 mt-2">Manage your skill exchange proposals.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button 
            onClick={() => setActiveTab('received')}
            className={`px-6 py-2 rounded-md font-medium text-sm transition-colors ${activeTab === 'received' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Received ({requests.received.length})
          </button>
          <button 
            onClick={() => setActiveTab('sent')}
            className={`px-6 py-2 rounded-md font-medium text-sm transition-colors ${activeTab === 'sent' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Sent ({requests.sent.length})
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {currentRequests.length > 0 ? (
          currentRequests.map(request => (
            <div key={request._id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-lg shrink-0 uppercase">
                    {(activeTab === 'received' ? request.requester.name : request.receiver.name).charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">
                      {activeTab === 'received' ? request.requester.name : request.receiver.name}
                    </h3>
                    <p className="text-sm text-slate-500 mb-2">
                       Requested on {new Date(request.createdAt).toLocaleDateString()}
                    </p>
                    <div className="flex items-center space-x-2 text-sm">
                      <span className="font-medium text-slate-700">Offers:</span>
                      <span className="px-2 py-0.5 bg-primary-50 text-primary-700 rounded-md text-xs font-semibold border border-primary-100">{request.skillOffered.name}</span>
                      <span className="mx-2 text-slate-300">|</span>
                      <span className="font-medium text-slate-700">Wants:</span>
                      <span className="px-2 py-0.5 bg-secondary-50 text-secondary-700 rounded-md text-xs font-semibold border border-secondary-100">{request.skillRequested.name}</span>
                    </div>
                    {request.message && (
                       <p className="mt-3 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 italic">"{request.message}"</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
                  {request.status === 'pending' && activeTab === 'received' && (
                    <>
                      <button 
                        onClick={() => handleAction(request._id, 'accept')}
                        className="w-full sm:w-auto flex items-center justify-center space-x-1 px-4 py-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg transition-colors font-semibold"
                      >
                        <Check size={18} />
                        <span>Accept</span>
                      </button>
                      <button 
                        onClick={() => handleAction(request._id, 'reject')}
                        className="w-full sm:w-auto flex items-center justify-center space-x-1 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg transition-colors font-semibold"
                      >
                        <X size={18} />
                        <span>Decline</span>
                      </button>
                    </>
                  )}
                  {request.status === 'accepted' && (
                    <span className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg font-semibold flex items-center text-sm">
                      <Check size={16} className="mr-2" /> Accepted
                    </span>
                  )}
                  {request.status === 'rejected' && (
                    <span className="px-4 py-2 bg-red-100 text-red-700 rounded-lg font-semibold flex items-center text-sm">
                      <X size={16} className="mr-2" /> Declined
                    </span>
                  )}
                  {request.status === 'pending' && activeTab === 'sent' && (
                    <span className="px-4 py-2 bg-orange-100 text-orange-700 rounded-lg font-semibold flex items-center text-sm">
                      <Clock size={16} className="mr-2" /> Pending
                    </span>
                  )}
                  
                  {activeTab === 'received' && request.status === 'pending' && (
                    <button className="w-full sm:w-auto p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors" title="Message">
                      <MessageSquare size={20} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
            <p className="text-slate-500 text-lg">No {activeTab} requests found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExchangeRequests;
