export const POST_TOPICS = ['Học tập', 'Công nghệ', 'Chia sẻ']
export const BACKUP_SCHEMA_VERSION = 1

export function normalizePosts(posts) {
  if (!Array.isArray(posts)) throw new TypeError('Danh sách bài viết phải là một mảng.')

  const ids = new Set()
  return posts.map(post => {
    if (!post || typeof post !== 'object' || !Number.isInteger(post.id) || !post.author?.trim() || typeof post.content !== 'string') {
      throw new TypeError('Một bài viết trong dữ liệu không hợp lệ.')
    }
    if (ids.has(post.id)) throw new TypeError('Dữ liệu có mã bài viết bị trùng.')
    ids.add(post.id)

    return {
      ...post,
      topic: POST_TOPICS.includes(post.topic) ? post.topic : 'Chia sẻ',
      likes: Number.isFinite(post.likes) ? Math.max(0, post.likes) : 0,
      liked: Boolean(post.liked),
      likedBy: Array.isArray(post.likedBy) ? [...new Set(post.likedBy.filter(id => typeof id === 'string'))] : [],
      saved: Boolean(post.saved),
      image: typeof post.image === 'string'
        && /^data:image\/(?:jpeg|png|webp);base64,/.test(post.image)
        && post.image.length <= 700_000
        ? post.image
        : '',
      comments: Array.isArray(post.comments) ? post.comments : [],
    }
  })
}

function countComments(post) {
  return (post.comments || []).reduce((total, comment) => total + 1 + (comment.replies?.length || 0), 0)
}

export function filterAndSortPosts(posts, {
  query = '',
  filterBy = 'all',
  selectedTopic = 'Tất cả',
  selectedAuthor = 'Tất cả',
  likedOnly = false,
  savedOnly = false,
  sortBy = 'newest',
} = {}) {
  const normalizedQuery = query.trim().toLowerCase()
  const filtered = posts.filter(post => {
    const matchesSearch = !normalizedQuery
      || post.author.toLowerCase().includes(normalizedQuery)
      || post.content.toLowerCase().includes(normalizedQuery)
    const matchesFilter = filterBy === 'all'
      || (filterBy === 'liked' && post.liked)
      || (filterBy === 'saved' && post.saved)
      || (filterBy === 'discussed' && countComments(post) > 0)
    const matchesTopic = selectedTopic === 'Tất cả' || post.topic === selectedTopic
    const matchesAuthor = selectedAuthor === 'Tất cả' || post.author === selectedAuthor
    return matchesSearch && matchesFilter && matchesTopic && matchesAuthor && (!likedOnly || post.liked) && (!savedOnly || post.saved)
  })

  if (sortBy === 'likes') return filtered.sort((first, second) => second.likes - first.likes)
  if (sortBy === 'comments') return filtered.sort((first, second) => countComments(second) - countComments(first))
  if (sortBy === 'oldest') return filtered.sort((first, second) => (first.createdAt || first.id) - (second.createdAt || second.id))
  return filtered
}

export function createBackupPayload(posts, profileName) {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    profileName,
    posts: normalizePosts(posts),
  }
}

export function parseBackupPayload(payload) {
  if (!payload || typeof payload !== 'object') throw new TypeError('Tệp sao lưu không đúng định dạng.')
  if (payload.schemaVersion != null && payload.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    throw new TypeError('Phiên bản tệp sao lưu không được hỗ trợ.')
  }

  return {
    profileName: typeof payload.profileName === 'string' ? payload.profileName : null,
    posts: normalizePosts(payload.posts),
  }
}

export function stringifyBackup(posts, profileName) {
  return JSON.stringify(createBackupPayload(posts, profileName), null, 2)
}

export function parseBackupText(text) {
  return parseBackupPayload(JSON.parse(text))
}

export function toggleProfileLike(post, profileId) {
  const likedBy = new Set(post.likedBy || [])
  const isRemovingLike = likedBy.has(profileId)
  if (isRemovingLike) likedBy.delete(profileId)
  else likedBy.add(profileId)
  return {
    ...post,
    likedBy: [...likedBy],
    liked: !isRemovingLike,
    likes: Math.max(0, post.likes + (isRemovingLike ? -1 : 1)),
  }
}

export function migratePostsToProfiles(posts, profiles, legacyProfileId, legacyProfileName) {
  const normalizedPosts = normalizePosts(posts)
  const profileByName = new Map(profiles.map(profile => [profile.name, profile.id]))
  const profileIds = new Set(profiles.map(profile => profile.id))

  return normalizedPosts.map(post => {
    const authorProfileId = profileByName.get(post.author)
    const profileId = profileIds.has(post.profileId)
      ? post.profileId
      : authorProfileId || ((post.profileOwned || post.author === legacyProfileName) ? legacyProfileId : null)
    const profileOwned = Boolean(profileId && (post.profileOwned || authorProfileId))
    const shouldRenameLegacyAuthor = post.author === legacyProfileName && profileId === legacyProfileId
    const likedBy = post.likedBy.length || !post.liked
      ? post.likedBy
      : [legacyProfileId]

    return {
      ...post,
      author: shouldRenameLegacyAuthor ? profiles.find(profile => profile.id === legacyProfileId)?.name || post.author : post.author,
      profileId,
      profileOwned,
      likedBy,
      comments: (post.comments || []).map(comment => {
        const commentProfileId = profileIds.has(comment.profileId)
          ? comment.profileId
          : profileByName.get(comment.author) || (comment.profileOwned || comment.author === legacyProfileName ? legacyProfileId : null)
        const shouldRenameComment = comment.author === legacyProfileName && commentProfileId === legacyProfileId
        return {
          ...comment,
          author: shouldRenameComment ? profiles.find(profile => profile.id === legacyProfileId)?.name || comment.author : comment.author,
          profileId: commentProfileId,
          replies: (comment.replies || []).map(reply => {
            const replyProfileId = profileIds.has(reply.profileId)
              ? reply.profileId
              : profileByName.get(reply.author) || (reply.profileOwned || reply.author === legacyProfileName ? legacyProfileId : null)
            const shouldRenameReply = reply.author === legacyProfileName && replyProfileId === legacyProfileId
            return {
              ...reply,
              author: shouldRenameReply ? profiles.find(profile => profile.id === legacyProfileId)?.name || reply.author : reply.author,
              profileId: replyProfileId,
            }
          }),
        }
      }),
    }
  })
}