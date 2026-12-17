import { useState } from 'react'

function Header({ theme, onToggleTheme, profileName, onProfileNameChange }) {
  const [editing, setEditing] = useState(false)

  return (
    <header className="header">
      <a className="brand" href="#top" aria-label="Letters Social, về đầu trang">
        <span className="brand-mark" aria-hidden="true">L</span>
        <span>letters<span className="brand-light">/social</span></span>
      </a>

      <div className="header-actions">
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
          <button className="profile-button" type="button" onClick={() => setEditing(true)}>
            <span className="profile-avatar" aria-hidden="true">{(profileName.trim().charAt(0) || 'S').toUpperCase()}</span>
            <span>{profileName || 'Sinh viên'}</span>
          </button>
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