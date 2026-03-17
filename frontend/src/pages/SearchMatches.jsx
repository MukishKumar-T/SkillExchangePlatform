import React, { useState, useEffect } from 'react';
import { Search, Filter, Star, Send } from 'lucide-react';
import api from '../api';

const SearchMatches = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states for request
  const [skillNeeded, setSkillNeeded] = useState('');
  const [skillOffered, setSkillOffered] = useState('');
  const [message, setMessage] = useState('');
  const [reqStatus, setReqStatus] = useState(null);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await api.get('/users/match');
        setMatches(res.data);
      } catch (error) {
        console.error("Error fetching matches", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, []);

  const handleRequestClick = (matchData) => {
    setSelectedUser(matchData);
    setSkillNeeded(matchData.user.skillsOffered.length > 0 ? matchData.user.skillsOffered[0]._id : '');
    setSkillOffered(matchData.user.skillsWanted.length > 0 ? matchData.user.skillsWanted[0]._id : '');
    setMessage('');
    setReqStatus(null);
    setIsModalOpen(true);
  };

  const submitRequest = async () => {
    if (!skillNeeded || !skillOffered) {
      setReqStatus({ type: 'error', m: 'Please select skills.' });
      return;
    }

    try {
      await api.post('/exchange', {
        receiverId: selectedUser.user._id,
        skillOfferedId: skillOffered,
        skillRequestedId: skillNeeded,
        message
      });
      setReqStatus({ type: 'success', m: 'Request sent successfully!' });
      setTimeout(() => setIsModalOpen(false), 2000);
    } catch (error) {
      setReqStatus({ type: 'error', m: error.response?.data?.message || 'Error sending request' });
    }
  };

  const filteredMatches = matches.filter(match => {
    const n = match.user.name.toLowerCase();
    const skills = match.user.skillsOffered.map(s => s.name.toLowerCase()).join(' ');
    return n.includes(searchTerm.toLowerCase()) || skills.includes(searchTerm.toLowerCase());
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Find Matches</h1>
          <p className="text-slate-500 mt-2">Discover peers with the skills you're looking for.</p>
        </div>
        <div className="flex w-full md:w-auto space-x-2">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              placeholder="Search skills or names..."
              className="input pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20">Loading amazing matches...</div>
      ) : filteredMatches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMatches.map(matchData => (
            <div key={matchData.user._id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-primary-400 to-secondary-500 flex items-center justify-center text-white font-bold text-xl shadow-inner uppercase">
                    {matchData.user.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{matchData.user.name}</h3>
                    <div className="flex items-center text-sm text-amber-500 font-medium">
                      <Star size={14} className="mr-1 fill-current" />
                      {matchData.user.rating ? matchData.user.rating.toFixed(1) : 'New'}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Match Score</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${matchData.matchScore > 90 ? 'bg-emerald-100 text-emerald-700' : matchData.matchScore > 80 ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                    {matchData.matchScore}%
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">They Offer</p>
                  <div className="flex flex-wrap gap-2">
                    {matchData.user.skillsOffered.map(skill => (
                      <span key={skill._id} className="px-2 py-1 bg-primary-50 text-primary-700 rounded-md text-xs font-medium border border-primary-100">
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">They Want</p>
                  <div className="flex flex-wrap gap-2">
                    {matchData.user.skillsWanted.map(skill => (
                      <span key={skill._id} className="px-2 py-1 bg-secondary-50 text-secondary-700 rounded-md text-xs font-medium border border-secondary-100">
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <button
                  onClick={() => handleRequestClick(matchData)}
                  className="w-full btn-primary py-3 flex items-center justify-center space-x-2"
                >
                  <span>Request Exchange</span>
                  <Send size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-slate-500 bg-white rounded-2xl border border-dashed border-slate-300">
           No matching users found based on your current listed skills. Add more skills to your profile!
        </div>
      )}

      {/* Request Modal */}
      {isModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Request Exchange</h2>
            <p className="text-slate-500 mb-6">Send a proposal to {selectedUser.user.name}</p>

            {reqStatus && (
              <div className={`mb-4 p-3 rounded-lg text-sm text-center font-medium ${reqStatus.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                {reqStatus.m}
              </div>
            )}

            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Skill You Need (They Offer)</label>
                <select className="input bg-white" value={skillNeeded} onChange={(e) => setSkillNeeded(e.target.value)}>
                  {selectedUser.user.skillsOffered.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Skill You Will Offer (They Want)</label>
                <select className="input bg-white" value={skillOffered} onChange={(e) => setSkillOffered(e.target.value)}>
                  {selectedUser.user.skillsWanted.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                <textarea 
                  className="input min-h-[100px]" 
                  placeholder={`Hi ${selectedUser.user.name}, I would love to schedule a session...`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div className="flex justify-end space-x-3 mt-8">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  onClick={submitRequest} 
                  disabled={reqStatus && reqStatus.type === 'success'}
                  className="btn-primary"
                >
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchMatches;
