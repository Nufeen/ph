// @vitest-environment jsdom

import {render, screen, cleanup} from '@testing-library/react'
import {afterEach, describe, expect, test} from 'vitest'
import ModernPlanetsTable from '../../../../src/interface/Planets/Modern/index'
import {CelestialContext} from '../../../../src/CelestialContext'
import {SettingContext} from '../../../../src/SettingContext'

const body = (key: string, label: string, deg: number) => ({
  key,
  label,
  isRetrograde: key === 'moon',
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
    },
    CelestialPoints: {all: []}
  },
  transitHoroscope: {
    CelestialBodies: {all: []},
    CelestialPoints: {all: []}
  },
  stars: {
    Sun: [{name: 'Regulus', size: 'α'}],
    Moon: [{name: 'Spica', size: 'α'}]
  },
  fictivePointsStars: {}
}

const CHIRON = String.fromCodePoint(0x26b7)

const renderModern = (objects: any) =>
  render(
    <SettingContext.Provider
      value={
        {
          settings: {
            objects,
            interface: {},
            chartType: 'natal'
          }
      } as any
      }
    >
      <CelestialContext.Provider value={celestial as any}>
        <ModernPlanetsTable />
      </CelestialContext.Provider>
    </SettingContext.Provider>
  )

afterEach(cleanup)

describe('Modern planets table', () => {
  test('renders a row for every visible body', () => {
    renderModern({
      planets: {Sun: true, Moon: true, Mars: false},
      celestialPoints: {}
    })

    expect(screen.getByText(/☉/)).toBeTruthy()
    expect(screen.getByText(/☽︎/)).toBeTruthy()
    expect(screen.queryByText(/♂/)).toBeNull()
  })

  test('shows retrograde markers and house numbers', () => {
    renderModern({planets: {Moon: true}, celestialPoints: {}})

    expect(screen.getByText('R')).toBeTruthy()
    expect(screen.getByText('III')).toBeTruthy()
  })

  test('renders the fixed stars column when enabled', () => {
    renderModern({
      planets: {Sun: true},
      celestialPoints: {fixedStars: {table: true}}
    })

    // name cell and the detail paragraph both mention the star
    expect(screen.getAllByText(/Regulus/).length).toBeGreaterThan(0)
  })

  test('renders Chiron when the asteroid is enabled', () => {
    renderModern({
      planets: {Sun: true},
      asteroids: {Chiron: true},
      celestialPoints: {}
    })

    expect(screen.getByText(CHIRON)).toBeTruthy()
    expect(screen.queryByText(/☉/)).toBeTruthy()
  })

  test('renders a body without fixed stars when the column is on', () => {
    renderModern({
      planets: {Sun: true},
      asteroids: {Chiron: true},
      celestialPoints: {fixedStars: {table: true}}
    })

    // Chiron has no star entry: the row renders with an empty star cell
    expect(screen.getByText(CHIRON)).toBeTruthy()
    const row = screen.getByText(CHIRON).closest('tr')!
    expect(row.querySelector('pre')?.textContent).toBe('')
  })
})
