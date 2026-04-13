# ⚡ SportPlanner Amsterdam

Agenda-gebaseerde sportplanner voor USC Classic-leden in Amsterdam Noord. In één oogopslag zien wat je wanneer kunt doen, wat het kost, en je week plannen.

## Features

**📅 Agenda view**
- Visuele tijdlijn per dag met alle beschikbare trainingen
- Beste optie per tijdslot uitgelicht (laagste effort score)
- Activiteit-toggles: zwemmen, kickboksen, yin yoga, reformer pilates, hardlopen, wellness
- Rode "nu" lijn die automatisch meescrollt
- Auto als primaire optie bij >20 min fietsen

**📌 Weekplanning**
- Plan specifieke trainingen (dag/tijd/locatie) als favoriet
- Overzicht van wekelijkse check-ins en kosten
- Waarschuwingen bij locatielimiet (4x/maand)

**💰 Kostencalculator**
- USC abonnement €51/mnd (fiscfree)
- Autokosten per locatie: parkeren (1u) + benzine (€0,15/km retour)
- Zondag = gratis parkeren in heel Amsterdam
- Kosten per sessie (abbo + autokosten)

**🎫 USC Tracker**
- Check-in teller (max 10/maand, max 4x/locatie)
- Snelle check-in voor andere locaties (Rocycle, Relax Lounge, etc.) met automatische kostenberekening
- Undo functie

## Locaties

### Zwembaden (USC)
| Locatie | 🚲 | 🚗 | km | Stadsdeel |
|---|---|---|---|---|
| Noorderparkbad | 8m | 5m | 3 | Noord |
| Het Marnix | 20m | 15m | 8 | Centrum |
| TBT Brediusbad | 22m | 14m | 10 | West |
| TBT Flevoparkbad | 24m | 13m | 7 | Oost |
| Sportplaza Mercator | 28m | 16m | 12 | West |
| Sportfondsenbad Oost | 29m | 17m | 8 | Oost |
| De Mirandabad | 32m | 20m | 11 | Zuid |
| Zuiderbad | 25m | 18m | 10 | Oud-Zuid (geen USC) |

### Kickboksen
| Locatie | 🚲 | 🚗 | km |
|---|---|---|---|
| Boogieland | 6m | 4m | 2 |
| Het Gymlokaal Noord | 12m | 8m | 4 |

Boogieland lestypes: Boksen, Kickboksen, Zaktraining, Muay Thai, Sparren, Fundamentals, KB Basics, Strength & Mobility, Queer Boxing

### Yin Yoga
| Locatie | 🚲 |
|---|---|
| L&L Yoga & Pilates | 5m |
| Stretch & Fold | 7m |
| HAVEN Hot Yoga | 8m |

### Reformer Pilates
| Locatie | 🚲 |
|---|---|
| Roform Noord (Rocycle) | 10m |

## Starten

```bash
# Clone
git clone https://github.com/jouw-username/sportplanner-amsterdam.git
cd sportplanner-amsterdam

# Installeer dependencies
npm install

# Start development server
npm run dev

# Bouw voor productie
npm run build
```

## Tech stack

- React 18
- Vite 6
- Vanilla CSS (geen externe UI libraries)
- localStorage voor data persistence
- Mobile-first design (max 480px)

## Data bronnen

- Zwemtijden: USC venue pages + [ikwilalleenmaarzwemmen.nl](https://ikwilalleenmaarzwemmen.nl/)
- Boogieland rooster: [VirtuaGym](https://boogieland.virtuagym.com/) (sept 2025 als basis)
- Reistijden: Google Places coördinaten + Amsterdamse routekennis (pont, IJ-tunnel)
- Parkeerkosten: Gemeente Amsterdam tarieven per stadsdeel
- Zondag gratis parkeren: Amsterdam beleid

## Aanpassen

Alle locatie-data staat in `src/App.jsx` in het `SEED` array. Je kunt eenvoudig:
- Tijden aanpassen als roosters wijzigen
- Nieuwe locaties toevoegen
- Reistijden corrigeren
- Parkeertarieven updaten (in `PK` object)

## Licentie

MIT
