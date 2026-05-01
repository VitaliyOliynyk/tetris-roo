# Tetris — Specyfikacja projektu

## Opis

Klasyczna gra Tetris zbudowana w Angular 17+ jako aplikacja standalone (bez modułów).
Planszę tworzy serwis (`GameService`), zdarzenia klawiatury obsługuje osobny serwis (`InputService`).

## Struktura komponentów

```
AppComponent
└── GameContainerComponent
    ├── ScorePanelComponent   (lewy pasek boczny)
    └── GameBoardComponent    (plansza 10×20)
```

## Zasady gry

- Plansza ma rozmiar **10 kolumn × 20 wierszy**.
- Klocki (tetromino) spadają od góry w losowej kolejności.
- Po ułożeniu pełnego wiersza jest on usuwany a gracza dostaje punkty.
- Poziom trudności wzrasta co 10 usuniętych linii — klocki przyspieszają.
- Gra kończy się gdy nowy klocek nie może się pojawić (plansza zapełniona).

## Klawisze sterowania

| Klawisz          | Akcja                                        |
|------------------|----------------------------------------------|
| `←` Strzałka lewa  | Przesuń klocek w lewo                       |
| `→` Strzałka prawa | Przesuń klocek w prawo                      |
| `↑` Strzałka góra  | Obróć klocek (zgodnie z ruchem wskazówek)   |
| `↓` Strzałka dół   | Szybkie opuszczanie (soft drop)             |
| `Spacja`           | Natychmiastowe upuszczenie (hard drop)      |
| `P`                | Pauza / wznowienie gry                      |
| `R`                | Restart gry (tylko gdy game over)           |

## Punktacja

| Usunięte linie | Punkty (× poziom)  |
|----------------|--------------------|
| 1              | 40                 |
| 2              | 100                |
| 3              | 300                |
| 4 (Tetris!)    | 1200               |

Hard drop daje dodatkowo **2 punkty** za każdą komórkę swobodnego spadku.

## Klocki (tetromino)

| Symbol | Kolor   | Kształt           |
|--------|---------|-------------------|
| I      | Cyjan   | Pozioma belka 4×1 |
| O      | Żółty   | Kwadrat 2×2       |
| T      | Fiolet  | Litera T          |
| S      | Zielony | Litera S (zygzak) |
| Z      | Czerwony| Litera Z (zygzak) |
| J      | Niebieski | Litera J        |
| L      | Pomarańczowy | Litera L     |

## Implementacja

- **`GameService`** — logika gry: plansza, klocki, kolizje, usuwanie linii, tick timer.
- **`InputService`** — nasłuchuje `keydown` na `document` i wywołuje metody `GameService`.
- **`GameBoardComponent`** — renderuje planszę jako siatkę flexbox 10×20, obsługuje ekran "Game Over".
- **`GameContainerComponent`** — layout + overlay pauzy.
- **`ScorePanelComponent`** — wynik, poziom, liczba linii, legenda klawiszy.

## Uruchomienie

```bash
# start deweloperski
./dev-start.ps1

# zatrzymanie
./dev-stop.ps1
```

Aplikacja działa pod adresem `http://localhost:4200`.
