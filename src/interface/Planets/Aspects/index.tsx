import {useContext} from 'react'
import {SettingContext, SettingContextType} from '../../../SettingContext.js'
import {CelestialContext, CelestialContextType} from '../../../CelestialContext.js'

import planets from '../../../assets/planets.json'
import asteroids from '../../../assets/asteroids.json'
import zodiac from '../../../assets/zodiac.json'

import s from './index.module.css'

const {abs, min} = Math

// asteroids have no entry in planets.json
const glyph = (label: string) =>
  planets[label as keyof typeof planets] ??
  asteroids[label as keyof typeof asteroids]

interface AspectResult {
  a: number
  b: number
  d: number
  d0: number
  label1: string
  label2: string
  house1?: number
  house2?: number
}

export default function Aspects() {
  const {settings} = useContext(SettingContext) as SettingContextType
  const {horoscope, progressedHoroscope, transitHoroscope} =
    useContext(CelestialContext) as CelestialContextType

  const threshold = settings.interface.aspectOrb ?? 4

  /**
   * cusps of the natal houses: every body (natal, transit or progressed)
   * gets placed into the natal house its degree falls into
   */
  const natalCusps: number[] | undefined = horoscope.Houses?.map(
    (h: any) =>
      h.ChartPosition.StartPosition.Ecliptic.DecimalDegrees
  )

  const transitVisible = (planet: {label: string}) =>
    (
      settings?.objects?.transitPlanets ?? settings?.objects?.planets
    )[planet?.label] ||
    (
      settings?.objects?.transitAsteroids ??
      settings?.objects?.asteroids
    )?.[planet?.label]

  const natalVisible = (planet: {label: string}) =>
    settings?.objects?.planets[planet?.label] ||
    settings?.objects?.asteroids?.[planet?.label]

  const [natal, transit, progressed] = [
    horoscope.CelestialBodies.all.filter(natalVisible),
    transitHoroscope.CelestialBodies.all.filter(transitVisible),
    progressedHoroscope.CelestialBodies.all.filter(transitVisible)
  ].map(x =>
    x.map(
      (z: {
        label: string
        ChartPosition: {Ecliptic: {DecimalDegrees: number}}
        House?: {id: number}
      }) => {
        const deg = z.ChartPosition.Ecliptic.DecimalDegrees
        return [
          z.label,
          deg,
          natalCusps?.length
            ? houseAt(deg, natalCusps)
            : z.House?.id
        ]
      }
    )
  )

  const M = {
    transit,
    progressed,
    natal
  }

  const positive: AspectResult[] = []
  const negative: AspectResult[] = []
  const conjunctions: AspectResult[] = []

  const uniqueAspects = new Set<number>()

  M.natal.forEach(a => {
    M[settings.chartType].forEach((b: any) => {
      const aspect = aspectBetween(
        a as [string, number, number | undefined],
        b as [string, number, number | undefined],
        threshold
      )
      if (aspect && !uniqueAspects.has(aspect.d0)) {
        uniqueAspects.add(aspect.d0)

        if (
          abs(aspect.d0) % 45 < 6 ||
          abs(aspect.d0) % 45 > 45 - 6
        ) {
          negative.push(aspect)
        } else {
          positive.push(aspect)
        }
      }
    })
  })

  M.natal.forEach(a => {
    M[settings.chartType].forEach((b: any) => {
      const aspect = conjunctionBetween(
        a as [string, number, number | undefined],
        b as [string, number, number | undefined],
        threshold
      )
      if (aspect && !uniqueAspects.has(aspect.d0)) {
        uniqueAspects.add(aspect.d0)
        conjunctions.push(aspect)
      }
    })
  })

  // sort for order in table: exact go up
  negative.sort((a, b) => a.d - b.d)
  positive.sort((a, b) => a.d - b.d)
  conjunctions.sort((a, b) => a.d - b.d)

  return (
    <div className={s.wrap} data-type={settings.chartType}>
      <div data-alot={conjunctions.length > 12}>
        {conjunctions.map((aspect, index) => (
          <ul key={index} className={s.list}>
            <li className={s.conjunction} data-exact={aspect.d <= 1}>
              <span>{glyph(aspect.label1)}</span>
              <span>
                <AspectLink aspect={aspect} chartType={settings.chartType}>
                  {~~aspect.d0 || '☌'}
                </AspectLink>
              </span>
              <span>{glyph(aspect.label2)}</span>
            </li>
          </ul>
        ))}
      </div>

      <div data-alot={negative.length > 12}>
        {negative.map((aspect, index) => (
          <ul key={index} className={s.list}>
            <li className={s.neg} data-exact={aspect.d <= 1}>
              <span>{glyph(aspect.label1)}</span>
              <span>
                <AspectLink aspect={aspect} chartType={settings.chartType}>
                  {~~aspect.d0}
                </AspectLink>
              </span>
              <span>{glyph(aspect.label2)}</span>
            </li>
          </ul>
        ))}
      </div>

      <div className={s.positive} data-alot={positive.length > 12}>
        {positive.map((aspect, index) => (
          <ul key={index} className={s.list}>
            <li className={s.pos} data-exact={aspect.d <= 1}>
              <span>{glyph(aspect.label1)}</span>
              <span>
                <AspectLink aspect={aspect} chartType={settings.chartType}>
                  {~~aspect.d0}
                </AspectLink>
              </span>
              <span>{glyph(aspect.label2)}</span>
            </li>
          </ul>
        ))}
      </div>
    </div>
  )
}

function AspectLink({
  aspect,
  chartType,
  children
}: {
  aspect: AspectResult
  chartType: string
  children: any
}) {
  return (
    <a
      href={`https://www.google.com/search?q=${encodeURIComponent(
        aspectSearchString(aspect, chartType)
      )}`}
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  )
}

function aspectBetween(
  [label1, a, house1]: [string, number, number | undefined],
  [label2, b, house2]: [string, number, number | undefined],
  threshold: number
) {
  let d = angleDistance(a, b)

  if (d < 50 || (d > 133 && d < 170)) return null

  if (d % 30 <= threshold || 30 - (d % 30) < threshold) {
    return {
      a,
      b,
      d: min(d % 30, 30 - (d % 30)),
      d0: d,
      label1,
      label2,
      house1,
      house2
    }
  }

  return null
}

function conjunctionBetween(
  [label1, a, house1]: [string, number, number | undefined],
  [label2, b, house2]: [string, number, number | undefined],
  threshold: number
) {
  let d = angleDistance(a, b)

  if (label1 === label2 && d == 0) return null

  if (abs(d) <= threshold) {
    return {
      a,
      b,
      d: abs(d),
      d0: d,
      label1,
      label2,
      house1,
      house2
    }
  }

  return null
}

/**
 * standard major aspects the orb could belong to
 */
const STANDARD_ASPECTS = [60, 90, 120, 180]

function nearestStandardAspect(d: number) {
  return STANDARD_ASPECTS.reduce((best, x) =>
    abs(x - d) < abs(best - d) ? x : best
  )
}

/**
 * natal house a degree falls into:
 * the last cusp <= deg wins, degrees before the ascendant wrap to house 12
 */
function houseAt(deg: number, cusps: number[]) {
  let house = 12
  cusps.forEach((cusp, i) => {
    if (deg >= cusp) house = i + 1
  })
  return house
}

/**
 * gathers a google-ready search query for an aspect, e.g.
 * "natal ☉ (12 house) in ♓︎︎ 90 transit ☉ (7 house) in ♐︎︎ possible meanings"
 * both houses are natal houses, the transit body gets the natal house
 * it appears in. conjunctions (0) use the word instead of a number:
 * "natal ☉ (12 house) in ♓︎︎ conjunction transit ☉ (12 house) in ♓︎︎ possible meanings"
 */
export function aspectSearchString(
  {label1, house1, a, label2, house2, b, d0}: AspectResult,
  chartType = 'transit'
) {
  const keyword =
    d0 < 30 ? 'conjunction' : nearestStandardAspect(d0)

  return [
    'natal',
    glyph(label1),
    `(${house1 ?? '?'} house)`,
    'in',
    zodiac[~~(a / 30) % 12],
    keyword,
    chartType,
    glyph(label2),
    `(${house2 ?? '?'} house)`,
    'in',
    zodiac[~~(b / 30) % 12],
    'possible meanings'
  ].join(' ')
}

function angleDistance(a: number, b: number) {
  return Math.min(
    360 - (Math.abs(a - b) % 360),
    Math.abs(a - b) % 360
  )
}
