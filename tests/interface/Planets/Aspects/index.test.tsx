// @vitest-environment jsdom

import {render, screen, cleanup, within} from '@testing-library/react'
import {afterEach, describe, expect, test} from 'vitest'
import Aspects from '../../../../src/interface/Planets/Aspects/index'
import {CelestialContext} from '../../../../src/CelestialContext'
import {SettingContext} from '../../../../src/SettingContext'

const makeBodies = (positions: Record<string, number>) =>
  Object.entries(positions).map(([label, d]) => ({
    label,
    ChartPosition: {Ecliptic: {DecimalDegrees: d}},
    House: {id: 1}
  }))

const CHIRON = String.fromCodePoint(0x26b7)

const cusps = Array.from({length: 12}, (_, i) => 10 + i * 30)

const celestial = {
  horoscope: {
    CelestialBodies: {all: makeBodies({Sun: 0, Moon: 100})},
    Houses: cusps.map(
      DecimalDegrees => ({
        ChartPosition: {StartPosition: {Ecliptic: {DecimalDegrees}}}
      })
    )
  },
  transitHoroscope: {
    CelestialBodies: {all: makeBodies({Mars: 90, Jupiter: 0.5, Chiron: 60})}
  },
  progressedHoroscope: {CelestialBodies: {all: []}}
}

const renderAspects = (objects: any) =>
  render(
    <SettingContext.Provider
      value={{
        settings: {
          objects,
          interface: {},
          chartType: 'transit'
        }
      } as any}
    >
      <CelestialContext.Provider value={celestial as any}>
        <Aspects />
      </CelestialContext.Provider>
    </SettingContext.Provider>
  )

afterEach(cleanup)

describe('Planets Aspects', () => {
  test('falls back to the natal visibility when transit is unset', () => {
    renderAspects({
      planets: {Sun: true, Moon: true, Mars: true, Jupiter: true}
    })
    // Sun transit conjunct natal Sun (Jupiter 0.5° from Sun 0°)
    const conjRow = screen.getByText('☌').closest('li')!
    expect(within(conjRow).getByText(/☉/)).toBeTruthy()
    expect(within(conjRow).getByText(/♃/)).toBeTruthy()
    // Sun transit aspect with Mars (90°)
    const negRow = screen.getByText('90').closest('li')!
    expect(within(negRow).getByText(/☉/)).toBeTruthy()
    expect(within(negRow).getByText(/♂/)).toBeTruthy()
  })

  test('hides transit aspects to a transit hidden planet', () => {
    renderAspects({
      planets: {Sun: true, Moon: true, Mars: true, Jupiter: true},
      transitPlanets: {Sun: true, Moon: true, Mars: false, Jupiter: true}
    })
    expect(screen.getByText('☌')).toBeTruthy()
    expect(screen.queryByText('90')).toBeNull()
    expect(screen.queryByText(/♂/)).toBeNull()
  })

  test('aspect number links to a google search with the aspect string', () => {
    renderAspects({
      planets: {Sun: true, Moon: true, Mars: true, Jupiter: true}
    })

    // natal Sun (0° ♈, natal house 12) square transit Mars (90° ♋,
    // falls into natal house 3), rounded to 90
    const link = screen.getByText('90').closest('a')!
    expect(link.getAttribute('href')).toBe(
      'https://www.google.com/search?q=' +
        encodeURIComponent(
          'natal ☉ (12 house) in ♈︎︎ 90 transit ♂ (3 house) in ♋︎︎ possible meanings'
        )
    )
  })

  test('conjunction links to a google search with the conjunction string', () => {
    renderAspects({
      planets: {Sun: true, Moon: true, Mars: true, Jupiter: true}
    })

    // natal Sun (0°, natal house 12) conjunct transit Jupiter (0.5°,
    // falls into natal house 12)
    const link = screen.getByText('☌').closest('a')!
    expect(link.getAttribute('href')).toBe(
      'https://www.google.com/search?q=' +
        encodeURIComponent(
          'natal ☉ (12 house) in ♈︎︎ conjunction transit ♃ (12 house) in ♈︎︎ possible meanings'
        )
    )
  })

  test('lists transit Chiron aspects when the asteroid is enabled', () => {
    renderAspects({
      planets: {Sun: true, Moon: true},
      transitAsteroids: {Chiron: true}
    })

    // natal Sun 0° vs transit Chiron 60° -> sextile-like 60 row
    const row = screen.getByText('60').closest('li')!
    expect(within(row).getByText(CHIRON)).toBeTruthy()
  })

  test('hides transit Chiron aspects when the asteroid is disabled', () => {
    renderAspects({
      planets: {Sun: true, Moon: true},
      transitAsteroids: {Chiron: false}
    })

    expect(screen.queryByText('60')).toBeNull()
  })

  test('chiron aspect link includes the chiron glyph in the search string', () => {
    renderAspects({
      planets: {Sun: true, Moon: true},
      transitAsteroids: {Chiron: true}
    })

    // natal Sun (0°, house 12) vs transit Chiron (60°, house 2)
    const link = screen.getByText('60').closest('a')!
    expect(link.getAttribute('href')).toBe(
      'https://www.google.com/search?q=' +
        encodeURIComponent(
          `natal ☉ (12 house) in ♈︎︎ 60 transit ${CHIRON} (2 house) in ♊︎︎ possible meanings`
        )
    )
  })
})
