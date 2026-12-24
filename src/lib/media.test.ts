import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatTime, resolveAsset, resolveVideo } from './media.ts'

test('local paths are served from the site base', () => {
  for (const path of ['/videos/a.mp4', 'videos/a.mp4', './videos/a.mp4', 'public/videos/a.mp4', '/public/videos/a.mp4']) {
    assert.equal(resolveAsset(path, '/'), '/videos/a.mp4', path)
    assert.equal(resolveAsset(path, '/portfolio/'), '/portfolio/videos/a.mp4', path)
  }
})

test('full URLs are left alone', () => {
  assert.equal(resolveAsset('https://cdn.example.com/a.mp4', '/portfolio/'), 'https://cdn.example.com/a.mp4')
})

test('an empty video means no reel yet', () => {
  assert.equal(resolveVideo('', '/'), null)
  assert.equal(resolveVideo('   ', '/'), null)
})

test('mp4 files play in the built-in player', () => {
  assert.deepEqual(resolveVideo('/videos/a.mp4', '/x/'), { kind: 'file', src: '/x/videos/a.mp4' })
})

test('YouTube and Vimeo links become embeds', () => {
  const youtube = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0'
  for (const url of [
    'https://youtu.be/dQw4w9WgXcQ',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3',
    'https://www.youtube.com/watch?app=desktop&v=dQw4w9WgXcQ',
    'https://youtube.com/shorts/dQw4w9WgXcQ',
  ]) {
    assert.deepEqual(resolveVideo(url, '/'), { kind: 'embed', src: youtube }, url)
  }
  assert.deepEqual(resolveVideo('https://vimeo.com/123456789', '/'), {
    kind: 'embed',
    src: 'https://player.vimeo.com/video/123456789?autoplay=1',
  })
  assert.deepEqual(resolveVideo('https://vimeo.com/123456789/abc123', '/'), {
    kind: 'embed',
    src: 'https://player.vimeo.com/video/123456789?autoplay=1&h=abc123',
  })
})

test('time is shown as minutes and seconds', () => {
  assert.equal(formatTime(0), '0:00')
  assert.equal(formatTime(65.9), '1:05')
  assert.equal(formatTime(Number.NaN), '0:00')
})
