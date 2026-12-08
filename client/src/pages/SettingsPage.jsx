import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUser, FiLock, FiHeart, FiImage } from 'react-icons/fi';
import useAuthStore from '../store/authStore';
import api from '../api/axios';
import toast from 'react-hot-toast';

const ALL_GENRES = ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Animation', 'Documentary', 'Fantasy', 'Crime', 'Mystery'];

export default function SettingsPage() {
  const { user, updateProfile } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');
  const [favoriteGenres, setFavoriteGenres] = useState(user?.favoriteGenres || []);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const toggleGenre = (genre) => {
    setFavoriteGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let finalAvatarUrl = user?.avatar || '';
      if (avatarFile) {
        const formData = new FormData();
        formData.append('image', avatarFile);
        const { data } = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        finalAvatarUrl = data.imageUrl;
      }
      await updateProfile({ name, bio, avatar: finalAvatarUrl, favoriteGenres });
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error('Fill in both fields');
      return;
    }
    try {
      await api.put('/users/change-password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password changed!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary pt-20 pb-10 px-4 md:px-12">
      <div className="max-w-2xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-white mb-8"
        >
          Settings
        </motion.h1>

        {/* Profile Settings */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onSubmit={handleProfileSave}
          className="glass rounded-xl p-6 mb-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <FiUser className="text-primary" /> Profile
          </h2>
          <div className="space-y-4">
            <div className="flex flex-col mb-4">
              <label className="text-sm text-text-secondary block mb-3">Profile Picture</label>
              <label htmlFor="settings-avatar" className="cursor-pointer group relative w-max">
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary bg-bg-tertiary flex items-center justify-center relative">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar preview" className="w-full h-full object-cover" />
                  ) : (
                    <FiUser size={40} className="text-text-muted group-hover:text-white transition-colors" />
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <FiImage className="text-white" size={24} />
                  </div>
                </div>
                <input
                  id="settings-avatar"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setAvatarFile(file);
                      setAvatarPreview(URL.createObjectURL(file));
                    }
                  }}
                />
              </label>
            </div>
            <div>
              <label className="text-sm text-text-secondary block mb-1">Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="text-sm text-text-secondary block mb-1">Bio</label>
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} className="input-field min-h-[80px] resize-none" placeholder="Tell us about yourself..." />
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary mt-4 py-2.5 px-6">
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </motion.form>

        {/* Genre Preferences */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-xl p-6 mb-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <FiHeart className="text-primary" /> Favorite Genres
          </h2>
          <div className="flex flex-wrap gap-2">
            {ALL_GENRES.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => toggleGenre(genre)}
                className={`genre-pill cursor-pointer ${favoriteGenres.includes(genre) ? 'active' : ''}`}
              >
                {genre}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Change Password */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          onSubmit={handlePasswordChange}
          className="glass rounded-xl p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <FiLock className="text-primary" /> Change Password
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-text-secondary block mb-1">Current Password</label>
              <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="text-sm text-text-secondary block mb-1">New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input-field" />
            </div>
          </div>
          <button type="submit" className="btn-primary mt-4 py-2.5 px-6">Change Password</button>
        </motion.form>
      </div>
    </div>
  );
}
