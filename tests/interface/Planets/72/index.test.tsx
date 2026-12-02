// @vitest-environment jsdom

import {render, screen, cleanup} from '@testing-library/react'
import {afterEach, describe, expect, test} from 'vitest'
import DTable from '../../../../src/interface/Planets/72/index'
import {CelestialContext} from '../../../../src/CelestialContext'
import {SettingContext} from '../../../../src/SettingContext'

const CHIRON = String.fromCodePoint(0x26b7)

const body = (key: string, label: string, deg: number) => ({
  key,
  label,
  isRetrograde: key === 'moon' || key === 'chiron',
  ChartPosition: {
    Ecliptic: {
      DecimalDegrees: deg,
      ArcDegreesFormatted30: `${deg}° 00 00`
    }
  },
  Sign: {label: 'Aries'},
  House: {id: 3}
})

const sun = body('sun', 'Sun', 10)
const moon = body('moon', 'Moon', 110)
const mars = body('mars', 'Mars', 50)
const chiron = body('chiron', 'Chiron', 15)

const celestial = {
  horoscope: {
    CelestialBodies: {
      all: [sun, moon, mars, chiron],
      sun,
      moon,
      mars,
      chiron
    }
  }
}

const render72 = (objects: any) =>
  render(
    <SettingContext.Provider
      value={{settings: {objects, interface: {}}} as any}
    >
      <CelestialContext.Provider value={celestial as any}>
        <DTable />
      </CelestialContext.Provider>
    </SettingContext.Provider>
  )

afterEach(cleanup)

describe('72 decans table', () => {
  test('renders a row for every visible body', () => {
    render72({planets: {Sun: true, Moon: true, Mars: false}})

    expect(screen.getByText(/☉/)).toBeTruthy()
    expect(screen.getByText(/☽︎/)).toBeTruthy()
    expect(screen.queryByText(/♂/)).toBeNull()
  })

  test('shows degree and house for each row', () => {
    render72({planets: {Sun: true}})

    expect(screen.getByText('10')).toBeTruthy()
    expect(screen.getByText('III')).toBeTruthy()
  })

  test('renders Chiron when the asteroid is enabled', () => {
    render72({planets: {Sun: true}, asteroids: {Chiron: true}})

    expect(screen.getByText(CHIRON)).toBeTruthy()
    expect(screen.getByText('R')).toBeTruthy()
  })

  test('hides Chiron when the asteroid is disabled', () => {
    render72({planets: {Sun: true}, asteroids: {Chiron: false}})

    expect(screen.queryByText(CHIRON)).toBeNull()
  })
})
