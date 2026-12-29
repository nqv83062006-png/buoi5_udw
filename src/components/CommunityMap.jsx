import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

function CommunityMap({ profiles, posts, activeProfileId, onSelectProfile }) {
  const mapElement = useRef(null)
  const mapInstance = useRef(null)

  useEffect(() => {
    if (!mapElement.current || mapInstance.current) return undefined

    const map = L.map(mapElement.current, { scrollWheelZoom: false }).setView([10.7805, 106.697], 12)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map)
    mapInstance.current = map

    const resizeObserver = new ResizeObserver(() => map.invalidateSize())
    resizeObserver.observe(mapElement.current)

    return () => {
      resizeObserver.disconnect()
      map.remove()
      mapInstance.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapInstance.current
    if (!map) return undefined

    const markers = L.layerGroup().addTo(map)
    profiles.forEach(profile => {
      const profilePosts = posts.filter(post => post.profileId === profile.id)
      const initials = profile.name.trim().split(/\s+/).slice(-2).map(part => part[0]).join('')
      const markerLabel = document.createElement('span')
      markerLabel.textContent = initials
      markerLabel.style.setProperty('--marker-color', profile.color)
      const markerIcon = L.divIcon({
        className: `community-marker${profile.id === activeProfileId ? ' is-active' : ''}`,
        html: markerLabel,
        iconSize: [42, 42],
        iconAnchor: [21, 21],
      })
      const marker = L.marker(profile.location, { icon: markerIcon }).addTo(markers)
      const popup = document.createElement('div')
      popup.className = 'community-popup'
      const heading = document.createElement('strong')
      heading.textContent = profile.name
      const details = document.createElement('span')
      details.textContent = `${profilePosts.length} bài viết · hồ sơ demo`
      const switchButton = document.createElement('button')
      switchButton.type = 'button'
      switchButton.textContent = profile.id === activeProfileId ? 'Đang xem hồ sơ này' : 'Xem hồ sơ'
      switchButton.disabled = profile.id === activeProfileId
      switchButton.addEventListener('click', () => onSelectProfile(profile.id))
      popup.append(heading, details, switchButton)
      marker.bindPopup(popup)
      marker.on('click', () => onSelectProfile(profile.id))
    })

    return () => markers.remove()
  }, [profiles, posts, activeProfileId, onSelectProfile])

  function focusActiveProfile() {
    const profile = profiles.find(candidate => candidate.id === activeProfileId)
    if (profile && mapInstance.current) mapInstance.current.flyTo(profile.location, 14, { duration: 0.6 })
  }

  return (
    <section className="community-map-section" aria-labelledby="community-map-title">
      <div className="community-map-heading">
        <div>
          <p className="eyebrow">CỘNG ĐỒNG LETTERS</p>
          <h2 id="community-map-title">Bản đồ hồ sơ</h2>
          <p>Vị trí minh họa tại TP.HCM, không sử dụng vị trí thiết bị.</p>
        </div>
        <button type="button" onClick={focusActiveProfile}>Tìm hồ sơ đang chọn</button>
      </div>
      <div ref={mapElement} className="community-map" role="application" aria-label="Bản đồ tương tác của năm hồ sơ cộng đồng" />
      <div className="map-profile-list" aria-label="Chọn hồ sơ từ danh sách bản đồ">
        {profiles.map(profile => (
          <button
            className={profile.id === activeProfileId ? 'is-active' : ''}
            key={profile.id}
            type="button"
            onClick={() => {
              onSelectProfile(profile.id)
              mapInstance.current?.flyTo(profile.location, 14, { duration: 0.6 })
            }}
          >
            <span style={{ '--marker-color': profile.color }}>{profile.name.charAt(0)}</span>
            {profile.name}
          </button>
        ))}
      </div>
    </section>
  )
}

export default CommunityMap
