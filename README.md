# Strážce hlasů

Nekonečná příběhová hra na procvičování výslovnosti pro děti od 4 do 8 let, které chodí na logopedii.
Hrdina vrací ukradené hlásky říši Ozvěna, každá vrácená hláska obarví kus světa a posílí dračího parťáka.

Hra doplňuje logopedickou terapii, nenahrazuje ji. Obsah (karty hlásek) schvaluje logoped.

## Stav – verze 1

- Prolog: sova Ozvěnka, líhnutí draka dechem, pojmenování draka, Kouzelné zrcadlo.
- Vesnice se sovou, mapa souostroví (11 krajů, šedé ostrovy se barví podle postupu), Kniha tvorů.
- Denní výpravy sestavené automaticky (rozcvička, hlavní hlásky, opakování, Kouzelná mušle), limit 2 za den.
- Hlásky s obsahem: samohlásky, L, B, V, K – každá 5 úrovní (hláska, slabiky, slova, slova uprostřed, věty).
- Minihry: Dračí dech (mikrofon), Kouzelné zrcadlo (kamera), Krystal hlásky, Souboj s obludou, Kouzelná slova a Trubadúrova věta (rozpoznávání řeči Google), Kouzelná mušle (nahrávání).
- Pro rodiče (⚙): Co trénovat (odemknout vše, výběr hlásek pro výpravy, volný výběr úrovně na mapě), stavy hlásek, úrovně, zapečetěné hlásky, přísnost, denní limit, Dračí deník, nahrávky, záloha kódem, více profilů.

Hraje se v Chromu. Mikrofon a kamera vyžadují povolení v prohlížeči; bez nich hru ovládá dospělý tlačítky.

## Dokumenty

- [Koncept a scénář hry](docs/odkazy.md#koncept)
- [Karty hlásek – návrh k připomínkám logopeda](docs/odkazy.md#karty-hlasek)

## Složky

```
docs/          odkazy na koncept a karty hlásek
obsah/slova/   seznamy slov od logopeda (jeden soubor na hlásku)
obsah/vzory/   nahrané vzory hlasem rodiče nebo logopeda
```

Hra poběží jako web na GitHub Pages (zapne se, až bude první verze hratelná).

## Soubory

```
index.html       kostra stránky
css/style.css    vzhled a animace
js/data.js       kraje, hlásky, úrovně, slova, rozhovory sovy (obsah upravujte zde)
js/art.js        obludy, srdíčka, arény
js/kresby.js     drak, sova a ostrovy s pohyblivými částmi
js/audio.js      zvuky
js/store.js      profily, postup, nahrávky
js/media.js      mikrofon, rozpoznávání řeči, nahrávání, kamera, hlas sovy
js/hry.js        minihry
js/hra.js        obrazovky a průběh hry
```
