# NanoSat Pass Planner

Lekka, profesjonalna aplikacja webowa do planowania okien komunikacyjnych między nanosatelitą / CubeSatem a stacją naziemną. Aplikacja pomaga małym firmom kosmicznym, zespołom akademickim i operatorom CubeSatów szybko sprawdzić, kiedy satelita będzie widoczny z wybranej stacji naziemnej oraz które przeloty są najlepsze do łączności.

## Uruchomienie lokalne

Aplikacja jest statyczna i wymaga jedynie uruchomienia prostego serwera HTTP (ze względu na użycie modułów ES6).

```bash
# Jeśli używasz Python 3
python3 -m http.server 8000

# Następnie otwórz w przeglądarce:
http://localhost:8000
```

## Architektura i Użyte Źródła

Aplikacja składa się z następujących modułów:
- `app.html` / `style.css`: Warstwa widoku, zbudowana na semantic HTML i bez użycia zewnętrznych frameworków CSS. Responsywna i dostosowana do WCAG (dobre kontrasty, focus states).
- `app.js`: Główny plik integracyjny (kontroler).
- `src/app-state.js`: Proste zarządzanie stanem.
- `src/data-source.js`: Asynchroniczne zapytania do API CelesTrak.
- `src/tle-parser.js` & `src/pass-predictor.js`: Logika parsowania TLE i przewidywania orbit korzystająca z propagacji SGP4.
- `src/scoring.js`: Logika oceny jakości przelotu.
- `src/formatters.js`, `src/ui-table.js`, `src/ui-timeline.js`, `src/ui-chart.js`: Komponenty i funkcje wspierające warstwę prezentacji (wykres jest rysowany na natywnym HTML5 Canvas).

**Użyte zewnętrzne biblioteki i źródła:**
- [satellite.js](https://github.com/shashwatak/satellite-js): Używana via CDN do propagacji SGP4 i obliczania parametrów orbity (AOS, LOS, elewacja, azymut).
- [CelesTrak GP Data](https://celestrak.org/): Publiczny endpoint do pobierania aktualnych danych orbitalnych (TLE) po nazwie lub numerze NORAD. W przypadku braku dostępności aplikacja wspiera w pełni tryb wklejenia ręcznego TLE.

## Znane Ograniczenia (Known Limitations)

- **CORS z CelesTrak**: Ze względu na specyfikę zapytań HTTP z przeglądarki bezpośrednio do obcych endpointów, odpytywanie bazy CelesTrak może się nie powieść. Zawsze działa wtedy tryb ręcznego wklejenia TLE (tzw. fallback).
- **Precyzja krawędzi okien (AOS/LOS)**: Algorytm skanuje oś czasu skokowo (co 60s), a w momencie przekroczenia horyzontu (min. elewacji) zawęża przeszukiwanie algorytmem bisekcji do 1s. Nie bierze jednak pod uwagę krzywizny czy rzeźby terenu konkretnej stacji naziemnej - bazuje na modelu sferycznym.
- **Brak backendu**: Aplikacja operuje wyłącznie lokalnie. Oznacza to m.in. brak zapisywania konfiguracji stacji użytkownika na stałe - stan po odświeżeniu aplikacji się zresetuje (chyba że użytkownik skopiuje/pobierze wyniki do CSV).

## Rozszerzenia v2 (Roadmap)

Możliwe przyszłe usprawnienia (bez zmieniania architektury frontend-only):
1. **Zapis do localStorage / IndexedDB**: Umożliwi zapamiętanie ostatnich wpisów użytkownika (TLE, ulubiona stacja), by po ponownym otwarciu były od razu w formularzu.
2. **Kalkulator Doppler Shift**: Dodanie widoku prognozującego przesunięcie częstotliwości (Doppler shift) dla danego przelotu.
3. **Multi-station planning**: Możliwość dodania np. 3-4 stacji naraz i widok zbiorczy, który uwzględnia passy z punktu widzenia całej konstelacji stacji naziemnych (pokazanie które okno będzie lepsze z której lokalizacji).
4. **Import z SatNOGS DB**: Możliwość wpisania ID z SatNOGS żeby zaciągnąć koordynaty stacji.
