import React, {useContext, useState} from 'react'
import {
  BarboModulo,
  GraphicChartType,
  GraphicModulo,
  GraphicYearsSpan,
  SettingContext,
  SettingContextType
} from '../../SettingContext.js'
import {
  CelestialContext,
  CelestialContextType
} from '../../CelestialContext.js'

import s from './index.module.css'

import planets from '../../assets/planets.json'
import asteroids from '../../assets/asteroids.json'
import {upperPlanets, MIN_BARBO_YEAR, MAX_BARBO_YEAR} from '../Barbo'
import {
  clampStartYear,
  defaultStartYear,
  MAX_START_YEAR,
  MIN_START_YEAR
} from '../../compute/graphic'

// cap the year draft: digits only, at most 4 of them
function capYearDraft(raw: string) {
  return raw.replace(/\D/g, '').slice(0, 4)
}

const LS = window.localStorage

const PlanetCheckboxTable = () => {
  const {settings, setSettings} = useContext(
    SettingContext
  ) as SettingContextType
  const {natalData, transitData} = useContext(
    CelestialContext
  ) as CelestialContextType

  const isGraphic = settings.chartType == 'graphic'
  const isBarbo = settings.chartType == 'barbo'

  // in Barbo mode only natal visibility of the upper planets matters
  const shownPlanets = isBarbo ? upperPlanets : Object.keys(planets)

  function handleGraphicTypeSelect(e: {target: {value: any}}) {
    const s = {
      ...settings,
      graphicType: e.target.value as GraphicChartType
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleGraphicYearsSelect(e: {target: {value: any}}) {
    const s = {
      ...settings,
      graphicYears: +e.target.value as GraphicYearsSpan
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleGraphicModuloSelect(e: {target: {value: any}}) {
    const s = {
      ...settings,
      graphicModulo: +e.target.value as GraphicModulo
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleStartYearChange(e: {target: {value: string}}) {
    const s = {
      ...settings,
      // an empty input falls back to the span default
      graphicStartYear:
        e.target.value === '' ? undefined : +e.target.value
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleStartYearBlur() {
    if (settings?.graphicStartYear === undefined) return

    const clamped = clampStartYear(
      settings.graphicStartYear,
      settings?.graphicYears ?? 1
    )
    if (clamped !== settings.graphicStartYear) {
      const s = {
        ...settings,
        graphicStartYear: clamped
      }
      setSettings(s)
      LS.setItem('settings', JSON.stringify(s))
    }
  }

  // local draft: the chart recompute is heavy, so the settings
  // are committed only on blur, not on every keystroke
  const [yearDraft, setYearDraft] = useState(() => ({
    start: String(settings?.barboStartYear ?? 2000),
    end: String(settings?.barboEndYear ?? 2050)
  }))

  function handleBarboYearBlur(key: 'start' | 'end', raw: string) {
    // empty or partial input falls back to the default bounds
    const start = Math.min(
      Math.max(
        (key === 'start' ? +raw : +yearDraft.start) || 2000,
        MIN_BARBO_YEAR
      ),
      MAX_BARBO_YEAR - 1
    )
    const end = Math.min(
      Math.max(
        (key === 'end' ? +raw : +yearDraft.end) || 2050,
        start + 1
      ),
      MAX_BARBO_YEAR
    )

    // sync the (possibly clamped) values back into the inputs
    setYearDraft({start: String(start), end: String(end)})

    if (
      start !== settings.barboStartYear ||
      end !== settings.barboEndYear
    ) {
      const s = {
        ...settings,
        barboStartYear: start,
        barboEndYear: end
      }
      setSettings(s)
      LS.setItem('settings', JSON.stringify(s))
    }
  }

  function handleSubgraphsToggle(e: {target: {checked: any}}) {
    const s = {...settings, subgraphs: e.target.checked}
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleBarboModuloSelect(e: {target: {value: any}}) {
    const s = {
      ...settings,
      barboModulo: +e.target.value as BarboModulo
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handlePlanetVisibility(planet: string) {
    const s = {
      ...settings,
      objects: {
        ...settings.objects,
        planets: {
          ...settings.objects.planets,
          [planet]: !settings.objects.planets[planet]
        }
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleTransitPlanetVisibility(planet: string) {
    const s = {
      ...settings,
      objects: {
        ...settings.objects,
        transitPlanets: {
          ...(settings.objects.transitPlanets || {}),
          // falls back to the natal visibility when unset
          [planet]: !(
            settings.objects.transitPlanets?.[planet] ??
            settings.objects.planets[planet]
          )
        }
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleAsteroidVisibility(asteroid: string) {
    const s = {
      ...settings,
      objects: {
        ...settings.objects,
        asteroids: {
          ...(settings.objects.asteroids || {}),
          [asteroid]: !settings.objects.asteroids?.[asteroid]
        }
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleTransitAsteroidVisibility(asteroid: string) {
    const s = {
      ...settings,
      objects: {
        ...settings.objects,
        transitAsteroids: {
          ...(settings.objects.transitAsteroids || {}),
          [asteroid]: !(
            settings.objects.transitAsteroids?.[asteroid] ??
            settings.objects.asteroids?.[asteroid]
          )
        }
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handlePointVisibility(point: string) {
    const s = {
      ...settings,
      objects: {
        ...settings.objects,
        celestialPoints: {
          ...(settings.objects?.celestialPoints || {}),
          [point]: !settings.objects.celestialPoints?.[point]
        }
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleStarsVisibility(loc: string) {
    const s = {
      ...settings,
      objects: {
        ...settings.objects,
        celestialPoints: {
          ...(settings.objects?.celestialPoints || {}),
          fixedStars: {
            ...(settings.objects?.celestialPoints?.fixedStars || {}),
            ...settings.objects.celestialPoints?.fixedStars,
            [loc]:
              !settings.objects.celestialPoints?.fixedStars?.[loc]
          }
        }
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleElementsVisibility() {
    const s = {
      ...settings,
      interface: {
        ...settings.interface,
        elements: !settings.interface.elements
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleThirtyVisibility() {
    const s = {
      ...settings,
      interface: {
        ...settings.interface,
        thirty: !settings.interface.thirty
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleHouseSystemSelect(e: {target: {value: any}}) {
    const s = {
      ...settings,
      interface: {
        ...settings.interface,
        houseSystem: e.target.value
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleCircleStartSelect(e: {target: {value: any}}) {
    const s = {
      ...settings,
      interface: {
        ...settings.interface,
        startFrom: e.target.value
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleAspectAnglesVisibility(e: {
    target: {checked: any}
  }) {
    const s = {
      ...settings,
      interface: {
        ...settings.interface,
        aspectAngles: e.target.checked
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handlePlanetAnglesVisibility(e: {
    target: {checked: any}
  }) {
    const s = {
      ...settings,
      interface: {
        ...settings.interface,
        planetAngles: e.target.checked
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleFortuneLotVisibility(e: {target: {checked: any}}) {
    const s = {
      ...settings,
      objects: {
        ...settings.objects,
        lots: {
          ...settings.objects.lots,
          fortune: e.target.checked
        }
      }
    }

    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function handleSpiritLotVisibility(e: {target: {checked: any}}) {
    const s = {
      ...settings,
      objects: {
        ...settings.objects,
        lots: {
          ...settings.objects.lots,
          spirit: e.target.checked
        }
      }
    }
    setSettings(s)
    LS.setItem('settings', JSON.stringify(s))
  }

  function setOrb(e: {target: {value: string | number}}) {
    const s = {
      ...settings,
      interface: {
        ...settings.interface,
        aspectOrb: +e.target.value
      }
    }
    setSettings(s)

    LS.setItem('settings', JSON.stringify(s))
  }

  return (
    <div className={s.wrapper}>
      <table className={s.planetes}>
        <thead className={s.thead}>
          <tr>
            <th></th>
            <th>Natal</th>
            {!isBarbo && <th>Transit</th>}
          </tr>
        </thead>
        <tbody>
          {shownPlanets.map(planet => (
            <tr key={planet}>
              <td>{planets[planet]}</td>
              <td>
                <input
                  type="checkbox"
                  checked={settings.objects.planets[planet]}
                  onChange={() => handlePlanetVisibility(planet)}
                />
              </td>
              {!isBarbo && (
                <td>
                  <input
                    type="checkbox"
                    checked={
                      settings.objects.transitPlanets?.[planet] ??
                      settings.objects.planets[planet]
                    }
                    onChange={() =>
                      handleTransitPlanetVisibility(planet)
                    }
                  />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {!(isGraphic || isBarbo) && (
        <table className={s.asteroids}>
          <thead className={s.thead}>
            <tr>
              <th>Asteroids</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(asteroids).map(asteroid => (
              <tr key={asteroid}>
                <td>{asteroids[asteroid]}</td>
                <td>
                  <input
                    type="checkbox"
                    checked={
                      !!settings.objects.asteroids?.[asteroid]
                    }
                    onChange={() =>
                      handleAsteroidVisibility(asteroid)
                    }
                  />
                </td>
                <td>
                  <input
                    type="checkbox"
                    checked={
                      !!(
                        settings.objects.transitAsteroids?.[
                          asteroid
                        ] ?? settings.objects.asteroids?.[asteroid]
                      )
                    }
                    onChange={() =>
                      handleTransitAsteroidVisibility(asteroid)
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!isBarbo && (
        <table className={s.fictive}>
          <thead className={s.thead}>
            <tr>
              <th></th>
              <th>On</th>
            </tr>
          </thead>
          <tbody>
            {['lilith', 'northnode', 'southnode'].map(point => (
              <tr key={point}>
                <td>{point}</td>
                <td>
                  <input
                    type="checkbox"
                    checked={
                      settings.objects.celestialPoints?.[point]
                    }
                    onChange={() => handlePointVisibility(point)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!(isGraphic || isBarbo) && (
        <table className={s.other}>
          <thead className={s.thead}>
            <tr>
              <th>Fixed stars</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Chart</td>
              <td>
                <input
                  type="checkbox"
                  checked={
                    settings.objects.celestialPoints?.fixedStars
                      ?.chart
                  }
                  onChange={() => handleStarsVisibility('chart')}
                />
              </td>
            </tr>
            <tr>
              <td>Table</td>
              <td>
                <input
                  type="checkbox"
                  checked={
                    settings.objects.celestialPoints?.fixedStars
                      ?.table
                  }
                  onChange={() => handleStarsVisibility('table')}
                />
              </td>
            </tr>
          </tbody>
        </table>
      )}

      {!(isGraphic || isBarbo) && (
        <table className={s.elements}>
          <thead className={s.thead}>
            <tr>
              <th>Elements</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Show</td>
              <td>
                <input
                  type="checkbox"
                  checked={settings.interface?.elements}
                  onChange={handleElementsVisibility}
                />
              </td>
            </tr>
          </tbody>
        </table>
      )}

      {!(isGraphic || isBarbo) && (
        <table className={s.thirty}>
          <thead className={s.thead}>
            <tr>
              <th>Other</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Show 30°</td>
              <td>
                <input
                  type="checkbox"
                  checked={settings.interface?.thirty}
                  onChange={handleThirtyVisibility}
                />
              </td>
            </tr>

            <tr>
              <td>Aspect angles</td>
              <td>
                <input
                  type="checkbox"
                  checked={settings.interface?.aspectAngles}
                  onChange={handleAspectAnglesVisibility}
                />
              </td>
            </tr>

            <tr>
              <td>Planet angles</td>
              <td>
                <input
                  type="checkbox"
                  checked={settings.interface?.planetAngles}
                  onChange={handlePlanetAnglesVisibility}
                />
              </td>
            </tr>
          </tbody>
        </table>
      )}

      {!(isGraphic || isBarbo) && (
        <table className={s.lots}>
          <thead className={s.thead}>
            <tr>
              <th>
                Lots (<DayOrNight />)
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Fortune (⊗)</td>
              <td>
                <input
                  type="checkbox"
                  checked={settings.objects?.lots?.fortune}
                  onChange={handleFortuneLotVisibility}
                />
              </td>
            </tr>

            <tr>
              <td>Spirit (PS)</td>
              <td>
                <input
                  type="checkbox"
                  checked={settings.objects?.lots?.spirit}
                  onChange={handleSpiritLotVisibility}
                />
              </td>
            </tr>
          </tbody>
        </table>
      )}

      {false && (
        <div className={s.theme}>
          <h3 className={s.thead}>Theme</h3>

          <div className={s.switch}>
            Light{' '}
            <input
              type="range"
              id="cowbell"
              name="cowbell"
              min="0"
              max="1"
              step="1"
            />{' '}
            Dark
          </div>
        </div>
      )}

      {!(isGraphic || isBarbo) && (
        <div className={s.orb}>
          <h3 className={s.thead}>Orb for all planets</h3>

          <div className={s.aspectLine}>
            <input
              type="range"
              id="aspectLine"
              name="aspectLine"
              min="1"
              max="10"
              value={settings.interface.aspectOrb ?? 4}
              onChange={setOrb}
            />
            {settings.interface.aspectOrb}°
          </div>
        </div>
      )}

      {isGraphic && (
        <div className={s.graphic}>
          <h3 className={s.thead}>Graphic chart</h3>

          <select
            value={settings?.graphicType ?? 'transit'}
            onChange={handleGraphicTypeSelect}
          >
            <option value="transit">Transit</option>
            <option value="progressed">Progressed</option>
          </select>

          <select
            value={settings?.graphicYears ?? 1}
            onChange={handleGraphicYearsSelect}
          >
            <option value={1}>1 year</option>
            <option value={10}>10 years</option>
            <option value={30}>30 years</option>
            <option value={100}>100 years</option>
          </select>

          <div>
            <h3 className={s.thead}>Modulo</h3>

            <select
              value={settings?.graphicModulo ?? 360}
              onChange={handleGraphicModuloSelect}
            >
              <option value={360}>360°</option>
              <option value={90}>90°</option>
              <option value={30}>30°</option>
            </select>
          </div>

          <div>
            <h3 className={s.thead}>Start year</h3>

            <input
              type="number"
              min={MIN_START_YEAR}
              max={MAX_START_YEAR}
              value={
                settings?.graphicStartYear ??
                defaultStartYear(
                  settings?.graphicYears ?? 1,
                  natalData.date,
                  transitData.date
                )
              }
              onChange={handleStartYearChange}
              onBlur={handleStartYearBlur}
            />
          </div>
        </div>
      )}

      {isBarbo && (
        <div className={s.graphic}>
          <div>
            <h3 className={s.thead}>First year</h3>
            <input
              type="number"
              min={MIN_BARBO_YEAR}
              max={MAX_BARBO_YEAR}
              value={yearDraft.start}
              onChange={e =>
                setYearDraft({
                  ...yearDraft,
                  start: capYearDraft(e.target.value)
                })
              }
              onBlur={e =>
                handleBarboYearBlur('start', e.target.value)
              }
            />
          </div>

          <div>
            <h3 className={s.thead}>Last year</h3>

            <input
              type="number"
              min={MIN_BARBO_YEAR}
              max={MAX_BARBO_YEAR}
              value={yearDraft.end}
              onChange={e =>
                setYearDraft({
                  ...yearDraft,
                  end: capYearDraft(e.target.value)
                })
              }
              onBlur={e =>
                handleBarboYearBlur('end', e.target.value)
              }
            />
          </div>

          <div>
            <h3 className={s.thead}>Modulo</h3>

            <select
              value={settings?.barboModulo ?? 360}
              onChange={handleBarboModuloSelect}
            >
              <option value={360}>360°</option>
              <option value={90}>90°</option>
            </select>
          </div>

          <div>
            <h3 className={s.thead}>Subgraphs</h3>

            <label className={s.subgraphs}>
              <input
                type="checkbox"
                checked={settings?.subgraphs ?? false}
                onChange={handleSubgraphsToggle}
              />
              on
            </label>
          </div>
        </div>
      )}

      {!(isGraphic || isBarbo) && (
        <div className={s.houseSelector}>
          {JSON.parse(
            window.localStorage.zodiacButton || 'false'
          ) && (
            <select
              value={settings?.zodiacType ?? 'Tropical'}
              onChange={e => {
                const s = {...settings, zodiacType: e.target.value}
                setSettings(s)
                LS.setItem('settings', JSON.stringify(s))
              }}
            >
              <option value="Tropical">Tropical</option>
              <option value="Sidereal">Sidereal</option>
            </select>
          )}

          <select
            value={settings?.interface?.houseSystem ?? 'Placidus'}
            onChange={handleHouseSystemSelect}
          >
            <option value="placidus">Placidus</option>
            <option value="koch">Koch</option>
            <option value="campanus">Campanus</option>
            <option value="whole-sign">Whole-sign</option>
            <option value="equal-house">Equal-house</option>
            <option value="regiomontanus">Regiomontanus</option>
            <option value="topocentric">Topocentric</option>
            <option value="moonchart">Moonchart</option>
          </select>

          <select
            value={settings?.interface?.startFrom ?? 'Aries'}
            onChange={handleCircleStartSelect}
          >
            <option value="Aries">0: Aries</option>
            <option value="Asc">0: Asc</option>
            <option value="Moon">0: Moon</option>
          </select>
        </div>
      )}
    </div>
  )
}

export default PlanetCheckboxTable

// Ensure CelestialContext is non‑null
const useCelestial = () =>
  useContext(CelestialContext) as CelestialContextType

function DayOrNight() {
  const {
    horoscope: {_ascendant, CelestialBodies}
  } = useCelestial()

  const dayBirth =
    _ascendant.ChartPosition.Ecliptic.DecimalDegrees -
    CelestialBodies.sun.ChartPosition.Ecliptic.DecimalDegrees

  return (
    <span className={s.daynight}>
      {dayBirth < 180 ? 'DAY BIRTH' : 'NIGHT BIRTH'}
    </span>
  )
}
