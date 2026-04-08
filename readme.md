# NanoSat Pass Planner

Lekka aplikacja webowa do planowania okien komunikacyjnych między nanosatelitą / CubeSatem a stacją naziemną.

## Cel projektu

Celem projektu jest stworzenie prostego, czytelnego i praktycznego narzędzia operacyjnego, które pozwala:
- wkleić dane orbitalne satelity (TLE),
- zdefiniować stację naziemną,
- wyznaczyć nadchodzące przeloty nad stacją,
- ocenić jakość okien komunikacyjnych,
- szybko wskazać najlepszy pass do łączności.

To nie jest system mission control. To MVP do codziennego planowania passów dla małych firm kosmicznych, uczelni, zespołów akademickich i operatorów CubeSatów.

## Zakres MVP

W pierwszej wersji aplikacja powinna umożliwiać:

- ręczne wklejenie TLE,
- opcjonalne pobranie danych orbitalnych po NORAD ID lub nazwie satelity,
- ręczne wpisanie parametrów stacji naziemnej:
  - nazwa,
  - szerokość geograficzna,
  - długość geograficzna,
  - wysokość,
  - minimalna elewacja operacyjna,
- wybór zakresu czasu:
  - 24h,
  - 48h,
  - 7 dni,
  - własny zakres,
- obliczenie passów satelity nad stacją,
- pokazanie dla każdego passa:
  - AOS,
  - LOS,
  - czasu trwania,
  - maksymalnej elewacji,
  - czasu maksimum,
  - azymutu wejścia i wyjścia,
- prosty ranking jakości passów,
- tabelę wyników,
- widok szczegółów wybranego passa,
- prosty wykres elewacji w czasie,
- eksport wyników do CSV.

## Docelowy użytkownik

Projekt jest kierowany do:
- małych firm z sektora space,
- zespołów studenckich i akademickich,
- operatorów CubeSatów,
- osób technicznych, które potrzebują prostego narzędzia do planowania łączności.

## Założenia projektowe

Aplikacja powinna być:
- frontend-only,
- bez backendu,
- napisana w HTML, CSS i JavaScript,
- responsywna,
- czytelna i prezentowalna,
- spokojna wizualnie,
- profesjonalna,
- techniczna, ale nie przeładowana.

Estetyka:
- bez neonów,
- bez „sci-fi UI”,
- bez przesadnych gradientów,
- bez stylu landing page startupowego.

To ma wyglądać jak dobre narzędzie operacyjne B2B.

## Publiczne źródła danych i biblioteki

Projekt może korzystać z publicznych źródeł:

### 1. Dane orbitalne
- CelesTrak GP Data
- TLE / GP data po NORAD ID, nazwie lub innych publicznych parametrach zapytań

### 2. Biblioteka obliczeniowa
- satellite.js
- propagacja SGP4
- obliczanie pozycji satelity
- obliczanie look angles względem stacji naziemnej

### 3. Publiczne dane o stacjach naziemnych
- SatNOGS Network / SatNOGS DB
- opcjonalnie jako źródło presetów lub późniejszego importu stacji

## Ważne ograniczenia

- Aplikacja musi działać również wtedy, gdy zdalne pobieranie danych nie działa przez CORS lub ograniczenia źródła.
- Tryb ręcznego wklejenia TLE ma być w pełni funkcjonalny.
- Nie należy projektować rozwiązania, które agresywnie odpytuje publiczne endpointy.
- Pobieranie zewnętrznych danych powinno być akcją użytkownika albo rzadkim odświeżeniem.

## Logika obliczeń

Silnik obliczeń powinien:
- przeszukiwać zakres czasu krokami czasowymi,
- wykrywać wejście i wyjście satelity ponad próg minimalnej elewacji,
- doprecyzowywać AOS i LOS lepiej niż sam surowy krok,
- oddzielać logikę obliczeń od warstwy UI,
- być przygotowany do późniejszej rozbudowy o:
  - Doppler shift,
  - harmonogramowanie wielu stacji,
  - porównania między stacjami.

## Proponowana struktura projektu

```text
/
├─ app.html
├─ style.css
├─ app.js
├─ README.md
└─ data/
   └─ presets.js
```

Lub modularnie:

```text
/
├─ app.html
├─ style.css
├─ app.js
├─ src/
│  ├─ data-source.js
│  ├─ orbit-source.js
│  ├─ pass-predictor.js
│  ├─ scoring.js
│  ├─ formatters.js
│  ├─ ui-table.js
│  ├─ ui-timeline.js
│  └─ ui-chart.js
└─ README.md
```

## Stany aplikacji

Aplikacja powinna obsługiwać:
- brak danych wejściowych,
- błędny TLE,
- brak passów w zakresie,
- loading,
- błąd pobrania danych,
- pusty stan z jasną instrukcją dla użytkownika.

## Kryteria akceptacji MVP

MVP uznajemy za gotowe, gdy:
- użytkownik może wkleić poprawny TLE,
- użytkownik może wpisać stację naziemną,
- użytkownik może wybrać zakres czasu,
- aplikacja oblicza listę passów,
- aplikacja pokazuje ranking jakości przelotów,
- użytkownik może zobaczyć szczegóły wybranego passa,
- interfejs jest czytelny i prezentowalny bez backendu.

## Uruchomienie lokalne

Na start wystarczy statyczne uruchomienie plików w przeglądarce lub przez prosty lokalny serwer.

Przykład:
```bash
python3 -m http.server 8000
```

Następnie otwórz:
```text
http://localhost:8000
```

## Roadmap / v2

Kolejne możliwe rozszerzenia:
- porównanie dwóch stacji naziemnych,
- multi-station planning,
- Doppler shift,
- eksport raportu HTML,
- filtrowanie tylko najlepszych passów,
- import presetów stacji z publicznej bazy,
- bardziej precyzyjny model scoringu.

## Status

Projekt jest rozwijany jako MVP.
Priorytetem jest poprawna logika pass prediction, prosty UX i dobra prezentacja danych.