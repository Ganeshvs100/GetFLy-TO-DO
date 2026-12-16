import { useState, useEffect } from 'react';
import { Save, KeyRound } from 'lucide-react';
import AppLayout from '../components/AppLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError('');

    if (!name.trim() || name.trim().length < 2) {
      setProfileError('Full name must be at least 2 characters.');
      return;
    }

    setProfileSaving(true);
    try {
      const { data } = await api.put('/users/profile', { name: name.trim() });
      updateUser(data.user);
      showToast('Profile updated successfully');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (!passwords.currentPassword || !passwords.newPassword || !passwords.confirmNewPassword) {
      setPasswordError('Please fill in all password fields.');
      return;
    }

    if (passwords.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }

    if (passwords.newPassword !== passwords.confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setPasswordSaving(true);
    try {
      await api.put('/users/change-password', passwords);
      showToast('Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPasswordSaving(false);
    }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : 'N/A';

  return (
    <AppLayout title="Profile & Settings">
      <div className="welcome-header">
        <div>
          <h2 className="welcome-title">Profile &amp; Settings</h2>
          <p className="welcome-subtitle">
            Manage your personal information and account security.
          </p>
        </div>
      </div>

      <div className="profile-grid">
        <div className="card-panel">
          <h3 className="card-panel-title">Personal Information</h3>

          {profileError && <div className="alert-error">{profileError}</div>}

          <form onSubmit={handleProfileSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="profile-name">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="profile-email">
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                className="form-control"
                value={user?.email || ''}
                disabled
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={profileSaving}>
              <Save size={16} />
              <span>{profileSaving ? 'Saving...' : 'Update Profile'}</span>
            </button>
          </form>

          <div style={{ marginTop: 28 }}>
            <h4 className="card-panel-title">Account Information</h4>
            <div className="info-list">
              <div className="info-row">
                <span className="info-label">Account ID</span>
                <span className="info-value" style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}>
                  {user?.id || user?._id || '—'}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">Member Since</span>
                <span className="info-value">{memberSince}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card-panel">
          <h3 className="card-panel-title">Change Password</h3>

          {passwordError && <div className="alert-error">{passwordError}</div>}

          <form onSubmit={handlePasswordSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="current-pw">
                Current Password
              </label>
              <input
                id="current-pw"
                type="password"
                className="form-control"
                placeholder="Enter current password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="new-pw">
                New Password
              </label>
              <input
                id="new-pw"
                type="password"
                className="form-control"
                placeholder="At least 6 characters"
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords((prev) => ({ ...prev, newPassword: e.target.value }))
                }
                minLength={6}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirm-new-pw">
                Confirm New Password
              </label>
              <input
                id="confirm-new-pw"
                type="password"
                className="form-control"
                placeholder="Re-enter new password"
                value={passwords.confirmNewPassword}
                onChange={(e) =>
                  setPasswords((prev) => ({ ...prev, confirmNewPassword: e.target.value }))
                }
                minLength={6}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={passwordSaving}>
              <KeyRound size={16} />
              <span>{passwordSaving ? 'Updating...' : 'Change Password'}</span>
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
