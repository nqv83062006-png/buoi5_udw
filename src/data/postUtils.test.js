import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createBackupPayload,
  filterAndSortPosts,
  normalizePosts,
  migratePostsToProfiles,
  parseBackupPayload,
  parseBackupText,
  stringifyBackup,
  toggleProfileLike,
} from './postUtils.js'

const samplePosts = normalizePosts([
  { id: 1, author: 'Lan', content: 'React căn bản', topic: 'Học tập', likes: 2, liked: true, saved: true },
  { id: 2, author: 'Minh', content: 'Công nghệ mới', topic: 'Công nghệ', likes: 5 },
  { id: 3, author: 'Hoa', content: 'Chia sẻ kinh nghiệm', topic: 'Chia sẻ', likes: 1 },
])

test('normalizes legacy posts with default topic and saved state', () => {
  const [post] = normalizePosts([{ id: 10, author: 'An', content: 'Bài cũ', likes: 3 }])
  assert.equal(post.topic, 'Chia sẻ')
  assert.equal(post.liked, false)
  assert.equal(post.saved, false)
})

test('combines topic, liked-only, and saved filters', () => {
  const result = filterAndSortPosts(samplePosts, {
    selectedTopic: 'Học tập',
    likedOnly: true,
    filterBy: 'saved',
  })
  assert.deepEqual(result.map(post => post.id), [1])
})

test('searches and sorts without changing the source order', () => {
  const result = filterAndSortPosts(samplePosts, { query: 'công nghệ', sortBy: 'likes' })
  assert.deepEqual(result.map(post => post.id), [2])
  assert.deepEqual(samplePosts.map(post => post.id), [1, 2, 3])
})

test('exports and restores a versioned backup', () => {
  const payload = createBackupPayload(samplePosts, 'Sinh viên')
  const restored = parseBackupPayload(payload)
  assert.equal(restored.profileName, 'Sinh viên')
  assert.deepEqual(restored.posts, samplePosts)
})

test('rejects duplicate IDs and unsupported backup versions', () => {
  assert.throws(() => normalizePosts([
    { id: 1, author: 'An', content: 'Một' },
    { id: 1, author: 'Bình', content: 'Hai' },
  ]), /bị trùng/)
  assert.throws(() => parseBackupPayload({ schemaVersion: 99, posts: [] }), /không được hỗ trợ/)
})

test('filters posts by author and saved-only state', () => {
  const result = filterAndSortPosts(samplePosts, { selectedAuthor: 'Lan', savedOnly: true })
  assert.deepEqual(result.map(post => post.id), [1])
})

test('round-trips JSON backup text', () => {
  const restored = parseBackupText(stringifyBackup(samplePosts, 'Sinh viên'))
  assert.equal(restored.profileName, 'Sinh viên')
  assert.deepEqual(restored.posts, samplePosts)
})

test('preserves optimized image data in posts and backups', () => {
  const image = 'data:image/webp;base64,AAAA'
  const [post] = normalizePosts([{ id: 8, author: 'An', content: '', image }])
  assert.equal(post.image, image)
  assert.equal(parseBackupPayload(createBackupPayload([post], 'An')).posts[0].image, image)
})

test('tracks likes independently for each profile', () => {
  const post = { id: 9, likes: 0, likedBy: [] }
  const likedByLan = toggleProfileLike(post, 'lan')
  const likedByMinh = toggleProfileLike(likedByLan, 'minh')
  const unlikedByLan = toggleProfileLike(likedByMinh, 'lan')

  assert.deepEqual(likedByLan.likedBy, ['lan'])
  assert.deepEqual(likedByMinh.likedBy, ['lan', 'minh'])
  assert.deepEqual(unlikedByLan.likedBy, ['minh'])
  assert.equal(unlikedByLan.likes, 1)
  assert.deepEqual(post.likedBy, [])
})

test('migrates legacy authors and owned posts to stable profile IDs', () => {
  const profiles = [
    { id: 'minh', name: 'Nguyễn Minh Anh' },
    { id: 'bao', name: 'Trần Quốc Bảo' },
  ]
  const posts = migratePostsToProfiles([
    { id: 1, author: 'Sinh viên', content: 'Bài cũ', profileOwned: true, liked: true, comments: [{ id: 10, author: 'Sinh viên', text: 'ý kiến', replies: [] }] },
    { id: 2, author: 'Trần Quốc Bảo', content: 'Bài mẫu' },
  ], profiles, 'minh', 'Sinh viên')

  assert.equal(posts[0].author, 'Nguyễn Minh Anh')
  assert.equal(posts[0].profileId, 'minh')
  assert.equal(posts[0].likedBy[0], 'minh')
  assert.equal(posts[0].comments[0].profileId, 'minh')
  assert.equal(posts[1].profileId, 'bao')
  assert.equal(posts[1].profileOwned, true)
})