import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, Send } from 'lucide-react';
import { useSelector } from 'react-redux';
import api from '../api';

const ReviewPage = () => {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await api.get('/exchange/my');
        // Let's allow reviewing any 'accepted' or 'completed' requests for demonstration purposes
        const reviewable = [
           ...res.data.sent.filter(r => r.status === 'accepted' || r.status === 'completed'),
           ...res.data.received.filter(r => r.status === 'accepted' || r.status === 'completed')
        ];
        setRequests(reviewable);
      } catch (error) {
        console.error("Error fetching requests for review", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating > 0 && selectedRequest) {
      try {
        const targetUserId = selectedRequest.requester._id === user._id ? selectedRequest.receiver._id : selectedRequest.requester._id;
        
        await api.post('/reviews', {
          revieweeId: targetUserId,
          rating,
          comment,
          exchangeId: selectedRequest._id
        });
        
        setSubmitted(true);
      } catch (error) {
        console.error("Error submitting review", error);
        alert(error.response?.data?.message || 'Error submitting review');
      }
    }
  };

  if (loading) return <div className="text-center py-20">Loading sessions...</div>;

  if (submitted) {
    const partnerName = selectedRequest.requester._id === user._id ? selectedRequest.receiver.name : selectedRequest.requester.name;
    return (
      <div className="max-w-2xl mx-auto flex flex-col items-center justify-center p-12 bg-white rounded-3xl shadow-lg border border-slate-100 text-center space-y-6">
        <div className="w-24 h-24 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mb-4 shadow-inner">
          <Star size={48} className="fill-current" />
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Review Submitted!</h2>
        <p className="text-lg text-slate-600 max-w-md mx-auto leading-relaxed">
          Thank you for providing feedback on your session with <span className="font-bold text-slate-800">{partnerName}</span>. Your review helps build a stronger community.
        </p>
        <button 
          onClick={() => window.location.href = '/dashboard'}
          className="mt-8 btn-primary px-8 py-4 text-lg font-bold shadow-lg shadow-primary-500/30 hover:-translate-y-1 transition-transform"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  if (requests.length === 0) {
     return <div className="text-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-200">You don't have any completed sessions to review yet.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center pb-8 border-b border-slate-200">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">Rate Your Session</h1>
        <p className="text-xl text-slate-500 max-w-xl mx-auto">
          Share your experience with the community.
        </p>
      </div>

      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-100">
        <form onSubmit={handleSubmit} className="space-y-10">
          
          <div>
             <label className="block text-lg font-bold text-slate-800 mb-2">Select Session</label>
             <select 
               className="input w-full text-lg p-3 bg-slate-50"
               value={selectedRequest ? selectedRequest._id : ''}
               onChange={(e) => setSelectedRequest(requests.find(r => r._id === e.target.value))}
             >
                <option value="" disabled>-- Choose a session --</option>
                {requests.map(req => {
                  const partner = req.requester._id === user._id ? req.receiver : req.requester;
                  const skill = req.requester._id === user._id ? req.skillRequested : req.skillOffered;
                  return (
                    <option key={req._id} value={req._id}>
                      {partner.name} - Learning {skill.name} ({new Date(req.createdAt).toLocaleDateString()})
                    </option>
                  );
                })}
             </select>
          </div>

          {selectedRequest && (
            <>
              <div className="flex flex-col items-center space-y-4 pt-4 border-t border-slate-100">
                <label className="text-xl font-bold text-slate-800">Overall Rating</label>
                <div className="flex space-x-2">
                  {[...Array(5)].map((star, index) => {
                    const indexPlusOne = index + 1;
                    return (
                      <button
                        type="button"
                        key={index}
                        className={`transition-transform hover:scale-110 focus:outline-none ${
                            indexPlusOne <= (hover || rating) ? 'text-amber-400 drop-shadow-md' : 'text-slate-200'
                        }`}
                        onClick={() => setRating(indexPlusOne)}
                        onMouseEnter={() => setHover(indexPlusOne)}
                        onMouseLeave={() => setHover(rating)}
                      >
                        <Star size={56} className={indexPlusOne <= (hover || rating) ? 'fill-current' : ''} />
                      </button>
                    );
                  })}
                </div>
                {rating === 0 && <p className="text-red-500 text-sm font-medium mt-2">Please select a rating.</p>}
              </div>

              <div className="space-y-4 pt-4">
                <label className="flex items-center text-lg font-bold text-slate-800">
                  <MessageSquare className="mr-3 text-primary-500" size={24} />
                  Leave a Comment (Optional)
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Describe your learning experience..."
                  className="input w-full min-h-[150px] p-5 text-lg rounded-2xl resize-y border-2 focus:border-primary-500 transition-colors bg-slate-50 focus:bg-white"
                />
              </div>

              <div className="pt-6 border-t border-slate-100">
                <button
                  type="submit"
                  disabled={rating === 0}
                  className={`w-full py-5 rounded-2xl font-extrabold text-xl flex items-center justify-center transition-all ${
                    rating === 0 
                      ? 'bg-slate-200 text-slate-500 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-xl shadow-primary-500/30 hover:-translate-y-1'
                  }`}
                >
                  <span>Submit Review</span>
                  <Send className="ml-3" size={24} />
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default ReviewPage;
