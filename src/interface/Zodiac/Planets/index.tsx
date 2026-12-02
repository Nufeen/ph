import {useContext} from 'react'

import s from './index.module.css'

import {Body, Ecliptic, GeoVector} from 'astronomy-engine'

import planets from '../../../assets/planets.json'
import asteroids from '../../../assets/asteroids.json'

import {CelestialContext} from '../../../CelestialContext.js'
import {SettingContext} from '../../../SettingContext.js'

interface CelestialContextType {
  horoscope: {CelestialBodies: Record<string, {isRetrograde: boolean; ChartPosition: {Ecliptic: {ArcDegreesFormatted30: string; DecimalDegrees: number}}}>}
}

interface SettingContextType {
  settings: {
    objects: {
      planets: Record<string, boolean>
      asteroids?: Record<string, boolean>
    }
    interface: {planetAngles: boolean}
  }
}

const {sin, cos, abs} = Math
const π = Math.PI

export default function Planets({calendarDay, zero, x0, y0}) {
  // We later use ecliptical position of Sun
  // to calculate burned and kazimi status of planets
  const sunLng = pos('Sun', calendarDay)

  const context = useContext(CelestialContext) as CelestialContextType
  const {horoscope} = context

  const settingsContext = useContext(SettingContext) as SettingContextType
  const {settings} = settingsContext

  // Chart data preparation
  // asteroids (Chiron) have no astronomy-engine ephemeris:
  // their positions come from the horoscope instead
  const P = Object.entries({...planets, ...asteroids})
    .filter(
      ([key]) =>
        settings.objects.planets[key] ||
        settings.objects.asteroids?.[key]
    )
    .map(([key, value]: any) => {
      const lng =
        key in asteroids
          ? horoscope?.CelestialBodies?.[
              key.toLowerCase()
            ]?.ChartPosition?.Ecliptic?.DecimalDegrees
          : pos(key, calendarDay)

      return {
        key,
        value,
        lng,
        angle: ((lng + zero) * π) / 180,
        x: x0 + 80 * sin(((lng + zero) * π) / 180) - 5,
        y: y0 + 5 + 85 * cos(((lng + zero) * π) / 180)
      }
    })
    .sort((a, b) => a.x - b.x)

  // kind of naive collision detection
  for (let i = 0; i < P.length - 1; i++) {
    if (abs(P[i + 1].y - P[i].y) < 10 && P[i + 1].x - P[i].x < 5) {
      P[i + 1].x = P[i].x + 7
    }
  }

  return (
    <>
      {P.map(({key, value, lng, x, y}: any) => (
        <g key={key + 'G'}>
          <text
            data-planet={key}
            data-burn={abs(sunLng - lng) < 4}
            data-in-mid-of-sun={abs(sunLng - lng) < 0.4}
            className={s.planet}
            key={key + 'T'}
            fill="currentColor"
            x={x}
            y={y}
          >
            {value}
            {horoscope.CelestialBodies[key.toLowerCase()]
              .isRetrograde && <tspan dy="2">R</tspan>}
          </text>

          <text
            data-planet={key}
            data-burn={abs(sunLng - lng) < 4}
            data-in-mid-of-sun={abs(sunLng - lng) < 0.4}
            className={s.planet}
            key={key + 'Tt'}
            fill="currentColor"
            x={x}
            y={y - 9}
          >
            {settings.interface.planetAngles && (
              <tspan dy="0">
                {
                  horoscope.CelestialBodies[
                    key.toLowerCase()
                  ].ChartPosition.Ecliptic.ArcDegreesFormatted30.split(
                    ' '
                  )[0]
                }
              </tspan>
            )}
          </text>

          <circle
            data-planet={key}
            key={'ccv' + key}
            fill="currentColor"
            strokeWidth="3"
            cx={x0 + 70 * sin(((lng + zero) * π) / 180)}
            cy={y0 + 70 * cos(((lng + zero) * π) / 180)}
            r="1"
          />

          <circle
            data-planet={key}
            key={'ccv1' + key}
            fill="currentColor"
            strokeWidth="3"
            cx={x0 + 100 * sin(((lng + zero) * π) / 180)}
            cy={y0 + 100 * cos(((lng + zero) * π) / 180)}
            r="1"
          />
        </g>
      ))}
    </>
  )
}

function pos(body: keyof typeof Body, date: Date) {
  const x = GeoVector(Body[body], date, false)
  const pos = Ecliptic(x)
  return pos.elon
}
