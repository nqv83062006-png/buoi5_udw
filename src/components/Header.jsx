import { useState } from 'react'

function Header({ theme, onToggleTheme, profiles, activeProfileId, onSwitchProfile, profileName, onProfileNameChange }) {
  const [editing, setEditing] = useState(false)

  return (
    <header className="header">
      <a className="brand" href="#top" aria-label="Letters Social, về đầu trang">
        <span className="brand-mark" aria-hidden="true">L</span>
        <span>letters<span className="brand-light">/social</span></span>
      </a>

      <div className="header-actions">
        <label className="profile-switcher-wrap">
          <span className="profile-avatar" aria-hidden="true">{(profileName.trim().charAt(0) || 'S').toUpperCase()}</span>
          <select className="profile-switcher" value={activeProfileId} onChange={event => onSwitchProfile(event.target.value)} aria-label="Chuyển hồ sơ">
            {profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.name}</option>)}
          </select>
        </label>
        {editing ? (
          <input
            className="profile-name-input"
            value={profileName}
            onChange={event => onProfileNameChange(event.target.value)}
            onBlur={() => setEditing(false)}
            onKeyDown={event => event.key === 'Enter' && setEditing(false)}
            aria-label="Tên hồ sơ"
            autoFocus
          />
        ) : (
          <button className="profile-name-edit" type="button" onClick={() => setEditing(true)} aria-label="Đổi tên hồ sơ hiện tại">✎</button>
        )}
        <button
          className="theme-button"
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng'}
          aria-pressed={theme === 'dark'}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
      </div>
    </header>
  )
}

export default Header