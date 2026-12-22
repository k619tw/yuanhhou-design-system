import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { ComponentPropsWithRef, CSSProperties, ReactNode, RefObject } from 'react'
import { Icon } from '../Icon/Icon'
import { IconButton } from '../IconButton/IconButton'
import { mergeRefs } from '../refs'
import './VideoPlayer.css'

/**
 * Where a film or its poster is: an address, or a function that finds it when it is needed (to decrypt it, or to keep
 * it in memory). `retry` is true after a film that did not load, so a cached copy can be dropped. Keep the function the
 * same between renders: a new one loads the film again.
 */
export type VideoSource = string | ((retry: boolean) => Promise<string>)

export interface VideoChapter {
  /** One to three words. */
  label: string
  /** Where it starts, in seconds. */
  start: number
  /** A moment, in seconds, where its picture has settled. A jump while the film is paused lands here. */
  still?: number
}

/** The player's words, translated by the app. One set does for every film. */
export interface VideoPlayerLabels {
  play: string
  pause: string
  /** The button after the film has ended. */
  replay: string
  mute: string
  unmute: string
  /** Names the group of chapters, such as "Jump to a step". */
  chapters: string
  /** What a screen reader calls the picture: "video". */
  video: string
  /** Read out when Play is pressed before the film has loaded. */
  loading: string
  /** Shown under the film when it did not load. Say that Play tries again. */
  error: string
}

export interface VideoPlayerProps extends Omit<ComponentPropsWithRef<'figure'>, 'children'> {
  /** The film. Give each Light or Dark cut its own address: it carries on from the same moment. */
  src: VideoSource
  /** The film's first frame, shown until the film is there. */
  poster?: VideoSource
  /** What happens in the film, from start to end, for people who can't see it. */
  alt: string
  /** The film's name, in a few words. It names the player, and follows the name of each control ("Play the video: Tokens"),
      so films on the same page can be told apart in a screen reader's list of buttons. */
  name?: string
  /** Its moments, in order. Each is a button that jumps there and a line that fills as it plays. */
  chapters: VideoChapter[]
  labels: VideoPlayerLabels
  /** Width / height of the film. */
  ratio?: string
  /** Figma `Caption` (`Show caption`): a line under the controls. */
  caption?: ReactNode
  /** Plays by itself, muted, while at least half of it is on screen. Not with reduced motion. */
  autoPlay?: boolean
  /** Starts again at the end. Without it the film ends on its last frame, and Play becomes Replay. */
  loop?: boolean
  /** Figma `Show sound`: the film has sound. It starts muted, with a button to turn the sound on. */
  sound?: boolean
  /** The moment, in seconds, it rests on when it does not play by itself. Without it the poster stays. */
  restAt?: number
  /** For an app with its own motion setting. Without it, the device's Reduce motion counts. */
  reduceMotion?: boolean
  /** The film has no background: its file holds the picture on black, and its matte below it or on its right. */
  transparent?: boolean
  /** Figma `On color`: on a coloured section, the controls take the text colour around them. */
  onColor?: boolean
  /** `<track>` elements. A film with speech needs captions. */
  tracks?: ReactNode
}

const REDUCE = '(prefers-reduced-motion: reduce)'
const watchReduce = (changed: () => void) => {
  const query = matchMedia(REDUCE)
  query.addEventListener('change', changed)
  return () => query.removeEventListener('change', changed)
}

/** True from the first time the element is within `margin` of the screen. */
function useNear(ref: RefObject<HTMLElement | null>, margin: string) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNear(true)
      watch.disconnect()
    }, { rootMargin: `${margin} 0px` })
    watch.observe(element)
    return () => watch.disconnect()
  }, [ref, margin])
  return near
}

const find = (source: VideoSource, retry: boolean) => (typeof source === 'string' ? Promise.resolve(source) : source(retry))

/**
 * A film with named chapters. The browser has a player (`<video controls>`), but no way to name moments in it, so this
 * one is built on `<video>`: Play, sound, and chapters that fill as it plays and jump when pressed.
 * It downloads only when it is near the screen, and the controls work while it does. `ref` reaches the `<figure>`.
 * iOS has no DS player: use AVKit's `VideoPlayer` (see docs/ios.md).
 */
export function VideoPlayer({
  src,
  poster,
  alt,
  name,
  chapters,
  labels,
  ratio = '16 / 9',
  caption,
  autoPlay = false,
  loop = false,
  sound = false,
  restAt,
  reduceMotion,
  transparent = false,
  onColor = false,
  tracks,
  className,
  style,
  ref,
  ...rest
}: VideoPlayerProps) {
  const figure = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const controls = useRef<HTMLDivElement>(null)
  const root = useMemo(() => mergeRefs(figure, ref), [ref])

  const deviceReduces = useSyncExternalStore(watchReduce, () => matchMedia(REDUCE).matches, () => false)
  const still = reduceMotion ?? deviceReduces
  const auto = autoPlay && !still

  const [url, setUrl] = useState<string | null>(null)
  const [picture, setPicture] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [muted, setMuted] = useState(true)
  const [active, setActive] = useState(0)
  const [duration, setDuration] = useState(0)
  // Someone asked for it before it was near: Play, or a chapter.
  const [asked, setAsked] = useState(false)
  // Play was pressed while it was loading: a screen reader hears that it is on its way.
  const [queued, setQueued] = useState(false)
  // A see-through film: its canvas holds a frame, or there is no WebGL and it shows on black.
  const [drawn, setDrawn] = useState(false)
  const [flat, setFlat] = useState(false)
  const [beside, setBeside] = useState(false)

  // Whether it should be playing when it is on screen, and the moment to open on.
  const wants = useRef(auto)
  const openAt = useRef<number | null>(null)

  const posterNear = useNear(figure, '200%')
  const filmNear = useNear(figure, '100%')
  const loaded = url !== null
  const load = loaded || asked || (filmNear && (auto || restAt !== undefined))
  const loading = load && !ready && !failed
  const clear = transparent && !flat

  const isBeside = useMemo(() => {
    const [wide, high = 1] = ratio.split('/').map(Number)
    return (v: HTMLVideoElement) => v.videoWidth / v.videoHeight > wide / high
  }, [ratio])

  // Reduced motion was switched on: stop. Switched off: it plays the next time it comes on screen.
  useEffect(() => {
    wants.current = auto
    if (!auto) video.current?.pause()
  }, [auto])

  useEffect(() => {
    if (!poster || !posterNear) return
    let gone = false
    find(poster, false).then((found) => !gone && setPicture(found), () => {})
    return () => {
      gone = true
    }
  }, [poster, posterNear])

  // A new `src` (the other cut) replaces the film once it is found, and carries on from the same moment.
  useEffect(() => {
    if (!load) return
    let gone = false
    find(src, attempt > 0).then(
      (found) => {
        if (gone) return
        if (video.current) openAt.current = video.current.currentTime
        setUrl(found)
      },
      () => !gone && setFailed(true),
    )
    return () => {
      gone = true
    }
  }, [src, load, attempt])

  // Only a see-through film loads the code that draws it.
  useEffect(() => {
    if (!clear || !loaded) return
    let stop: (() => void) | null = null
    let gone = false
    import('./seeThrough').then(
      ({ seeThrough }) => {
        if (gone || !video.current || !canvas.current) return
        stop = seeThrough(video.current, canvas.current, isBeside, setDrawn)
        if (!stop) setFlat(true)
      },
      () => !gone && setFlat(true),
    )
    return () => {
      gone = true
      stop?.()
    }
  }, [clear, loaded, isBeside])

  // It plays only while at least half of it is on screen, and only if nobody paused it.
  useEffect(() => {
    const v = video.current
    if (!v || !url) return
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) v.pause()
      else if (wants.current) v.play().catch(() => {})
    }, { threshold: 0.5 })
    watch.observe(v)
    return () => watch.disconnect()
  }, [url])

  // The lines fill through a CSS variable, so React renders only when the chapter changes.
  const showTime = () => {
    const now = video.current?.currentTime ?? 0
    controls.current?.style.setProperty('--_time', String(now))
    setActive(Math.max(0, chapters.findLastIndex((c) => now >= c.start)))
  }
  const showTimeNow = useRef(showTime)
  useEffect(() => {
    showTimeNow.current = showTime
  })
  useEffect(() => {
    if (!playing) return
    let frame = 0
    const tick = () => {
      showTimeNow.current()
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [playing])

  const play = () => {
    wants.current = true
    video.current?.play().catch(() => {})
  }
  const retry = () => {
    if (!failed) return
    setFailed(false)
    setAttempt((n) => n + 1)
  }
  const toggle = () => {
    const v = video.current
    if (!v || !ready) {
      retry()
      setAsked(true)
      setQueued(true)
      play()
    } else if (v.paused) {
      if (ended) v.currentTime = 0
      play()
    } else {
      wants.current = false
      v.pause()
    }
  }
  const jump = ({ start, still: settled = start }: VideoChapter, index: number) => {
    const v = video.current
    if (!v || !ready) {
      openAt.current = settled
      setActive(index)
      retry()
      setAsked(true)
      return
    }
    // Paused, it stays paused on the chapter's settled picture. After the end, a chapter plays.
    v.currentTime = v.paused && !ended ? settled : start + 0.05
    if (ended) play()
  }
  const switchSound = () => {
    setMuted(!muted)
    if (video.current) video.current.muted = !muted
    if (!muted) return
    // Turning the sound on is a choice to watch.
    setAsked(true)
    play()
  }

  const last = chapters.length - 1
  // Until the film's length is known, its last chapter counts as an average one, so the names hardly move.
  const end = duration || (last ? (chapters[last].start * chapters.length) / last : 1)
  const lengthOf = (index: number) => Math.max(0.1, (chapters[index + 1]?.start ?? end) - chapters[index].start)
  const total = chapters.reduce((sum, _, index) => sum + lengthOf(index), 0)

  const classes = [
    'video-player',
    transparent && (flat ? 'video-player--flat' : 'video-player--transparent'),
    flat && beside && 'video-player--beside',
    onColor && 'video-player--on-color',
    still && 'video-player--still',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  const named = (label: string) => (name ? `${label}: ${name}` : label)
  const action = ended ? labels.replay : playing ? labels.pause : labels.play
  return (
    <figure ref={root} className={classes} aria-label={name} style={{ '--video-player-ratio': ratio, ...style } as CSSProperties} {...rest}>
      {/* One picture with a description: some screen readers pass over a video that has no controls of its own. */}
      <div className="video-player__frame" role="img" aria-roledescription={labels.video} aria-label={alt}>
        {picture && !(transparent && (flat ? ready : drawn)) && <img className="video-player__poster" src={picture} alt="" />}
        {url && (
          // oxlint-disable-next-line jsx-a11y/media-has-caption -- the captions of a film with speech come in `tracks`
          <video
            ref={video}
            className={ready ? 'video-player__film video-player__film--ready' : 'video-player__film'}
            src={url}
            muted={muted}
            loop={loop}
            playsInline
            preload="auto"
            aria-hidden="true"
            crossOrigin={transparent || tracks ? 'anonymous' : undefined}
            onLoadedMetadata={({ currentTarget: v }) => {
              setDuration(v.duration)
              setBeside(isBeside(v))
              const at = openAt.current ?? (auto || queued ? null : restAt)
              if (at !== null && at !== undefined) v.currentTime = at
              openAt.current = null
            }}
            onLoadedData={() => setReady(true)}
            onEmptied={() => {
              setReady(false)
              setPlaying(false)
            }}
            onPlaying={() => {
              setPlaying(true)
              setEnded(false)
              setQueued(false)
            }}
            onPause={() => setPlaying(false)}
            onSeeking={() => setEnded(false)}
            onSeeked={showTime}
            onEnded={() => {
              wants.current = false
              setEnded(true)
            }}
            onError={() => {
              setUrl(null)
              setReady(false)
              setPlaying(false)
              setFailed(true)
            }}
          >
            {tracks}
          </video>
        )}
        {clear && url && <canvas ref={canvas} className={drawn ? 'video-player__film video-player__film--ready' : 'video-player__film'} aria-hidden="true" />}
      </div>
      <div ref={controls} className="video-player__controls">
        <span className={loading ? 'video-player__play video-player__play--loading' : 'video-player__play'}>
          <IconButton icon={ended ? 'replay' : playing ? 'pause' : 'play_arrow'} aria-label={named(action)} variant="secondary" size="small" iconSize="medium" onClick={toggle} />
        </span>
        {sound && (
          <IconButton icon={muted ? 'volume_off' : 'volume_up'} aria-label={named(muted ? labels.unmute : labels.mute)} variant="secondary" size="small" iconSize="medium" onClick={switchSound} />
        )}
        <div className="video-player__chapters" role="group" aria-label={named(labels.chapters)}>
          {chapters.map((chapter, index) => (
            <button
              key={chapter.start}
              type="button"
              className="video-player__chapter text-caption-1 text-emphasized"
              aria-current={index === active ? 'step' : undefined}
              style={{ flexGrow: lengthOf(index) / total, '--_start': chapter.start, '--_length': lengthOf(index) } as CSSProperties}
              onClick={() => jump(chapter, index)}
            >
              <span className="video-player__track" aria-hidden="true" />
              {chapter.label}
            </button>
          ))}
        </div>
      </div>
      <p className={failed ? 'video-player__error text-body-2' : 'video-player__status'} role="status">
        {failed && <Icon name="error" size="medium" />}
        {failed ? labels.error : queued && loading ? labels.loading : ''}
      </p>
      {caption && <figcaption className="video-player__caption text-body-2">{caption}</figcaption>}
    </figure>
  )
}
