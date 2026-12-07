# Источники фотографий

Все сторонние фотографии — Pexels (бесплатная лицензия Pexels), скачаны локально и приведены к единой тёмно-зелёной цветокоррекции (умножение на глубокий лесной оттенок) перед сохранением в `public/images`. Имена файлов — по slug товара.

| Файл | Источник (Pexels photo ID) | Автор |
| --- | --- | --- |
| `stem-rose-ohara` | pexels.com/photo/36315652 | Mohamed B. |
| `stem-rose-explorer` | pexels.com/photo/6616441 | Engin Akyurt |
| `stem-peony` | pexels.com/photo/32290846 | Chris F |
| `stem-ranunculus` | pexels.com/photo/7409743 | Albina White |
| `stem-tulip` | pexels.com/photo/11673727 | Nata Mountian |
| `stem-anemone` | pexels.com/photo/33152707 | Nui MALAMA |
| `stem-hydrangea` | pexels.com/photo/7645503 | Albina White |
| `stem-eucalyptus` | pexels.com/photo/6068430 | Eva Bronzini |
| `decor-candle` | pexels.com/photo/33986491 | Damir K |
| `decor-card` | pexels.com/photo/5594339 | Mike Murray |
| `decor-ribbon` | pexels.com/photo/33629664 | Robert Grant |
| `decor-secateurs` | pexels.com/photo/8279725 | RDNE Stock project |
| `decor-dried` | pexels.com/photo/6066882 | Eva Bronzini |
| `wrap-kraft` | pexels.com/photo/13031766 | Resource Boy |

Собственные AI-генерации прошлых итераций (букеты, вазы, заставка) остаются в `public/images` и не требуют внешних лицензий.

## Фотослои мастерской

Фотомонтаж выполняется заранее, не на устройстве посетителя. Исходные фотографии — Pexels, файлы подготовлены с альфа-каналом, согласованными размерами и точкой перевязки. Офлайн-инструмент — `scripts/prepare-studio-plates.py` (Python, Pillow, NumPy и OpenCV; запускается при подготовке изображений, не входит в зависимости приложения). Источники цветочных головок — те же снимки из таблицы выше. Дополнительные источники:

- [Белая садовая роза, Nata Mountian](https://www.pexels.com/photo/11673714/) — лепестки садовой розы.
- [Роза на белом фоне, kaboompics](https://www.pexels.com/photo/7291984/) — фактура живого стебля.
- [Папоротник, Majharul Islam](https://www.pexels.com/photo/7728754/) и [антуриум, Anna Shvets](https://www.pexels.com/photo/5217972/).
- [Лагурус, RDNE Stock project](https://www.pexels.com/photo/8903662/).
- [Атласный бант, Noora](https://www.pexels.com/photo/34833645/) — айвори и тонированный шалфей.
- [Печать, Diana Light](https://www.pexels.com/photo/11385660/) и [бирка, Eva Bronzini](https://www.pexels.com/photo/8071648/).
- [Складки флористической бумаги, Andy Lee](https://www.pexels.com/photo/34990301/) — фотографии фактуры для оформления.
