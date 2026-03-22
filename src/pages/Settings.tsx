import { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useAppStore } from '../store/useAppStore';
import { useToastContext } from '../context/ToastContext';
import { Modal } from '../components/ui/Modal';
import clsx from 'clsx';

export function Settings() {
  const { logout, changePassword } = useAuthStore();
  const { resetAll } = useAppStore();
  const { addToast } = useToastContext();

  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  const [showResetModal, setShowResetModal] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!currentPass || !newPass || !confirmPass) {
      addToast('Fill in all fields', 'error');
      return;
    }
    if (newPass.length < 6) {
      addToast('New password must be at least 6 characters', 'error');
      return;
    }
    if (newPass !== confirmPass) {
      addToast('Passwords do not match', 'error');
      return;
    }

    setChangingPass(true);
    const ok = await changePassword(currentPass, newPass);
    setChangingPass(false);

    if (ok) {
      addToast('Password changed successfully!', 'success');
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
    } else {
      addToast('Current password is incorrect', 'error');
    }
  }

  function handleReset() {
    if (resetConfirmText !== 'RESET') return;
    resetAll();
    setShowResetModal(false);
    setResetConfirmText('');
    addToast('All data has been reset', 'warning');
  }

  function handleLogout() {
    logout();
    addToast('Logged out. See you soon!', 'success');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Settings ⚙️</h1>
        <p className="text-muted text-sm mt-1">Manage your DoughDiary account</p>
      </div>

      {/* Account info */}
      <div className="card">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-savings/20 border border-savings/30 flex items-center justify-center text-2xl">
            👤
          </div>
          <div>
            <p className="font-display font-bold text-white">Mayas</p>
            <p className="text-sm text-muted">Personal budget account</p>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">🔐</span>
          <p className="font-display font-bold text-white">Change Password</p>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-3">
          <div>
            <label className="label">Current Password</label>
            <input
              type="password"
              value={currentPass}
              onChange={e => setCurrentPass(e.target.value)}
              className="input"
              placeholder="Your current password"
              autoComplete="current-password"
            />
          </div>
          <div>
            <label className="label">New Password</label>
            <input
              type="password"
              value={newPass}
              onChange={e => setNewPass(e.target.value)}
              className="input"
              placeholder="At least 6 characters"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input
              type="password"
              value={confirmPass}
              onChange={e => setConfirmPass(e.target.value)}
              className={clsx(
                'input',
                confirmPass && newPass !== confirmPass && 'border-danger focus:border-danger'
              )}
              placeholder="Repeat new password"
              autoComplete="new-password"
            />
            {confirmPass && newPass !== confirmPass && (
              <p className="text-danger text-xs mt-1">Passwords do not match</p>
            )}
          </div>
          <button
            type="submit"
            disabled={changingPass || !currentPass || !newPass || !confirmPass || newPass !== confirmPass}
            className="btn-primary w-full"
          >
            {changingPass ? 'Saving…' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Install instructions */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xl">📱</span>
          <p className="font-display font-bold text-white">Install as App</p>
        </div>
        <div className="space-y-3">
          <div className="bg-surface2 rounded-xl p-4">
            <p className="text-sm font-semibold text-white mb-2">🍎 iPhone / iPad (Safari)</p>
            <ol className="text-sm text-muted space-y-1 list-none">
              <li>1. Open this app in <strong className="text-white">Safari</strong></li>
              <li>2. Tap the <strong className="text-white">Share</strong> button (box with arrow)</li>
              <li>3. Scroll down and tap <strong className="text-white">"Add to Home Screen"</strong></li>
              <li>4. Tap <strong className="text-white">Add</strong> — done! 🎉</li>
            </ol>
          </div>
          <div className="bg-surface2 rounded-xl p-4">
            <p className="text-sm font-semibold text-white mb-2">🤖 Android (Chrome)</p>
            <ol className="text-sm text-muted space-y-1 list-none">
              <li>1. Open this app in <strong className="text-white">Chrome</strong></li>
              <li>2. Tap the <strong className="text-white">⋮ menu</strong> (top right)</li>
              <li>3. Tap <strong className="text-white">"Add to Home Screen"</strong></li>
              <li>4. Tap <strong className="text-white">Add</strong> — done! 🎉</li>
            </ol>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="card space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">ℹ️</span>
          <p className="font-display font-bold text-white">About</p>
        </div>
        <div className="text-sm text-muted space-y-1">
          <p>Version 1.0.0</p>
          <p>Split Rule: 50% Savings · 30% Needs · 20% Wants · 10% Tithes</p>
          <p>All data stored locally on this device only.</p>
          <p>Currency: GHS (Ghanaian Cedi)</p>
        </div>
      </div>

      {/* Danger zone */}
      <div className="card space-y-4 border-danger/30">
        <div className="flex items-center gap-2">
          <span className="text-xl">⚠️</span>
          <p className="font-display font-bold text-danger">Danger Zone</p>
        </div>

        <button
          onClick={() => setShowResetModal(true)}
          className="w-full border border-danger/40 text-danger rounded-xl py-3 px-4 text-sm font-semibold hover:bg-danger/10 transition-colors"
        >
          Reset All Data
        </button>

        <button
          onClick={handleLogout}
          className="btn-secondary w-full"
        >
          🚪 Log Out
        </button>
      </div>

      {/* Reset confirm modal */}
      <Modal
        open={showResetModal}
        onClose={() => { setShowResetModal(false); setResetConfirmText(''); }}
        title="Reset All Data?"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-muted">
            This will permanently delete ALL transactions and reset all bucket balances to zero. This cannot be undone.
          </p>
          <div>
            <label className="label">Type <strong className="text-white">RESET</strong> to confirm</label>
            <input
              type="text"
              value={resetConfirmText}
              onChange={e => setResetConfirmText(e.target.value)}
              className="input"
              placeholder="RESET"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => { setShowResetModal(false); setResetConfirmText(''); }}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              onClick={handleReset}
              disabled={resetConfirmText !== 'RESET'}
              className="btn-danger flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Reset Everything
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
