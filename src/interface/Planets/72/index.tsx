import React, {useContext} from 'react'
import {CelestialContext, CelestialContextType} from '../../../CelestialContext.js'
import {SettingContext, SettingContextType} from '../../../SettingContext.js'

import s from './index.module.css'

import planets from '../../../assets/planets.json'
import asteroids from '../../../assets/asteroids.json'

import dnames from '../../../assets/dnames.json'

const icons = {
  Aries: '♈︎︎',
  Taurus: '♉︎︎',
  Gemini: '♊︎︎',
  Cancer: '♋︎︎',
  Leo: '♌︎︎',
  Virgo: '♍︎︎',
  Libra: '♎︎︎',
  Scorpio: '♏︎︎',
  Sagittarius: '♐︎︎',
  Capricorn: '♑︎︎',
  Aquarius: '♒︎︎',
  Pisces: '♓︎︎'
}

const romanNumbers = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
  'XII'
]

// asteroids have no entry in planets.json
const glyph = (label: string) =>
  planets[label as keyof typeof planets] ??
  asteroids[label as keyof typeof asteroids]

export default function DTable() {
  const {horoscope} = useContext(CelestialContext) as CelestialContextType

  const {settings} = useContext(SettingContext) as SettingContextType

  return (
    <table className={s.table}>
      <tbody>
        {Object.values(horoscope.CelestialBodies)
          .filter(
            (body: any) =>
              settings.objects.planets[body.label] ||
              settings.objects.asteroids?.[body.label]
          )
          .map((body: any, i) => (
            <tr key={i}>
              <td className={s.aname}>
                <Name body={body} show="a" />
              </td>

              <td className={s.label}>{glyph(body.label)}</td>
              <td className={s.retro}>{body.isRetrograde && 'R'}</td>

              <td className={s.aname}>
                <Name body={body} show="x" />
              </td>

              <td className={s.aname}>
                <Name body={body} show="d" />
              </td>
              <td className={s.degrees}>
                <CelestialPoint body={body} />
              </td>

              <td className={s.house}>
                {romanNumbers[body.House?.id - 1]}
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  )
}

function Name({body, show}) {
  const {settings} = useContext(SettingContext) as SettingContextType
  const sid = settings.zodiacType === 'Sidereal' ? 24 : 0

  const d = body.ChartPosition.Ecliptic.DecimalDegrees

  const x = ~~(((d - sid) / 360) * 72)

  let out = {
    d: dnames[x]?.[1],
    a: dnames[x]?.[0],
    x: x + 1
  }

  return out[show]
}

const CelestialPoint = ({body}) => {
  const arcDegrees =
    body?.ChartPosition?.Ecliptic?.ArcDegreesFormatted30.split('°')

  return (
    <>
      <span>{arcDegrees[0]}</span>
      <span>{icons[body?.Sign?.label]}</span>
    </>
  )
}
