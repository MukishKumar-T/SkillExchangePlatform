import React, { useState, useEffect } from 'react';
import { Camera, Save } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { loginUser } from '../store/slices/authSlice'; // Maybe we need an update slice, but let's just fetch directly
import api from '../api';

const Profile = () => {
  const [editing, setEditing] = useState(false);
  const { user } = useSelector((state) => state.auth);
  
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    bio: '',
    skillsOffered: [],
    skillsWanted: [],
    availability: '',
    profileImage: ''
  });

  const [allSkills, setAllSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const [profileRes, skillsRes] = await Promise.all([
          api.get('/users/profile'),
          api.get('/skills')
        ]);
        
        const userData = profileRes.data;
        setProfile({
          name: userData.name || '',
          email: userData.email || '',
          bio: userData.bio || '',
          skillsOffered: userData.skillsOffered || [],
          skillsWanted: userData.skillsWanted || [],
          availability: userData.availability ? (userData.availability.length > 0 ? userData.availability[0].date : '') : '',
          profileImage: userData.profileImage || ''
        });
        setAllSkills(skillsRes.data);
      } catch (error) {
        console.error('Error fetching profile', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const [offeredInput, setOfferedInput] = useState('');
  const [wantedInput, setWantedInput] = useState('');

  const submitSkill = async (type, skillName) => {
    if (!skillName.trim()) return;
    
    let skillObj = allSkills.find(s => s.name.toLowerCase() === skillName.toLowerCase());
    
    if (!skillObj) {
      try {
        const res = await api.post('/skills', { name: skillName.trim(), category: 'General' });
        skillObj = res.data;
        setAllSkills([...allSkills, skillObj]);
      } catch (error) {
        console.error("Error creating skill", error);
        return;
      }
    }

    const key = type === 'offered' ? 'skillsOffered' : 'skillsWanted';
    
    if (!profile[key].find(s => s._id === skillObj._id)) {
       setProfile(prev => ({
         ...prev,
         [key]: [...prev[key], skillObj]
       }));
    }
  };

  const handleAddSkillFromInput = (type, e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = type === 'offered' ? offeredInput : wantedInput;
      submitSkill(type, val);
      if (type === 'offered') setOfferedInput(''); else setWantedInput('');
    }
  };

  const handleAddClick = (type) => {
    const val = type === 'offered' ? offeredInput : wantedInput;
    submitSkill(type, val);
    if (type === 'offered') setOfferedInput(''); else setWantedInput('');
  };

  const removeSkill = (type, skillId) => {
    const key = type === 'offered' ? 'skillsOffered' : 'skillsWanted';
    setProfile(prev => ({
      ...prev,
       [key]: prev[key].filter(s => s._id !== skillId)
    }));
  };

  const handleSave = async () => {
    // If they clicked save but left text in the inputs, implicitly add them!
    if (offeredInput.trim()) await submitSkill('offered', offeredInput);
    if (wantedInput.trim()) await submitSkill('wanted', wantedInput);
    
    // reset inputs
    setOfferedInput('');
    setWantedInput('');

    // Wait a tick for state to update if we implicitly added skills, but since state update is async, 
    // it's safer to just build the payload mapped from the latest arrays.
    // However, Redux/React batches state, so let's just make sure we capture it logically.

    // Better: Recompute the arrays if input was stranded
    const finalOffered = [...profile.skillsOffered];
    const finalWanted = [...profile.skillsWanted];

    const forceAddStranded = async (input, finalArr) => {
      let obj = allSkills.find(s => s.name.toLowerCase() === input.trim().toLowerCase());
      if (!obj) {
        try {
          const res = await api.post('/skills', { name: input.trim(), category: 'General' });
          obj = res.data;
          setAllSkills(prev => [...prev, obj]);
        } catch (e) {}
      }
      if (obj && !finalArr.find(s => s._id === obj._id)) finalArr.push(obj);
      return finalArr;
    };

    if (offeredInput.trim()) await forceAddStranded(offeredInput, finalOffered);
    if (wantedInput.trim()) await forceAddStranded(wantedInput, finalWanted);

    try {
      await api.put('/users/profile', {
        name: profile.name,
        bio: profile.bio,
        skillsOffered: finalOffered.map(s => s._id),
        skillsWanted: finalWanted.map(s => s._id),
      });
      // Set the profile state to the final explicitly computed so UI syncs
      setProfile(prev => ({ ...prev, skillsOffered: finalOffered, skillsWanted: finalWanted }));
      setEditing(false);
    } catch (error) {
      console.error('Error saving profile', error);
    }
  };

  if (loading) return <div className="text-center py-20">Loading profile...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex justify-between items-center pb-6 border-b border-slate-200">
        <h1 className="text-3xl font-bold text-slate-900">Your Profile</h1>
        <button 
          onClick={() => editing ? handleSave() : setEditing(true)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${editing ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-primary-600 text-white hover:bg-primary-700'}`}
        >
          {editing ? (
            <><Save size={18} /><span>Save Changes</span></>
          ) : (
            <span>Edit Profile</span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center">
            <div className="relative group">
              <div className="w-32 h-32 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                <span className="text-4xl text-slate-400 font-bold">{profile.name.charAt(0).toUpperCase()}</span>
              </div>
              {editing && (
                <button className="absolute bottom-0 right-0 p-2 bg-primary-600 text-white rounded-full shadow-md hover:bg-primary-700">
                  <Camera size={16} />
                </button>
              )}
            </div>
            
            <div className="mt-6 w-full space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-500 block mb-1">Name</label>
                {editing ? (
                  <input name="name" value={profile.name} onChange={handleChange} className="input text-center font-bold" />
                ) : (
                  <p className="text-xl font-bold text-slate-900 text-center">{profile.name}</p>
                )}
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-500 block mb-1">Email</label>
                  <p className="text-slate-600 text-center">{profile.email}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-1 md:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">About Me</h3>
            {editing ? (
              <textarea 
                name="bio"
                value={profile.bio} 
                onChange={handleChange} 
                className="input min-h-[100px]"
                rows="4"
              />
            ) : (
              <p className="text-slate-700 leading-relaxed">{profile.bio || 'No bio provided yet.'}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Skills Offered</h3>
              {editing && (
                <div className="flex space-x-2 mb-3">
                  <input type="text" placeholder="Add a skill..." className="input text-sm flex-1" value={offeredInput} onChange={(e) => setOfferedInput(e.target.value)} onKeyDown={(e) => handleAddSkillFromInput('offered', e)} />
                  <button onClick={() => handleAddClick('offered')} className="bg-primary-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-primary-700">Add</button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {profile.skillsOffered.map((skill, i) => (
                  <span key={i} className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium border border-primary-100 flex items-center">
                    {skill.name}
                    {editing && <button onClick={() => removeSkill('offered', skill._id)} className="ml-2 text-primary-400 hover:text-primary-700">&times;</button>}
                  </span>
                ))}
                {profile.skillsOffered.length === 0 && !editing && <span className="text-slate-500 text-sm">None added</span>}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Skills Wanted</h3>
              {editing && (
                <div className="flex space-x-2 mb-3">
                  <input type="text" placeholder="Add a skill..." className="input text-sm flex-1" value={wantedInput} onChange={(e) => setWantedInput(e.target.value)} onKeyDown={(e) => handleAddSkillFromInput('wanted', e)} />
                  <button onClick={() => handleAddClick('wanted')} className="bg-secondary-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-secondary-700">Add</button>
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                {profile.skillsWanted.map((skill, i) => (
                  <span key={i} className="px-3 py-1 bg-secondary-50 text-secondary-700 rounded-full text-sm font-medium border border-secondary-100 flex items-center">
                    {skill.name}
                    {editing && <button onClick={() => removeSkill('wanted', skill._id)} className="ml-2 text-secondary-400 hover:text-secondary-700">&times;</button>}
                  </span>
                ))}
                {profile.skillsWanted.length === 0 && !editing && <span className="text-slate-500 text-sm">None added</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
