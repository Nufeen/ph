// @vitest-environment jsdom

import {render, screen, cleanup} from '@testing-library/react'
import {afterEach, describe, expect, test} from 'vitest'
import Planets from '../../../../src/interface/Zodiac/Planets/index'
import {CelestialContext} from '../../../../src/CelestialContext'
import {SettingContext} from '../../../../src/SettingContext'

const PLANET_KEYS = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto'
]

const CHIRON = String.fromCodePoint(0x26b7)

const celestial = {
  horoscope: {
    CelestialBodies: {
      ...Object.fromEntries(
        PLANET_KEYS.map(key => [
          key,
          {
            isRetrograde: key === 'moon',
            ChartPosition: {
              Ecliptic: {ArcDegreesFormatted30: '10° 00 00'}
            }
          }
        ])
      ),
      chiron: {
        isRetrograde: true,
        ChartPosition: {
          Ecliptic: {
            DecimalDegrees: 15,
            ArcDegreesFormatted30: '15° 30 00'
          }
        }
      }
    }
  }
}

const renderPlanets = (objects: any, planetAngles = true) =>
  render(
    <SettingContext.Provider
      value={
        {
          settings: {
            objects,
            interface: {planetAngles},
            chartType: 'natal'
          }
      } as any
      }
    >
      <CelestialContext.Provider value={celestial as any}>
        <Planets
          calendarDay={new Date('2024-01-01')}
          zero={0}
          x0={150}
          y0={150}
        />
      </CelestialContext.Provider>
    </SettingContext.Provider>
  )

afterEach(cleanup)

describe('Zodiac Planets', () => {
  test('renders only the planets enabled in settings', () => {
    const {container} = renderPlanets({
      planets: {Sun: true, Moon: true, Mars: false}
    })

    // two circles per rendered planet
    expect(container.querySelectorAll('circle')).toHaveLength(4)
    expect(screen.getByText(/☽︎/)).toBeTruthy()
    expect(screen.getByText(/☉/)).toBeTruthy()
    expect(screen.queryByText(/♂/)).toBeNull()
  })

  test('marks retrograde bodies with R', () => {
    renderPlanets({planets: {Moon: true}})

    expect(screen.getByText(/☽︎/).textContent).toBe('☽︎R')
  })

  test('shows the degree label when planetAngles is on', () => {
    renderPlanets({planets: {Sun: true}}, true)

    expect(screen.getByText(/☉/)).toBeTruthy()
    expect(screen.getByText('10°')).toBeTruthy()
  })

  test('hides the degree label when planetAngles is off', () => {
    renderPlanets({planets: {Sun: true}}, false)

    expect(screen.queryByText('10°')).toBeNull()
  })

  test('renders Chiron from the horoscope when enabled', () => {
    const {container} = renderPlanets({
      planets: {Sun: true},
      asteroids: {Chiron: true}
    })

    // Sun + Chiron, two circles each
    expect(container.querySelectorAll('circle')).toHaveLength(4)
    // glyph from asteroids.json + retrograde marker from the horoscope
    expect(screen.getByText(CHIRON).querySelector('tspan')).toBeTruthy()
    // degree label comes from the horoscope, not astronomy-engine
    expect(screen.getByText('15°')).toBeTruthy()
  })

  test('hides Chiron when disabled', () => {
    const {container} = renderPlanets({
      planets: {Sun: true},
      asteroids: {Chiron: false}
    })

    expect(screen.queryByText(new RegExp(CHIRON))).toBeNull()
    expect(container.querySelectorAll('circle')).toHaveLength(2)
  })

  test('hides Chiron for settings without an asteroids section', () => {
    const {container} = renderPlanets({planets: {Sun: true}})

    expect(screen.queryByText(new RegExp(CHIRON))).toBeNull()
    expect(container.querySelectorAll('circle')).toHaveLength(2)
  })
})
