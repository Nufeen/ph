import {useContext} from 'react'
import {CelestialContext, CelestialContextType} from '../../../CelestialContext.js'
import {SettingContext, SettingContextType} from '../../../SettingContext.js'

import s from './index.module.css'

import planets from '../../../assets/planets.json'
import asteroids from '../../../assets/asteroids.json'

interface CelestialBody {
  label: string
  ChartPosition: {
    Ecliptic: {
      DecimalDegrees: number
    }
  }
}

// asteroids have no entry in planets.json
const glyph = (label: string) =>
  planets[label as keyof typeof planets] ??
  asteroids[label as keyof typeof asteroids]

export default function ThirtyDegrees() {
  const {horoscope, transitHoroscope} = useContext(CelestialContext) as CelestialContextType

  const {settings} = useContext(SettingContext) as SettingContextType

  return (
    <div className={s.layout}>
      <div className={s.ruler}>
        <div className={s.cell}></div>
        <div className={s.cell}></div>
        <div className={s.cell}></div>
      </div>

      <div className={s.numbers}>
        <span className={s.number}>0°</span>
        <span className={s.number}>10°</span>
        <span className={s.number}>20°</span>
        <span className={s.number}>30°</span>
      </div>

      {(Object.values(horoscope.CelestialBodies) as CelestialBody[])
        .filter(
          (body: CelestialBody) =>
            settings.objects.planets[body.label] ||
            settings.objects.asteroids?.[body.label]
        )
        .map((body: CelestialBody, i) => (
          <div
            key={i}
            className={s.body}
            style={{
              left: `${((body.ChartPosition.Ecliptic.DecimalDegrees % 30) / 30) * 100}%`,
              top: `${i * 4}%`,
              height: `calc(57px - ${i * 4}%)`
            }}
          >
            <span>{glyph(body.label)}</span>
          </div>
        ))}

      {settings.chartType == 'transit' && (
        <div className={s.transit}>
          {(Object.values(transitHoroscope.CelestialBodies) as CelestialBody[])
            .filter(
              (body: CelestialBody) =>
                (settings.objects.transitPlanets ??
                  settings.objects.planets)[body.label] ||
                (settings.objects.transitAsteroids ??
                  settings.objects.asteroids)?.[body.label]
            )
            .map((body: CelestialBody, i) => (
              <div
                key={i}
                className={s.tbody}
                style={{
                  left: `${((body.ChartPosition.Ecliptic.DecimalDegrees % 30) / 30) * 100}%`,
                  bottom: `${i * 4}%`,
                  height: `calc(57px - ${i * 4}%)`
                }}
              >
                <span>{glyph(body.label)}</span>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}
